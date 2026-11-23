import type { MedplumClient } from '@medplum/core';
import type { Contract, Organization } from '@medplum/fhirtypes';
import { KSK_CONTRACT_SYSTEM } from './ksk';
import type { ActiveSite } from './site';

export const KSK_CUSTOMER_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/org-type';
export const KSK_GOI_SYSTEM = 'https://viethuong.vn/fhir/sid/ksk-goi';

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
    meta: { accounts: [site.organizationRef] },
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
      accounts: [site.organizationRef],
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
