/**
 * Đợt 8i — chiết khấu bác sĩ / người giới thiệu / người gửi mẫu (frmConfirmDiscountDoctorDone, …DoctorPointed, …Intro, …_NguoiGuiMau):
 *   Dòng dịch vụ đã thu (ChargeItem Medplum) → người hưởng theo loại:
 *     thuc-hien  bác sĩ thực hiện (CLS) / bác sĩ khám
 *     chi-dinh   bác sĩ chỉ định
 *     gioi-thieu người giới thiệu ghi trên lượt khám lúc tiếp đón (Encounter extension)
 *     gui-mau    người giới thiệu / gửi mẫu, chỉ dòng xét nghiệm
 *   % lấy theo khai báo /dmc/ck-ty-le (người + dịch vụ cụ thể thắng người, thắng dịch vụ, thắng "tất cả");
 *   gửi mẫu không có khai báo → % "Chiết khấu gửi mẫu" của người giới thiệu (/dmc/nguoi-gioi-thieu).
 *   Xác nhận chi = chốt số tiền ở core (/ck/*), dòng đã chốt không tính lại.
 */
import type { Encounter, Extension } from '@medplum/fhirtypes';
import type { ChargeLine } from './bc-medplum';
import { coreReq } from './core-api';

export type LoaiCk = 'thuc-hien' | 'chi-dinh' | 'gioi-thieu' | 'gui-mau';
export const LOAI_CK: { value: LoaiCk; label: string; title: string; winsoft: string }[] = [
  { value: 'thuc-hien', label: 'BS thực hiện', title: 'Chiết khấu bác sĩ thực hiện (khám, CLS, XN, PTTT)', winsoft: 'ConfirmDiscountDoctorDone' },
  { value: 'chi-dinh', label: 'BS chỉ định', title: 'Chiết khấu bác sĩ chỉ định', winsoft: 'ConfirmDiscountDoctorPointed' },
  { value: 'gioi-thieu', label: 'Người giới thiệu', title: 'Chiết khấu người giới thiệu', winsoft: 'ConfirmDiscountIntro' },
  { value: 'gui-mau', label: 'Người gửi mẫu', title: 'Chiết khấu người gửi mẫu', winsoft: 'ConfirmDiscount_NguoiGuiMau' },
];

export const GIOI_THIEU_EXT = 'https://viethuong.vn/fhir/StructureDefinition/nguoi-gioi-thieu';
export const GIOI_THIEU_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/nguoi-gioi-thieu';
export const gioiThieuExt = (ma: string, ten: string): Extension => ({ url: GIOI_THIEU_EXT, valueCoding: { system: GIOI_THIEU_SYSTEM, code: ma, display: ten } });
export const gioiThieuOf = (e?: Encounter): { ma: string; ten: string } | undefined => {
  const c = e?.extension?.find((x) => x.url === GIOI_THIEU_EXT)?.valueCoding;
  return c?.code ? { ma: c.code, ten: c.display || c.code } : undefined;
};

export type TyLe = { loai: string; ten?: string; dich_vu?: string; pct: number; an?: boolean };
export type CkDong = {
  _key: string;
  nguoi: string;
  encounter: string;
  patient: string;
  ngay: string;
  ma_dv: string;
  ten_dv: string;
  nhom: string;
  sl: number;
  thanh_tien: number;
  pct: number;
  tien_ck: number;
  da_chot: boolean;
};

const fold = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
const khopNguoi = (khai: string, nguoi: string, ma?: string): boolean => {
  const k = fold(khai);
  return !!k && (k === fold(nguoi) || (!!ma && k === fold(ma)));
};

/** % chiết khấu cho 1 dòng; undefined = không có khai báo. */
export function tyLeCk(rates: TyLe[], loai: LoaiCk, nguoi: string, ma: string | undefined, maDv: string, nhom: string): number | undefined {
  let best: { s: number; pct: number } | undefined;
  for (const r of rates) {
    if (r.an || r.loai !== loai) continue;
    const dv = String(r.dich_vu || '').split(/[,;\s]+/).filter(Boolean);
    const coNguoi = !!String(r.ten || '').trim();
    if (coNguoi && !khopNguoi(String(r.ten), nguoi, ma)) continue;
    if (dv.length && !dv.some((d) => d === maDv || d === nhom)) continue;
    const s = (coNguoi ? 2 : 0) + (dv.length ? 1 : 0);
    if (!best || s > best.s) best = { s, pct: Number(r.pct) || 0 };
  }
  return best?.pct;
}

/** Dòng chiết khấu trong kỳ theo loại. Dòng không có người hưởng hoặc % = 0 bị bỏ. */
export function tinhChietKhau(
  lines: ChargeLine[],
  loai: LoaiCk,
  rates: TyLe[],
  o: { enc?: Map<string, Encounter>; gioiThieuPct?: Map<string, number>; daChot?: Map<string, { pct: number; tien_ck: number; nguoi: string }>; patientName?: (ref: string) => string } = {}
): CkDong[] {
  const out: CkDong[] = [];
  for (const l of lines) {
    if (loai === 'gui-mau' && l.nhom !== 'xn') continue;
    const key = `ChargeItem/${l.id}`;
    const chot = o.daChot?.get(key);
    let nguoi = '';
    let ma: string | undefined;
    if (loai === 'thuc-hien') nguoi = l.bac_si;
    else if (loai === 'chi-dinh') nguoi = l.bac_si_cd || '';
    else {
      const gt = gioiThieuOf(o.enc?.get(l.encounter));
      if (gt) {
        ma = gt.ma;
        nguoi = `${gt.ma} · ${gt.ten}`;
      }
    }
    if (chot) nguoi = chot.nguoi;
    if (!nguoi || nguoi.startsWith('(')) continue;
    let pct = chot?.pct ?? tyLeCk(rates, loai, nguoi.includes(' · ') ? nguoi.split(' · ')[1] : nguoi, ma, l.code, l.nhom);
    if (pct === undefined && loai === 'gui-mau' && ma) pct = o.gioiThieuPct?.get(ma);
    if (!pct) continue;
    out.push({
      _key: key,
      nguoi,
      encounter: l.encounter,
      patient: o.patientName?.(l.patient) || l.patient,
      ngay: l.date.slice(0, 10),
      ma_dv: l.code,
      ten_dv: l.name,
      nhom: l.nhom,
      sl: l.qty,
      thanh_tien: l.amount,
      pct,
      tien_ck: chot?.tien_ck ?? Math.round((l.amount * pct) / 100),
      da_chot: !!chot,
    });
  }
  return out.sort((a, b) => a.nguoi.localeCompare(b.nguoi, 'vi') || a.ngay.localeCompare(b.ngay));
}

export function tongTheoNguoi(rows: CkDong[]): { _key: string; nguoi: string; so_dong: number; thanh_tien: number; tien_ck: number; da_chot: number; chua_chot: number }[] {
  const g = new Map<string, { so_dong: number; thanh_tien: number; tien_ck: number; da_chot: number }>();
  for (const r of rows) {
    const o = g.get(r.nguoi) || { so_dong: 0, thanh_tien: 0, tien_ck: 0, da_chot: 0 };
    o.so_dong++;
    o.thanh_tien += r.thanh_tien;
    o.tien_ck += r.tien_ck;
    if (r.da_chot) o.da_chot += r.tien_ck;
    g.set(r.nguoi, o);
  }
  return [...g.entries()].map(([nguoi, o]) => ({ _key: nguoi, nguoi, ...o, chua_chot: o.tien_ck - o.da_chot })).sort((a, b) => b.tien_ck - a.tien_ck);
}

const qs = (o: Record<string, string>): string => new URLSearchParams(o).toString();
export type CkChot = { line_key: string; nguoi: string; pct: number; tien_ck: number; created_by: string | null; created_at: string };
export const ckDs = (c: string, loai: LoaiCk, from: string, to: string): Promise<{ rows: CkChot[] }> => coreReq('GET', `/ck/ds?${qs({ cskcbCode: c, loai, from, to })}`);
export const ckXacNhan = (c: string, loai: LoaiCk, rows: CkDong[]): Promise<{ them: number; bo_qua: number }> =>
  coreReq('POST', '/ck/xac-nhan', {
    cskcbCode: c,
    loai,
    rows: rows.map((r) => ({ lineKey: r._key, nguoi: r.nguoi, encounterRef: r.encounter || undefined, patient: r.patient, ngay: r.ngay, maDv: r.ma_dv, tenDv: r.ten_dv, thanhTien: r.thanh_tien, pct: r.pct })),
  });
export const ckHuy = (c: string, loai: LoaiCk, lineKeys: string[], lyDo: string): Promise<{ huy: number }> => coreReq('POST', '/ck/huy', { cskcbCode: c, loai, lineKeys, lyDo });
