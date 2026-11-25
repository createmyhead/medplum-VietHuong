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
 * Mức hưởng theo 3 ký tự đầu mã thẻ (RateBHYT.RateCard).
 * RateTrue = đúng tuyến (%), RateFalse = trái tuyến (%). WinSoft RateFalse thường = 0
 * → khi trái tuyến và RateFalse=0 dùng max(40%, RateTrue-20) như quy tắc cũ.
 */
export function benefitRateFromCard(maThe?: string, dungTuyen = true): number {
  const row = lookupRateBhyt(maThe);
  if (row) {
    if (dungTuyen) return row.rateTrue / 100;
    if (row.rateFalse > 0) return row.rateFalse / 100;
    return Math.max(0.4, row.rateTrue / 100 - 0.2);
  }
  if (!maThe) return dungTuyen ? 0.8 : 0.6;
  return dungTuyen ? 0.8 : 0.6;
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
