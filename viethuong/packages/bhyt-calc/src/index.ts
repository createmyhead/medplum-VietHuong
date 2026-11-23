/**
 * Tính đồng chi trả BHYT (stub QĐ mức hưởng — đối chiếu văn bản thật trước go-live).
 */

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

/** Mức hưởng theo ký tự đầu mã thẻ (stub — TODO-VERIFY danh mục BHXH). */
export function benefitRateFromCard(maThe?: string, dungTuyen = true): number {
  if (!maThe) return dungTuyen ? 0.8 : 0.6;
  const c = maThe.trim().toUpperCase()[0];
  // Giả định: CN/DN… mức 80% đúng tuyến; trái tuyến 60%
  const base = c === 'C' || c === 'D' || c === 'H' ? 0.8 : 0.8;
  return dungTuyen ? base : Math.max(0.4, base - 0.2);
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
