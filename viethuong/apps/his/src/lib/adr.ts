import type { MedplumClient } from '@medplum/core';
import type { AdverseEvent, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const ADR_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/adr';

export async function reportAdr(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Patient | Reference<Patient>;
    /** Thuốc / vaccine nghi ngờ */
    suspected: string;
    moTa: string;
    seriousness?: 'non-serious' | 'serious';
    recorded?: string;
  }
): Promise<AdverseEvent> {
  const subject =
    'resourceType' in opts.patient
      ? ({
          reference: `Patient/${opts.patient.id}`,
          display: opts.patient.name?.[0]?.text,
        } as Reference<Patient>)
      : opts.patient;

  if (!opts.suspected.trim() || !opts.moTa.trim()) {
    throw new Error('Nhập thuốc/vaccine nghi ngờ và mô tả phản ứng');
  }

  return medplum.createResource<AdverseEvent>({
    resourceType: 'AdverseEvent',
    actuality: 'actual',
    category: [{ coding: [{ system: ADR_SYSTEM, code: 'medication', display: 'Thuốc/vaccine' }] }],
    event: { text: opts.moTa.trim() },
    subject,
    date: opts.recorded || new Date().toISOString(),
    seriousness:
      opts.seriousness === 'serious'
        ? { coding: [{ code: 'serious', display: 'Nghiêm trọng' }], text: 'Nghiêm trọng' }
        : { text: 'Không nghiêm trọng' },
    suspectEntity: [
      {
        instance: { display: opts.suspected.trim() },
      },
    ],
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: ADR_SYSTEM, code: 'reported-stub', display: 'ADR stub' }],
    },
  });
}

export async function listAdr(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<AdverseEvent[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('AdverseEvent', {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: 40,
  });
}
