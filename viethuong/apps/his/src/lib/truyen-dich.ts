import type { MedplumClient } from '@medplum/core';
import type {
  Encounter,
  MedicationAdministration,
  Patient,
  Reference,
} from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const TRUYEN_DICH_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/truyen-dich';

/** Ghi buổi truyền dịch (KB_TruyenDich / KB_ThucHienTruyenDich). */
export async function recordTruyenDich(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter: Reference<Encounter> | { reference: string };
    dungDich: string;
    theTichMl?: number;
    tocDo?: string;
    started?: string;
    note?: string;
  }
): Promise<MedicationAdministration> {
  const name = opts.dungDich.trim();
  if (!name) throw new Error('Nhập dung dịch');
  const started = opts.started || new Date().toISOString();
  return medplum.createResource<MedicationAdministration>({
    resourceType: 'MedicationAdministration',
    status: 'in-progress',
    medicationCodeableConcept: { text: name },
    subject: opts.patient,
    context: opts.encounter,
    effectiveDateTime: started,
    dosage: {
      text: [opts.tocDo, opts.theTichMl != null ? `${opts.theTichMl} ml` : '']
        .filter(Boolean)
        .join(' · '),
      dose:
        opts.theTichMl != null
          ? { value: opts.theTichMl, unit: 'ml', system: 'http://unitsofmeasure.org', code: 'mL' }
          : undefined,
    },
    note: opts.note?.trim() ? [{ text: opts.note.trim() }] : undefined,
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: TRUYEN_DICH_SYSTEM, code: 'truyen-dich', display: 'Truyền dịch' }],
    },
  });
}

export async function completeTruyenDich(
  medplum: MedplumClient,
  admin: MedicationAdministration
): Promise<MedicationAdministration> {
  return medplum.updateResource({
    ...admin,
    status: 'completed',
    effectivePeriod: {
      start: admin.effectiveDateTime || admin.effectivePeriod?.start,
      end: new Date().toISOString(),
    },
  });
}

export async function listTruyenDich(
  medplum: MedplumClient,
  encounterId: string,
  organizationId: string
): Promise<MedicationAdministration[]> {
  return medplum.searchResources('MedicationAdministration', {
    context: `Encounter/${encounterId}`,
    _compartment: `Organization/${organizationId}`,
    _sort: '-effective-time',
    _count: 40,
  });
}
