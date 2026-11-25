import type { MedplumClient } from '@medplum/core';
import type {
  Encounter,
  Patient,
  Questionnaire,
  QuestionnaireResponse,
  Reference,
} from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export type SpecialtyCode = 'MAT' | 'RHM' | 'TMH';

export const SPECIALTY_OPTIONS: { value: SpecialtyCode; label: string; winsoft: string }[] = [
  { value: 'MAT', label: 'Mắt', winsoft: 'HoSoNgoaiTru_MAT' },
  { value: 'RHM', label: 'Răng–Hàm–Mặt', winsoft: 'HoSoNgoaiTru_RHM' },
  { value: 'TMH', label: 'Tai–Mũi–Họng', winsoft: 'HoSoNgoaiTru_TMH' },
];

export const SPECIALTY_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/chuyen-khoa';

const Q_URL: Record<SpecialtyCode, string> = {
  MAT: 'https://viethuong.vn/fhir/Questionnaire/hsnt-mat',
  RHM: 'https://viethuong.vn/fhir/Questionnaire/hsnt-rhm',
  TMH: 'https://viethuong.vn/fhir/Questionnaire/hsnt-tmh',
};

const ITEMS: Record<SpecialtyCode, { linkId: string; text: string }[]> = {
  MAT: [
    { linkId: 'mat.thi-luc-mp', text: 'Thị lực MP' },
    { linkId: 'mat.thi-luc-mt', text: 'Thị lực MT' },
    { linkId: 'mat.nhan-ap-mp', text: 'Nhãn áp MP' },
    { linkId: 'mat.nhan-ap-mt', text: 'Nhãn áp MT' },
    { linkId: 'mat.benh', text: 'Bệnh về mắt' },
    { linkId: 'mat.ket-luan', text: 'Kết luận / hướng xử trí' },
  ],
  RHM: [
    { linkId: 'rhm.ham-tren', text: 'Hàm trên' },
    { linkId: 'rhm.ham-duoi', text: 'Hàm dưới' },
    { linkId: 'rhm.nhe', text: 'Nướu / niêm mạc' },
    { linkId: 'rhm.benh', text: 'Bệnh RHM' },
    { linkId: 'rhm.ket-luan', text: 'Kết luận' },
  ],
  TMH: [
    { linkId: 'tmh.tai', text: 'Tai' },
    { linkId: 'tmh.mui', text: 'Mũi' },
    { linkId: 'tmh.hong', text: 'Họng' },
    { linkId: 'tmh.benh', text: 'Bệnh TMH' },
    { linkId: 'tmh.ket-luan', text: 'Kết luận' },
  ],
};

export type SpecialtyAnswers = Record<string, string>;

export function specialtyItems(code: SpecialtyCode): { linkId: string; text: string }[] {
  return ITEMS[code];
}

async function ensureQuestionnaire(
  medplum: MedplumClient,
  code: SpecialtyCode
): Promise<Questionnaire> {
  const url = Q_URL[code];
  const existing = await medplum.searchOne('Questionnaire', { url });
  if (existing) return existing;
  const opt = SPECIALTY_OPTIONS.find((o) => o.value === code)!;
  return medplum.createResource<Questionnaire>({
    resourceType: 'Questionnaire',
    status: 'active',
    url,
    name: `Hsnt${code}`,
    title: `Hồ sơ ngoại trú ${opt.label}`,
    item: ITEMS[code].map((i) => ({ linkId: i.linkId, text: i.text, type: 'string' })),
  });
}

export async function loadSpecialtyPhieu(
  medplum: MedplumClient,
  encounterId: string,
  code: SpecialtyCode
): Promise<QuestionnaireResponse | undefined> {
  return medplum.searchOne('QuestionnaireResponse', {
    questionnaire: Q_URL[code],
    encounter: `Encounter/${encounterId}`,
  });
}

export function answersFromSpecialtyQr(qr?: QuestionnaireResponse): SpecialtyAnswers {
  const out: SpecialtyAnswers = {};
  for (const item of qr?.item || []) {
    if (item.linkId) out[item.linkId] = item.answer?.[0]?.valueString || '';
  }
  return out;
}

export async function saveSpecialtyPhieu(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter: Reference<Encounter> | { reference: string };
    specialty: SpecialtyCode;
    answers: SpecialtyAnswers;
    existing?: QuestionnaireResponse;
  }
): Promise<QuestionnaireResponse> {
  const q = await ensureQuestionnaire(medplum, opts.specialty);
  const items = ITEMS[opts.specialty].map((i) => ({
    linkId: i.linkId,
    text: i.text,
    answer: opts.answers[i.linkId]
      ? [{ valueString: opts.answers[i.linkId] }]
      : undefined,
  }));
  const body: QuestionnaireResponse = {
    resourceType: 'QuestionnaireResponse',
    status: 'completed',
    questionnaire: q.url,
    subject: opts.patient,
    encounter: opts.encounter,
    authored: new Date().toISOString(),
    item: items,
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: SPECIALTY_SYSTEM, code: opts.specialty }],
    },
  };
  if (opts.existing?.id) {
    return medplum.updateResource({ ...opts.existing, ...body, id: opts.existing.id });
  }
  return medplum.createResource(body);
}

/** Gắn / đổi chuyên khoa trên Encounter (His_KB_ChuyenKhoaKB). */
export async function setEncounterSpecialty(
  medplum: MedplumClient,
  encounter: Encounter,
  specialty: SpecialtyCode | null
): Promise<Encounter> {
  const types = (encounter.type || []).filter(
    (t) => !t.coding?.some((c) => c.system === SPECIALTY_SYSTEM)
  );
  if (specialty) {
    const label = SPECIALTY_OPTIONS.find((o) => o.value === specialty)?.label || specialty;
    types.push({
      coding: [{ system: SPECIALTY_SYSTEM, code: specialty, display: label }],
      text: label,
    });
  }
  const tags = (encounter.meta?.tag || []).filter((t) => t.system !== SPECIALTY_SYSTEM);
  if (specialty) {
    tags.push({
      system: SPECIALTY_SYSTEM,
      code: specialty,
      display: SPECIALTY_OPTIONS.find((o) => o.value === specialty)?.label,
    });
  }
  return medplum.updateResource<Encounter>({
    ...encounter,
    type: types.length ? types : undefined,
    meta: { ...encounter.meta, tag: tags.length ? tags : encounter.meta?.tag },
  });
}

export function specialtyFromEncounter(enc?: Encounter): SpecialtyCode | undefined {
  const code =
    enc?.meta?.tag?.find((t) => t.system === SPECIALTY_SYSTEM)?.code ||
    enc?.type
      ?.find((t) => t.coding?.some((c) => c.system === SPECIALTY_SYSTEM))
      ?.coding?.find((c) => c.system === SPECIALTY_SYSTEM)?.code;
  if (code === 'MAT' || code === 'RHM' || code === 'TMH') return code;
  return undefined;
}
