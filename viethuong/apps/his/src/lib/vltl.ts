import type { MedplumClient } from '@medplum/core';
import type { CarePlan, Encounter, Patient, Procedure, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const VLTL_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/vltl-yhct';

export type LieuTrinhLoai = 'vltl' | 'yhct';

export async function createLieuTrinh(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    encounter: Encounter;
    loai: LieuTrinhLoai;
    title: string;
    soBuoi: number;
    moTa?: string;
    huyet?: string;
  }
): Promise<CarePlan> {
  if (!opts.encounter.subject?.reference) throw new Error('Encounter thiếu BN');
  if (!(opts.soBuoi > 0)) throw new Error('Số buổi phải > 0');

  return medplum.createResource<CarePlan>({
    resourceType: 'CarePlan',
    status: 'active',
    intent: 'plan',
    title: opts.title.trim(),
    description: opts.moTa,
    subject: opts.encounter.subject as Reference<Patient>,
    encounter: { reference: `Encounter/${opts.encounter.id}` },
    created: new Date().toISOString(),
    category: [
      {
        coding: [
          {
            system: VLTL_SYSTEM,
            code: opts.loai,
            display: opts.loai === 'vltl' ? 'VLTL/PHCN' : 'YHCT',
          },
        ],
        text: opts.loai === 'vltl' ? 'VLTL/PHCN' : 'YHCT',
      },
    ],
    activity: Array.from({ length: opts.soBuoi }, (_, i) => ({
      detail: {
        status: 'scheduled',
        description: `Buổi ${i + 1}${opts.huyet ? ` · huyệt: ${opts.huyet}` : ''}`,
        scheduledTiming: { code: { text: `Buổi ${i + 1}/${opts.soBuoi}` } },
      },
    })),
    note: opts.huyet ? [{ text: `Phác đồ huyệt: ${opts.huyet}` }] : undefined,
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: VLTL_SYSTEM, code: opts.loai }],
    },
  });
}

export async function recordBuoiDieuTri(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    carePlan: CarePlan;
    buoiIndex: number;
    ktvDisplay: string;
    thoiGian?: string;
    vung?: string;
    cuongDo?: string;
    thongSo?: string;
    ghiChu?: string;
  }
): Promise<Procedure> {
  if (!opts.carePlan.subject?.reference) throw new Error('CarePlan thiếu BN');
  const loai =
    opts.carePlan.category?.[0]?.coding?.find((c) => c.system === VLTL_SYSTEM)?.code || 'vltl';

  const procedure = await medplum.createResource<Procedure>({
    resourceType: 'Procedure',
    status: 'completed',
    basedOn: [{ reference: `CarePlan/${opts.carePlan.id}` }],
    category: {
      coding: [{ system: VLTL_SYSTEM, code: loai }],
      text: loai === 'yhct' ? 'YHCT buổi' : 'VLTL buổi',
    },
    code: { text: `Buổi ${opts.buoiIndex + 1} — ${opts.carePlan.title || loai}` },
    subject: opts.carePlan.subject as Reference<Patient>,
    encounter: opts.carePlan.encounter,
    performedDateTime: opts.thoiGian || new Date().toISOString(),
    bodySite: opts.vung ? [{ text: opts.vung }] : undefined,
    performer: [{ actor: { display: opts.ktvDisplay }, function: { text: 'KTV' } }],
    note: [
      ...(opts.cuongDo ? [{ text: `Cường độ: ${opts.cuongDo}` }] : []),
      ...(opts.thongSo ? [{ text: `Thông số: ${opts.thongSo}` }] : []),
      ...(opts.ghiChu ? [{ text: opts.ghiChu }] : []),
    ],
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: VLTL_SYSTEM, code: 'session' }],
    },
  });

  const activities = [...(opts.carePlan.activity || [])];
  if (activities[opts.buoiIndex]?.detail) {
    activities[opts.buoiIndex] = {
      ...activities[opts.buoiIndex],
      detail: {
        ...activities[opts.buoiIndex].detail,
        status: 'completed',
      },
      reference: { reference: `Procedure/${procedure.id}` },
    };
  }
  const allDone = activities.every((a) => a.detail?.status === 'completed');
  await medplum.updateResource<CarePlan>({
    ...opts.carePlan,
    status: allDone ? 'completed' : 'active',
    activity: activities,
  });

  return procedure;
}

export async function listLieuTrinh(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<CarePlan[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('CarePlan', {
    category: `${VLTL_SYSTEM}|`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-_lastUpdated',
    _count: 30,
  });
}
