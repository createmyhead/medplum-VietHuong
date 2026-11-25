import type { MedplumClient } from '@medplum/core';
import type { Contract, Encounter, Organization } from '@medplum/fhirtypes';
import { isKskEncounter } from './encounter-kind';
import { KSK_CONTRACT_SYSTEM } from './ksk';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const KSK_CUSTOMER_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/org-type';
export const KSK_GOI_SYSTEM = 'https://viethuong.vn/fhir/sid/ksk-goi';

/** Gói KSK stub (KSK_DMGoiKSK) — cấu hình đầy đủ theo CSKCB sau. */
export const KSK_GOI_OPTIONS = [
  { value: 'co-ban', label: 'Gói cơ bản' },
  { value: 'tieu-chuan', label: 'Gói tiêu chuẩn' },
  { value: 'nang-cao', label: 'Gói nâng cao' },
  { value: 'lai-xe', label: 'Gói lái xe / nghề đặc thù' },
];

/** Hàng đợi hồ sơ KSK tại cơ sở (HoSoNgoaiTru_KSK_CTy). */
export async function listKskEncounters(
  medplum: MedplumClient,
  site: ActiveSite,
  opts?: { count?: number }
): Promise<Encounter[]> {
  if (!site.organizationId) return [];
  const list = await medplum.searchResources('Encounter', {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: opts?.count ?? 80,
  });
  return list.filter(isKskEncounter);
}

export async function upsertKskCompany(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { name: string; taxCode?: string; phone?: string }
): Promise<Organization> {
  const name = opts.name.trim();
  if (!name) throw new Error('Nhập tên công ty');

  const existing = opts.taxCode
    ? await medplum.searchOne('Organization', {
        identifier: `https://viethuong.vn/fhir/sid/mst|${opts.taxCode}`,
      })
    : undefined;

  const body: Organization = {
    resourceType: 'Organization',
    active: true,
    name,
    type: [
      {
        coding: [{ system: KSK_CUSTOMER_SYSTEM, code: 'khach-hang-ksk', display: 'Khách hàng KSK' }],
        text: 'Khách hàng KSK',
      },
    ],
    telecom: opts.phone ? [{ system: 'phone', value: opts.phone }] : undefined,
    identifier: opts.taxCode
      ? [{ system: 'https://viethuong.vn/fhir/sid/mst', value: opts.taxCode }]
      : undefined,
    partOf: site.organizationRef,
    meta: siteMeta(site),
  };

  if (existing?.id) {
    return medplum.updateResource({ ...existing, ...body, id: existing.id });
  }
  return medplum.createResource(body);
}

export async function createKskContract(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: {
    company: Organization;
    soHopDong: string;
    goi?: string;
    giaTri?: number;
    start?: string;
    end?: string;
  }
): Promise<Contract> {
  if (!opts.soHopDong.trim()) throw new Error('Nhập số hợp đồng');
  return medplum.createResource<Contract>({
    resourceType: 'Contract',
    status: 'executed',
    title: `HĐ KSK ${opts.soHopDong.trim()}`,
    identifier: [{ system: KSK_CONTRACT_SYSTEM, value: opts.soHopDong.trim() }],
    subject: [{ reference: `Organization/${opts.company.id}`, display: opts.company.name }],
    author: site.organizationRef,
    term: [
      {
        offer: { text: opts.goi || 'Gói KSK cơ bản' },
        asset: opts.goi
          ? [
              {
                type: [
                  {
                    coding: [{ system: KSK_GOI_SYSTEM, code: opts.goi }],
                    text: 'Gói KSK',
                  },
                ],
                period: [{ start: opts.start, end: opts.end }],
                valuedItem: opts.giaTri
                  ? [{ unitPrice: { value: opts.giaTri, currency: 'VND' } }]
                  : undefined,
              },
            ]
          : undefined,
      },
    ],
    meta: {
      ...siteMeta(site),
      tag: [{ system: KSK_CUSTOMER_SYSTEM, code: 'hop-dong-ksk' }],
    },
  });
}

export async function listKskCompanies(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Organization[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Organization', {
    type: `${KSK_CUSTOMER_SYSTEM}|khach-hang-ksk`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 40,
  });
}

export async function listKskContracts(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Contract[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Contract', {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-_lastUpdated',
    _count: 40,
  });
}

export type KskCongNoRow = {
  contractId: string;
  soHd: string;
  company?: string;
  giaTri: number;
  goi?: string;
};

/** WinSoft KSK_BC_CongNo / TheoDoiCongNoKH — stub từ Contract.valuedItem. */
export async function loadKskCongNo(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<KskCongNoRow[]> {
  const contracts = await listKskContracts(medplum, site);
  return contracts.map((c) => {
    const asset = c.term?.[0]?.asset?.[0];
    const giaTri = asset?.valuedItem?.[0]?.unitPrice?.value || 0;
    return {
      contractId: c.id || '',
      soHd: c.identifier?.[0]?.value || c.title || '',
      company: c.subject?.[0]?.display || c.subject?.[0]?.reference,
      giaTri,
      goi: asset?.type?.[0]?.coding?.[0]?.code || c.term?.[0]?.offer?.text,
    };
  });
}
