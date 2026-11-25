import type { MedplumClient } from '@medplum/core';
import type { Immunization, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const TIEM_CHUNG_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/tiem-chung';

export async function recordImmunization(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Patient | Reference<Patient>;
    vaccineName: string;
    lotNumber?: string;
    siteBody?: string;
    performer?: string;
    occurrence?: string;
    encounterId?: string;
    note?: string;
  }
): Promise<Immunization> {
  const subject =
    'resourceType' in opts.patient
      ? ({
          reference: `Patient/${opts.patient.id}`,
          display: opts.patient.name?.[0]?.text,
        } as Reference<Patient>)
      : opts.patient;

  if (!opts.vaccineName.trim()) throw new Error('Nhập tên vaccine');

  return medplum.createResource<Immunization>({
    resourceType: 'Immunization',
    status: 'completed',
    vaccineCode: { text: opts.vaccineName.trim() },
    patient: subject,
    occurrenceDateTime: opts.occurrence || new Date().toISOString(),
    lotNumber: opts.lotNumber,
    site: opts.siteBody ? { text: opts.siteBody } : undefined,
    performer: opts.performer
      ? [{ actor: { display: opts.performer }, function: { text: 'Người tiêm' } }]
      : undefined,
    encounter: opts.encounterId ? { reference: `Encounter/${opts.encounterId}` } : undefined,
    note: opts.note ? [{ text: opts.note }] : undefined,
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: TIEM_CHUNG_SYSTEM, code: 'recorded' }],
    },
  });
}

export async function listImmunizations(
  medplum: MedplumClient,
  site: ActiveSite,
  patientId?: string
): Promise<Immunization[]> {
  if (!site.organizationId) return [];
  const params: Record<string, string | number> = {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: 40,
  };
  if (patientId) params.patient = `Patient/${patientId}`;
  return medplum.searchResources('Immunization', params);
}
