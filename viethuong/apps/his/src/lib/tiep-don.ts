/**
 * Đợt 7 — tiếp đón: giữ / trả thẻ BHYT-CCCD (frmHis_TraTheBHYT_CMND, core /td/giu-the*) và tra cứu thông tuyến
 * BHYT (frmHis_KiemTraThongTuyenBHYT: cổng BHXH qua legacy-gateway, nhật ký ở core /td/thong-tuyen*).
 */
import { coreReq } from './core-api';
import { bhytTraCuuThe } from './legacy-api';

const qs = (o: Record<string, string | number | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();

export type TheGiu = {
  id: number; encounter_ref: string; patient_ref: string | null; patient_name: string | null; loai: 'bhyt' | 'cccd' | 'khac';
  so_the: string | null; note: string | null; nhan_at: string; nhan_by: string | null; tra_at: string | null; tra_by: string | null;
};
export const LOAI_GIAY: Record<TheGiu['loai'], string> = { bhyt: 'Thẻ BHYT', cccd: 'CCCD', khac: 'Giấy tờ khác' };

export const listGiuThe = (c: string, o: { trangThai?: 'dang-giu' | 'da-tra' | 'all'; from?: string; to?: string; encounter?: string }): Promise<{ rows: TheGiu[]; dang_giu: number }> =>
  coreReq('GET', `/td/giu-the?${qs({ cskcbCode: c, trang_thai: o.trangThai, from: o.from, to: o.to, encounter: o.encounter })}`);
export const nhanThe = (c: string, b: { encounterRef: string; patientRef?: string; patientName?: string; loai: TheGiu['loai']; soThe?: string; note?: string }): Promise<{ id: number }> =>
  coreReq('POST', '/td/giu-the/nhan', { cskcbCode: c, ...b });
export const traThe = (c: string, ids: number[]): Promise<{ tra: number }> => coreReq('POST', '/td/giu-the/tra', { cskcbCode: c, ids });

export type TraCuuInput = { maThe: string; hoTen: string; ngaySinh: string; hoTenCb: string; cccdCb: string };
export type LichSuKcb = { maHoSo?: string; maCSKCB?: string; tuNgay?: string; denNgay?: string; ngayVao?: string; ngayRa?: string; tenBenh?: string; tinhTrang?: string; kqDieuTri?: string; lyDoVV?: string };
export type TraCuuKq = {
  ok: boolean;
  dryRun?: boolean;
  message?: string;
  maKetQua?: string;
  thongDiep?: string;
  request?: { url: string; body: Record<string, string> };
  ketQua?: Record<string, unknown> & { dsLichSuKCB2018?: LichSuKcb[]; dsLichSuKCB?: LichSuKcb[] };
  error?: string;
};
/** Gọi cổng BHXH qua gateway; mặc định chỉ xem trước (không gọi mạng) khi gateway chưa bật BHXH_CONG_ENABLED. */
export const traCuuThongTuyen = (c: string, input: TraCuuInput, confirm: boolean): Promise<TraCuuKq> =>
  bhytTraCuuThe<TraCuuKq>(c, { ...input, ngaySinh: ngaySinhCong(input.ngaySinh) }, confirm);

export type TraCuuLog = { id: number; ma_the: string; ho_ten: string | null; ngay_sinh: string | null; ma_ket_qua: string | null; thong_diep: string | null; dry_run: boolean; ket_qua: Record<string, unknown> | null; created_by: string | null; created_at: string };
export const luuTraCuu = (c: string, b: { maThe: string; hoTen?: string; ngaySinh?: string; patientRef?: string; maKetQua?: string; thongDiep?: string; dryRun?: boolean; ketQua?: unknown }): Promise<{ id: number }> =>
  coreReq('POST', '/td/thong-tuyen/luu', { cskcbCode: c, ...b });
export const listTraCuu = (c: string, o: { maThe?: string; from?: string; to?: string }): Promise<{ rows: TraCuuLog[] }> =>
  coreReq('GET', `/td/thong-tuyen?${qs({ cskcbCode: c, ma_the: o.maThe, from: o.from, to: o.to })}`);

/** Chuẩn hóa ngày sinh nhập (yyyy-MM-dd, dd/MM/yyyy, yyyy) → dạng cổng (dd/MM/yyyy hoặc yyyy). */
export function ngaySinhCong(v: string): string {
  const s = v.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return s;
}

/** Thẻ có thông tuyến KCB tại cơ sở không: mã KQ 000/004 và (nếu có) mã ĐKBĐ, hạn thẻ. */
export function danhGiaThongTuyen(kq: TraCuuKq, maCskcb: string, ngay = new Date()): { ok: boolean; ghiChu: string[] } {
  const g: string[] = [];
  if (kq.dryRun) return { ok: false, ghiChu: ['Chế độ thử — chưa tra cứu thật trên cổng BHXH'] };
  const ma = String(kq.maKetQua || '');
  if (ma !== '000' && ma !== '004') g.push(kq.thongDiep || `Mã kết quả ${ma}`);
  const r = kq.ketQua || {};
  const den = String(r.gtTheDen || r.gtTheDenMoi || '');
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(den);
  if (m && new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 23, 59) < ngay) g.push(`Thẻ hết hạn ${den}`);
  const dkbd = String(r.maDKBD || r.maDKBDMoi || '');
  if (dkbd && dkbd !== maCskcb) g.push(`Nơi ĐK KCB BĐ ${dkbd} khác cơ sở ${maCskcb} — xác định đúng/trái tuyến khi tiếp đón`);
  return { ok: g.length === 0, ghiChu: g };
}
