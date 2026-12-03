/**
 * Đối soát tiền BHYT: tính lại theo quy tắc của HIS mới rồi so với số WinSoft đã xuất (p_130_xml1/2/3).
 *
 * Quy tắc HIS (cũng là cách WinSoft ra số trong XML 130, đọc từ mã SP p_130_xml2/3):
 *   - Mức hưởng lần khám = 100% khi tổng phần BH (T_TONGCHI_BH) < 15% lương cơ sở tại ngày khám,
 *     ngược lại = mức hưởng theo thẻ (RateBHYT theo 3 ký tự đầu thẻ, xét đúng/trái tuyến).
 *   - Dòng: Quỹ trả T_BHTT = THANH_TIEN_BH × MUC_HUONG (làm tròn 2 số lẻ);
 *           BN cùng chi trả T_BNCCT = THANH_TIEN_BH − T_BHTT (gồm cả phần Sở Y tế hỗ trợ, như WinSoft);
 *           BN tự trả T_BNTT = THANH_TIEN_BV − THANH_TIEN_BH (phần ngoài tỷ lệ / chênh giá).
 *   - XML1: các tổng = cộng chi tiết XML2 + XML3.
 * Lệch ≤ 1đ ghi là "làm tròn", > 1đ là "lệch".
 */
import { winsoftRate } from './index.ts';

export type Row130 = Record<string, unknown>;
export type HoSo130 = { XML1?: Row130[]; XML2?: Row130[]; XML3?: Row130[] };

const num = (v: unknown): number => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
const s = (v: unknown): string => (v == null ? '' : String(v)).trim();
export const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

/** Lương cơ sở theo ngày (yyyyMMdd…): NĐ 24/2023 → 1.800.000; NĐ 73/2024 → 2.340.000; NĐ 161/2026 → 2.530.000. */
export function luongCoSo(ngay: string): number {
  const d = s(ngay).slice(0, 8);
  if (d >= '20260701') return 2_530_000;
  if (d >= '20240701') return 2_340_000;
  if (d >= '20230701') return 1_800_000;
  return 1_490_000;
}
export const nguong15 = (ngay: string): number => Math.round(luongCoSo(ngay) * 0.15);

/** Mức hưởng theo thẻ từ XML1 (MA_DOITUONG_KCB 3.x = trái tuyến; 2 = cấp cứu). */
export function mucHuongThe(x1: Row130): { pct: number; found: boolean } {
  const dt = s(x1.MA_DOITUONG_KCB);
  const r = winsoftRate({
    maThe: s(x1.MA_THE_BHYT).split(';')[0],
    traiTuyen: dt.startsWith('3'),
    capCuu: dt === '2',
    giayChuyenVien: !!s(x1.GIAY_CHUYEN_TUYEN),
  });
  return { pct: r.bhytPct, found: r.found };
}

export type LineDiff = { table: 'XML2' | 'XML3'; stt: number; ma: string; ten: string; field: string; winsoft: number; his: number; delta: number; rounding: boolean };
export type HoSoReconcile = {
  maLk: string;
  ngay: string;
  tongBh: number;
  mucHuong: { winsoft: number[]; his: number; the: number; theFound: boolean; nguong: number };
  lines: LineDiff[];
  totals: { field: string; winsoft: number; his: number; delta: number; rounding: boolean }[];
  status: 'khop' | 'lam-tron' | 'lech';
  reasons: string[];
};

const MONEY = ['T_BHTT', 'T_BNCCT', 'T_BNTT'] as const;

export function reconcileHoSo(maLk: string, t: HoSo130): HoSoReconcile {
  const x1 = (t.XML1 || [])[0] || {};
  const lines = [...(t.XML2 || []).map((r) => ['XML2', r] as const), ...(t.XML3 || []).map((r) => ['XML3', r] as const)];
  const ngay = s(x1.NGAY_RA) || s(x1.NGAY_VAO);
  const tongBh = round2(lines.reduce((a, [, r]) => a + num(r.THANH_TIEN_BH), 0));
  const the = mucHuongThe(x1);
  const nguong = nguong15(ngay);
  const hisMuc = the.pct > 0 && tongBh < nguong ? 100 : the.pct;
  const wsMuc = [...new Set(lines.map(([, r]) => num(r.MUC_HUONG)))];
  const reasons: string[] = [];
  const diffs: LineDiff[] = [];
  const his = { T_BHTT: 0, T_BNCCT: 0, T_BNTT: 0 };
  for (const [table, r] of lines) {
    const bh = num(r.THANH_TIEN_BH);
    const bv = num(r.THANH_TIEN_BV);
    const bhtt = round2((bh * hisMuc) / 100);
    const exp = { T_BHTT: bhtt, T_BNCCT: round2(bh - bhtt), T_BNTT: round2(Math.max(0, bv - bh)) };
    his.T_BHTT += exp.T_BHTT;
    his.T_BNCCT += exp.T_BNCCT;
    his.T_BNTT += exp.T_BNTT;
    for (const f of MONEY) {
      const w = num(r[f]);
      const delta = round2(exp[f] - w);
      if (Math.abs(delta) > 0.005) {
        diffs.push({
          table,
          stt: num(r.STT),
          ma: s(r.MA_THUOC) || s(r.MA_DICH_VU) || s(r.MA_VAT_TU),
          ten: s(r.TEN_THUOC) || s(r.TEN_DICH_VU) || s(r.TEN_VAT_TU),
          field: f,
          winsoft: w,
          his: exp[f],
          delta,
          rounding: Math.abs(delta) <= 1,
        });
      }
    }
  }
  if (!the.found) reasons.push(`Mã đầu thẻ ${s(x1.MA_THE_BHYT).slice(0, 3)} không có trong RateBHYT`);
  if (wsMuc.length > 1) reasons.push(`WinSoft dùng nhiều mức hưởng trong 1 hồ sơ: ${wsMuc.join(', ')}`);
  if (wsMuc.length && !wsMuc.includes(hisMuc)) reasons.push(`Mức hưởng WinSoft ${wsMuc.join('/')}% ≠ HIS ${hisMuc}% (thẻ ${the.pct}%, tổng BH ${tongBh} so ngưỡng ${nguong})`);

  const totals: HoSoReconcile['totals'] = [];
  const sumTbl = (f: string): number => round2(lines.reduce((a, [, r]) => a + num(r[f]), 0));
  const tot: [string, number][] = [
    ['T_TONGCHI_BV', sumTbl('THANH_TIEN_BV')],
    ['T_TONGCHI_BH', tongBh],
    ['T_BHTT', round2(his.T_BHTT)],
    ['T_BNCCT', round2(his.T_BNCCT)],
    ['T_BNTT', round2(his.T_BNTT)],
  ];
  for (const [f, h] of tot) {
    const w = num(x1[f]);
    const delta = round2(h - w);
    if (Math.abs(delta) > 0.005) totals.push({ field: f, winsoft: w, his: h, delta, rounding: Math.abs(delta) <= 1 });
  }
  const hard = diffs.some((d) => !d.rounding) || totals.some((d) => !d.rounding) || reasons.length > 0;
  const soft = diffs.length > 0 || totals.length > 0;
  return { maLk, ngay, tongBh, mucHuong: { winsoft: wsMuc, his: hisMuc, the: the.pct, theFound: the.found, nguong }, lines: diffs, totals, status: hard ? 'lech' : soft ? 'lam-tron' : 'khop', reasons };
}

export type ReconcileSummary = {
  tong: number;
  khop: number;
  lamTron: number;
  lech: number;
  /** Nhóm nguyên nhân → số hồ sơ */
  nguyenNhan: Record<string, number>;
  /** Trường lệch (dòng) → số lần */
  truongLech: Record<string, number>;
};

export function summarize(list: HoSoReconcile[]): ReconcileSummary {
  const out: ReconcileSummary = { tong: list.length, khop: 0, lamTron: 0, lech: 0, nguyenNhan: {}, truongLech: {} };
  for (const r of list) {
    if (r.status === 'khop') out.khop++;
    else if (r.status === 'lam-tron') out.lamTron++;
    else out.lech++;
    for (const x of r.reasons) {
      const k = x.replace(/\d[\d.,/%]*/g, '#').replace(/\(.*\)/, '').trim();
      out.nguyenNhan[k] = (out.nguyenNhan[k] || 0) + 1;
    }
    for (const d of r.lines) if (!d.rounding) out.truongLech[`${d.table}.${d.field}`] = (out.truongLech[`${d.table}.${d.field}`] || 0) + 1;
    for (const d of r.totals) if (!d.rounding) out.truongLech[`XML1.${d.field}`] = (out.truongLech[`XML1.${d.field}`] || 0) + 1;
  }
  return out;
}
