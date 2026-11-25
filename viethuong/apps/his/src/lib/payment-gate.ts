import type { MedplumClient } from '@medplum/core';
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

/**
 * Chặn thực hiện CLS/cấp thuốc khi còn tag chờ thu, hoặc (DV) còn ChargeItem billable
 * gắn supportingInformation → resource. Không thay Bot server-side; bắt buộc mọi workbench gọi.
 */
export async function assertPaymentCleared(
  medplum: MedplumClient,
  resource: ServiceRequest | MedicationRequest,
  encounter?: Encounter
): Promise<void> {
  if (!needsPaymentBeforePerform(encounter)) {
    return;
  }
  if (hasWaitingPaymentTag(resource)) {
    throw new Error('Chưa thanh toán — còn tag chờ thu (flows R1/R3)');
  }
  if (!resource.id) return;
  const ref = `${resource.resourceType}/${resource.id}`;
  const encRef = resource.encounter?.reference || (encounter?.id ? `Encounter/${encounter.id}` : undefined);
  if (!encRef) return;
  const charges = await medplum.searchResources('ChargeItem', {
    context: encRef,
    status: 'billable',
    _count: 50,
  });
  const linked = charges.filter((c) => chargeLinkedRef(c) === ref);
  if (linked.length > 0) {
    throw new Error('Chưa thanh toán — còn ChargeItem billable gắn chỉ định/toa');
  }
}
