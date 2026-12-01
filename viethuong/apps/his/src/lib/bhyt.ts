import type { MedplumClient } from '@medplum/core';
import type {
  Coverage,
  CoverageEligibilityRequest,
  CoverageEligibilityResponse,
  Patient,
  Reference,
} from '@medplum/fhirtypes';
import { checkBhytCard } from './bhyt-card-check';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const BHYT_CARD_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-the-bhyt';

export type BhytCardInput = {
  maThe: string;
  maDkbd?: string;
  validFrom?: string;
  validTo?: string;
  /** MA_DOITUONG_KCB (DMDC) do tiếp đón chọn */
  maDoiTuongKcb?: string;
  maDoiTuongKcbText?: string;
  /** Trái tuyến (mã đối tượng thuộc nhóm 3) */
  traiTuyen?: boolean;
  /** MA_LOAI_KCB — mặc định 01 khám bệnh */
  maLoaiKcb?: string;
};

export type ThongTuyenStub = {
  ketQua: 'dung-tuyen' | 'trai-tuyen' | 'khong-xac-dinh';
  message: string;
  response: CoverageEligibilityResponse;
};

/**
 * Upsert Coverage for a BHYT card. Real BHXH gateway comes later (bot-thong-tuyen).
 */
export async function ensureBhytCoverage(
  medplum: MedplumClient,
  site: ActiveSite,
  patient: Patient,
  card: BhytCardInput
): Promise<Coverage> {
  const existing = await medplum.searchOne('Coverage', {
    beneficiary: `Patient/${patient.id}`,
    identifier: `${BHYT_CARD_SYSTEM}|${card.maThe}`,
  });

  const body: Coverage = {
    resourceType: 'Coverage',
    status: 'active',
    type: {
      coding: [
        {
          system: 'https://viethuong.vn/fhir/CodeSystem/doi-tuong',
          code: '1',
          display: 'BHYT',
        },
      ],
      text: 'BHYT',
    },
    beneficiary: { reference: `Patient/${patient.id}`, display: patient.name?.[0]?.text },
    subscriberId: card.maThe,
    identifier: [{ system: BHYT_CARD_SYSTEM, value: card.maThe }],
    payor: [{ display: 'BHXH Việt Nam' }],
    period: {
      start: card.validFrom || undefined,
      end: card.validTo || undefined,
    },
    class: card.maDkbd
      ? [
          {
            type: { text: 'Nơi KCB ban đầu' },
            value: card.maDkbd,
            name: 'Mã ĐKBĐ',
          },
        ]
      : undefined,
    meta: siteMeta(site),
  };

  if (existing?.id) {
    return medplum.updateResource({ ...existing, ...body, id: existing.id });
  }
  return medplum.createResource(body);
}

/**
 * Lưu kết quả kiểm tra thẻ tại tiếp đón (CoverageEligibilityRequest/Response).
 * Kiểm tra cục bộ: định dạng mã thẻ, mã đầu thẻ, hạn thẻ, nơi ĐKBĐ (lib/bhyt-card-check). Tra cứu cổng BHXH: bước API sau.
 */
export async function recordCardCheck(
  medplum: MedplumClient,
  site: ActiveSite,
  patientRef: Reference<Patient>,
  coverage: Coverage,
  card: BhytCardInput
): Promise<ThongTuyenStub> {
  const check = checkBhytCard({
    maThe: card.maThe,
    maDkbd: card.maDkbd,
    gtTu: card.validFrom,
    gtDen: card.validTo,
    maCskcb: site.cskcbCode,
  });
  const rate = card.traiTuyen ? check.rateFalse : check.rateTrue;
  const tuyen = card.traiTuyen ? 'Trái tuyến' : check.dungNoiDkbd ? 'Đúng tuyến (ĐKBĐ tại cơ sở)' : 'Thông tuyến';
  const problems = check.issues.filter((i) => i.level !== 'info').map((i) => i.message);
  const message =
    `${tuyen} · đối tượng ${card.maDoiTuongKcb || '?'} · mức hưởng ${rate ?? '?'}%` +
    (problems.length ? ` · ${problems.join('; ')}` : '') +
    ' · kiểm tra tại cơ sở (chưa tra cổng BHXH)';
  const request = await medplum.createResource<CoverageEligibilityRequest>({
    resourceType: 'CoverageEligibilityRequest',
    status: 'active',
    purpose: ['validation'],
    patient: patientRef,
    created: new Date().toISOString(),
    insurer: { display: 'BHXH Việt Nam' },
    insurance: [{ coverage: { reference: `Coverage/${coverage.id}` } }],
    meta: siteMeta(site),
  });
  const response = await medplum.createResource<CoverageEligibilityResponse>({
    resourceType: 'CoverageEligibilityResponse',
    status: 'active',
    purpose: ['validation'],
    patient: patientRef,
    created: new Date().toISOString(),
    request: { reference: `CoverageEligibilityRequest/${request.id}` },
    insurer: { display: 'BHXH Việt Nam' },
    outcome: check.ok ? 'complete' : 'error',
    disposition: message,
    insurance: [
      {
        coverage: { reference: `Coverage/${coverage.id}` },
        inforce: check.ok,
        item: [
          {
            category: { text: 'KCB ngoại trú' },
            benefit: [{ type: { text: 'Mức hưởng' }, allowedString: rate != null ? `${rate}%` : 'chưa xác định' }],
          },
        ],
      },
    ],
    error: check.issues
      .filter((i) => i.level === 'error')
      .map((i) => ({ code: { coding: [{ code: i.field }], text: i.message } })),
    meta: siteMeta(site),
  });
  return { ketQua: card.traiTuyen ? 'trai-tuyen' : 'dung-tuyen', message, response };
}
