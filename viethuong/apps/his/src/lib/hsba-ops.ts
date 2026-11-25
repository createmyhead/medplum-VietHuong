import type { MedplumClient } from '@medplum/core';
import type { Condition, Encounter, Patient } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

/** WinSoft KB_Huy_DongHS_DKKham — mở lại Encounter finished → in-progress. */
export async function reopenEncounter(
  medplum: MedplumClient,
  site: ActiveSite,
  encounter: Encounter
): Promise<Encounter> {
  if (encounter.status !== 'finished' && encounter.status !== 'cancelled') {
    throw new Error('Chỉ mở lại hồ sơ finished/cancelled');
  }
  return medplum.updateResource({
    ...encounter,
    status: 'in-progress',
    meta: {
      ...encounter.meta,
      ...siteMeta(site),
      tag: [
        ...(encounter.meta?.tag || []).filter(
          (t) => t.system !== 'https://viethuong.vn/fhir/CodeSystem/hsba-op'
        ),
        {
          system: 'https://viethuong.vn/fhir/CodeSystem/hsba-op',
          code: 'reopened',
          display: 'Hủy đóng HS (KB_Huy_DongHS_DKKham)',
        },
      ],
    },
  });
}

/** WinSoft KB_Huy_HoSoDKKB — huỷ đăng ký (cancelled). */
export async function cancelEncounterReg(
  medplum: MedplumClient,
  site: ActiveSite,
  encounter: Encounter,
  reason: string
): Promise<Encounter> {
  if (!reason.trim()) throw new Error('Nhập lý do hủy');
  return medplum.updateResource({
    ...encounter,
    status: 'cancelled',
    reasonCode: [
      ...(encounter.reasonCode || []),
      { text: `Hủy ĐKKB: ${reason.trim()}` },
    ],
    meta: {
      ...encounter.meta,
      ...siteMeta(site),
      tag: [
        {
          system: 'https://viethuong.vn/fhir/CodeSystem/hsba-op',
          code: 'cancelled-reg',
          display: 'Hủy hồ sơ ĐKKB',
        },
      ],
    },
  });
}

/** WinSoft KB_TomTatHSSKCaNhan — tóm tắt ICD + số đợt khám. */
export async function tomTatHssk(
  medplum: MedplumClient,
  site: ActiveSite,
  patient: Patient
): Promise<{
  encounters: number;
  conditions: { code: string; display: string; date?: string }[];
  patientName: string;
}> {
  if (!patient.id || !site.organizationId) {
    return { encounters: 0, conditions: [], patientName: '' };
  }
  const [encs, conds] = await Promise.all([
    medplum.searchResources('Encounter', {
      subject: `Patient/${patient.id}`,
      _compartment: `Organization/${site.organizationId}`,
      _count: 50,
    }),
    medplum.searchResources('Condition', {
      subject: `Patient/${patient.id}`,
      _compartment: `Organization/${site.organizationId}`,
      _count: 50,
      _sort: '-recorded-date',
    }),
  ]);
  return {
    encounters: encs.length,
    patientName:
      patient.name?.[0]?.text ||
      [patient.name?.[0]?.given?.join(' '), patient.name?.[0]?.family].filter(Boolean).join(' ') ||
      patient.id,
    conditions: (conds as Condition[]).map((c) => ({
      code: c.code?.coding?.[0]?.code || '',
      display: c.code?.coding?.[0]?.display || c.code?.text || '',
      date: (c.recordedDate || '').slice(0, 10),
    })),
  };
}
