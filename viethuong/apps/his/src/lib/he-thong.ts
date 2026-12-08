/**
 * Tiện ích / hệ thống (core /ht/*) — đợt 4c:
 *  - nhật ký kiểm tra QR CCCD / thẻ BHYT (frmHis_KiemTra_QRCCCD — p_BHYT_Log_CheckOnline_IU)
 *  - sao lưu CSDL HIS mới (frmBackupDatabase) — chỉ quản trị
 *  - gửi mail kèm file (frmEntryEmail)
 *  - liên thông doanh thu ngày lên App (frmApp_LienThong_ThongKeDoanhThuNgay)
 * Chỉ ghi CSDL core.
 */
import { coreReq } from './core-api';

const qs = (o: Record<string, string | number | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();

// ---------------- QR CCCD ----------------
export type QrLog = {
  id: number; loai: 'cccd' | 'bhyt'; so_giay_to: string; ho_ten: string | null; ngay_sinh: string | null; gioi_tinh: string | null; dia_chi: string | null;
  ngay_cap: string | null; ket_qua: 'hop-le' | 'canh-bao' | 'loi'; ghi_chu: string | null; patient_ref: string | null; created_by: string | null; created_at: string;
};
export type QrLogInput = {
  loai: 'cccd' | 'bhyt'; soGiayTo: string; hoTen?: string; ngaySinh?: string; gioiTinh?: string; diaChi?: string; ngayCap?: string;
  ketQua?: 'hop-le' | 'canh-bao' | 'loi'; ghiChu?: string; patientRef?: string;
};
export const QR_KET_QUA_LABEL: Record<string, string> = { 'hop-le': 'Hợp lệ', 'canh-bao': 'Cảnh báo', loi: 'Lỗi' };
export const qrLogSave = (c: string, x: QrLogInput): Promise<{ id: number; lan_trong_ngay: number }> => coreReq('POST', '/ht/qr-log/save', { cskcbCode: c, ...x });
export const qrLogList = (c: string, from?: string, to?: string, so?: string): Promise<{ rows: QrLog[] }> =>
  coreReq('GET', `/ht/qr-log?${qs({ cskcbCode: c, from, to, so })}`);

// ---------------- Sao lưu ----------------
export type BackupLog = { id: number; cskcb_code: string | null; file_name: string; tables: number; total_rows: number; bytes: number; created_by: string | null; created_at: string };
export const saoLuu = (c: string): Promise<{ file_name: string; table_count: number; total_rows: number; bytes: number; saved_path?: string | null; backup: unknown }> =>
  coreReq('POST', '/ht/sao-luu', { cskcbCode: c });
export const saoLuuLichSu = (c: string): Promise<{ rows: BackupLog[] }> => coreReq('GET', `/ht/sao-luu/lich-su?${qs({ cskcbCode: c })}`);

// ---------------- Email ----------------
export type EmailRow = {
  id: string; to_addr: string; cc_addr: string | null; subject: string; file_name: string | null; file_size: number | null;
  status: 'cho_gui' | 'da_gui' | 'loi'; error: string | null; attempts: number; sent_at: string | null; created_by: string | null; created_at: string;
};
export type EmailInput = { to: string; cc?: string; subject: string; body?: string; fileName?: string; fileBase64?: string };
export const EMAIL_STATUS_LABEL: Record<string, string> = { cho_gui: 'Chờ gửi', da_gui: 'Đã gửi', loi: 'Lỗi' };
export const emailGui = (c: string, m: EmailInput): Promise<{ id: string; status: EmailRow['status']; error?: string }> => coreReq('POST', '/ht/email/gui', { cskcbCode: c, ...m });
export const emailGuiLai = (c: string, id: string): Promise<{ id: string; status: EmailRow['status']; error?: string }> => coreReq('POST', '/ht/email/gui-lai', { cskcbCode: c, id });
export const emailList = (c: string, from?: string, to?: string): Promise<{ smtp: boolean; rows: EmailRow[] }> => coreReq('GET', `/ht/email?${qs({ cskcbCode: c, from, to })}`);

/** Chuỗi UTF-8 → base64 (đính kèm file HTML / CSV). */
export function textToBase64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
export async function fileToBase64(f: Blob): Promise<string> {
  const buf = new Uint8Array(await f.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

// ---------------- Doanh thu ngày lên App ----------------
export type DoanhThuNgay = {
  ngay: string; so_phieu: number; so_luot: number; thu: number; chi: number; con_lai: number;
  chi_tiet: { loai: string; chieu: 'thu' | 'chi'; so_phieu: number; tien: number }[]; da_gui?: boolean; sent_at?: string | null; lech?: boolean;
};
export const doanhThuNgay = (c: string, from: string, to: string): Promise<{ rows: DoanhThuNgay[]; tong: { thu: number; chi: number } }> =>
  coreReq('GET', `/ht/doanh-thu-ngay?${qs({ cskcbCode: c, from, to })}`);
export const guiDoanhThuApp = (c: string, from: string, to: string): Promise<{ so_ngay: number; thu: number }> => coreReq('POST', '/ht/doanh-thu-ngay/gui', { cskcbCode: c, from, to });
export const appDoanhThu = (c: string, from: string, to: string): Promise<{ rows: DoanhThuNgay[] }> => coreReq('GET', `/ht/app/doanh-thu?${qs({ cskcbCode: c, from, to })}`);
