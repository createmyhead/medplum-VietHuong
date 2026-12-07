/**
 * Đợt 9i — Dược (core /dkb, /blt, /sst):
 *   lô / hạn dùng (frmDuoc_ShipmentDateEnd), cập nhật phiếu nhập đã ghi sổ (frmUpdateInventory),
 *   kê toa bán lẻ tân dược / đông y (frmDuoc_XuatBanLe_KeToa*, frmDuoc_CapNhatToaThuocBanLe),
 *   sai sót thuốc (frmPhanTichSST, rptTongKetSST).
 */
import { coreReq } from './core-api';

const qs = (o: Record<string, string | number | undefined | null | false>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '' && v !== false).map(([k, v]) => [k, String(v)])).toString();

// ---------- Lô / hạn dùng ----------
export type LoHanRow = {
  medication_code: string;
  medication_name: string | null;
  unit: string | null;
  reg_no: string | null;
  lot_number: string;
  expiry_date: string | null;
  mfg_date: string | null;
  qty: number;
  khos: string[];
  nhap: { doc_number: string; doc_date: string; invoice_no: string | null; supplier: string | null } | null;
};
export type LoHanEdit = { medicationCode: string; lotNumber: string; lotNew?: string; expiryNew: string; mfgNew?: string };
export const loHanDs = (c: string, o: { q?: string; canHan?: number }): Promise<LoHanRow[]> => coreReq('GET', `/dkb/lo-han?${qs({ cskcbCode: c, q: o.q, canHan: o.canHan })}`);
export const loHanSave = (c: string, rows: LoHanEdit[], lyDo: string): Promise<{ so_lo: number; so_kho: number }> => coreReq('POST', '/dkb/lo-han/save', { cskcbCode: c, rows, lyDo });
export type LoHanLog = { id: number; medication_code: string; medication_name: string | null; lot_old: string; lot_new: string; exp_old: string | null; exp_new: string | null; mfg_new: string | null; so_kho: number; ly_do: string | null; created_by: string | null; created_at: string };
export const loHanNhatKy = (c: string, from: string, to: string): Promise<LoHanLog[]> => coreReq('GET', `/dkb/lo-han/nhat-ky?${qs({ cskcbCode: c, from, to })}`);

/** Số ngày còn lại tới hạn dùng (âm = đã hết hạn). */
export function conHan(exp: string | null | undefined, today: string): number | null {
  if (!exp) return null;
  return Math.round((Date.parse(`${exp.slice(0, 10)}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
}

/** Gom các dòng đã sửa trên lưới lô thành yêu cầu cập nhật; trả lỗi theo dòng (kiểm tra phía máy trạm). */
export function loHanThayDoi(rows: LoHanRow[], edits: Record<string, { lot?: string; exp?: string; mfg?: string }>): { list: LoHanEdit[]; loi: string[] } {
  const list: LoHanEdit[] = [];
  const loi: string[] = [];
  for (const r of rows) {
    const e = edits[`${r.medication_code}|${r.lot_number}`];
    if (!e) continue;
    const lot = (e.lot ?? r.lot_number).trim();
    const exp = (e.exp ?? r.expiry_date ?? '').slice(0, 10);
    const mfg = (e.mfg ?? r.mfg_date ?? '').slice(0, 10);
    if (lot === r.lot_number && exp === (r.expiry_date || '').slice(0, 10) && mfg === (r.mfg_date || '').slice(0, 10)) continue;
    const ten = r.medication_name || r.medication_code;
    if (!lot) loi.push(`${ten}: số lô trống`);
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(exp)) loi.push(`${ten} lô ${r.lot_number}: nhập hạn dùng`);
    else if (mfg && mfg >= exp) loi.push(`${ten} lô ${r.lot_number}: ngày SX phải trước hạn dùng`);
    else list.push({ medicationCode: r.medication_code, lotNumber: r.lot_number, lotNew: lot, expiryNew: exp, mfgNew: mfg || undefined });
  }
  return { list, loi };
}

// ---------- Phiếu nhập ----------
export type PhieuNhapLine = { id: string; line_no: number; medication_code: string; medication_name: string | null; unit: string | null; lot_number: string | null; expiry_date: string | null; qty: number | string; unit_cost: number | string; vat_pct: number | string; discount_pct: number | string; sell_price: number | string; bhyt_price: number | string; reg_no: string | null };
export type PhieuNhap = {
  id: string;
  doc_number: string;
  doc_date: string;
  status: string;
  warehouse_code: string;
  supplier_code: string | null;
  supplier_name: string | null;
  invoice_no: string | null;
  invoice_symbol: string | null;
  invoice_form: string | null;
  invoice_date: string | null;
  shipper: string | null;
  note: string | null;
  amount?: number | string;
  line_count?: number;
  lines?: PhieuNhapLine[];
};
export const phieuNhapDs = (c: string, from: string, to: string): Promise<PhieuNhap[]> => coreReq('GET', `/duoc/phieu?${qs({ cskcbCode: c, type: 'NHAP_NCC', status: 'ghi_so', from, to })}`);
export const phieuNhapGet = (c: string, id: string): Promise<PhieuNhap> => coreReq('GET', `/duoc/phieu/get?${qs({ cskcbCode: c, id })}`);
export type PnHeader = Partial<Record<'invoiceNo' | 'invoiceSymbol' | 'invoiceForm' | 'invoiceDate' | 'supplierCode' | 'supplierName' | 'shipper' | 'note', string>>;
export type PnLine = { id: string; unitCost?: number; vatPct?: number; discountPct?: number; sellPrice?: number; bhytPrice?: number; regNo?: string };
export const phieuNhapCapNhat = (c: string, id: string, header: PnHeader, lines: PnLine[], lyDo: string): Promise<{ ok: boolean; doi: number }> => coreReq('POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: c, id, header, lines, lyDo });
export const phieuNhapNhatKy = (c: string, id: string): Promise<{ id: number; truoc: Record<string, unknown>; sau: Record<string, unknown>; ly_do: string; created_by: string | null; created_at: string }[]> =>
  coreReq('GET', `/dkb/phieu-nhap/nhat-ky?${qs({ cskcbCode: c, id })}`);

/** Giá vốn sau CK + VAT, thành tiền dòng (giống WinSoft: T.T trước thuế, CK, VAT, sau thuế). */
export function tienDongNhap(l: { qty: number | string; unit_cost: number | string; vat_pct: number | string; discount_pct: number | string }): { truoc: number; ck: number; vat: number; sau: number; giaVon: number } {
  const q = Number(l.qty) || 0;
  const gia = Number(l.unit_cost) || 0;
  const truoc = q * gia;
  const ck = (truoc * (Number(l.discount_pct) || 0)) / 100;
  const vat = ((truoc - ck) * (Number(l.vat_pct) || 0)) / 100;
  const r = (v: number): number => Math.round(v * 100) / 100;
  return { truoc: r(truoc), ck: r(ck), vat: r(vat), sau: r(truoc - ck + vat), giaVon: r(gia * (1 - (Number(l.discount_pct) || 0) / 100) * (1 + (Number(l.vat_pct) || 0) / 100)) };
}

// ---------- Kê toa bán lẻ ----------
export type LoaiToa = 'tan-duoc' | 'dong-y';
export type ToaHeader = { loai: LoaiToa; soThang?: number; cachSac?: string; warehouseCode?: string; hoTen?: string; namSinh?: number | ''; gioi?: '' | 'nam' | 'nu'; diaChi?: string; sdt?: string; bacSi?: string; chanDoan?: string; ghiChu?: string; soHd?: string; soHieu?: string };
export type ToaLineIn = { medicationCode: string; name?: string; unit?: string; qty?: number; luongThang?: number; donGia?: number | ''; cachDung?: string };
export type ToaLine = { id: number; line_no: number; medication_code: string; medication_name: string | null; unit: string | null; luong_thang: number | null; qty: number; don_gia: number; thanh_tien: number; cach_dung: string | null; allocations: { lot: string; exp: string | null; qty: number; gia: number }[] };
export type Toa = {
  id: string;
  so_phieu: string;
  loai: LoaiToa;
  so_thang: number;
  cach_sac: string | null;
  warehouse_code: string;
  ho_ten: string;
  nam_sinh: number | null;
  gioi: string | null;
  dia_chi: string | null;
  sdt: string | null;
  bac_si: string | null;
  chan_doan: string | null;
  ghi_chu: string | null;
  so_hd: string | null;
  so_hieu: string | null;
  tong_tien: number;
  receipt_no: string | null;
  status: 'da-ban' | 'huy';
  ly_do_huy: string | null;
  created_by: string | null;
  created_at: string;
  so_thuoc?: number;
  lines?: ToaLine[];
};
export const toaSave = (c: string, toa: ToaHeader, lines: ToaLineIn[]): Promise<Toa> => coreReq('POST', '/blt/save', { cskcbCode: c, toa, lines });
export const toaCapNhat = (c: string, id: string, o: { toa?: Partial<ToaHeader>; receiptNo?: string }): Promise<Toa> => coreReq('POST', '/blt/cap-nhat', { cskcbCode: c, id, ...o });
export const toaHuy = (c: string, id: string, lyDo: string): Promise<{ ok: boolean }> => coreReq('POST', '/blt/huy', { cskcbCode: c, id, lyDo });
export const toaDs = (c: string, from: string, to: string, o: { q?: string; chuaThu?: boolean } = {}): Promise<Toa[]> => coreReq('GET', `/blt/ds?${qs({ cskcbCode: c, from, to, q: o.q, chuaThu: o.chuaThu ? '1' : undefined })}`);
export const toaGet = (c: string, id: string): Promise<Toa> => coreReq('GET', `/blt/get?${qs({ cskcbCode: c, id })}`);

/** Tạm tính toa trên máy trạm (giá bán của lô FEFO đầu tiên khi chưa nhập đơn giá). */
export function tamTinhToa(loai: LoaiToa, soThang: number, lines: (ToaLineIn & { giaBan?: number })[]): { rows: { code: string; qty: number; donGia: number; tien: number }[]; tong: number; loi: string[] } {
  const loi: string[] = [];
  const st = loai === 'dong-y' ? Math.round(soThang) : 1;
  if (loai === 'dong-y' && !(st >= 1 && st <= 200)) loi.push('Số thang 1–200');
  const seen = new Set<string>();
  const rows = lines
    .filter((l) => l.medicationCode)
    .map((l) => {
      if (seen.has(l.medicationCode)) loi.push(`${l.name || l.medicationCode}: nhập trùng`);
      seen.add(l.medicationCode);
      const qty = loai === 'dong-y' ? Math.round((Number(l.luongThang) || 0) * st * 10000) / 10000 : Number(l.qty) || 0;
      if (!(qty > 0)) loi.push(`${l.name || l.medicationCode}: ${loai === 'dong-y' ? 'nhập lượng mỗi thang' : 'số lượng > 0'}`);
      const donGia = l.donGia !== '' && l.donGia != null ? Number(l.donGia) : l.giaBan || 0;
      return { code: l.medicationCode, qty, donGia, tien: Math.round(qty * donGia * 100) / 100 };
    });
  if (!rows.length) loi.push('Toa chưa có thuốc');
  return { rows, tong: Math.round(rows.reduce((a, r) => a + r.tien, 0) * 100) / 100, loi };
}

// ---------- Sai sót thuốc ----------
export const HINH_THUC_SST: Record<string, string> = { 'ke-don': 'Kê đơn', 'sao-chep': 'Sao chép y lệnh', 'cap-phat': 'Cấp phát', 'pha-che': 'Chuẩn bị / pha chế', 'su-dung': 'Sử dụng (thực hiện thuốc)', 'theo-doi': 'Theo dõi', khac: 'Khác' };
export const MUC_DO_SST: Record<string, string> = {
  A: 'A — Có hoàn cảnh / sự kiện có thể gây sai sót',
  B: 'B — Sai sót xảy ra, chưa tới người bệnh',
  C: 'C — Tới người bệnh, không gây tổn hại',
  D: 'D — Tới người bệnh, cần theo dõi để chắc chắn không tổn hại',
  E: 'E — Tổn hại tạm thời, cần can thiệp',
  F: 'F — Tổn hại tạm thời, kéo dài nằm viện',
  G: 'G — Tổn hại vĩnh viễn',
  H: 'H — Cần can thiệp duy trì sự sống',
  I: 'I — Tử vong',
};
export type SstRow = {
  id: string;
  ma_so: string;
  ngay_bao_cao: string;
  thoi_gian: string | null;
  khoa: string;
  dia_diem: string | null;
  benh_nhan: string | null;
  thuoc: string | null;
  mo_ta: string;
  hinh_thuc: string;
  muc_do: string;
  hau_qua: string | null;
  cach_xu_tri: string | null;
  giai_phap: string | null;
  trach_nhiem: string | null;
  danh_gia_lai: string | null;
  nguoi_bao_cao: string | null;
  cap_bao_cao: 'tu-nguyen' | 'bat-buoc';
  ghi_chu: string | null;
};
export type SstIn = Partial<Record<'id' | 'maSo' | 'ngayBaoCao' | 'thoiGian' | 'khoa' | 'diaDiem' | 'benhNhan' | 'thuoc' | 'moTa' | 'hinhThuc' | 'mucDo' | 'hauQua' | 'cachXuTri' | 'giaiPhap' | 'trachNhiem' | 'danhGiaLai' | 'nguoiBaoCao' | 'capBaoCao' | 'ghiChu', string>>;
export const sstDs = (c: string, from: string, to: string, o: { khoa?: string; hinhThuc?: string; mucDo?: string } = {}): Promise<SstRow[]> => coreReq('GET', `/sst/ds?${qs({ cskcbCode: c, from, to, ...o })}`);
export const sstSave = (c: string, reports: SstIn[]): Promise<{ ids: string[] }> => coreReq('POST', '/sst/save', { cskcbCode: c, reports });
export const sstXoa = (c: string, id: string): Promise<{ ok: boolean }> => coreReq('POST', '/sst/xoa', { cskcbCode: c, id });
export type SstNhom = { key: string; group: string; count: number; pct: number; nhom?: string };
export type SstTongKet = { from: string; to: string; total: number; tong_luot_kham: number; ty_le: number | null; by_khoa: SstNhom[]; by_hinh_thuc: SstNhom[]; by_muc_do: SstNhom[]; by_nhom: SstNhom[]; ket_luan: string[] };
export const sstTongKet = (c: string, from: string, to: string, tongLuotKham: number): Promise<SstTongKet> => coreReq('GET', `/sst/tong-ket?${qs({ cskcbCode: c, from, to, tongLuotKham })}`);

export const toSstIn = (r: SstRow): SstIn => ({
  id: r.id, ngayBaoCao: r.ngay_bao_cao, thoiGian: r.thoi_gian || '', khoa: r.khoa, diaDiem: r.dia_diem || '', benhNhan: r.benh_nhan || '', thuoc: r.thuoc || '', moTa: r.mo_ta, hinhThuc: r.hinh_thuc, mucDo: r.muc_do,
  hauQua: r.hau_qua || '', cachXuTri: r.cach_xu_tri || '', giaiPhap: r.giai_phap || '', trachNhiem: r.trach_nhiem || '', danhGiaLai: r.danh_gia_lai || '', nguoiBaoCao: r.nguoi_bao_cao || '', capBaoCao: r.cap_bao_cao, ghiChu: r.ghi_chu || '',
});

/** Cột tệp nhập (CSV từ Excel) — tiêu đề tiếng Việt như mẫu WinSoft "Thêm dữ liệu từ file excel". */
export const SST_CSV_COLS: [keyof SstIn, string][] = [
  ['ngayBaoCao', 'Ngày báo cáo'],
  ['thoiGian', 'Thời gian xảy ra'],
  ['khoa', 'Khoa/Phòng'],
  ['diaDiem', 'Địa điểm'],
  ['benhNhan', 'Người bệnh'],
  ['thuoc', 'Thuốc'],
  ['moTa', 'Mô tả sự cố'],
  ['hinhThuc', 'Hình thức'],
  ['mucDo', 'Mức độ'],
  ['hauQua', 'Hậu quả'],
  ['cachXuTri', 'Cách xử trí'],
  ['giaiPhap', 'Giải pháp'],
  ['trachNhiem', 'Trách nhiệm'],
  ['nguoiBaoCao', 'Người báo cáo'],
  ['ghiChu', 'Ghi chú'],
];

export function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}
export const norm = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, '');
export const dateIn = (s: string): string => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/.exec(s.trim());
  if (!m) return s.trim();
  const d = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return m[4] ? `${d}T${m[4].padStart(2, '0')}:${m[5]}` : d;
};

/** Đọc bảng CSV (dấu , hoặc ;, bỏ BOM) → tiêu đề đã chuẩn hóa (không dấu, thường) + các dòng. */
export function docBangCsv(text: string): { head: string[]; rows: string[][] } {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return { head: [], rows: [] };
  const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
  return { head: splitCsvLine(lines[0], sep).map(norm), rows: lines.slice(1).map((l) => splitCsvLine(l, sep)) };
}

/** Đọc CSV (dấu , hoặc ;), nhận dạng cột theo tiêu đề; ngày dd/MM/yyyy; hình thức / mức độ theo nhãn hoặc mã. */
export function docSstCsv(text: string): { rows: SstIn[]; loi: string[] } {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], loi: ['Tệp không có dữ liệu'] };
  const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
  const head = splitCsvLine(lines[0], sep).map(norm);
  const idx = SST_CSV_COLS.map(([k, label]) => [k, head.indexOf(norm(label))] as const);
  const loi: string[] = [];
  if (idx.find(([k]) => k === 'moTa')?.[1] === -1) return { rows: [], loi: ['Thiếu cột "Mô tả sự cố"'] };
  const htByLabel = new Map(Object.entries(HINH_THUC_SST).flatMap(([k, v]) => [[norm(v), k], [norm(k), k], [norm(v.split(' (')[0]), k]]));
  const rows: SstIn[] = [];
  for (const [i, l] of lines.slice(1).entries()) {
    const c = splitCsvLine(l, sep);
    const o: SstIn = {};
    for (const [k, j] of idx) if (j >= 0 && c[j]) o[k] = c[j];
    if (o.ngayBaoCao) o.ngayBaoCao = dateIn(o.ngayBaoCao);
    if (o.thoiGian) o.thoiGian = dateIn(o.thoiGian);
    if (o.hinhThuc) o.hinhThuc = htByLabel.get(norm(o.hinhThuc)) || 'khac';
    if (o.mucDo) o.mucDo = o.mucDo.trim().charAt(0).toUpperCase();
    if (!o.moTa) {
      loi.push(`Dòng ${i + 2}: thiếu mô tả — bỏ qua`);
      continue;
    }
    rows.push(o);
  }
  return { rows, loi };
}
