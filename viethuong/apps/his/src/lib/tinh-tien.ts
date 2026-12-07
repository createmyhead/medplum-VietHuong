/** frmVP_TinhTien — tính tiền hoàn trả cho khách (hàm thuần). */

/** Nhận tiền: chấp nhận "500.000", "500000", "1,200,000", "500k". Không đọc được → 0. */
export function parseTien(s: string): number {
  const t = s.trim().toLowerCase().replace(/\s/g, '');
  const k = /k$/.test(t);
  const v = Number(t.replace(/k$/, '').replace(/[.,]/g, ''));
  return Number.isFinite(v) ? v * (k ? 1000 : 1) : 0;
}

/** Tiền hoàn trả; âm = khách đưa thiếu. */
export const tienHoanTra = (thucThu: number, nhan: number): number => Math.round(nhan - thucThu);
