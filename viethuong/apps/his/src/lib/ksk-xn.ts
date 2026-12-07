/**
 * Đợt 8g — xét nghiệm KSK (core /kskxn/*): lấy mẫu, kết quả theo chỉ số, sổ XN KSK, tổng hợp KQ CLS bệnh lý.
 */
import { coreReq } from './core-api';
import { LAB_BO_XN } from './cls-templates';

const qs = (o: Record<string, string | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '') as [string, string][]).toString();

export type KskLabValue = { code: string; name: string; value: string; unit: string | null; ref_low: number | null; ref_high: number | null; flag: '' | 'H' | 'L' };
export type KskXnRow = {
  id: string; service_code: string; service_name: string; group_name: string | null; performed: boolean;
  sample_at: string | null; sample_by: string | null; sample_no: number | null; lab_values: KskLabValue[] | null; result_at: string | null; result_by: string | null; result_text: string | null;
  member_id: string; staff_code: string; full_name: string; gender: string; birth_date: string; package_code: string | null; member_status: string; checkin_at: string | null;
  contract_id: string; contract_code: string; company_name: string;
};
export type KskTongHop = {
  tong: { loai: string; ma: string; ten: string; so_lam: number; tang: number; giam: number; bat_thuong: number; ty_le: number }[];
  chi_tiet: { contract_code: string; company_name: string; staff_code: string; full_name: string; gender: string; birth_date: string; chi_so: string; ket_qua: string; danh_gia: string }[];
  so_nv: number; so_nv_bat_thuong: number;
};
export type KskXnFilter = { contractId?: string; from: string; to: string; trangThai?: 'cho-lay' | 'da-lay' | 'co-kq' | ''; q?: string };

export const kskXnDs = (c: string, f: KskXnFilter): Promise<{ rows: KskXnRow[] }> =>
  coreReq('GET', `/kskxn/ds?${qs({ cskcbCode: c, contract_id: f.contractId, from: f.from, to: f.to, trang_thai: f.trangThai, q: f.q })}`);
export const kskLayMau = (c: string, ids: string[], undo = false): Promise<{ lay?: number; bo_qua?: number; huy?: number }> => coreReq('POST', '/kskxn/lay-mau', { cskcbCode: c, ids, undo });
export const kskKetQua = (c: string, id: string, values: { code: string; name: string; value: string; unit?: string; refLow?: number; refHigh?: number }[], conclusion?: string): Promise<{ bat_thuong: number; result_text: string }> =>
  coreReq('POST', '/kskxn/ket-qua', { cskcbCode: c, id, values, conclusion });
export const kskSoXn = (c: string, f: { contractId?: string; from: string; to: string }): Promise<{ rows: KskXnRow[] }> =>
  coreReq('GET', `/kskxn/so?${qs({ cskcbCode: c, contract_id: f.contractId, from: f.from, to: f.to })}`);
export const kskTongHopCls = (c: string, f: { contractId?: string; from: string; to: string }): Promise<KskTongHop> =>
  coreReq('GET', `/kskxn/tong-hop?${qs({ cskcbCode: c, contract_id: f.contractId, from: f.from, to: f.to })}`);

/** Gợi ý chỉ số theo dịch vụ XN: khớp cả bộ (CTM / huyết học, sinh hóa…) → mọi chỉ số của bộ; khớp 1 chỉ số (mã hoặc tên) → chỉ số đó; không khớp → 1 dòng tự do. */
export function goiYChiSo(serviceCode: string, serviceName: string): { code: string; name: string; unit: string; refLow?: number; refHigh?: number }[] {
  const s = `${serviceCode} ${serviceName}`.toLowerCase();
  const map = (a: (typeof LAB_BO_XN)[number]['analytes'][number]): { code: string; name: string; unit: string; refLow?: number; refHigh?: number } => ({ code: a.code, name: a.display, unit: a.unit, refLow: a.refLow, refHigh: a.refHigh });
  const alias: Record<string, RegExp> = { 'HUYET-HOC': /ctm|công thức máu|huyết học|huyet hoc|tế bào máu/, 'SINH-HOA': /sinh hóa|sinh hoa/ };
  const bo = LAB_BO_XN.find((b) => s.includes(b.code.toLowerCase()) || alias[b.code]?.test(s) || s.includes(b.label.toLowerCase()));
  if (bo) return bo.analytes.map(map);
  const code = serviceCode.toUpperCase();
  for (const b of LAB_BO_XN) {
    const a = b.analytes.find((x) => x.code === code || code.endsWith(`-${x.code}`) || s.includes(x.display.toLowerCase().split(' (')[0]));
    if (a) return [map(a)];
  }
  return [{ code: serviceCode, name: serviceName, unit: '' }];
}
