/**
 * Đợt 9j:
 *   GiftCode ưu đãi (frmHis_DSUuDai_NhanGiftCode, frmHis_ViewXacNhan_NhanGiftCode) — core /gift
 *   Thống kê DV KSK sổ KSK (frmKBSo_KSK_ThongKe_DVKSK) — core /kskbc
 *   Chuyển đổi đối tượng DVKT - thuốc (frmChuyenDoiDoiTuong_DVKT_Thuoc) — ChargeItem Medplum
 *   Chỉ định DV ưu đãi / hẹn DV (frmKB_ChiDinhDichVu_UuDai, frmKB_ChiDinhDichVu_Hen) — tính giá / ngày hẹn
 */
import type { ChargeItem } from '@medplum/fhirtypes';
import { readChargeSnapshot } from './bhyt-catalog';
import { chargeAmountVnd } from './bhyt-share';
import { coreReq } from './core-api';
import { dateIn, docBangCsv, norm } from './duoc-9i';

const qs = (o: Record<string, string | number | undefined | null>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();

// ---------- GiftCode ----------
export type GiftRow = { id: string; dot: string; ma_bn: string | null; patient_ref: string | null; ho_ten: string; ngay_sinh: string | null; cmnd: string | null; the_bhyt: string | null; dia_chi: string | null; sdt: string | null; so_luong: number; da_phat: boolean; ngay_phat: string | null; user_phat: string | null; ma_code: string | null; ghi_chu: string | null };
export type GiftIn = { id?: string; dot?: string; maBn?: string; patientRef?: string; hoTen: string; ngaySinh?: string; cmnd?: string; theBhyt?: string; diaChi?: string; sdt?: string; soLuong?: number; ghiChu?: string };
export const giftDs = (c: string, o: { dot?: string; daPhat?: '0' | '1'; q?: string } = {}): Promise<{ rows: GiftRow[]; dots: { dot: string; n: number; da_phat: number }[] }> => coreReq('GET', `/gift/ds?${qs({ cskcbCode: c, ...o })}`);
export const giftSave = (c: string, rows: GiftIn[]): Promise<{ ids: string[] }> => coreReq('POST', '/gift/save', { cskcbCode: c, rows });
export const giftPhat = (c: string, id: string, maCode?: string): Promise<{ ok: boolean }> => coreReq('POST', '/gift/phat', { cskcbCode: c, id, maCode });
export const giftHuyPhat = (c: string, id: string, lyDo: string): Promise<{ ok: boolean }> => coreReq('POST', '/gift/huy-phat', { cskcbCode: c, id, lyDo });
export const giftXoa = (c: string, id: string): Promise<{ ok: boolean }> => coreReq('POST', '/gift/xoa', { cskcbCode: c, id });

export const GIFT_CSV_COLS: [keyof GiftIn, string][] = [
  ['maBn', 'Mã BN'],
  ['hoTen', 'Họ và tên'],
  ['ngaySinh', 'Ngày sinh'],
  ['cmnd', 'CMND'],
  ['theBhyt', 'Số thẻ BHYT'],
  ['diaChi', 'Địa chỉ'],
  ['sdt', 'Điện thoại'],
  ['soLuong', 'SL GiftCode'],
  ['ghiChu', 'Ghi chú'],
];

/** Đọc tệp Excel (CSV) danh sách nhận GiftCode; gán đợt; bỏ dòng thiếu họ tên; ngày dd/MM/yyyy → ISO. */
export function docGiftCsv(text: string, dot: string): { rows: GiftIn[]; loi: string[] } {
  const { head, rows } = docBangCsv(text);
  const idx = GIFT_CSV_COLS.map(([k, label]) => [k, head.indexOf(norm(label))] as const);
  if (idx.find(([k]) => k === 'hoTen')?.[1] === -1) return { rows: [], loi: ['Thiếu cột "Họ và tên"'] };
  const out: GiftIn[] = [];
  const loi: string[] = [];
  rows.forEach((c, i) => {
    const o: Record<string, string | number> = { dot };
    for (const [k, j] of idx) if (j >= 0 && c[j]) o[k] = c[j];
    if (!o.hoTen) {
      loi.push(`Dòng ${i + 2}: thiếu họ tên`);
      return;
    }
    if (o.ngaySinh) o.ngaySinh = dateIn(String(o.ngaySinh));
    if (o.soLuong) o.soLuong = Number(o.soLuong) || 1;
    if (o.cmnd) o.cmnd = String(o.cmnd).replace(/\D/g, '');
    out.push(o as unknown as GiftIn);
  });
  return { rows: out, loi };
}

// ---------- Thống kê DV KSK ----------
export type KskTkRow = { ma: string; ten: string; nhom: string | null; so_cd: number; da_th: number; cd_them: number; thanh_tien: number; cty_tra: number; bn_tra: number; so_hd: number };
export type KskTk = { from: string; to: string; so_nv: number; tong: { so_cd: number; da_th: number; thanh_tien: number; cty_tra: number; bn_tra: number }; rows: KskTkRow[] };
export const kskThongKeDv = (c: string, from: string, to: string, o: { contractId?: string; nguon?: 'goi' | 'them' } = {}): Promise<KskTk> => coreReq('GET', `/kskbc/thong-ke-dv?${qs({ cskcbCode: c, from, to, ...o })}`);

// ---------- Chuyển đổi đối tượng ----------
export type DoiTuongDong = 'bhyt' | 'dv';
export type DongChuyenDoi = { id: string; ten: string; loai: 'thuoc' | 'dvkt'; sl: number; tien: number; giaBhyt?: number; doiTuong: DoiTuongDong; daThu: boolean; coMaBhyt: boolean };

export function dongChuyenDoi(c: ChargeItem, encBhyt: boolean): DongChuyenDoi {
  const s = readChargeSnapshot(c.extension);
  const thuoc = (c.supportingInformation?.[0]?.reference || '').startsWith('MedicationRequest/');
  return {
    id: c.id || '',
    ten: c.code?.text || c.code?.coding?.[0]?.display || 'Chi phí',
    loai: thuoc ? 'thuoc' : 'dvkt',
    sl: c.quantity?.value || 1,
    tien: chargeAmountVnd(c),
    giaBhyt: s?.priceBhyt,
    doiTuong: encBhyt && s && !s.nonBhyt && (s.maBhyt || s.priceBhyt != null) ? 'bhyt' : 'dv',
    daThu: c.status === 'billed',
    coMaBhyt: !!(s?.maBhyt || s?.priceBhyt != null),
  };
}

/** Kiểm tra chuyển đổi: trả danh sách dòng được đổi + lý do chặn từng dòng (WinSoft chặn dòng đã thu, hồ sơ đã gửi BHYT). */
export function kiemTraChuyenDoi(rows: DongChuyenDoi[], chon: string[], moi: DoiTuongDong, o: { encBhyt: boolean; hoSoDaChot: boolean }): { doi: DongChuyenDoi[]; chan: string[] } {
  const doi: DongChuyenDoi[] = [];
  const chan: string[] = [];
  if (o.hoSoDaChot) return { doi, chan: ['Hồ sơ BHYT đã lưu / gửi BV01 — sửa tại màn Kiểm duyệt BV01'] };
  for (const r of rows.filter((x) => chon.includes(x.id))) {
    if (r.doiTuong === moi) continue;
    if (r.daThu) chan.push(`${r.ten}: đã thu tiền — hủy phiếu thu trước`);
    else if (moi === 'bhyt' && !o.encBhyt) chan.push(`${r.ten}: lượt khám không phải đối tượng BHYT`);
    else if (moi === 'bhyt' && !r.coMaBhyt) chan.push(`${r.ten}: chưa có mã / giá BHYT trong danh mục`);
    else doi.push(r);
  }
  return { doi, chan };
}

// ---------- Chỉ định ưu đãi / hẹn ----------
/** Giá sau ưu đãi: theo % giảm hoặc giá ưu đãi nhập tay (không âm, không vượt giá gốc). */
export function giaUuDai(goc: number, o: { pct?: number | ''; gia?: number | '' }): { gia: number; giam: number; loi?: string } {
  if (o.gia !== '' && o.gia != null) {
    const g = Number(o.gia);
    if (!(g >= 0)) return { gia: goc, giam: 0, loi: 'Giá ưu đãi không hợp lệ' };
    if (g > goc) return { gia: goc, giam: 0, loi: 'Giá ưu đãi lớn hơn giá gốc' };
    return { gia: g, giam: goc - g };
  }
  const p = o.pct === '' || o.pct == null ? 0 : Number(o.pct);
  if (!(p >= 0 && p <= 100)) return { gia: goc, giam: 0, loi: '% ưu đãi 0–100' };
  const gia = Math.round((goc * (100 - p)) / 100);
  return { gia, giam: goc - gia };
}

/** Ngày hẹn CLS hợp lệ: sau hôm nay, trong 180 ngày. */
export function kiemTraNgayHen(ngay: string, today: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}/.test(ngay)) return 'Chọn ngày hẹn';
  const d = ngay.slice(0, 10);
  if (d <= today) return 'Ngày hẹn phải sau hôm nay';
  if ((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000 > 180) return 'Hẹn tối đa 180 ngày';
  return null;
}
