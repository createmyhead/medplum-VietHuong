/**
 * Danh mục / khai báo dùng chung HIS mới (core /dmc/*) — đợt 5.
 * Cấu trúc loại do core trả về (/dmc/loai); nhập từ WinSoft: đọc form WinSoft chỉ SELECT qua legacy-gateway rồi gửi lên core.
 */
import { coreReq } from './core-api';
import { wsReportRun } from './legacy-api';

const qs = (o: Record<string, string | number | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();

export type DmField = { k: string; c: string; t: 'text' | 'long' | 'int' | 'num' | 'bool' | 'date' | 'select' | 'ref' | 'time'; req: boolean; opts?: string[]; ref?: string; w?: number; min?: number; max?: number; s?: string };
export type DmLoai = { loai: string; title: string; group: string; forms: string[]; autoMa: boolean; src: { form: string; index: number; values?: Record<string, unknown> } | null; fields: DmField[] };
export type DmRow = { id: string; ma: string; ten: string; stt: number; an: boolean; nguon: 'his' | 'winsoft'; updated_by: string | null; updated_at: string } & Record<string, unknown>;
export type DmLog = { id: number; ma: string; action: string; before: Record<string, unknown> | null; after: Record<string, unknown> | null; created_by: string | null; created_at: string };
export type NhapKetQua = { them: number; cap_nhat: number; bo_qua: number; loi: { dong: number; loi: string }[] };

let loaiCache: Promise<DmLoai[]> | undefined;
export const dmLoai = (c: string): Promise<DmLoai[]> => {
  loaiCache ||= coreReq<{ rows: DmLoai[] }>('GET', `/dmc/loai?${qs({ cskcbCode: c })}`)
    .then((r) => r.rows)
    .catch((e) => {
      loaiCache = undefined;
      throw e;
    });
  return loaiCache;
};
export const dmDem = (c: string): Promise<{ rows: { loai: string; n: number }[] }> => coreReq('GET', `/dmc/dem?${qs({ cskcbCode: c })}`);
export const dmList = (c: string, loai: string, o: { q?: string; an?: boolean } = {}): Promise<{ rows: DmRow[] }> =>
  coreReq('GET', `/dmc/list?${qs({ cskcbCode: c, loai, q: o.q, an: o.an ? '1' : undefined })}`);
export const dmSave = (c: string, loai: string, row: Record<string, unknown>, oldMa?: string): Promise<{ ma: string; action: string }> =>
  coreReq('POST', '/dmc/save', { cskcbCode: c, loai, row, oldMa, isNew: !oldMa });
export const dmXoa = (c: string, loai: string, ma: string): Promise<{ deleted: number }> => coreReq('POST', '/dmc/xoa', { cskcbCode: c, loai, ma });
export const dmKhoa = (c: string, loai: string, ma: string, an: boolean): Promise<{ ok: boolean }> => coreReq('POST', '/dmc/khoa', { cskcbCode: c, loai, ma, an });
export const dmLichSu = (c: string, loai: string, ma?: string): Promise<{ rows: DmLog[] }> => coreReq('GET', `/dmc/lich-su?${qs({ cskcbCode: c, loai, ma })}`);
export const dmNhap = (c: string, loai: string, rows: Record<string, unknown>[], ghiDe: boolean): Promise<NhapKetQua> => coreReq('POST', '/dmc/nhap', { cskcbCode: c, loai, rows, ghiDe });

/** Đọc dữ liệu form WinSoft (chỉ SELECT) để nhập vào HIS mới. */
export async function docWinsoft(c: string, d: DmLoai): Promise<Record<string, unknown>[]> {
  if (!d.src) throw new Error('Loại này không có nguồn WinSoft — nhập trực tiếp trên HIS mới');
  const r = await wsReportRun(c, d.src.form, d.src.index, d.src.values || {});
  if (!r.ok) throw new Error(r.error || 'Không đọc được dữ liệu WinSoft');
  return r.rows || [];
}

/** Giá trị hiển thị của 1 ô. */
export function cellOf(f: DmField, v: unknown): string {
  if (v == null || v === '') return '';
  if (f.t === 'bool') return v ? '✓' : '';
  if (f.t === 'date') return String(v).split('-').reverse().join('/');
  if (f.t === 'num' || f.t === 'int') return Number(v).toLocaleString('vi-VN');
  return String(v);
}

/** Kiểm tra phía giao diện (core kiểm tra lại). */
export function validateRow(d: DmLoai, row: Record<string, unknown>): string[] {
  const errs: string[] = [];
  for (const f of d.fields) {
    const v = row[f.k];
    const empty = v == null || String(v).trim() === '';
    if (f.req && empty && !(f.k === 'ma' && d.autoMa)) errs.push(`${f.c}: bắt buộc nhập`);
    if (empty) continue;
    if (f.t === 'int' || f.t === 'num') {
      const x = Number(v);
      if (!Number.isFinite(x) || (f.t === 'int' && !Number.isInteger(x))) errs.push(`${f.c}: phải là ${f.t === 'int' ? 'số nguyên' : 'số'}`);
      else if (f.min != null && x < f.min) errs.push(`${f.c}: tối thiểu ${f.min}`);
      else if (f.max != null && x > f.max) errs.push(`${f.c}: tối đa ${f.max}`);
    }
    if (f.t === 'select' && f.opts && !f.opts.includes(String(v))) errs.push(`${f.c}: giá trị không hợp lệ`);
  }
  return errs;
}
