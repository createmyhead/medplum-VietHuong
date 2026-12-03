/**
 * Tính đồng chi trả BHYT — mức hưởng theo bảng RateBHYT WinSoft (Định Quán).
 */
import { lookupRateBhyt } from './rate-bhyt-catalog.ts';

export type BhytLine = {
  code: string;
  name: string;
  amount: number;
  /** Trong danh mục BHYT? */
  inCatalog?: boolean;
};

export type BhytShareInput = {
  totalAmount: number;
  benefitRate: number;
  patientCopayRate: number;
};

export type BhytShareResult = {
  bhytPaid: number;
  patientCopay: number;
  patientSelfPay: number;
};

export { lookupRateBhyt, RATE_BHYT_CATALOG, type RateBhytRow } from './rate-bhyt-catalog.ts';

/**
 * Tỷ lệ BHYT theo đúng quy tắc WinSoft (frmHis_TiepDonBHYT_New_130_02Cap.GetCardInfo):
 * - Khóa = 2 ký tự mã đối tượng + 1 ký tự mức hưởng (RateBHYT.RateCard, ví dụ "DN4").
 * - Không trái tuyến: BHYT = RateTrue, Sở Y tế = SYT_TT.
 * - Trái tuyến + (giấy chuyển viện hoặc cấp cứu): BHYT = RateTrue, SYT = 0.
 * - Trái tuyến, không giấy/cấp cứu: BHYT = RateFalse (có thể 0), SYT = 0.
 * - Nhãn: "Đ.Tuyến" nếu nơi ĐKBĐ = mã KCBBD của cơ sở, "Th.Tuyến" nếu khác, "Tr.Tuyến" khi trái tuyến.
 * Kiểm tra khi lưu (WinSoft): BHYT + SYT trong (0, 100]; nếu quyền lợi ≠ "3" (miễn cùng chi trả)
 * thì BHYT phải = RateTrue (trừ trường hợp trái tuyến dùng RateFalse ở màn hình).
 */
export type WinsoftRateInput = {
  maThe?: string;
  traiTuyen?: boolean;
  giayChuyenVien?: boolean;
  capCuu?: boolean;
  /** Mã nơi ĐKBĐ trên thẻ */
  maKcbbd?: string;
  /** Mã KCBBD của cơ sở đang khám (ClinicInformation.KCBBDCode) */
  maKcbbdCoSo?: string;
};
export type WinsoftRateResult = {
  found: boolean;
  bhytPct: number;
  sytPct: number;
  nhan: 'Đ.Tuyến' | 'Th.Tuyến' | 'Tr.Tuyến' | '';
};

export function winsoftRate(input: WinsoftRateInput): WinsoftRateResult {
  const row = lookupRateBhyt(input.maThe);
  if (!row) return { found: false, bhytPct: 0, sytPct: 0, nhan: '' };
  const norm = (x?: string) => (x || '').trim().replace(/-/g, '');
  const dungNoi = !!input.maKcbbdCoSo && norm(input.maKcbbd) === norm(input.maKcbbdCoSo);
  if (input.traiTuyen) {
    if (input.giayChuyenVien || input.capCuu) {
      return { found: true, bhytPct: row.rateTrue, sytPct: 0, nhan: dungNoi ? 'Đ.Tuyến' : 'Th.Tuyến' };
    }
    return { found: true, bhytPct: row.rateFalse, sytPct: 0, nhan: 'Tr.Tuyến' };
  }
  return { found: true, bhytPct: row.rateTrue, sytPct: row.sytTt ?? 0, nhan: dungNoi ? 'Đ.Tuyến' : 'Th.Tuyến' };
}

/**
 * Tương thích API cũ: tỷ lệ (0–1) phần BHYT.
 * `dungTuyen=false` = trái tuyến KHÔNG có giấy chuyển viện/cấp cứu → RateFalse (theo WinSoft, có thể 0).
 * Không tìm thấy mã đầu thẻ → 0 (WinSoft báo "Mã đầu thẻ chưa được khai báo", không cho tiếp đón BHYT).
 */
export function benefitRateFromCard(maThe?: string, dungTuyen = true): number {
  const r = winsoftRate({ maThe, traiTuyen: !dungTuyen });
  return r.found ? r.bhytPct / 100 : 0;
}

export function calcBhytShare(input: BhytShareInput): BhytShareResult {
  const covered = Math.max(0, input.totalAmount);
  const bhytPaid = Math.round(covered * input.benefitRate);
  const patientCopay = Math.round(covered * input.patientCopayRate);
  const patientSelfPay = Math.max(0, covered - bhytPaid - patientCopay);
  return { bhytPaid, patientCopay, patientSelfPay };
}

/**
 * Tách bảng kê: phần BHYT chi trả / BN cùng chi trả / tự túc (ngoài danh mục).
 */
export function splitBangKe(opts: {
  lines: BhytLine[];
  maThe?: string;
  dungTuyen?: boolean;
  /** Tỷ lệ cùng chi trả BN trong phần được hưởng (stub 0 nếu miễn) */
  copayRate?: number;
}): BhytShareResult & {
  catalogTotal: number;
  outOfCatalog: number;
  benefitRate: number;
  lines: (BhytLine & { bhytPaid: number; patientPay: number })[];
} {
  const dungTuyen = opts.dungTuyen !== false;
  const benefitRate = benefitRateFromCard(opts.maThe, dungTuyen);
  const copayRate = opts.copayRate ?? 0;

  let catalogTotal = 0;
  let outOfCatalog = 0;
  const detailed = opts.lines.map((line) => {
    const inCat = line.inCatalog !== false;
    if (!inCat) {
      outOfCatalog += line.amount;
      return { ...line, bhytPaid: 0, patientPay: line.amount };
    }
    catalogTotal += line.amount;
    const share = calcBhytShare({
      totalAmount: line.amount,
      benefitRate,
      patientCopayRate: copayRate,
    });
    return {
      ...line,
      bhytPaid: share.bhytPaid,
      patientPay: share.patientCopay + share.patientSelfPay,
    };
  });

  const share = calcBhytShare({
    totalAmount: catalogTotal,
    benefitRate,
    patientCopayRate: copayRate,
  });

  return {
    ...share,
    patientSelfPay: share.patientSelfPay + outOfCatalog,
    catalogTotal,
    outOfCatalog,
    benefitRate,
    lines: detailed,
  };
}

export function formatVnd(n: number): string {
  return `${Math.round(n).toLocaleString('vi-VN')} ₫`;
}

export {
  luongCoSo,
  mucHuongThe,
  nguong15,
  reconcileHoSo,
  round2,
  summarize,
  type HoSo130,
  type HoSoReconcile,
  type LineDiff,
  type ReconcileSummary,
  type Row130,
} from './reconcile130.ts';
