import type { MedplumClient } from '@medplum/core';
import type { Basic } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

const BASIC_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/basic-type';
const KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/medical-pattern';

export type MedicalPattern = {
  id?: string;
  code: string;
  name: string;
  body: string;
};

const SEED: MedicalPattern[] = [
  {
    code: 'VHNT',
    name: 'Viêm họng cấp',
    body: 'BN đau họng, sốt nhẹ. Khám: họng đỏ. Chẩn đoán: viêm họng cấp. Điều trị: kháng sinh + hạ sốt. Hẹn tái khám nếu nặng.',
  },
  {
    code: 'THA',
    name: 'Theo dõi THA',
    body: 'BN tăng huyết áp đang điều trị. HA ổn. Duy trì thuốc. Tư vấn chế độ ăn giảm muối.',
  },
];

/** WinSoft MedicalPattern — mẫu diễn biến/ghi chú. */
export async function listMedicalPatterns(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<MedicalPattern[]> {
  const out = [...SEED];
  if (!site.organizationId) return out;
  const basics = await medplum.searchResources('Basic', {
    code: `${BASIC_SYSTEM}|medical-pattern`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 50,
  });
  for (const b of basics) {
    out.push({
      id: b.id,
      code: b.identifier?.[0]?.value || b.id || '',
      name: b.code?.text || '',
      body: b.extension?.find((e) => e.url?.endsWith('pattern-body'))?.valueString || '',
    });
  }
  return out;
}

export async function saveMedicalPattern(
  medplum: MedplumClient,
  site: ActiveSite,
  p: { code: string; name: string; body: string; id?: string }
): Promise<Basic> {
  const code = p.code.trim();
  const name = p.name.trim();
  if (!code || !name) throw new Error('Nhập mã và tên mẫu');
  const body: Basic = {
    resourceType: 'Basic',
    code: {
      coding: [{ system: BASIC_SYSTEM, code: 'medical-pattern', display: 'Mẫu diễn biến' }],
      text: name,
    },
    identifier: [{ system: KIND_SYSTEM, value: code }],
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/pattern-body',
        valueString: p.body,
      },
    ],
    meta: siteMeta(site),
  };
  if (p.id) {
    const existing = await medplum.readResource('Basic', p.id);
    return medplum.updateResource({ ...existing, ...body, id: p.id });
  }
  return medplum.createResource(body);
}
