import type { MedplumClient } from '@medplum/core';
import type { Encounter, Observation, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

const LOINC = 'http://loinc.org';

export type VitalsInput = {
  pulse?: number;
  temperature?: number;
  systolic?: number;
  diastolic?: number;
  respiratoryRate?: number;
  heightCm?: number;
  weightKg?: number;
  spo2?: number;
};

type VitalDef = {
  key: keyof VitalsInput;
  code: string;
  display: string;
  unit: string;
  system?: string;
};

const DEFS: VitalDef[] = [
  { key: 'pulse', code: '8867-4', display: 'Heart rate', unit: '/min' },
  { key: 'temperature', code: '8310-5', display: 'Body temperature', unit: 'Cel' },
  { key: 'respiratoryRate', code: '9279-1', display: 'Respiratory rate', unit: '/min' },
  { key: 'heightCm', code: '8302-2', display: 'Body height', unit: 'cm' },
  { key: 'weightKg', code: '29463-7', display: 'Body weight', unit: 'kg' },
  { key: 'spo2', code: '2708-6', display: 'Oxygen saturation', unit: '%' },
];

export async function saveVitals(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter: Reference<Encounter> | { reference: string };
    vitals: VitalsInput;
  }
): Promise<Observation[]> {
  const created: Observation[] = [];
  const now = new Date().toISOString();

  for (const def of DEFS) {
    const value = opts.vitals[def.key];
    if (value == null || Number.isNaN(value)) continue;
    const obs = await medplum.createResource<Observation>({
      resourceType: 'Observation',
      status: 'final',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/observation-category',
              code: 'vital-signs',
            },
          ],
        },
      ],
      code: {
        coding: [{ system: LOINC, code: def.code, display: def.display }],
        text: def.display,
      },
      subject: opts.patient as Reference<Patient>,
      encounter: opts.encounter as Reference<Encounter>,
      effectiveDateTime: now,
      valueQuantity: { value, unit: def.unit, system: 'http://unitsofmeasure.org', code: def.unit },
      meta: { accounts: [opts.site.organizationRef] },
    });
    created.push(obs);
  }

  if (opts.vitals.systolic != null && opts.vitals.diastolic != null) {
    const bp = await medplum.createResource<Observation>({
      resourceType: 'Observation',
      status: 'final',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/observation-category',
              code: 'vital-signs',
            },
          ],
        },
      ],
      code: {
        coding: [{ system: LOINC, code: '85354-9', display: 'Blood pressure panel' }],
        text: 'Blood pressure',
      },
      subject: opts.patient as Reference<Patient>,
      encounter: opts.encounter as Reference<Encounter>,
      effectiveDateTime: now,
      component: [
        {
          code: { coding: [{ system: LOINC, code: '8480-6', display: 'Systolic' }] },
          valueQuantity: {
            value: opts.vitals.systolic,
            unit: 'mmHg',
            system: 'http://unitsofmeasure.org',
            code: 'mm[Hg]',
          },
        },
        {
          code: { coding: [{ system: LOINC, code: '8462-4', display: 'Diastolic' }] },
          valueQuantity: {
            value: opts.vitals.diastolic,
            unit: 'mmHg',
            system: 'http://unitsofmeasure.org',
            code: 'mm[Hg]',
          },
        },
      ],
      meta: { accounts: [opts.site.organizationRef] },
    });
    created.push(bp);
  }

  return created;
}

/** Đọc sinh hiệu gần nhất của Encounter (để prefill phòng khám sau tiếp đón). */
export async function loadVitalsForEncounter(
  medplum: MedplumClient,
  encounterId: string,
  organizationId: string
): Promise<VitalsInput> {
  const list = await medplum.searchResources('Observation', {
    encounter: `Encounter/${encounterId}`,
    category: 'vital-signs',
    _compartment: `Organization/${organizationId}`,
    _sort: '-date',
    _count: 30,
  });

  const out: VitalsInput = {};
  for (const obs of list) {
    const code = obs.code?.coding?.find((c) => c.system === LOINC)?.code;
    const v = obs.valueQuantity?.value;
    if (code === '8867-4' && v != null && out.pulse == null) out.pulse = v;
    if (code === '8310-5' && v != null && out.temperature == null) out.temperature = v;
    if (code === '9279-1' && v != null && out.respiratoryRate == null) out.respiratoryRate = v;
    if (code === '8302-2' && v != null && out.heightCm == null) out.heightCm = v;
    if (code === '29463-7' && v != null && out.weightKg == null) out.weightKg = v;
    if (code === '2708-6' && v != null && out.spo2 == null) out.spo2 = v;
    if (code === '85354-9' && out.systolic == null) {
      for (const c of obs.component || []) {
        const cc = c.code?.coding?.find((x) => x.system === LOINC)?.code;
        if (cc === '8480-6' && c.valueQuantity?.value != null) out.systolic = c.valueQuantity.value;
        if (cc === '8462-4' && c.valueQuantity?.value != null) out.diastolic = c.valueQuantity.value;
      }
    }
  }
  return out;
}

export function vitalsToFormStrings(v: VitalsInput): {
  pulse: string;
  temp: string;
  sys: string;
  dia: string;
  rr: string;
  height: string;
  weight: string;
  spo2: string;
} {
  const s = (n?: number): string => (n != null && !Number.isNaN(n) ? String(n) : '');
  return {
    pulse: s(v.pulse),
    temp: s(v.temperature),
    sys: s(v.systolic),
    dia: s(v.diastolic),
    rr: s(v.respiratoryRate),
    height: s(v.heightCm),
    weight: s(v.weightKg),
    spo2: s(v.spo2),
  };
}
