import type { MedplumClient } from '@medplum/core';
import type { Encounter, Patient, Procedure, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const PTTT_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/pttt';
export const PTTT_ROLE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/pttt-ekip-role';

export type PtttEkipMember = {
  role: 'phau-thuat-vien' | 'phu' | 'gay-me' | 'dung-cu' | 'khac';
  display: string;
  practitionerId?: string;
};

export type PtttInput = {
  site: ActiveSite;
  encounter: Encounter;
  tenThuThuat: string;
  maDichVu?: string;
  started: string;
  ended?: string;
  phuongPhap?: string;
  tuongTrinh?: string;
  bodySite?: string;
  ekip: PtttEkipMember[];
};

const ROLE_DISPLAY: Record<PtttEkipMember['role'], string> = {
  'phau-thuat-vien': 'Phẫu thuật viên',
  phu: 'Phụ mổ',
  'gay-me': 'Gây mê',
  'dung-cu': 'Dụng cụ',
  khac: 'Khác',
};

export async function createPtttProcedure(
  medplum: MedplumClient,
  input: PtttInput
): Promise<Procedure> {
  if (!input.encounter.subject?.reference) {
    throw new Error('Encounter thiếu bệnh nhân');
  }
  if (!input.tenThuThuat.trim()) throw new Error('Nhập tên thủ thuật / PTTT');
  if (!input.ekip.length) throw new Error('Cần ít nhất 1 thành viên ekip');

  return medplum.createResource<Procedure>({
    resourceType: 'Procedure',
    status: 'completed',
    category: {
      coding: [{ system: PTTT_SYSTEM, code: 'pttt', display: 'PTTT' }],
      text: 'Phẫu thuật / thủ thuật',
    },
    code: {
      coding: input.maDichVu
        ? [{ system: PTTT_SYSTEM, code: input.maDichVu, display: input.tenThuThuat }]
        : undefined,
      text: input.tenThuThuat.trim(),
    },
    subject: input.encounter.subject as Reference<Patient>,
    encounter: { reference: `Encounter/${input.encounter.id}` },
    performedPeriod: {
      start: input.started,
      end: input.ended || new Date().toISOString(),
    },
    bodySite: input.bodySite ? [{ text: input.bodySite }] : undefined,
    performer: input.ekip.map((m) => ({
      function: {
        coding: [{ system: PTTT_ROLE_SYSTEM, code: m.role, display: ROLE_DISPLAY[m.role] }],
        text: ROLE_DISPLAY[m.role],
      },
      actor: m.practitionerId
        ? { reference: `Practitioner/${m.practitionerId}`, display: m.display }
        : { display: m.display },
    })),
    note: [
      ...(input.phuongPhap ? [{ text: `Phương pháp: ${input.phuongPhap}` }] : []),
      ...(input.tuongTrinh ? [{ text: input.tuongTrinh }] : []),
    ],
    meta: {
      ...siteMeta(input.site),
      tag: [{ system: PTTT_SYSTEM, code: 'recorded', display: 'Đã ghi nhận PTTT' }],
    },
  });
}

export async function listPtttProcedures(
  medplum: MedplumClient,
  site: ActiveSite,
  encounterId?: string
): Promise<Procedure[]> {
  if (!site.organizationId) return [];
  const params: Record<string, string | number> = {
    category: `${PTTT_SYSTEM}|pttt`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: 40,
  };
  if (encounterId) params.encounter = `Encounter/${encounterId}`;
  return medplum.searchResources('Procedure', params);
}
