import type { MedplumClient } from '@medplum/core';
import type { Basic } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

const BASIC = 'https://viethuong.vn/fhir/CodeSystem/basic-type';
const KIND = 'https://viethuong.vn/fhir/CodeSystem/vp-limit';

export type VpLimitConfig = {
  id?: string;
  /** VP_GioiHanChiDinhCungDV — max lần cùng mã DV / ngày / BN */
  maxSameServicePerDay: number;
  /** VP_GioiHanThoiGianChiDinh — phút tối thiểu giữa 2 lần chỉ định cùng mã */
  minMinutesBetween: number;
  /** VP_KhaiBaoDVKTBatBuocKetQua */
  requireResultCodes: string[];
  /** NoInvoice — cho phép kết thúc không xuất HĐ */
  allowNoInvoice: boolean;
  /** His_DMNhomIn_Thuoc_VienPhi */
  nhomInDefault: string;
};

const DEFAULTS: VpLimitConfig = {
  maxSameServicePerDay: 3,
  minMinutesBetween: 30,
  requireResultCodes: [],
  allowNoInvoice: false,
  nhomInDefault: 'VP-THUONG',
};

function parse(b?: Basic): VpLimitConfig {
  if (!b) return { ...DEFAULTS };
  const num = (url: string, fallback: number): number => {
    const v = b.extension?.find((e) => e.url === url)?.valueInteger;
    return typeof v === 'number' ? v : fallback;
  };
  const str = (url: string, fallback: string): string =>
    b.extension?.find((e) => e.url === url)?.valueString || fallback;
  const codes =
    b.extension
      ?.find((e) => e.url?.endsWith('require-result-codes'))
      ?.valueString?.split(',')
      .map((s) => s.trim())
      .filter(Boolean) || [];
  return {
    id: b.id,
    maxSameServicePerDay: num(`${KIND}/max-same-day`, DEFAULTS.maxSameServicePerDay),
    minMinutesBetween: num(`${KIND}/min-minutes`, DEFAULTS.minMinutesBetween),
    requireResultCodes: codes,
    allowNoInvoice: str(`${KIND}/allow-no-invoice`, '0') === '1',
    nhomInDefault: str(`${KIND}/nhom-in`, DEFAULTS.nhomInDefault),
  };
}

export async function loadVpLimits(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<{ basic?: Basic; values: VpLimitConfig }> {
  if (!site.organizationId) return { values: { ...DEFAULTS } };
  const list = await medplum.searchResources('Basic', {
    code: `${BASIC}|vp-limits`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 1,
  });
  return { basic: list[0], values: parse(list[0]) };
}

export async function saveVpLimits(
  medplum: MedplumClient,
  site: ActiveSite,
  values: VpLimitConfig,
  existing?: Basic
): Promise<Basic> {
  const body: Basic = {
    resourceType: 'Basic',
    code: {
      coding: [{ system: BASIC, code: 'vp-limits', display: 'Giới hạn viện phí / chỉ định' }],
      text: 'VP_GioiHanChiDinh*',
    },
    extension: [
      {
        url: `${KIND}/max-same-day`,
        valueInteger: values.maxSameServicePerDay,
      },
      {
        url: `${KIND}/min-minutes`,
        valueInteger: values.minMinutesBetween,
      },
      {
        url: `${KIND}/require-result-codes`,
        valueString: values.requireResultCodes.join(','),
      },
      {
        url: `${KIND}/allow-no-invoice`,
        valueString: values.allowNoInvoice ? '1' : '0',
      },
      {
        url: `${KIND}/nhom-in`,
        valueString: values.nhomInDefault,
      },
    ],
    meta: siteMeta(site),
  };
  if (existing?.id) {
    return medplum.updateResource({ ...existing, ...body, id: existing.id });
  }
  return medplum.createResource(body);
}
