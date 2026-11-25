import type { MedplumClient } from '@medplum/core';
import type { Condition } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

export type Tt14Row = {
  icd: string;
  display: string;
  count: number;
};

export type BtngdRow = {
  code: string;
  display: string;
  patient?: string;
  date?: string;
};

/** WinSoft KB_BC_TK_KCB_TT_142013* — gom ICD theo ngày (Lớp1 stub). */
export async function loadTt14Stats(
  medplum: MedplumClient,
  site: ActiveSite,
  day: string
): Promise<{ encounters: number; byIcd: Tt14Row[] }> {
  if (!site.organizationId) return { encounters: 0, byIcd: [] };
  const org = `Organization/${site.organizationId}`;
  const [encsRaw, condsRaw] = await Promise.all([
    medplum.searchResources('Encounter', {
      date: `ge${day}`,
      _compartment: org,
      _count: 200,
    }),
    medplum.searchResources('Condition', {
      _compartment: org,
      _sort: '-recorded-date',
      _count: 200,
    }),
  ]);
  const encs = encsRaw.filter((e) => {
    const d = (e.period?.start || e.meta?.lastUpdated || '').slice(0, 10);
    return d === day;
  });
  const conds = condsRaw.filter((c) => {
    const d = (c.recordedDate || c.onsetDateTime || c.meta?.lastUpdated || '').slice(0, 10);
    return d === day;
  });
  const map = new Map<string, Tt14Row>();
  const encWithIcd = new Set<string>();
  for (const c of conds) {
    const encRef = c.encounter?.reference;
    if (encRef) encWithIcd.add(encRef);
    const code = c.code?.coding?.[0]?.code || c.code?.text || '?';
    const display = c.code?.coding?.[0]?.display || c.code?.text || code;
    const row = map.get(code) || { icd: code, display, count: 0 };
    row.count += 1;
    map.set(code, row);
  }
  const noIcd = encs.filter((e) => e.id && !encWithIcd.has(`Encounter/${e.id}`)).length;
  if (noIcd > 0) {
    map.set('(chưa ICD)', {
      icd: '(chưa ICD)',
      display: 'Chưa ghi chẩn đoán',
      count: noIcd,
    });
  }
  return {
    encounters: encs.length,
    byIcd: [...map.values()].sort((a, b) => b.count - a.count),
  };
}

const BTNGD_PREFIXES = ['A00', 'A01', 'A09', 'A15', 'B05', 'B15', 'J09', 'J10', 'J11', 'U07'];

/** WinSoft KB_BTNGD — Condition nghi BTN gây dịch (prefix ICD). */
export async function loadBtngd(
  medplum: MedplumClient,
  site: ActiveSite,
  day: string
): Promise<BtngdRow[]> {
  if (!site.organizationId) return [];
  const conds = await medplum.searchResources('Condition', {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-recorded-date',
    _count: 100,
  });
  return conds
    .filter((c) => {
      const d = (c.recordedDate || c.onsetDateTime || c.meta?.lastUpdated || '').slice(0, 10);
      if (d !== day) return false;
      const code = (c.code?.coding?.[0]?.code || '').toUpperCase();
      return BTNGD_PREFIXES.some((p) => code.startsWith(p));
    })
    .map((c: Condition) => ({
      code: c.code?.coding?.[0]?.code || '',
      display: c.code?.coding?.[0]?.display || c.code?.text || '',
      patient: c.subject?.display || c.subject?.reference,
      date: (c.recordedDate || c.onsetDateTime || '').slice(0, 10),
    }));
}
