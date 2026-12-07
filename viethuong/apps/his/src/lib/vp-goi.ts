/**
 * Đợt 8f — gói dịch vụ viện phí (frmVP_DMGoi, core /vpg/*): khai báo gói và chỉ định theo gói trong khám bệnh.
 * Khi gói có giá gói (khác tổng chi tiết), giá được phân bổ theo tỷ lệ đơn giá cho từng dịch vụ (dòng cuối nhận phần lẻ).
 */
import { coreReq } from './core-api';

export type GoiNhom = 'kham' | 'xn' | 'cdha' | 'thu-thuat' | 'khac';
export type GoiCt = { stt?: number; ma_dv: string; ten_dv: string; nhom: GoiNhom; so_luong: number; don_gia: number };
export type Goi = { id: number; ma: string; ten: string; gia_goi: number | null; la_ksk: boolean; an: boolean; ghi_chu: string | null; items: GoiCt[]; tong: number; gia_ap_dung: number; chiet_khau: number; updated_at?: string; updated_by?: string };

export const NHOM_GOI: { value: GoiNhom; label: string }[] = [
  { value: 'kham', label: 'Khám' },
  { value: 'xn', label: 'Xét nghiệm' },
  { value: 'cdha', label: 'CĐHA - TDCN' },
  { value: 'thu-thuat', label: 'Thủ thuật' },
  { value: 'khac', label: 'Khác' },
];

export const listGoi = (c: string, all = false): Promise<{ rows: Goi[] }> => coreReq('GET', `/vpg/goi?cskcbCode=${encodeURIComponent(c)}${all ? '&all=1' : ''}`);
export const saveGoi = (c: string, g: { id?: number; ma: string; ten: string; giaGoi: number | null; laKsk: boolean; an: boolean; ghiChu?: string; items: GoiCt[] }): Promise<{ id: number }> =>
  coreReq('POST', '/vpg/goi/save', { cskcbCode: c, ...g, items: g.items.map((i) => ({ maDv: i.ma_dv, tenDv: i.ten_dv, nhom: i.nhom, soLuong: i.so_luong, donGia: i.don_gia })) });
export const anGoi = (c: string, id: number, an: boolean): Promise<unknown> => coreReq('POST', '/vpg/goi/an', { cskcbCode: c, id, an });
export const xoaGoi = (c: string, id: number): Promise<unknown> => coreReq('POST', '/vpg/goi/xoa', { cskcbCode: c, id });
export const ghiApDungGoi = (c: string, id: number, encounterRef: string, soDv: number, tong: number): Promise<{ id: number }> =>
  coreReq('POST', '/vpg/goi/ap-dung', { cskcbCode: c, id, encounterRef, soDv, tong });
export const thongKeGoi = (c: string, from?: string, to?: string): Promise<{ rows: { ma: string; ten: string; so_luot: number; doanh_thu: number }[] }> =>
  coreReq('GET', `/vpg/goi/thong-ke?cskcbCode=${encodeURIComponent(c)}${from && to ? `&from=${from}&to=${to}` : ''}`);

/** Đơn giá thực tính cho từng dòng (theo 1 đơn vị) sau khi phân bổ giá gói. Tổng (đơn giá × SL) = giá gói. */
export function phanBoGiaGoi(items: GoiCt[], giaGoi: number | null): number[] {
  const tong = items.reduce((s, i) => s + i.so_luong * i.don_gia, 0);
  if (giaGoi == null || Math.round(giaGoi) === Math.round(tong)) return items.map((i) => i.don_gia);
  if (!items.length) return [];
  const out: number[] = [];
  let used = 0;
  items.forEach((i, k) => {
    if (k === items.length - 1) {
      out.push(Math.round(((giaGoi - used) / i.so_luong) * 100) / 100);
      return;
    }
    const line = tong > 0 ? Math.round((giaGoi * i.so_luong * i.don_gia) / tong) : 0;
    used += line;
    out.push(Math.round((line / i.so_luong) * 100) / 100);
  });
  return out;
}
