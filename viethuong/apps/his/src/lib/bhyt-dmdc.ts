import type { MedplumClient } from '@medplum/core';
import type { CodeSystem } from '@medplum/fhirtypes';

/**
 * Danh mục dùng chung BYT (DMDC) cho tiếp đón BHYT — nhập từ WinSoft (DMDC_DOITUONG_KCB, DMDC_LOAIHINH_KCB,
 * DMDC_Form_CheckCard) ở màn Danh mục BHYT, lưu thành CodeSystem dùng chung cho mọi cơ sở.
 */
export const DMDC_DOITUONG_KCB_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dmdc-doituong-kcb';
export const DMDC_LOAI_KCB_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dmdc-loaihinh-kcb';
export const DMDC_FORM_CHECKCARD_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dmdc-form-checkcard';

export type DmdcEntry = { code: string; display: string; parent?: string };

/** Khi chưa nhập DMDC: chỉ mã chắc chắn — 1.1 đến đúng cơ sở KCB ban đầu ghi trên thẻ. */
export const DMDC_DOITUONG_FALLBACK: DmdcEntry[] = [{ code: '1.1', display: 'Đến KCB đúng cơ sở KCB ban đầu ghi trên thẻ', parent: '1' }];
export const DMDC_LOAI_KCB_FALLBACK: DmdcEntry[] = [{ code: '01', display: 'Khám bệnh' }];

const TITLES: Record<string, string> = {
  [DMDC_DOITUONG_KCB_SYSTEM]: 'DMDC - Mã đối tượng đến KBCB (MA_DOITUONG_KCB)',
  [DMDC_LOAI_KCB_SYSTEM]: 'DMDC - Hình thức KBCB (MA_LOAI_KCB)',
  [DMDC_FORM_CHECKCARD_SYSTEM]: 'DMDC - Hình thức kiểm tra thẻ',
};

export function toCodeSystem(url: string, entries: DmdcEntry[]): CodeSystem {
  return {
    resourceType: 'CodeSystem',
    url,
    status: 'active',
    content: 'complete',
    title: TITLES[url] || url,
    name: url.split('/').pop()?.replace(/-/g, '_'),
    property: [{ code: 'parent', type: 'code' }],
    concept: entries.map((e) => ({
      code: e.code,
      display: e.display,
      property: e.parent ? [{ code: 'parent', valueCode: e.parent }] : undefined,
    })),
  };
}

export function fromCodeSystem(cs?: CodeSystem): DmdcEntry[] {
  return (cs?.concept || []).map((c) => ({
    code: c.code,
    display: c.display || c.code,
    parent: c.property?.find((p) => p.code === 'parent')?.valueCode,
  }));
}

/** Dòng WinSoft → DmdcEntry (bỏ mã rỗng, trùng). */
export function dmdcFromWinsoft(rows: Record<string, unknown>[] | undefined, textField = 'DienGiai'): DmdcEntry[] {
  const seen = new Set<string>();
  const out: DmdcEntry[] = [];
  for (const r of rows || []) {
    const code = String(r.Ma ?? '').trim();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const parent = String(r.Ma_Cha ?? '').trim();
    out.push({ code, display: String(r[textField] ?? '').trim() || code, ...(parent ? { parent } : {}) });
  }
  return out;
}

export async function saveDmdc(medplum: MedplumClient, url: string, entries: DmdcEntry[]): Promise<void> {
  if (!entries.length) return;
  await medplum.upsertResource(toCodeSystem(url, entries), { url });
}

const cache = new Map<string, DmdcEntry[]>();

export async function loadDmdc(medplum: MedplumClient, url: string, fallback: DmdcEntry[] = []): Promise<DmdcEntry[]> {
  const hit = cache.get(url);
  if (hit) return hit;
  try {
    const cs = await medplum.searchOne('CodeSystem', { url });
    const list = fromCodeSystem(cs);
    if (list.length) {
      cache.set(url, list);
      return list;
    }
  } catch {
    /* chưa có quyền / chưa nhập → dùng mặc định */
  }
  return fallback;
}

export function clearDmdcCache(): void {
  cache.clear();
}

/**
 * Nhóm trái tuyến theo DMDC: mã cha 3 (QĐ 4210 cũ: 1 đúng tuyến · 2 cấp cứu · 3 trái tuyến · 4 thông tuyến).
 * Chỉ dùng để chọn RateTrue/RateFalse của mã đầu thẻ; người tiếp đón chọn mã cụ thể.
 */
export function isTraiTuyen(code?: string, entries: DmdcEntry[] = []): boolean {
  if (!code) return false;
  const e = entries.find((x) => x.code === code);
  const root = (e?.parent || code.split('.')[0] || '').trim();
  return root === '3';
}
