import type { MedplumClient } from '@medplum/core';
import type {
  Coverage,
  CoverageEligibilityRequest,
  CoverageEligibilityResponse,
  Patient,
  Reference,
} from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

export const BHYT_CARD_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-the-bhyt';

export type BhytCardInput = {
  maThe: string;
  maDkbd?: string;
  validFrom?: string;
  validTo?: string;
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
    meta: { accounts: [site.organizationRef] },
  };

  if (existing?.id) {
    return medplum.updateResource({ ...existing, ...body, id: existing.id });
  }
  return medplum.createResource(body);
}

/**
 * Stub thông tuyến — always returns "đúng tuyến" until bot/cổng BHXH is wired.
 */
export async function stubThongTuyen(
  medplum: MedplumClient,
  site: ActiveSite,
  patientRef: Reference<Patient>,
  coverage: Coverage
): Promise<ThongTuyenStub> {
  const request = await medplum.createResource<CoverageEligibilityRequest>({
    resourceType: 'CoverageEligibilityRequest',
    status: 'active',
    purpose: ['validation'],
    patient: patientRef,
    created: new Date().toISOString(),
    insurer: { display: 'BHXH Việt Nam (stub)' },
    insurance: [{ coverage: { reference: `Coverage/${coverage.id}` } }],
    meta: { accounts: [site.organizationRef] },
  });

  const response = await medplum.createResource<CoverageEligibilityResponse>({
    resourceType: 'CoverageEligibilityResponse',
    status: 'active',
    purpose: ['validation'],
    patient: patientRef,
    created: new Date().toISOString(),
    request: { reference: `CoverageEligibilityRequest/${request.id}` },
    insurer: { display: 'BHXH Việt Nam (stub)' },
    outcome: 'complete',
    disposition:
      'STUB thông tuyến: giả định đúng tuyến / thẻ còn hạn. Chưa gọi cổng BHXH.',
    insurance: [
      {
        coverage: { reference: `Coverage/${coverage.id}` },
        inforce: true,
        item: [
          {
            category: { text: 'KCB ngoại trú' },
            benefit: [{ type: { text: 'Mức hưởng' }, allowedString: '80% (stub)' }],
          },
        ],
      },
    ],
    meta: { accounts: [site.organizationRef] },
  });

  return {
    ketQua: 'dung-tuyen',
    message: response.disposition || 'Stub đúng tuyến',
    response,
  };
}
