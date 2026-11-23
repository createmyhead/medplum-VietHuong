import type { ChargeItem, Coding, Encounter, MedicationRequest, Meta, ServiceRequest } from '@medplum/fhirtypes';
import { DOI_TUONG_SYSTEM } from './site';

/** Tag hệ thống — flows.md §12.2 `active_cho_thu`. */
export const PAYMENT_GATE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/payment-gate';
export const WAITING_PAYMENT_TAG = 'cho-thanh-toan';

export const waitingPaymentCoding: Coding = {
  system: PAYMENT_GATE_SYSTEM,
  code: WAITING_PAYMENT_TAG,
  display: 'Chờ thanh toán',
};

/** Đối tượng trên Encounter.type (reception): 1 BHYT, 2 dịch vụ, 3 miễn phí. */
export function encounterDoiTuong(encounter?: Encounter): '1' | '2' | '3' | undefined {
  const code = encounter?.type
    ?.flatMap((t) => t.coding || [])
    .find((c) => c.system === DOI_TUONG_SYSTEM)?.code;
  if (code === '1' || code === '2' || code === '3') return code;
  return undefined;
}

/** Dịch vụ / mặc định (không rõ) → cần thu trước CLS/toa. BHYT & miễn phí → không chặn. */
export function needsPaymentBeforePerform(encounter?: Encounter): boolean {
  const dt = encounterDoiTuong(encounter);
  if (dt === '1' || dt === '3') return false;
  return true;
}

export function hasWaitingPaymentTag(
  resource: { meta?: Meta } | undefined
): boolean {
  return !!resource?.meta?.tag?.some(
    (t) => t.system === PAYMENT_GATE_SYSTEM && t.code === WAITING_PAYMENT_TAG
  );
}

export function withWaitingPaymentTag(meta?: Meta): Meta {
  const tags = meta?.tag?.filter(
    (t) => !(t.system === PAYMENT_GATE_SYSTEM && t.code === WAITING_PAYMENT_TAG)
  ) || [];
  return {
    ...meta,
    tag: [...tags, waitingPaymentCoding],
  };
}

export function withoutWaitingPaymentTag(meta?: Meta): Meta {
  return {
    ...meta,
    tag: (meta?.tag || []).filter(
      (t) => !(t.system === PAYMENT_GATE_SYSTEM && t.code === WAITING_PAYMENT_TAG)
    ),
  };
}

export function isWorklistReady(sr: ServiceRequest | MedicationRequest): boolean {
  if (sr.status !== 'active') return false;
  return !hasWaitingPaymentTag(sr);
}

export function chargeLinkedRef(charge: ChargeItem): string | undefined {
  return charge.supportingInformation?.[0]?.reference;
}
