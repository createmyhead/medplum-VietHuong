import type { MedplumClient } from '@medplum/core';
import type { Basic, Organization } from '@medplum/fhirtypes';
import { MA_CSKCB_SYSTEM } from '../sites';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const SITE_CONFIG_CODE = 'site-config';
export const SITE_CONFIG_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/basic-type';

/** Tùy chọn gần His_Config / his_ConfigOption (theo từng CSKCB — P-3). */
export type SiteConfigValues = {
  sttPerRoom: boolean;
  requirePaymentBeforeCls: boolean;
  requirePaymentBeforeMeds: boolean;
  sttPrintCopies: number;
  smsEnabled: boolean;
  defaultExamMinutes: number;
};

export const DEFAULT_SITE_CONFIG: SiteConfigValues = {
  sttPerRoom: true,
  requirePaymentBeforeCls: true,
  requirePaymentBeforeMeds: true,
  sttPrintCopies: 1,
  smsEnabled: false,
  defaultExamMinutes: 15,
};

function parseConfig(basic: Basic | undefined): SiteConfigValues {
  const ext = basic?.extension?.find(
    (e) => e.url === 'https://viethuong.vn/fhir/StructureDefinition/site-config-json'
  );
  if (ext?.valueString) {
    try {
      return { ...DEFAULT_SITE_CONFIG, ...JSON.parse(ext.valueString) };
    } catch {
      /* fallthrough */
    }
  }
  return { ...DEFAULT_SITE_CONFIG };
}

export async function loadSiteConfig(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<{ basic?: Basic; values: SiteConfigValues }> {
  if (!site.cskcbCode) return { values: { ...DEFAULT_SITE_CONFIG } };
  const basic = await medplum.searchOne('Basic', {
    code: `${SITE_CONFIG_SYSTEM}|${SITE_CONFIG_CODE}`,
    identifier: `${MA_CSKCB_SYSTEM}|${site.cskcbCode}-config`,
  });
  return { basic: basic || undefined, values: parseConfig(basic || undefined) };
}

export async function saveSiteConfig(
  medplum: MedplumClient,
  site: ActiveSite,
  values: SiteConfigValues,
  existing?: Basic
): Promise<Basic> {
  if (!site.organizationId || !site.cskcbCode) {
    throw new Error('Chưa chọn cơ sở');
  }
  const body: Basic = {
    resourceType: 'Basic',
    id: existing?.id,
    identifier: [{ system: MA_CSKCB_SYSTEM, value: `${site.cskcbCode}-config` }],
    code: {
      coding: [{ system: SITE_CONFIG_SYSTEM, code: SITE_CONFIG_CODE, display: 'Cấu hình CSKCB' }],
      text: 'His_Config',
    },
    subject: { reference: `Organization/${site.organizationId}`, display: site.organizationRef.display },
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/site-config-json',
        valueString: JSON.stringify(values),
      },
    ],
  };
  const stamped: Basic = { ...body, meta: siteMeta(site, body.meta) };
  return existing?.id
    ? medplum.updateResource(stamped)
    : medplum.createResource(stamped);
}

export type SiteInfoForm = {
  name: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  license: string;
};

export function orgToSiteInfo(org: Organization): SiteInfoForm {
  const phone = org.telecom?.find((t) => t.system === 'phone')?.value || '';
  const email = org.telecom?.find((t) => t.system === 'email')?.value || '';
  const addr = org.address?.[0];
  const license =
    org.identifier?.find((i) => i.system === 'https://viethuong.vn/fhir/sid/giay-phep')?.value ||
    '';
  return {
    name: org.name || '',
    phone,
    email,
    addressLine: addr?.line?.[0] || '',
    city: addr?.city || '',
    license,
  };
}

export async function saveSiteInfo(
  medplum: MedplumClient,
  org: Organization,
  form: SiteInfoForm
): Promise<Organization> {
  const telecom = [
    ...(form.phone ? [{ system: 'phone' as const, value: form.phone, use: 'work' as const }] : []),
    ...(form.email ? [{ system: 'email' as const, value: form.email, use: 'work' as const }] : []),
  ];
  const identifiers = [...(org.identifier || [])];
  const licIdx = identifiers.findIndex(
    (i) => i.system === 'https://viethuong.vn/fhir/sid/giay-phep'
  );
  if (form.license) {
    const lic = {
      system: 'https://viethuong.vn/fhir/sid/giay-phep',
      value: form.license,
    };
    if (licIdx >= 0) identifiers[licIdx] = lic;
    else identifiers.push(lic);
  }
  return medplum.updateResource<Organization>({
    ...org,
    name: form.name.trim() || org.name,
    telecom,
    identifier: identifiers,
    address: [
      {
        use: 'work',
        line: form.addressLine ? [form.addressLine] : undefined,
        city: form.city || undefined,
        country: 'VN',
      },
    ],
  });
}

export const LOCATION_KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/location-kind';

export const LOCATION_KIND_OPTIONS = [
  { value: 'clinic', label: 'Phòng khám' },
  { value: 'lab', label: 'Xét nghiệm' },
  { value: 'imaging', label: 'CĐHA' },
  { value: 'pharmacy', label: 'Kho / nhà thuốc' },
  { value: 'cashier', label: 'Thu ngân' },
  { value: 'other', label: 'Khác' },
] as const;
