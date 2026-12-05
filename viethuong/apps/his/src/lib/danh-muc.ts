/** Danh mục Dược HIS mới (core /dm/*): thuốc-VTYT, kho, toa mẫu, thiết lập người dùng (DHST mặc định). */
import { coreReq } from './core-api';
import { fold, type SheetRows } from './xlsx-read';

export type ThuocKind = 'thuoc' | 'vtyt' | 'hoa_chat' | 'dong_y';
export const THUOC_KIND_LABEL: Record<ThuocKind, string> = { thuoc: 'Thuốc', vtyt: 'Vật tư y tế', hoa_chat: 'Hóa chất', dong_y: 'Đông y' };

/** Dòng DB (snake_case). */
export type DmThuoc = {
  id: string;
  code: string;
  name: string;
  kind: ThuocKind;
  active_ingredient: string | null;
  atc_code: string | null;
  content: string | null;
  dosage_form: string | null;
  unit: string | null;
  rx_unit: string | null;
  rx_qty_convert: string;
  pack_unit: string | null;
  pack_qty_convert: string;
  packing: string | null;
  reg_no: string | null;
  route_code: string | null;
  group_code: string | null;
  category_code: string | null;
  producer: string | null;
  country: string | null;
  vendor_code: string | null;
  bid_code: string | null;
  unit_cost: string;
  wholesale_price: string;
  sell_price: string;
  bhyt_price: string;
  bhyt_surcharge: string;
  vat_pct: string;
  min_qty: string;
  is_bhyt: boolean;
  is_service: boolean;
  doctor_rx: boolean;
  print_group: string | null;
  note: string | null;
  hidden: boolean;
  ven: 'V' | 'E' | 'N' | null;
  is_generic: boolean;
  in_essential_list: boolean;
  source: 'his' | 'winsoft' | 'excel';
  updated_at: string;
};

/** Trường gửi lên (camelCase) ↔ cột DB ↔ tiêu đề cột Excel / WinSoft. */
export const THUOC_FIELDS: { f: string; col: keyof DmThuoc; label: string; aliases: string[]; num?: boolean; bool?: boolean }[] = [
  { f: 'code', col: 'code', label: 'Mã hàng hóa', aliases: ['ma hang hoa', 'ma thuoc', 'ma vtyt', 'ma hang', 'itemcode', 'ma'] },
  { f: 'name', col: 'name', label: 'Tên hàng hóa', aliases: ['ten hang hoa', 'ten thuoc', 'ten vtyt', 'itemname', 'ten'] },
  { f: 'kind', col: 'kind', label: 'Loại', aliases: ['loai hang', 'loai'] },
  { f: 'activeIngredient', col: 'active_ingredient', label: 'Hoạt chất', aliases: ['hoat chat'] },
  { f: 'atcCode', col: 'atc_code', label: 'Mã ATC', aliases: ['ma atc', 'atc'] },
  { f: 'content', col: 'content', label: 'Hàm lượng', aliases: ['ham luong', 'nong do'] },
  { f: 'dosageForm', col: 'dosage_form', label: 'Dạng bào chế', aliases: ['dang bao che'] },
  { f: 'unit', col: 'unit', label: 'ĐVT', aliases: ['don vi tinh', 'dvt'] },
  { f: 'rxUnit', col: 'rx_unit', label: 'ĐV kê toa', aliases: ['dv ke toa', 'don vi ke toa'] },
  { f: 'rxQtyConvert', col: 'rx_qty_convert', label: 'SL quy đổi kê toa', aliases: ['sl quy doi k toa', 'quy doi ke toa'], num: true },
  { f: 'packUnit', col: 'pack_unit', label: 'ĐVT đóng gói (nhập kho)', aliases: ['dvt dong goi'] },
  { f: 'packQtyConvert', col: 'pack_qty_convert', label: 'SL quy đổi nhập kho', aliases: ['sl quy doi nhap kho', 'quy doi nhap kho'], num: true },
  { f: 'packing', col: 'packing', label: 'Quy cách đóng gói', aliases: ['quy cach'] },
  { f: 'regNo', col: 'reg_no', label: 'Số đăng ký', aliases: ['so dang ky', 'sdk', 'so dk'] },
  { f: 'routeCode', col: 'route_code', label: 'Đường dùng', aliases: ['duong dung'] },
  { f: 'groupCode', col: 'group_code', label: 'Nhóm', aliases: ['ma nhom', 'nhom'] },
  { f: 'categoryCode', col: 'category_code', label: 'Phân loại', aliases: ['phan loai'] },
  { f: 'producer', col: 'producer', label: 'Hãng sản xuất', aliases: ['hang san xuat', 'hang sx'] },
  { f: 'country', col: 'country', label: 'Nước sản xuất', aliases: ['nuoc san xuat', 'nuoc sx'] },
  { f: 'vendorCode', col: 'vendor_code', label: 'Nhà cung cấp', aliases: ['nha cung cap', 'ncc'] },
  { f: 'bidCode', col: 'bid_code', label: 'Mã theo KQĐT', aliases: ['ket qua dau thau', 'ma thau', 'kqdt'] },
  { f: 'unitCost', col: 'unit_cost', label: 'Giá mua', aliases: ['gia mua', 'gia nhap', 'don gia nhap'], num: true },
  { f: 'wholesalePrice', col: 'wholesale_price', label: 'Giá bán sỉ', aliases: ['gia ban si'], num: true },
  { f: 'sellPrice', col: 'sell_price', label: 'Giá dịch vụ', aliases: ['gia dich vu', 'gia ban', 'gia vp'], num: true },
  { f: 'bhytPrice', col: 'bhyt_price', label: 'Giá BHYT', aliases: ['gia bhyt'], num: true },
  { f: 'bhytSurcharge', col: 'bhyt_surcharge', label: 'Phụ thu BHYT', aliases: ['phu thu bhyt', 'phu thu'], num: true },
  { f: 'vatPct', col: 'vat_pct', label: 'VAT %', aliases: ['vat', 'thue'], num: true },
  { f: 'minQty', col: 'min_qty', label: 'Hạn mức tồn', aliases: ['han muc ton', 'ton toi thieu'], num: true },
  { f: 'isBhyt', col: 'is_bhyt', label: 'DM BHYT', aliases: ['dm bhyt'], bool: true },
  { f: 'isService', col: 'is_service', label: 'DM Dịch vụ', aliases: ['dm dich vu'], bool: true },
  { f: 'doctorRx', col: 'doctor_rx', label: 'Kê đơn BS', aliases: ['ke don bs', 'ke don'], bool: true },
  { f: 'printGroup', col: 'print_group', label: 'Nhóm in', aliases: ['nhom in'] },
  { f: 'note', col: 'note', label: 'Ghi chú', aliases: ['ghi chu'] },
];

const qs = (o: Record<string, string | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '') as [string, string][]).toString();

export type ThuocInput = Record<string, unknown> & { id?: string; code: string; name: string };

export function thuocToInput(r: DmThuoc): ThuocInput {
  const out: ThuocInput = { id: r.id, code: r.code, name: r.name, hidden: r.hidden };
  for (const x of THUOC_FIELDS) out[x.f] = x.num ? Number(r[x.col] ?? 0) : r[x.col];
  return out;
}

export const listThuoc = (c: string, o: { q?: string; kind?: string; hidden?: '0' | '1' | 'all' } = {}): Promise<DmThuoc[]> =>
  coreReq('GET', `/dm/thuoc?${qs({ cskcbCode: c, ...o })}`);
export const saveThuoc = (c: string, item: ThuocInput): Promise<{ id: string; created: boolean }> => coreReq('POST', '/dm/thuoc/save', { cskcbCode: c, item });
export const deleteThuoc = (c: string, ids: string[]): Promise<{ deleted: number }> => coreReq('POST', '/dm/thuoc/xoa', { cskcbCode: c, ids });
export const hideThuoc = (c: string, ids: string[], hidden: boolean): Promise<{ updated: number }> => coreReq('POST', '/dm/thuoc/an', { cskcbCode: c, ids, hidden });
export type ImportResult = { created: number; updated: number; skipped: number; errors: string[]; errorCount: number };
export const importThuoc = (c: string, rows: Record<string, unknown>[], mode: 'update' | 'skip', source: 'excel' | 'winsoft'): Promise<ImportResult> =>
  coreReq('POST', '/dm/thuoc/import', { cskcbCode: c, rows, mode, source });

const KIND_FROM_TEXT = (v: string): string | undefined => {
  const f = fold(v);
  if (!f) return undefined;
  if (/vat tu|vtyt|vtth/.test(f)) return 'vtyt';
  if (/hoa chat/.test(f)) return 'hoa_chat';
  if (/dong y|thuoc nam|yhct/.test(f)) return 'dong_y';
  return 'thuoc';
};

/** Ánh xạ tiêu đề: khớp đúng trước, rồi mới khớp chứa (alias dài trước) trên cột chưa dùng — tránh "Mã" ăn nhầm "Mã ATC". */
function resolveHeader(header: string[]): Partial<Record<string, number>> {
  const h = header.map(fold);
  const out: Partial<Record<string, number>> = {};
  const used = new Set<number>();
  for (const x of THUOC_FIELDS) {
    const i = h.findIndex((c, k) => !used.has(k) && x.aliases.includes(c));
    if (i >= 0) {
      out[x.f] = i;
      used.add(i);
    }
  }
  const pending = THUOC_FIELDS.filter((x) => out[x.f] == null)
    .flatMap((x) => x.aliases.filter((a) => a.length > 3).map((a) => ({ f: x.f, a })))
    .sort((p, q) => q.a.length - p.a.length);
  for (const { f, a } of pending) {
    if (out[f] != null) continue;
    const i = h.findIndex((c, k) => !used.has(k) && c.includes(a));
    if (i >= 0) {
      out[f] = i;
      used.add(i);
    }
  }
  return out;
}

/** Bảng Excel → dòng nhập thuốc: dò dòng tiêu đề (có cột "mã" và "tên") trong 20 dòng đầu. */
export function thuocFromSheet(rows: SheetRows): { rows: Record<string, unknown>[]; mapped: string[]; error?: string } {
  let hi = -1;
  let map: Partial<Record<string, number>> = {};
  for (let i = 0; i < Math.min(rows.length, 20); i++) {
    const m = resolveHeader(rows[i]);
    if (m.code != null && m.name != null && m.code !== m.name) {
      hi = i;
      map = m;
      break;
    }
  }
  if (hi < 0) return { rows: [], mapped: [], error: 'Không thấy dòng tiêu đề có cột "Mã hàng hóa" và "Tên hàng hóa"' };
  const out: Record<string, unknown>[] = [];
  for (let i = hi + 1; i < rows.length; i++) {
    const r = rows[i];
    const o: Record<string, unknown> = { __row: i + 1 };
    for (const x of THUOC_FIELDS) {
      const idx = map[x.f];
      if (idx == null) continue;
      const v = (r[idx] ?? '').trim();
      if (v === '') continue;
      o[x.f] = x.f === 'kind' ? KIND_FROM_TEXT(v) : x.num ? Number(v.replace(/,/g, '')) : v;
    }
    if (o.code || o.name) out.push(o);
  }
  return { rows: out, mapped: THUOC_FIELDS.filter((x) => map[x.f] != null).map((x) => x.label) };
}

// ---------- Kho ----------
export type DmKho = { id: string; code: string; name: string; group_code: string | null; is_du_tru: boolean; is_dong_y: boolean; duyet_bv01: boolean; locked: boolean; report_from: string | null; stt: number };
export const listKho = (c: string): Promise<DmKho[]> => coreReq('GET', `/dm/kho?${qs({ cskcbCode: c })}`);
export const saveKho = (c: string, kho: Record<string, unknown>): Promise<{ id: string; message: string }> => coreReq('POST', '/dm/kho/save', { cskcbCode: c, kho });
export const deleteKho = (c: string, id: string): Promise<{ deleted: number }> => coreReq('POST', '/dm/kho/xoa', { cskcbCode: c, id });

// ---------- Toa mẫu ----------
export type ToaMauLineRow = { med_code: string; med_name: string | null; active_ingredient: string | null; content: string | null; unit: string | null; sang: string; trua: string; chieu: string; toi: string; days: number; qty: string; usage: string | null; note: string | null };
export type ToaMauRow = { id: string; code: string; name: string; kind: 'tay-y' | 'dong-y'; owner: string | null; note: string | null; created_by: string | null; created_at: string; line_count: number };
export type ToaMauFull = ToaMauRow & { lines: ToaMauLineRow[] };
export const listToaMau = (c: string, kind?: string): Promise<ToaMauRow[]> => coreReq('GET', `/dm/toa-mau?${qs({ cskcbCode: c, kind })}`);
export const getToaMau = (c: string, id: string): Promise<ToaMauFull> => coreReq('GET', `/dm/toa-mau/get?${qs({ cskcbCode: c, id })}`);
export const saveToaMau = (c: string, toa: Record<string, unknown>): Promise<{ id: string; code: string }> => coreReq('POST', '/dm/toa-mau/save', { cskcbCode: c, toa });
export const deleteToaMau = (c: string, id: string): Promise<{ deleted: number }> => coreReq('POST', '/dm/toa-mau/xoa', { cskcbCode: c, id });

// ---------- Thiết lập người dùng ----------
export type DhstMacDinh = { mach?: number; nhietDo?: number; haTren?: number; haDuoi?: number; nhipTho?: number; canNang?: number; chieuCao?: number };
export const getPref = <T>(c: string, key: string): Promise<{ value: T | null }> => coreReq('GET', `/dm/pref?${qs({ cskcbCode: c, key })}`);
export const savePref = (c: string, key: string, value: unknown): Promise<{ ok: boolean }> => coreReq('POST', '/dm/pref/save', { cskcbCode: c, key, value });
