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
import { priceByCode, priceByLabel } from './price-catalog';
import type { ActiveSite } from './site';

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
    meta: waitPay
      ? withWaitingPaymentTag({ accounts: [opts.site.organizationRef] })
      : { accounts: [opts.site.organizationRef] },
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
      meta: { accounts: [opts.site.organizationRef] },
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
    dosage: string;
    quantity?: number;
    unitPriceVnd?: number;
  }
): Promise<MedicationRequest> {
  const waitPay = needsPaymentBeforePerform(opts.encounterResource);
  const qty = opts.quantity ?? 1;

  const mr = await medplum.createResource<MedicationRequest>({
    resourceType: 'MedicationRequest',
    status: 'active',
    intent: 'order',
    medicationCodeableConcept: { text: opts.medication },
    subject: opts.patient,
    encounter: opts.encounter,
    authoredOn: new Date().toISOString(),
    dosageInstruction: [{ text: opts.dosage }],
    dispenseRequest:
      opts.quantity != null
        ? { quantity: { value: opts.quantity, unit: 'viên' } }
        : undefined,
    meta: waitPay
      ? withWaitingPaymentTag({ accounts: [opts.site.organizationRef] })
      : { accounts: [opts.site.organizationRef] },
  });

  if (waitPay && mr.id) {
    await medplum.createResource<ChargeItem>({
      resourceType: 'ChargeItem',
      status: 'billable',
      code: mr.medicationCodeableConcept || { text: opts.medication },
      subject: opts.patient,
      context: opts.encounter,
      occurrenceDateTime: new Date().toISOString(),
      quantity: { value: qty },
      priceOverride: {
        value:
          (opts.unitPriceVnd ??
            priceByLabel(opts.medication) ??
            3000) * qty,
        currency: 'VND',
      },
      supportingInformation: [{ reference: `MedicationRequest/${mr.id}` }],
      meta: { accounts: [opts.site.organizationRef] },
    });
  }

  return mr;
}
