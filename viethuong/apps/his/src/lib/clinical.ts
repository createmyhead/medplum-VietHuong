import type { MedplumClient } from '@medplum/core';
import type {
  AllergyIntolerance,
  Condition,
  DiagnosticReport,
  Encounter,
  Location,
  MedicationRequest,
  Observation,
  Patient,
  Reference,
} from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

/** ICD-10 thường gặp ngoại trú (placeholder — không bịa mã lạ; xác minh lâm sàng). */
export const COMMON_ICD10: { code: string; display: string }[] = [
  { code: 'J06.9', display: 'Nhiễm trùng đường hô hấp trên cấp, không xác định' },
  { code: 'J02.9', display: 'Viêm họng cấp, không xác định' },
  { code: 'A09', display: 'Tiêu chảy và viêm dạ dày-ruột do nguyên nhân nhiễm trùng giả định' },
  { code: 'K29.7', display: 'Viêm dạ dày, không xác định' },
  { code: 'M79.3', display: 'Đau nhức' },
  { code: 'I10', display: 'Tăng huyết áp nguyên phát (vô căn)' },
  { code: 'E11.9', display: 'Đái tháo đường không phụ thuộc insulin, không biến chứng' },
  { code: 'J45.9', display: 'Hen, không xác định' },
  { code: 'N39.0', display: 'Nhiễm trùng đường tiết niệu, vị trí không xác định' },
  { code: 'L30.9', display: 'Viêm da, không xác định' },
];

export function icdSelectData(): { value: string; label: string }[] {
  return COMMON_ICD10.map((i) => ({ value: i.code, label: `${i.code} — ${i.display}` }));
}

export async function setEncounterStatus(
  medplum: MedplumClient,
  encounter: Encounter,
  status: Encounter['status']
): Promise<Encounter> {
  const period = { ...encounter.period };
  if (status === 'arrived' && !period.start) {
    period.start = new Date().toISOString();
  }
  if (status === 'finished' || status === 'cancelled') {
    period.end = new Date().toISOString();
  }
  return medplum.updateResource<Encounter>({
    ...encounter,
    status,
    period,
    meta: { ...encounter.meta, accounts: encounter.meta?.accounts },
  });
}

export async function listPatientAllergies(
  medplum: MedplumClient,
  patientRef: string
): Promise<AllergyIntolerance[]> {
  return medplum.searchResources('AllergyIntolerance', {
    patient: patientRef,
    'clinical-status': 'active',
    _count: 50,
  });
}

export async function addAllergy(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient>;
    substance: string;
    criticality?: 'low' | 'high' | 'unable-to-assess';
    note?: string;
  }
): Promise<AllergyIntolerance> {
  return medplum.createResource<AllergyIntolerance>({
    resourceType: 'AllergyIntolerance',
    clinicalStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical',
          code: 'active',
        },
      ],
    },
    verificationStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/allergyintolerance-verification',
          code: 'confirmed',
        },
      ],
    },
    type: 'allergy',
    category: ['medication'],
    criticality: opts.criticality || 'unable-to-assess',
    code: { text: opts.substance },
    patient: opts.patient,
    recordedDate: new Date().toISOString(),
    note: opts.note ? [{ text: opts.note }] : undefined,
    meta: siteMeta(opts.site),
  });
}

export type VisitHistory = {
  encounters: Encounter[];
  conditions: Condition[];
  reports: DiagnosticReport[];
  meds: MedicationRequest[];
  vitals: Observation[];
};

/** His_ChanDoan — Condition gắn Encounter hiện tại */
export async function listEncounterConditions(
  medplum: MedplumClient,
  encounterId: string,
  organizationId?: string
): Promise<Condition[]> {
  return medplum.searchResources('Condition', {
    encounter: `Encounter/${encounterId}`,
    ...(organizationId ? { _compartment: `Organization/${organizationId}` } : {}),
    _count: 20,
  });
}

/** His_KB_ChuyenPhongThucHien — đổi Location trên Encounter */
export async function transferEncounterLocation(
  medplum: MedplumClient,
  encounter: Encounter,
  location: Location
): Promise<Encounter> {
  if (!location.id) throw new Error('Thiếu Location');
  return medplum.updateResource<Encounter>({
    ...encounter,
    location: [
      {
        location: { reference: `Location/${location.id}`, display: location.name },
        status: 'active',
      },
    ],
    meta: { ...encounter.meta, accounts: encounter.meta?.accounts },
  });
}

export async function loadVisitHistory(
  medplum: MedplumClient,
  opts: { patientRef: string; site: ActiveSite; excludeEncounterId?: string }
): Promise<VisitHistory> {
  const compartment = opts.site.organizationId
    ? { _compartment: `Organization/${opts.site.organizationId}` }
    : {};
  const [encounters, conditions, reports, meds, vitals] = await Promise.all([
    medplum.searchResources('Encounter', {
      subject: opts.patientRef,
      ...compartment,
      _sort: '-date',
      _count: 10,
    }),
    medplum.searchResources('Condition', {
      subject: opts.patientRef,
      ...compartment,
      _sort: '-recorded-date',
      _count: 10,
    }),
    medplum.searchResources('DiagnosticReport', {
      subject: opts.patientRef,
      ...compartment,
      _sort: '-issued',
      _count: 10,
    }),
    medplum.searchResources('MedicationRequest', {
      subject: opts.patientRef,
      ...compartment,
      _sort: '-authoredon',
      _count: 10,
    }),
    medplum.searchResources('Observation', {
      subject: opts.patientRef,
      category: 'vital-signs',
      ...compartment,
      _sort: '-date',
      _count: 10,
    }),
  ]);
  return {
    encounters: encounters.filter((e) => e.id !== opts.excludeEncounterId),
    conditions,
    reports,
    meds,
    vitals,
  };
}
