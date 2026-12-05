import type { MedplumClient } from '@medplum/core';
import type { Immunization, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const TIEM_CHUNG_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/tiem-chung';
/** Ngày hẹn mũi tiếp theo (frmKB_TKeDanhSachHenTiemChung — AppointmentDate) */
export const HEN_MUI_TIEP_EXT = 'https://viethuong.vn/fhir/StructureDefinition/hen-mui-tiep';
export const henMuiTiep = (i: Immunization): string | undefined => i.extension?.find((e) => e.url === HEN_MUI_TIEP_EXT)?.valueDate;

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
    /** Mũi thứ (DoseNoName) */
    doseNumber?: string;
    /** Ngày hẹn mũi tiếp theo YYYY-MM-DD */
    nextDate?: string;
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
  if (opts.nextDate && opts.nextDate <= (opts.occurrence || new Date().toISOString()).slice(0, 10)) throw new Error('Ngày hẹn mũi tiếp phải sau ngày tiêm');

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
    protocolApplied: opts.doseNumber ? [{ doseNumberString: opts.doseNumber }] : undefined,
    extension: opts.nextDate ? [{ url: HEN_MUI_TIEP_EXT, valueDate: opts.nextDate }] : undefined,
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
