import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, MedicationDispense, MedicationRequest } from '@medplum/fhirtypes';
import { postCashReceipt, returnStock, medicationCodeFromMr, releaseReserve } from './core-api';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';
import { withoutWaitingPaymentTag } from './payment-gate';

/** Hoàn tiền DV: ghi sổ HT + đánh dấu ChargeItem entered-in-error (đã billed). */
export async function refundCharges(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    encounterId: string;
    charges: ChargeItem[];
    amount: number;
    patientDisplay?: string;
    reason: string;
  }
): Promise<{ receiptNo: string }> {
  if (!opts.site.cskcbCode) throw new Error('Thiếu CSKCB');
  if (!(opts.amount > 0)) throw new Error('Số tiền hoàn phải > 0');
  if (!opts.reason.trim()) throw new Error('Bắt buộc lý do hoàn');

  const receipt = await postCashReceipt({
    cskcbCode: opts.site.cskcbCode,
    amount: opts.amount,
    encounterId: opts.encounterId,
    bookType: 'hoan',
    refundKind: 'dich_vu',
    method: 'tien-mat',
    patientDisplay: opts.patientDisplay,
    note: opts.reason.trim(),
    lines: opts.charges.map((c) => ({ chargeId: c.id, name: c.code?.text || 'Hạng mục', amount: 0 })),
  });

  for (const c of opts.charges) {
    if (c.status !== 'billed') continue;
    await medplum.updateResource<ChargeItem>({
      ...c,
      status: 'entered-in-error',
      note: [...(c.note || []), { text: `Hoàn: ${opts.reason} · ${receipt.receiptNo}` }],
      meta: { ...c.meta, accounts: c.meta?.accounts },
    });
  }
  return { receiptNo: receipt.receiptNo };
}

/** Hoàn thuốc đã cấp: nhập lại lô + MedicationDispense entered-in-error. */
export async function returnDispensedMedication(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    dispense: MedicationDispense;
    medicationRequest?: MedicationRequest;
    lotNumber: string;
    qty: number;
    reason: string;
  }
): Promise<void> {
  if (!opts.site.cskcbCode) throw new Error('Thiếu CSKCB');
  const medText =
    opts.dispense.medicationCodeableConcept?.text ||
    opts.medicationRequest?.medicationCodeableConcept?.text ||
    'Thuốc';
  const code = medicationCodeFromMr(
    medText,
    opts.dispense.medicationCodeableConcept?.coding ||
      opts.medicationRequest?.medicationCodeableConcept?.coding
  );
  await returnStock({
    cskcbCode: opts.site.cskcbCode,
    medicationCode: code,
    lotNumber: opts.lotNumber,
    qty: opts.qty,
    refFhir: opts.dispense.id ? `MedicationDispense/${opts.dispense.id}` : undefined,
    reason: opts.reason,
  });
  await medplum.updateResource<MedicationDispense>({
    ...opts.dispense,
    status: 'entered-in-error',
    note: [...(opts.dispense.note || []), { text: `Hoàn thuốc: ${opts.reason}` }],
    meta: { ...opts.dispense.meta, accounts: opts.dispense.meta?.accounts },
  });
  if (opts.medicationRequest?.id) {
    await medplum.updateResource<MedicationRequest>({
      ...opts.medicationRequest,
      status: 'cancelled',
      meta: withoutWaitingPaymentTag({
        ...opts.medicationRequest.meta,
        accounts: opts.medicationRequest.meta?.accounts,
      }),
    });
  }
}

export async function releaseMedReserve(
  site: ActiveSite,
  mr: MedicationRequest
): Promise<void> {
  if (!site.cskcbCode || !mr.id) return;
  const code = medicationCodeFromMr(
    mr.medicationCodeableConcept?.text,
    mr.medicationCodeableConcept?.coding
  );
  const qty = mr.dispenseRequest?.quantity?.value ?? 0;
  if (!(qty > 0)) return;
  try {
    await releaseReserve({
      cskcbCode: site.cskcbCode,
      medicationCode: code,
      qty: Number(qty),
      refFhir: `MedicationRequest/${mr.id}`,
    });
  } catch {
    /* best-effort */
  }
}

export { siteMeta };
