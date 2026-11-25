import type { MedplumClient } from '@medplum/core';
import type { Basic } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

const BASIC = 'https://viethuong.vn/fhir/CodeSystem/basic-type';

/** WinSoft Duoc_ChotSoLieuKho — chốt kỳ tồn (Lớp1, chưa khớp SP). */
export async function chotSoLieuKho(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { warehouse: string; note?: string }
): Promise<Basic> {
  const ky = new Date().toISOString().slice(0, 10);
  return medplum.createResource({
    resourceType: 'Basic',
    code: {
      coding: [{ system: BASIC, code: 'chot-kho', display: 'Chốt sổ liệu kho' }],
      text: `Chốt ${opts.warehouse} ${ky}`,
    },
    identifier: [{ system: `${BASIC}/chot-kho`, value: `${site.cskcbCode}-${opts.warehouse}-${ky}` }],
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/chot-warehouse',
        valueString: opts.warehouse,
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/chot-note',
        valueString: opts.note || '',
      },
    ],
    meta: siteMeta(site),
  });
}

/** WinSoft Duoc_DuTruKhoCap — phiếu dự trù. */
export async function createDuTru(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { warehouse: string; medicationCode: string; qty: number; note?: string }
): Promise<Basic> {
  if (!(opts.qty > 0) || !opts.medicationCode.trim()) throw new Error('Mã thuốc + SL > 0');
  return medplum.createResource({
    resourceType: 'Basic',
    code: {
      coding: [{ system: BASIC, code: 'du-tru-kho', display: 'Dự trù kho cấp' }],
      text: `Dự trù ${opts.medicationCode} ×${opts.qty}`,
    },
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/du-tru-wh',
        valueString: opts.warehouse,
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/du-tru-med',
        valueString: opts.medicationCode.trim(),
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/du-tru-qty',
        valueInteger: opts.qty,
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/du-tru-note',
        valueString: opts.note || '',
      },
    ],
    meta: {
      ...siteMeta(site),
      tag: [{ system: BASIC, code: 'du-tru-cho-duyet', display: 'Chờ duyệt' }],
    },
  });
}

export async function listDuTru(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Basic[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Basic', {
    code: `${BASIC}|du-tru-kho`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 40,
    _sort: '-_lastUpdated',
  });
}

export async function duyetDuTru(
  medplum: MedplumClient,
  site: ActiveSite,
  basic: Basic,
  approve: boolean
): Promise<Basic> {
  return medplum.updateResource({
    ...basic,
    meta: {
      ...basic.meta,
      ...siteMeta(site),
      tag: [
        {
          system: BASIC,
          code: approve ? 'du-tru-da-duyet' : 'du-tru-tu-choi',
          display: approve ? 'Đã duyệt' : 'Từ chối',
        },
      ],
    },
  });
}

/** WinSoft Duoc_HoanTra_LapPhieuHT — phiếu hoàn nội bộ (không NCC). */
export async function lapPhieuHoanTraNoiBo(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { fromWh: string; toWh: string; medicationCode: string; qty: number }
): Promise<Basic> {
  return medplum.createResource({
    resourceType: 'Basic',
    code: {
      coding: [{ system: BASIC, code: 'phieu-hoan-kho', display: 'Phiếu hoàn trả kho' }],
      text: `HT ${opts.medicationCode} ${opts.fromWh}→${opts.toWh} ×${opts.qty}`,
    },
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/ht-from',
        valueString: opts.fromWh,
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/ht-to',
        valueString: opts.toWh,
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/ht-med',
        valueString: opts.medicationCode,
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/ht-qty',
        valueInteger: opts.qty,
      },
    ],
    meta: {
      ...siteMeta(site),
      tag: [{ system: BASIC, code: 'ht-cho-duyet', display: 'Chờ duyệt HT' }],
    },
  });
}
