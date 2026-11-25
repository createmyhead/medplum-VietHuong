import { siteMeta } from './site-meta';
/**
 * Lát cắt phiếu KSK (mẫu 03 trọng tâm) — lưu QuestionnaireResponse.
 * Đủ trường BYT sẽ bổ sung dần theo từng mẫu.
 */
import type { MedplumClient } from '@medplum/core';
import type {
  Encounter,
  Patient,
  Questionnaire,
  QuestionnaireResponse,
  Reference,
} from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

export const KSK_QUESTIONNAIRE_URL = 'https://viethuong.vn/fhir/Questionnaire/ksk-mau-03';

/** LinkIds ổn định cho mẫu 03 (phần khám chính). */
export const KSK03_ITEMS = [
  { linkId: 'the-luc.chieu-cao', text: 'Chiều cao (cm)' },
  { linkId: 'the-luc.can-nang', text: 'Cân nặng (kg)' },
  { linkId: 'the-luc.bmi', text: 'BMI' },
  { linkId: 'the-luc.mach', text: 'Mạch (lần/phút)' },
  { linkId: 'the-luc.ha', text: 'Huyết áp (mmHg)' },
  { linkId: 'the-luc.phan-loai', text: 'Phân loại thể lực' },
  { linkId: 'noi.tuan-hoan', text: 'Nội — Tuần hoàn' },
  { linkId: 'noi.ho-hap', text: 'Nội — Hô hấp' },
  { linkId: 'noi.tieu-hoa', text: 'Nội — Tiêu hóa' },
  { linkId: 'noi.than-tiet-nieu', text: 'Nội — Thận–TN–Sinh dục' },
  { linkId: 'noi.noi-tiet', text: 'Nội — Nội tiết' },
  { linkId: 'noi.co-xuong-khop', text: 'Nội — Cơ–xương–khớp' },
  { linkId: 'noi.than-kinh', text: 'Nội — Thần kinh' },
  { linkId: 'noi.tam-than', text: 'Nội — Tâm thần' },
  { linkId: 'noi.phan-loai', text: 'Nội — Phân loại' },
  { linkId: 'ngoai.ket-luan', text: 'Ngoại khoa' },
  { linkId: 'ngoai.phan-loai', text: 'Ngoại — Phân loại' },
  { linkId: 'da-lieu.ket-luan', text: 'Da liễu' },
  { linkId: 'da-lieu.phan-loai', text: 'Da liễu — Phân loại' },
  { linkId: 'mat.khong-kinh-mp', text: 'Mắt không kính — MP' },
  { linkId: 'mat.khong-kinh-mt', text: 'Mắt không kính — MT' },
  { linkId: 'mat.co-kinh-mp', text: 'Mắt có kính — MP' },
  { linkId: 'mat.co-kinh-mt', text: 'Mắt có kính — MT' },
  { linkId: 'mat.benh', text: 'Các bệnh về mắt' },
  { linkId: 'mat.phan-loai', text: 'Mắt — Phân loại' },
  { linkId: 'tmh.ket-luan', text: 'Tai–Mũi–Họng' },
  { linkId: 'tmh.phan-loai', text: 'TMH — Phân loại' },
  { linkId: 'rhm.ham-tren', text: 'RHM — Hàm trên' },
  { linkId: 'rhm.ham-duoi', text: 'RHM — Hàm dưới' },
  { linkId: 'rhm.phan-loai', text: 'RHM — Phân loại' },
  { linkId: 'ket-luan.phan-loai-sk', text: 'Phân loại sức khỏe (I–V)' },
  { linkId: 'ket-luan.ghi-chu', text: 'Kết luận / đề nghị' },
] as const;

export type Ksk03Answers = Record<string, string>;

export async function ensureKskMau03Questionnaire(medplum: MedplumClient): Promise<Questionnaire> {
  const existing = await medplum.searchOne('Questionnaire', { url: KSK_QUESTIONNAIRE_URL });
  if (existing) return existing;

  return medplum.createResource<Questionnaire>({
    resourceType: 'Questionnaire',
    status: 'active',
    url: KSK_QUESTIONNAIRE_URL,
    name: 'KskMau03',
    title: 'Giấy KSK mẫu 03 (≥18 tuổi) — TT 25/2026 (lát cắt)',
    item: KSK03_ITEMS.map((i) => ({
      linkId: i.linkId,
      text: i.text,
      type: 'string',
    })),
  });
}

export async function loadKskPhieu(
  medplum: MedplumClient,
  encounterId: string
): Promise<QuestionnaireResponse | undefined> {
  return medplum.searchOne('QuestionnaireResponse', {
    questionnaire: KSK_QUESTIONNAIRE_URL,
    encounter: `Encounter/${encounterId}`,
  });
}

export function answersFromQr(qr?: QuestionnaireResponse): Ksk03Answers {
  const out: Ksk03Answers = {};
  for (const item of qr?.item || []) {
    if (item.linkId) {
      out[item.linkId] = item.answer?.[0]?.valueString || '';
    }
  }
  return out;
}

export async function saveKskPhieuMau03(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient> | { reference: string; display?: string };
    encounter: Reference<Encounter> | { reference: string };
    answers: Ksk03Answers;
    existing?: QuestionnaireResponse;
  }
): Promise<QuestionnaireResponse> {
  const q = await ensureKskMau03Questionnaire(medplum);
  const items = KSK03_ITEMS.map((i) => ({
    linkId: i.linkId,
    text: i.text,
    answer: opts.answers[i.linkId]?.trim()
      ? [{ valueString: opts.answers[i.linkId].trim() }]
      : undefined,
  })).filter((i) => i.answer);

  const body: QuestionnaireResponse = {
    resourceType: 'QuestionnaireResponse',
    status: 'in-progress',
    questionnaire: q.url || KSK_QUESTIONNAIRE_URL,
    subject: opts.patient as Reference<Patient>,
    encounter: opts.encounter as Reference<Encounter>,
    authored: new Date().toISOString(),
    item: items,
    meta: siteMeta(opts.site),
  };

  if (opts.existing?.id) {
    return medplum.updateResource({ ...opts.existing, ...body, id: opts.existing.id });
  }
  return medplum.createResource(body);
}
