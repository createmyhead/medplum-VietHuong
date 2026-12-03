/**
 * Phần tiền BHYT / người bệnh của một lượt khám BHYT — dùng chung cho Thu ngân, Kiểm duyệt BV01 và XML 130
 * (cùng một cách tính thì số thu ngân khớp số gửi giám định).
 *
 * Theo dòng chi phí (thuộc tính chụp từ danh mục BHYT lúc chỉ định / kê toa):
 *   phần BH  = đơn giá BHYT × SL × tỷ lệ TT (DV hoặc thuốc/VTYT)
 *   Quỹ trả  = phần BH × mức hưởng
 *   BN cùng chi trả = phần BH − Quỹ trả
 *   BN tự trả = đơn giá BHYT × SL − phần BH  (phần ngoài tỷ lệ thanh toán)
 *   Phụ thu   = (giá viện phí − giá BHYT) × SL nếu giá viện phí cao hơn
 *   Mục ngoài danh mục BHYT / chưa có trong danh mục cơ sở: người bệnh tự trả toàn bộ.
 * Mức hưởng = 100% khi tổng chi phí trong phạm vi BHYT của lần khám < 15% lương cơ sở
 * (như WinSoft: TongBH < BHYTUnderPrice → MUC_HUONG 100).
 */
import type { ChargeItem } from '@medplum/fhirtypes';
import { nguong15 } from '@viethuong/bhyt-calc';
import { readChargeSnapshot } from './bhyt-catalog';

/**
 * 15% × lương cơ sở tại ngày khám (NĐ 73/2024: 2.340.000đ; NĐ 161/2026 từ 01/7/2026: 2.530.000đ).
 * Mặc định theo ngày hiện tại; truyền ngày lượt khám khi tính lại hồ sơ cũ.
 */
export function bhytUnderPrice(at: Date = new Date()): number {
  const p = (n: number): string => String(n).padStart(2, '0');
  return nguong15(`${at.getFullYear()}${p(at.getMonth() + 1)}${p(at.getDate())}`);
}
export const BHYT_UNDER_PRICE_DEFAULT = bhytUnderPrice();

const r0 = (n: number): number => Math.round(n);

/** Thành tiền theo giá viện phí của 1 ChargeItem (thuốc lưu tổng tiền, DV lưu đơn giá). */
export function chargeAmountVnd(c: ChargeItem): number {
  const qty = c.quantity?.value || 1;
  const price = c.priceOverride?.value || 0;
  const src = c.supportingInformation?.[0]?.reference || '';
  return src.startsWith('MedicationRequest/') ? price : price * qty;
}

export type BhytShareLine = {
  id?: string;
  name: string;
  qty: number;
  amountVp: number;
  inBhyt: boolean;
  bhytBase: number;
  bhyt: number;
  copay: number;
  selfPay: number;
  phuThu: number;
  patient: number;
};

export type BhytShare = {
  mucHuongCard: number;
  mucHuong: number;
  underPrice: number;
  lines: BhytShareLine[];
  total: number;
  bhyt: number;
  copay: number;
  selfPay: number;
  phuThu: number;
  patient: number;
};

/**
 * @param mucHuongCardPct mức hưởng theo thẻ (đã xét đúng/trái tuyến), 0–100
 */
export function computeBhytShare(
  charges: ChargeItem[],
  mucHuongCardPct: number,
  underPrice = bhytUnderPrice()
): BhytShare {
  const base = charges
    .filter((c) => c.status !== 'entered-in-error')
    .map((c) => {
      const snap = readChargeSnapshot(c.extension);
      const qty = c.quantity?.value || 1;
      const amountVp = chargeAmountVnd(c);
      const inBhyt = !!snap && !snap.nonBhyt && !!snap.maBhyt && mucHuongCardPct > 0;
      if (!inBhyt) return { c, qty, amountVp, inBhyt: false, priceB: 0, bhytBase: 0 };
      const unitVp = qty ? amountVp / qty : amountVp;
      const priceB = snap.priceBhyt ?? unitVp;
      const tyle = (snap.tyLeTt ?? 100) / 100;
      return { c, qty, amountVp, inBhyt: true, priceB, bhytBase: priceB * qty * tyle };
    });
  const tongBh = base.reduce((a, l) => a + l.bhytBase, 0);
  const mucHuong = mucHuongCardPct > 0 && tongBh < underPrice ? 100 : mucHuongCardPct;
  const lines: BhytShareLine[] = base.map((l) => {
    const name = l.c.code?.text || l.c.code?.coding?.[0]?.display || 'Chi phí';
    if (!l.inBhyt) {
      return { id: l.c.id, name, qty: l.qty, amountVp: r0(l.amountVp), inBhyt: false, bhytBase: 0, bhyt: 0, copay: 0, selfPay: r0(l.amountVp), phuThu: 0, patient: r0(l.amountVp) };
    }
    const bhyt = r0((l.bhytBase * mucHuong) / 100);
    const copay = r0(l.bhytBase) - bhyt;
    const selfPay = r0(l.priceB * l.qty - l.bhytBase);
    const phuThu = Math.max(0, r0(l.amountVp - l.priceB * l.qty));
    return { id: l.c.id, name, qty: l.qty, amountVp: r0(l.amountVp), inBhyt: true, bhytBase: r0(l.bhytBase), bhyt, copay, selfPay, phuThu, patient: copay + selfPay + phuThu };
  });
  const sum = (k: keyof BhytShareLine): number => lines.reduce((a, l) => a + (l[k] as number), 0);
  return {
    mucHuongCard: mucHuongCardPct,
    mucHuong,
    underPrice,
    lines,
    total: sum('amountVp'),
    bhyt: sum('bhyt'),
    copay: sum('copay'),
    selfPay: sum('selfPay'),
    phuThu: sum('phuThu'),
    patient: sum('patient'),
  };
}

/** Mức hưởng áp dụng cho cả lần khám (dùng khi sinh XML 130). */
export function effectiveMucHuong(charges: ChargeItem[], mucHuongCardPct: number, underPrice = bhytUnderPrice()): number {
  return computeBhytShare(charges, mucHuongCardPct, underPrice).mucHuong;
}
