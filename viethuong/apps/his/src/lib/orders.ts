import { chargeSnapshotExtension } from './bhyt-catalog';
import type { MedplumClient } from '@medplum/core';
import type {
  ChargeItem,
  Encounter,
  MedicationRequest,
  Patient,
  Reference,
  ServiceRequest,
} from '@medplum/fhirtypes';
import { needsPaymentBeforePerform, withWaitingPaymentTag } from './payment-gate';
import {
  catalogItem,
  MED_STOCK_SYSTEM,
  priceByCode,
  priceByLabel,
} from './price-catalog';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export async function createServiceOrder(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter: Reference<Encounter> | { reference: string };
    encounterResource?: Encounter;
    code: string;
    display: string;
    category: 'xn' | 'cdha' | 'thu-thuat';
    unitPriceVnd?: number;
  }
): Promise<ServiceRequest> {
  const categoryMap = {
    xn: { code: '108252007', display: 'Laboratory procedure' },
    cdha: { code: '363679005', display: 'Imaging' },
    'thu-thuat': { code: '387713003', display: 'Surgical procedure' },
  } as const;
  const cat = categoryMap[opts.category];
  const waitPay = needsPaymentBeforePerform(opts.encounterResource);

  const sr = await medplum.createResource<ServiceRequest>({
    resourceType: 'ServiceRequest',
    status: 'active',
    intent: 'order',
    category: [
      {
        coding: [
          {
            system: 'http://snomed.info/sct',
            code: cat.code,
            display: cat.display,
          },
        ],
        text: opts.category,
      },
    ],
    code: {
      coding: [{ code: opts.code, display: opts.display }],
      text: opts.display,
    },
    subject: opts.patient,
    encounter: opts.encounter,
    authoredOn: new Date().toISOString(),
    meta: waitPay ? withWaitingPaymentTag(siteMeta(opts.site)) : siteMeta(opts.site),
  });

  if (waitPay && sr.id) {
    await medplum.createResource<ChargeItem>({
      resourceType: 'ChargeItem',
      status: 'billable',
      code: sr.code || { text: opts.display },
      subject: opts.patient,
      context: opts.encounter,
      occurrenceDateTime: new Date().toISOString(),
      quantity: { value: 1 },
      priceOverride: {
        value:
          opts.unitPriceVnd ??
          priceByCode(opts.code) ??
          priceByLabel(opts.display) ??
          120000,
        currency: 'VND',
      },
      supportingInformation: [{ reference: `ServiceRequest/${sr.id}` }],
      extension: chargeSnapshotExtension(opts.code),
      meta: siteMeta(opts.site),
    });
  }

  return sr;
}

export async function createMedicationOrder(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter: Reference<Encounter> | { reference: string };
    encounterResource?: Encounter;
    medication: string;
    medicationCode?: string;
    dosage: string;
    quantity?: number;
    unitPriceVnd?: number;
    /** His_LoiDan — lời dặn BN gắn MedicationRequest.note */
    loiDan?: string;
    /** KB_KeToaThuoc_DongY / MuaNgoai / tay-y */
    toaLoai?: 'tay-y' | 'dong-y' | 'mua-ngoai';
  }
): Promise<MedicationRequest> {
  // Toa mua ngoài (frmKB_KeToaThuoc_MuaNgoai): BN tự mua ở nhà thuốc ngoài — không thu tiền, không giữ kho, không vào hàng chờ cấp phát.
  const muaNgoai = opts.toaLoai === 'mua-ngoai';
  const waitPay = !muaNgoai && needsPaymentBeforePerform(opts.encounterResource);
  const qty = opts.quantity ?? 1;
  const cat = catalogItem(opts.medicationCode || opts.medication);
  const code = cat?.code || opts.medicationCode;
  const label = cat?.label || opts.medication;
  const toaLoai = opts.toaLoai || 'tay-y';
  const toaLabel =
    toaLoai === 'dong-y' ? 'Đông y' : toaLoai === 'mua-ngoai' ? 'Mua ngoài' : 'Tây y';

  const mr = await medplum.createResource<MedicationRequest>({
    resourceType: 'MedicationRequest',
    status: 'active',
    intent: 'order',
    category: [
      {
        coding: [
          {
            system: 'https://viethuong.vn/fhir/CodeSystem/toa-loai',
            code: toaLoai,
            display: toaLabel,
          },
        ],
        text: toaLabel,
      },
    ],
    medicationCodeableConcept: {
      text: label,
      coding: code ? [{ system: MED_STOCK_SYSTEM, code, display: label }] : undefined,
    },
    subject: opts.patient,
    encounter: opts.encounter,
    authoredOn: new Date().toISOString(),
    dosageInstruction: [{ text: opts.dosage }],
    note: opts.loiDan?.trim() ? [{ text: `Lời dặn: ${opts.loiDan.trim()}` }] : undefined,
    dispenseRequest:
      opts.quantity != null
        ? { quantity: { value: opts.quantity, unit: 'viên' } }
        : undefined,
    meta: waitPay ? withWaitingPaymentTag(siteMeta(opts.site)) : siteMeta(opts.site),
  });

  if (waitPay && mr.id) {
    await medplum.createResource<ChargeItem>({
      resourceType: 'ChargeItem',
      status: 'billable',
      code: mr.medicationCodeableConcept || { text: label },
      subject: opts.patient,
      context: opts.encounter,
      occurrenceDateTime: new Date().toISOString(),
      quantity: { value: qty },
      priceOverride: {
        value:
          (opts.unitPriceVnd ??
            (code ? priceByCode(code) : undefined) ??
            priceByLabel(label) ??
            3000) * qty,
        currency: 'VND',
      },
      supportingInformation: [{ reference: `MedicationRequest/${mr.id}` }],
      extension: chargeSnapshotExtension(code),
      meta: siteMeta(opts.site),
    });
  }

  if (!muaNgoai && mr.id && opts.site.cskcbCode && code && qty > 0) {
    try {
      const { reserveStock } = await import('./core-api');
      await reserveStock({
        cskcbCode: opts.site.cskcbCode,
        medicationCode: code,
        qty,
        refFhir: `MedicationRequest/${mr.id}`,
      });
    } catch (err) {
      // Soft-fail reserve so kê toa vẫn được khi kho trống — UI nhận cảnh báo từ caller nếu cần
      console.warn('reserveStock', (err as Error).message);
    }
  }

  return mr;
}
