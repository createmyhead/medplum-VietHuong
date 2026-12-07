import { activeCatalogItems, chargeSnapshotExtension, readChargeSnapshot } from './bhyt-catalog';
import { chargeAmountVnd } from './bhyt-share';
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Encounter, MedicationRequest, ServiceRequest, Task } from '@medplum/fhirtypes';
import { isBhytEncounter, maybeDraftClaimOnFinish } from './bhyt-claim';
import { submitDonThuocQgForEncounter } from './lien-thong';
import {
  assertPaymentCleared,
  chargeLinkedRef,
  hasWaitingPaymentTag,
  withoutWaitingPaymentTag,
} from './payment-gate';
import { STT_CODE, STT_CODE_SYSTEM, type ActiveSite } from './site';
import { siteMeta } from './site-meta';

/** Đóng các Task STT còn mở của Encounter (ready / in-progress). */
export async function completeSttTasksForEncounter(
  medplum: MedplumClient,
  encounterId: string,
  site: ActiveSite
): Promise<number> {
  if (!site.organizationId) return 0;
  const tasks = await medplum.searchResources('Task', {
    encounter: `Encounter/${encounterId}`,
    code: `${STT_CODE_SYSTEM}|${STT_CODE}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 20,
  });
  let n = 0;
  for (const task of tasks) {
    if (task.status === 'completed' || task.status === 'cancelled') continue;
    await medplum.updateResource<Task>({ ...task, status: 'completed' });
    n += 1;
  }
  return n;
}

export async function completeServiceRequest(
  medplum: MedplumClient,
  sr: ServiceRequest,
  site: ActiveSite,
  resultText?: string
): Promise<ServiceRequest> {
  await assertPaymentCleared(medplum, sr);
  const updated = await medplum.updateResource<ServiceRequest>({
    ...sr,
    status: 'completed',
    meta: {
      ...sr.meta,
      accounts: sr.meta?.accounts,
    },
  });

  if (sr.subject && resultText?.trim()) {
    await medplum.createResource({
      resourceType: 'DiagnosticReport',
      status: 'final',
      code: sr.code || { text: 'Kết quả CLS' },
      subject: sr.subject,
      encounter: sr.encounter,
      conclusion: resultText.trim(),
      basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
      meta: siteMeta(site),
    });
  }
  return updated;
}

export async function dispenseMedication(
  medplum: MedplumClient,
  mr: MedicationRequest,
  site: ActiveSite,
  opts?: { warehouseCode?: string; loiDan?: string }
): Promise<{ docNumber?: string; allocations?: { lotNumber: string; qty: number }[] }> {
  await assertPaymentCleared(medplum, mr);
  const qty = mr.dispenseRequest?.quantity?.value ?? 1;
  const medText = mr.medicationCodeableConcept?.text || 'Thuốc';
  const warehouseCode = opts?.warehouseCode || 'le';
  let coreResult: { docNumber: string; allocations: { lotNumber: string; qty: number }[] } | undefined;

  if (site.cskcbCode) {
    const { issueStockFefo, medicationCodeFromMr, releaseReserve } = await import('./core-api');
    const medicationCode = medicationCodeFromMr(
      medText,
      mr.medicationCodeableConcept?.coding
    );
    try {
      await releaseReserve({
        cskcbCode: site.cskcbCode,
        medicationCode,
        qty: Number(qty),
        refFhir: mr.id ? `MedicationRequest/${mr.id}` : undefined,
      });
    } catch {
      /* no held reserve */
    }
    coreResult = await issueStockFefo({
      cskcbCode: site.cskcbCode,
      warehouseCode,
      medicationCode,
      qty: Number(qty),
      refFhir: `MedicationRequest/${mr.id}`,
    });
  }

  await medplum.updateResource<MedicationRequest>({
    ...mr,
    status: 'completed',
  });
  if (!mr.subject) return coreResult || {};
  const lotNote = coreResult?.allocations
    ?.map((a) => `${a.lotNumber}×${a.qty}`)
    .join('; ');
  const notes = [
    ...(lotNote ? [{ text: `FEFO ${coreResult?.docNumber}: ${lotNote}` }] : []),
    ...(opts?.loiDan?.trim() ? [{ text: `Lời dặn: ${opts.loiDan.trim()}` }] : []),
  ];
  await medplum.createResource({
    resourceType: 'MedicationDispense',
    status: 'completed',
    medicationCodeableConcept: mr.medicationCodeableConcept || { text: 'Thuốc' },
    subject: mr.subject,
    authorizingPrescription: [{ reference: `MedicationRequest/${mr.id}` }],
    quantity: mr.dispenseRequest?.quantity || { value: qty },
    whenHandedOver: new Date().toISOString(),
    note: notes.length ? notes : undefined,
    meta: siteMeta(site),
  });

  if (coreResult?.docNumber && site.cskcbCode) {
    try {
      const { medicationCodeFromMr } = await import('./core-api');
      const { submitDuocQgPhieu } = await import('./lien-thong');
      await submitDuocQgPhieu(site, {
        loai: 'xuat',
        soPhieu: coreResult.docNumber,
        ngay: new Date().toISOString(),
        lines: [
          {
            medicationCode: medicationCodeFromMr(medText),
            medicationName: medText,
            qty: Number(qty),
          },
        ],
      });
    } catch {
      /* Dược QG stub best-effort */
    }
  }

  return coreResult || {};
}

/** Bảng kê Encounter: giữ ChargeItem đã tạo lúc chỉ định; bổ sung công khám nếu thiếu. */
export async function ensureEncounterCharges(
  medplum: MedplumClient,
  encounter: Encounter,
  site: ActiveSite
): Promise<ChargeItem[]> {
  if (!encounter.id || !encounter.subject) return [];

  const existing = await medplum.searchResources('ChargeItem', {
    context: `Encounter/${encounter.id}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 50,
  });

  const hasExam = existing.some(
    (c) => c.code?.text === 'Công khám' || readChargeSnapshot(c.extension)?.kind === 'kham'
  );
  if (!hasExam) {
    // Công khám theo danh mục cơ sở (MA_NHOM 13); chưa có danh mục thì dùng giá mẫu
    const kham = activeCatalogItems().find((x) => x.active && x.kind === 'kham' && x.maNhom === '13');
    existing.push(
      await medplum.createResource<ChargeItem>({
        resourceType: 'ChargeItem',
        status: 'billable',
        code: kham ? { coding: [{ code: kham.code, display: kham.name }], text: kham.name } : { text: 'Công khám' },
        extension: kham ? chargeSnapshotExtension(kham.code) : undefined,
        subject: encounter.subject,
        context: { reference: `Encounter/${encounter.id}` },
        occurrenceDateTime: new Date().toISOString(),
        quantity: { value: 1 },
        priceOverride: { value: kham?.priceVp ?? kham?.priceBhyt ?? 50000, currency: 'VND' },
        meta: siteMeta(site),
      })
    );
  }

  return existing;
}

/** Sau khi thu: billed + gỡ tag chờ thanh toán trên SR/MR liên kết (R1/R3). */
export async function markChargesPaidAndUnlock(
  medplum: MedplumClient,
  charges: ChargeItem[]
): Promise<ChargeItem[]> {
  const out: ChargeItem[] = [];
  for (const c of charges) {
    const billed =
      c.status === 'billed'
        ? c
        : await medplum.updateResource<ChargeItem>({ ...c, status: 'billed' });
    out.push(billed);

    const ref = chargeLinkedRef(billed);
    if (!ref) continue;
    const [rt, id] = ref.split('/');
    if (!id) continue;
    if (rt === 'ServiceRequest') {
      const sr = await medplum.readResource('ServiceRequest', id);
      if (hasWaitingPaymentTag(sr)) {
        await medplum.updateResource<ServiceRequest>({
          ...sr,
          meta: withoutWaitingPaymentTag(sr.meta),
        });
      }
    } else if (rt === 'MedicationRequest') {
      const mr = await medplum.readResource('MedicationRequest', id);
      if (hasWaitingPaymentTag(mr)) {
        await medplum.updateResource<MedicationRequest>({
          ...mr,
          meta: withoutWaitingPaymentTag(mr.meta),
        });
      }
    }
  }
  return out;
}

export function sumChargesVnd(items: ChargeItem[]): number {
  let total = 0;
  for (const c of items) {
    total += chargeAmountVnd(c);
  }
  return total;
}

export type FinishBlocker = {
  code: 'waiting-payment' | 'cls-open' | 'meds-unpaid';
  message: string;
};

/**
 * R5 stub: không finished khi còn chỉ định chờ thu / CLS chưa xong / toa dịch vụ chưa thu.
 * (Bảng kê BHYT đầy đủ + XML → GĐ3/4.)
 */
export async function getEncounterFinishBlockers(
  medplum: MedplumClient,
  encounterId: string,
  site: ActiveSite
): Promise<FinishBlocker[]> {
  if (!site.organizationId) return [{ code: 'waiting-payment', message: 'Chưa có cơ sở' }];
  const blockers: FinishBlocker[] = [];
  const [orders, meds] = await Promise.all([
    medplum.searchResources('ServiceRequest', {
      encounter: `Encounter/${encounterId}`,
      _compartment: `Organization/${site.organizationId}`,
      _count: 50,
    }),
    medplum.searchResources('MedicationRequest', {
      encounter: `Encounter/${encounterId}`,
      _compartment: `Organization/${site.organizationId}`,
      _count: 50,
    }),
  ]);

  const waitingSr = orders.filter(
    (sr) => sr.status === 'active' && hasWaitingPaymentTag(sr)
  );
  if (waitingSr.length) {
    blockers.push({
      code: 'waiting-payment',
      message: `${waitingSr.length} chỉ định CLS/DVKT chưa thanh toán`,
    });
  }

  const openCls = orders.filter(
    (sr) =>
      sr.status === 'active' &&
      !hasWaitingPaymentTag(sr) &&
      ['xn', 'cdha', 'thu-thuat'].includes(sr.category?.[0]?.text || '')
  );
  if (openCls.length) {
    blockers.push({
      code: 'cls-open',
      message: `${openCls.length} chỉ định CLS còn mở (chưa có kết quả / chưa hủy)`,
    });
  }

  const waitingMeds = meds.filter(
    (mr) => mr.status === 'active' && hasWaitingPaymentTag(mr)
  );
  if (waitingMeds.length) {
    blockers.push({
      code: 'meds-unpaid',
      message: `${waitingMeds.length} toa chưa thanh toán`,
    });
  }

  return blockers;
}

export async function finishEncounter(
  medplum: MedplumClient,
  encounter: Encounter,
  site: ActiveSite,
  opts?: { force?: boolean }
): Promise<Encounter> {
  if (!encounter.id) throw new Error('Encounter thiếu id');
  if (!opts?.force) {
    const blockers = await getEncounterFinishBlockers(medplum, encounter.id, site);
    if (blockers.length) {
      throw new Error(`Chưa đủ điều kiện khóa hồ sơ (R5): ${blockers.map((b) => b.message).join('; ')}`);
    }
  }
  const updated = await medplum.updateResource<Encounter>({
    ...encounter,
    status: 'finished',
    period: { ...encounter.period, end: new Date().toISOString() },
  });
  await completeSttTasksForEncounter(medplum, encounter.id, site);
  if (isBhytEncounter(updated)) {
    await maybeDraftClaimOnFinish(medplum, updated, site);
  }
  // GĐ5: gửi stub Đơn thuốc QG nếu có toa (best-effort)
  try {
    await submitDonThuocQgForEncounter(medplum, site, encounter.id);
  } catch {
    /* không chặn khóa hồ sơ */
  }
  return updated;
}

/** Hủy chỉ định chưa thực hiện (R4): revoked + ChargeItem entered-in-error. */
export async function revokeServiceOrder(
  medplum: MedplumClient,
  sr: ServiceRequest,
  site: ActiveSite
): Promise<void> {
  if (sr.status === 'completed') {
    throw new Error('Đã có kết quả — không hủy (R4)');
  }
  await medplum.updateResource<ServiceRequest>({ ...sr, status: 'revoked' });
  if (!sr.id || !site.organizationId) return;
  const encRef = sr.encounter?.reference;
  const charges = await medplum.searchResources('ChargeItem', {
    ...(encRef ? { context: encRef } : {}),
    _compartment: `Organization/${site.organizationId}`,
    _count: 50,
  });
  for (const c of charges) {
    const ref = chargeLinkedRef(c);
    if (ref === `ServiceRequest/${sr.id}` && c.status !== 'billed') {
      await medplum.updateResource<ChargeItem>({ ...c, status: 'entered-in-error' });
    }
  }
}

/** Hủy toa chưa cấp: cancelled + nhả reserve + ChargeItem entered-in-error. */
export async function revokeMedicationOrder(
  medplum: MedplumClient,
  mr: MedicationRequest,
  site: ActiveSite
): Promise<void> {
  if (mr.status === 'completed') {
    throw new Error('Đã cấp phát — dùng hoàn thuốc');
  }
  await medplum.updateResource<MedicationRequest>({ ...mr, status: 'cancelled' });
  if (site.cskcbCode && mr.id) {
    try {
      const { releaseReserve, medicationCodeFromMr } = await import('./core-api');
      await releaseReserve({
        cskcbCode: site.cskcbCode,
        medicationCode: medicationCodeFromMr(
          mr.medicationCodeableConcept?.text,
          mr.medicationCodeableConcept?.coding
        ),
        qty: mr.dispenseRequest?.quantity?.value ?? 0,
        refFhir: `MedicationRequest/${mr.id}`,
        reason: 'Hủy toa',
      });
    } catch {
      /* no reserve */
    }
  }
  if (!mr.id || !site.organizationId) return;
  const encRef = mr.encounter?.reference;
  const charges = await medplum.searchResources('ChargeItem', {
    ...(encRef ? { context: encRef } : {}),
    _compartment: `Organization/${site.organizationId}`,
    _count: 50,
  });
  for (const c of charges) {
    if (chargeLinkedRef(c) === `MedicationRequest/${mr.id}` && c.status !== 'billed') {
      await medplum.updateResource<ChargeItem>({ ...c, status: 'entered-in-error' });
    }
  }
}

/** Danh sách Encounter còn ChargeItem billable tại cơ sở (hàng đợi thu ngân). */
export async function listBillableEncounterIds(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<{ encounterId: string; subject?: string; billableCount: number; totalVnd: number }[]> {
  if (!site.organizationId) return [];
  const charges = await medplum.searchResources('ChargeItem', {
    status: 'billable',
    _compartment: `Organization/${site.organizationId}`,
    _count: 100,
  });
  const map = new Map<string, { subject?: string; billableCount: number; totalVnd: number }>();
  for (const c of charges) {
    const encId = c.context?.reference?.split('/')[1];
    if (!encId) continue;
    const cur = map.get(encId) || {
      subject: c.subject?.display || c.subject?.reference,
      billableCount: 0,
      totalVnd: 0,
    };
    cur.billableCount += 1;
    cur.totalVnd += c.priceOverride?.value || 0;
    if (c.subject?.display) cur.subject = c.subject.display;
    map.set(encId, cur);
  }
  return [...map.entries()].map(([encounterId, v]) => ({ encounterId, ...v }));
}
