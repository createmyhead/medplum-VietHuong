import type { MedplumClient } from '@medplum/core';
import type { Basic } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const UU_DAI_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/uu-dai';

export type UuDaiProgram = {
  id?: string;
  code: string;
  name: string;
  percent: number;
  giftCode?: string;
};

/** KhaiBaoChuongTrinhUuDai — Basic stub. */
export async function saveUuDaiProgram(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { code: string; name: string; percent: number; giftCode?: string; basicId?: string }
): Promise<Basic> {
  const code = opts.code.trim();
  const name = opts.name.trim();
  if (!code || !name) throw new Error('Nhập mã và tên CT');
  const percent = Math.min(100, Math.max(0, Number(opts.percent) || 0));

  const body: Basic = {
    resourceType: 'Basic',
    code: {
      coding: [{ system: UU_DAI_SYSTEM, code: 'program', display: 'Chương trình ưu đãi' }],
      text: name,
    },
    identifier: [{ system: `${UU_DAI_SYSTEM}/program`, value: code }],
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/uu-dai-percent',
        valueDecimal: percent,
      },
      ...(opts.giftCode?.trim()
        ? [
            {
              url: 'https://viethuong.vn/fhir/StructureDefinition/uu-dai-gift',
              valueString: opts.giftCode.trim().toUpperCase(),
            },
          ]
        : []),
    ],
    meta: siteMeta(site),
  };

  if (opts.basicId) {
    const existing = await medplum.readResource('Basic', opts.basicId);
    return medplum.updateResource({ ...existing, ...body, id: opts.basicId });
  }
  return medplum.createResource(body);
}

export async function listUuDaiPrograms(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<UuDaiProgram[]> {
  if (!site.organizationId) return [];
  const list = await medplum.searchResources('Basic', {
    code: `${UU_DAI_SYSTEM}|program`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 50,
  });
  return list.map((b) => ({
    id: b.id,
    code: b.identifier?.[0]?.value || '',
    name: b.code?.text || '',
    percent:
      b.extension?.find((e) => e.url.includes('uu-dai-percent'))?.valueDecimal ?? 0,
    giftCode: b.extension?.find((e) => e.url.includes('uu-dai-gift'))?.valueString,
  }));
}

export function findProgramByGift(
  programs: UuDaiProgram[],
  giftCode: string
): UuDaiProgram | undefined {
  const g = giftCode.trim().toUpperCase();
  if (!g) return undefined;
  return programs.find((p) => p.giftCode?.toUpperCase() === g);
}

/** Áp % giảm trên số tiền (làm tròn VND). */
export function applyUuDaiAmount(amount: number, percent: number): number {
  if (!(amount > 0) || !(percent > 0)) return amount;
  return Math.max(0, Math.round(amount * (1 - percent / 100)));
}
