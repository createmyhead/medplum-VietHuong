import type { MedplumClient } from '@medplum/core';
import type { Condition, Encounter, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const TNTT_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/tntt';

export type TnttLoai = 'tn-gt' | 'tn-ld' | 'tn-khac' | 'bao-luc' | 'tu-tu';

export const TNTT_LOAI: { value: TnttLoai; label: string }[] = [
  { value: 'tn-gt', label: 'TN giao thông' },
  { value: 'tn-ld', label: 'TN lao động' },
  { value: 'tn-khac', label: 'TN khác' },
  { value: 'bao-luc', label: 'Bạo lực' },
  { value: 'tu-tu', label: 'Tự tử / cố ý' },
];

/** Ghi nhận TNTT (KB_ThongTinTNTT / His_DMTNTT) — Condition. */
export async function recordTntt(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter?: Reference<Encounter> | { reference: string };
    loai: TnttLoai;
    moTa?: string;
    ngay?: string;
  }
): Promise<Condition> {
  const label = TNTT_LOAI.find((l) => l.value === opts.loai)?.label || opts.loai;
  return medplum.createResource<Condition>({
    resourceType: 'Condition',
    clinicalStatus: {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
          code: 'active',
        },
      ],
    },
    category: [
      {
        coding: [{ system: TNTT_SYSTEM, code: 'tntt', display: 'TNTT' }],
        text: 'Tai nạn thương tích',
      },
    ],
    code: {
      coding: [{ system: TNTT_SYSTEM, code: opts.loai, display: label }],
      text: opts.moTa?.trim() || label,
    },
    subject: opts.patient,
    encounter: opts.encounter,
    onsetDateTime: opts.ngay || new Date().toISOString(),
    recordedDate: new Date().toISOString(),
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: TNTT_SYSTEM, code: opts.loai, display: label }],
    },
  });
}

export async function listTntt(
  medplum: MedplumClient,
  site: ActiveSite,
  opts?: { day?: string }
): Promise<Condition[]> {
  if (!site.organizationId) return [];
  const list = await medplum.searchResources('Condition', {
    category: `${TNTT_SYSTEM}|tntt`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-recorded-date',
    _count: 100,
  });
  if (!opts?.day) return list;
  return list.filter((c) => (c.onsetDateTime || c.recordedDate || '').slice(0, 10) === opts.day);
}
