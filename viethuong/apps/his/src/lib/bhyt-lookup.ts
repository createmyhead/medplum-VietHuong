import type { MedplumClient } from '@medplum/core';
import type { Coverage, Patient } from '@medplum/fhirtypes';
import { BHYT_CARD_SYSTEM } from './bhyt';
import { CCCD_SYSTEM } from './site';

export type TraTheResult = {
  patient?: Patient;
  coverages: Coverage[];
};

/** His_TraTheBHYT_CMND — tìm BN + Coverage theo CCCD hoặc mã thẻ BHYT. */
export async function traTheBhyt(
  medplum: MedplumClient,
  query: string
): Promise<TraTheResult> {
  const q = query.trim();
  if (!q) throw new Error('Nhập CCCD hoặc mã thẻ BHYT');

  let patient: Patient | undefined;
  let coverages: Coverage[] = [];

  if (/^\d{9,12}$/.test(q)) {
    patient = await medplum.searchOne('Patient', {
      identifier: `${CCCD_SYSTEM}|${q}`,
    });
    if (patient?.id) {
      coverages = await medplum.searchResources('Coverage', {
        beneficiary: `Patient/${patient.id}`,
        _count: 10,
      });
    }
  }

  if (!coverages.length) {
    coverages = await medplum.searchResources('Coverage', {
      identifier: `${BHYT_CARD_SYSTEM}|${q}`,
      _count: 10,
    });
    if (coverages[0]?.beneficiary?.reference?.startsWith('Patient/')) {
      const pid = coverages[0].beneficiary.reference.split('/')[1];
      patient = await medplum.readResource('Patient', pid);
    }
  }

  return { patient, coverages };
}
