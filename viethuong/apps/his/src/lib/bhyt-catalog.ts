/**
 * Danh mục giá / BHYT của từng cơ sở (WinSoft: frmVP_DMDichVuBHYT, frmDuoc_DMThuoc_VTTH_BHYT, DM nhóm BHYT).
 * Lưu trên Medplum: mỗi mục = 1 ChargeItemDefinition, phạm vi cơ sở (AccessPolicy compartment).
 * Thuộc tính BHYT (mã tương đương, MA_NHOM, tỷ lệ TT, hàm lượng, đường dùng, số ĐK, TT thầu…) nằm
 * trong extension JSON; khi chỉ định / kê toa, ChargeItem chụp lại các thuộc tính này để sinh XML 130.
 */
import type { MedplumClient } from '@medplum/core';
import type { Bundle, ChargeItemDefinition, Extension } from '@medplum/fhirtypes';
import { legacyCatalog } from './legacy-api';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const DM_GIA_SYSTEM = 'https://viethuong.vn/fhir/sid/dm-gia';
export const DM_GIA_CODE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dich-vu-gia';
export const MA_BHYT_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/ma-bhyt-qd130';
export const BHYT_ATTR_EXT = 'https://viethuong.vn/fhir/StructureDefinition/bhyt-catalog-attr';
/** Ảnh chụp thuộc tính danh mục trên ChargeItem lúc chỉ định / kê toa */
export const BHYT_SNAPSHOT_EXT = 'https://viethuong.vn/fhir/StructureDefinition/bhyt-charge-snapshot';

export type BhytCatalogKind = 'kham' | 'dvkt' | 'thuoc' | 'vtyt';

export type BhytCatalogItem = {
  code: string;
  name: string;
  kind: BhytCatalogKind;
  group?: string;
  groupName?: string;
  unit?: string;
  /** Đơn giá viện phí (dịch vụ / bán) */
  priceVp?: number;
  /** Đơn giá BHYT (giá thầu / giá BHYT thanh toán) */
  priceBhyt?: number;
  /** Mã theo QĐ 130: MA_DICH_VU (DV) · MA_THUOC (mã hoạt chất) · MA_VAT_TU */
  maBhyt?: string;
  tenBhyt?: string;
  /** MA_NHOM theo QĐ 130 */
  maNhom?: string;
  /** % thanh toán BHYT: TYLE_TT_DV (dịch vụ) / TYLE_TT_BH (thuốc, VTYT) */
  tyLeTt?: number;
  hamLuong?: string;
  duongDung?: string;
  dangBaoChe?: string;
  soDangKy?: string;
  ttThau?: string;
  hoatChat?: string;
  hangSx?: string;
  nuocSx?: string;
  /** Không thuộc danh mục BHYT (Non_BHYT) */
  nonBhyt?: boolean;
  active: boolean;
  source?: 'winsoft' | 'manual';
};

/** Nhóm chi phí MA_NHOM theo QĐ 130/QĐ 4750 (Bảng 2 – mã nhóm theo chi phí). */
export const MA_NHOM_QD130: { code: string; name: string }[] = [
  { code: '1', name: 'Xét nghiệm' },
  { code: '2', name: 'Chẩn đoán hình ảnh' },
  { code: '3', name: 'Thăm dò chức năng' },
  { code: '4', name: 'Thuốc trong danh mục BHYT' },
  { code: '5', name: 'Thuốc điều trị ung thư, chống thải ghép ngoài danh mục' },
  { code: '6', name: 'Thuốc thanh toán theo tỷ lệ' },
  { code: '7', name: 'Máu và chế phẩm máu' },
  { code: '8', name: 'Phẫu thuật' },
  { code: '9', name: 'DVKT thanh toán theo tỷ lệ' },
  { code: '10', name: 'Vật tư y tế trong danh mục BHYT' },
  { code: '11', name: 'VTYT thanh toán theo tỷ lệ' },
  { code: '12', name: 'Vận chuyển người bệnh' },
  { code: '13', name: 'Khám bệnh' },
  { code: '14', name: 'Ngày giường bệnh ban ngày' },
  { code: '15', name: 'Ngày giường bệnh điều trị nội trú' },
  { code: '16', name: 'Ngày giường lưu' },
  { code: '17', name: 'Chế phẩm máu' },
  { code: '18', name: 'Thủ thuật' },
];

// ---------------------------------------------------------------- FHIR <-> item

const idValue = (cskcb: string, code: string): string => `${cskcb}|${code}`;

export function toChargeItemDefinition(item: BhytCatalogItem, site: ActiveSite): ChargeItemDefinition {
  const cskcb = site.cskcbCode || '';
  const { code, name, active, priceVp, priceBhyt, maBhyt, tenBhyt, ...attr } = item;
  const coding = [{ system: DM_GIA_CODE_SYSTEM, code, display: name }];
  if (maBhyt) coding.push({ system: MA_BHYT_SYSTEM, code: maBhyt, display: tenBhyt || name });
  const priceComponent = [];
  if (priceVp != null) priceComponent.push({ type: 'base' as const, code: { text: 'Giá viện phí' }, amount: { value: priceVp, currency: 'VND' as const } });
  if (priceBhyt != null) priceComponent.push({ type: 'base' as const, code: { text: 'Giá BHYT' }, amount: { value: priceBhyt, currency: 'VND' as const } });
  return {
    resourceType: 'ChargeItemDefinition',
    url: `https://viethuong.vn/fhir/dm-gia/${encodeURIComponent(cskcb)}/${encodeURIComponent(code)}`,
    identifier: [{ system: DM_GIA_SYSTEM, value: idValue(cskcb, code) }],
    status: active ? 'active' : 'retired',
    title: name,
    code: { coding, text: name },
    propertyGroup: priceComponent.length ? [{ priceComponent }] : undefined,
    extension: [{ url: BHYT_ATTR_EXT, valueString: JSON.stringify({ ...attr, tenBhyt }) }],
    meta: siteMeta(site),
  };
}

export function fromChargeItemDefinition(r: ChargeItemDefinition): BhytCatalogItem | null {
  const own = r.code?.coding?.find((c) => c.system === DM_GIA_CODE_SYSTEM);
  if (!own?.code) return null;
  const bh = r.code?.coding?.find((c) => c.system === MA_BHYT_SYSTEM);
  let attr: Partial<BhytCatalogItem> = {};
  try {
    attr = JSON.parse(r.extension?.find((e) => e.url === BHYT_ATTR_EXT)?.valueString || '{}');
  } catch {
    /* bỏ qua */
  }
  const prices = r.propertyGroup?.[0]?.priceComponent || [];
  const price = (t: string): number | undefined => prices.find((p) => p.code?.text === t)?.amount?.value;
  return {
    kind: 'dvkt',
    ...attr,
    code: own.code,
    name: r.title || own.display || own.code,
    maBhyt: bh?.code,
    tenBhyt: attr.tenBhyt || bh?.display,
    priceVp: price('Giá viện phí'),
    priceBhyt: price('Giá BHYT'),
    active: r.status === 'active',
  };
}

// ---------------------------------------------------------------- nhập từ WinSoft

type Row = Record<string, unknown>;
const str = (v: unknown): string | undefined => (v == null || String(v).trim() === '' ? undefined : String(v).trim());
const numv = (v: unknown): number | undefined => (v == null || v === '' || Number.isNaN(Number(v)) ? undefined : Number(v));

/** Service (WinSoft) → mục danh mục: theo nguồn trường của p_130_xml3. */
export function itemFromWinsoftService(r: Row): BhytCatalogItem {
  const maNhom = str(r.MaNhomTT_BHYT);
  return {
    code: String(r.ServiceCode),
    name: String(r.ServiceName ?? r.ServiceCode),
    kind: maNhom === '13' || str(r.ServiceModuleCode) === 'KCB' ? 'kham' : 'dvkt',
    group: str(r.ServiceGroupCode),
    groupName: str(r.ServiceGroupName),
    unit: str(r.UnitOfMeasureName),
    priceVp: numv(r.PriceVP),
    priceBhyt: numv(r.PriceBHYT),
    maBhyt: str(r.MaTuongDuong_BHYT),
    tenBhyt: str(r.ServiceName_BHYT),
    maNhom,
    tyLeTt: numv(r.Rate_BHYT) ?? 100,
    nonBhyt: !!r.Non_BHYT,
    active: !r.Hide,
    source: 'winsoft',
  };
}

/** Items + Items_BHYT_PK (WinSoft) → mục danh mục: theo nguồn trường của p_130_xml2 / xml3 (VTYT). */
export function itemFromWinsoftItem(r: Row): BhytCatalogItem {
  const maNhom = str(r.GroupID_BHYT);
  const vtyt = maNhom === '10' || maNhom === '11';
  return {
    code: String(r.ItemCode),
    name: String(r.ItemName ?? r.ItemCode),
    kind: vtyt ? 'vtyt' : 'thuoc',
    group: str(r.GroupCode),
    groupName: str(r.GroupName),
    unit: str(r.UnitOfMeasureName),
    priceVp: numv(r.SalesPrice) ?? numv(r.UnitPrice),
    priceBhyt: numv(r.ItemBHYTPrice) ?? numv(r.PkBHYTPrice),
    maBhyt: vtyt ? str(r.MaBYT_PK) : str(r.ActiceCode),
    tenBhyt: str(r.ItemName_BYT_XML),
    maNhom,
    tyLeTt: numv(r.PkRateBHYT) ?? numv(r.ItemRateBHYT) ?? 100,
    hamLuong: str(r.ItemContent_BYT_XML) ?? str(r.ItemContent),
    duongDung: str(r.UsageCode_BYT_XML) ?? str(r.BHYT_MaDuongDung),
    dangBaoChe: str(r.DosageForms),
    soDangKy: str(r.PkSODKGP) ?? str(r.ItemSODKGP),
    ttThau: str(r.TTThau_4210),
    hoatChat: str(r.ActiceName_BYT_XML),
    hangSx: str(r.HANG_SX),
    nuocSx: str(r.NUOC_SX),
    active: r.Active === undefined ? true : !!r.Active,
    source: 'winsoft',
  };
}

export async function fetchWinsoftCatalog(cskcbCode: string): Promise<BhytCatalogItem[]> {
  const [sv, it] = await Promise.all([legacyCatalog('bhyt-services', cskcbCode), legacyCatalog('bhyt-items', cskcbCode)]);
  if (!sv.ok) throw new Error(sv.error || 'Không đọc được danh mục dịch vụ WinSoft');
  if (!it.ok) throw new Error(it.error || 'Không đọc được danh mục thuốc WinSoft');
  return [...(sv.rows || []).map(itemFromWinsoftService), ...(it.rows || []).map(itemFromWinsoftItem)];
}

/** Ghi danh mục vào Medplum theo lô 100 (PUT có điều kiện theo identifier → chạy lại không tạo trùng). */
export async function saveCatalogItems(
  medplum: MedplumClient,
  site: ActiveSite,
  items: BhytCatalogItem[],
  onProgress?: (done: number, total: number) => void
): Promise<{ ok: number; fail: number; errors: string[] }> {
  if (!site.cskcbCode) throw new Error('Cơ sở chưa có mã CSKCB');
  let ok = 0;
  let fail = 0;
  const errors: string[] = [];
  for (let i = 0; i < items.length; i += 100) {
    const chunk = items.slice(i, i + 100);
    const bundle: Bundle = {
      resourceType: 'Bundle',
      type: 'batch',
      entry: chunk.map((it) => ({
        resource: toChargeItemDefinition(it, site),
        request: {
          method: 'PUT',
          url: `ChargeItemDefinition?identifier=${encodeURIComponent(`${DM_GIA_SYSTEM}|${idValue(site.cskcbCode!, it.code)}`)}`,
        },
      })),
    };
    const res = await medplum.executeBatch(bundle);
    res.entry?.forEach((e, k) => {
      const st = e.response?.status || '';
      if (st.startsWith('2')) ok++;
      else {
        fail++;
        if (errors.length < 20) errors.push(`${chunk[k].code}: ${st} ${e.response?.outcome?.issue?.[0]?.details?.text || ''}`);
      }
    });
    onProgress?.(Math.min(i + 100, items.length), items.length);
  }
  invalidateCatalog(site.cskcbCode);
  return { ok, fail, errors };
}

// ---------------------------------------------------------------- đọc + bộ nhớ đệm theo cơ sở

const cache = new Map<string, { at: number; items: BhytCatalogItem[]; byCode: Map<string, BhytCatalogItem> }>();
let activeCskcb: string | undefined;

export function invalidateCatalog(cskcb?: string): void {
  if (cskcb) cache.delete(cskcb);
}

export async function loadCatalog(medplum: MedplumClient, site: ActiveSite, force = false): Promise<BhytCatalogItem[]> {
  const key = site.cskcbCode || '';
  const hit = cache.get(key);
  if (hit && !force && Date.now() - hit.at < 10 * 60_000) {
    activeCskcb = key;
    return hit.items;
  }
  const items: BhytCatalogItem[] = [];
  const q = new URLSearchParams({ identifier: `${DM_GIA_SYSTEM}|`, _count: '1000' });
  if (site.organizationId) q.set('_compartment', `Organization/${site.organizationId}`);
  for await (const page of medplum.searchResourcePages('ChargeItemDefinition', q)) {
    for (const r of page) {
      if (!r.identifier?.some((i) => i.system === DM_GIA_SYSTEM && i.value?.startsWith(`${key}|`))) continue;
      const it = fromChargeItemDefinition(r);
      if (it) items.push(it);
    }
  }
  cache.set(key, { at: Date.now(), items, byCode: new Map(items.map((i) => [i.code, i])) });
  activeCskcb = key;
  return items;
}

/** Mục danh mục của cơ sở đang làm việc (đã nạp) — dùng đồng bộ khi chỉ định / kê toa. */
export function activeCatalogItem(code?: string): BhytCatalogItem | undefined {
  if (!code || activeCskcb == null) return undefined;
  return cache.get(activeCskcb)?.byCode.get(code);
}

export function activeCatalogItems(): BhytCatalogItem[] {
  return activeCskcb == null ? [] : cache.get(activeCskcb)?.items ?? [];
}

/** Extension chụp thuộc tính BHYT lên ChargeItem (giữ nguyên dù danh mục đổi sau này). */
export function chargeSnapshotExtension(code?: string): Extension[] | undefined {
  const it = activeCatalogItem(code);
  if (!it) return undefined;
  const { kind, maBhyt, tenBhyt, maNhom, tyLeTt, priceBhyt, priceVp, unit, hamLuong, duongDung, dangBaoChe, soDangKy, ttThau, nonBhyt } = it;
  return [
    {
      url: BHYT_SNAPSHOT_EXT,
      valueString: JSON.stringify({ code: it.code, kind, maBhyt, tenBhyt, maNhom, tyLeTt, priceBhyt, priceVp, unit, hamLuong, duongDung, dangBaoChe, soDangKy, ttThau, ...(nonBhyt ? { nonBhyt } : {}) }),
    },
  ];
}

export type ChargeSnapshot = Partial<BhytCatalogItem> & { code?: string };

export function readChargeSnapshot(ext?: Extension[]): ChargeSnapshot | undefined {
  const v = ext?.find((e) => e.url === BHYT_SNAPSHOT_EXT)?.valueString;
  if (!v) return undefined;
  try {
    return JSON.parse(v) as ChargeSnapshot;
  } catch {
    return undefined;
  }
}

/** Mục thiếu thông tin để sinh XML 130 đúng (hiện cảnh báo trên màn danh mục). */
export function catalogItemProblems(it: BhytCatalogItem): string[] {
  if (it.nonBhyt || !it.active) return [];
  const p: string[] = [];
  if (!it.maBhyt) p.push(it.kind === 'thuoc' ? 'Thiếu mã hoạt chất (MA_THUOC)' : it.kind === 'vtyt' ? 'Thiếu MA_VAT_TU' : 'Thiếu mã tương đương (MA_DICH_VU)');
  if (!it.maNhom) p.push('Thiếu MA_NHOM');
  else if (!MA_NHOM_QD130.some((n) => n.code === it.maNhom)) p.push(`MA_NHOM ${it.maNhom} không thuộc QĐ 130`);
  if (it.priceBhyt == null && it.priceVp == null) p.push('Chưa có giá');
  if (it.kind === 'thuoc' && !it.soDangKy) p.push('Thiếu số đăng ký');
  return p;
}
