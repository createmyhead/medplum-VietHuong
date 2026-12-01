import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Extension } from '@medplum/fhirtypes';
import { BHYT_SNAPSHOT_EXT, readChargeSnapshot, type ChargeSnapshot } from './bhyt-catalog';
import { chargeAmountVnd } from './bhyt-share';

/**
 * F4 - Sửa dòng chi phí trên màn Kiểm duyệt BV01 (WinSoft frmConfirmReportBV01: sửa SL, giá BH,
 * tỷ lệ thanh toán, nhóm, mã BHYT, bỏ khỏi BHYT). Sửa trực tiếp ChargeItem của lượt khám — XML 130,
 * thu ngân và bảng kê cùng đọc từ đây.
 */
export type ChargeEdit = {
  soLuong?: number;
  /** Đơn giá viện phí (thuốc: ChargeItem lưu thành tiền → tính lại theo SL) */
  donGiaVp?: number;
  priceBhyt?: number;
  tyLeTt?: number;
  maNhom?: string;
  maBhyt?: string;
  tenBhyt?: string;
  /** Không thanh toán BHYT (ngoài danh mục / BN tự chi trả) */
  nonBhyt?: boolean;
};

export type ChargeEditRow = {
  id: string;
  name: string;
  kind: string;
  isThuoc: boolean;
  soLuong: number;
  donGiaVp: number;
  thanhTienVp: number;
  priceBhyt?: number;
  tyLeTt?: number;
  maNhom?: string;
  maBhyt?: string;
  tenBhyt?: string;
  nonBhyt: boolean;
  hasSnapshot: boolean;
};

const isThuocCharge = (c: ChargeItem): boolean => (c.supportingInformation?.[0]?.reference || '').startsWith('MedicationRequest/');

/** Dòng hiển thị trong modal F4 */
export function chargeEditRow(c: ChargeItem): ChargeEditRow {
  const snap = readChargeSnapshot(c.extension);
  const soLuong = c.quantity?.value || 1;
  const thanhTienVp = chargeAmountVnd(c);
  return {
    id: c.id || '',
    name: c.code?.text || c.code?.coding?.[0]?.display || 'Chi phí',
    kind: snap?.kind || (isThuocCharge(c) ? 'thuoc' : 'dvkt'),
    isThuoc: isThuocCharge(c),
    soLuong,
    donGiaVp: soLuong ? Math.round((thanhTienVp / soLuong) * 1000) / 1000 : thanhTienVp,
    thanhTienVp,
    priceBhyt: snap?.priceBhyt,
    tyLeTt: snap?.tyLeTt,
    maNhom: snap?.maNhom,
    maBhyt: snap?.maBhyt,
    tenBhyt: snap?.tenBhyt,
    nonBhyt: !!snap?.nonBhyt,
    hasSnapshot: !!snap,
  };
}

/** Kiểm tra giá trị nhập; trả về danh sách lỗi (rỗng = hợp lệ). */
export function chargeEditProblems(e: ChargeEdit): string[] {
  const p: string[] = [];
  if (e.soLuong != null && !(e.soLuong > 0)) p.push('Số lượng phải > 0');
  if (e.donGiaVp != null && e.donGiaVp < 0) p.push('Đơn giá không được âm');
  if (e.priceBhyt != null && e.priceBhyt < 0) p.push('Giá BHYT không được âm');
  if (e.tyLeTt != null && (e.tyLeTt < 0 || e.tyLeTt > 100)) p.push('Tỷ lệ thanh toán 0–100%');
  if (e.nonBhyt === false && e.maBhyt != null && !e.maBhyt.trim()) p.push('Dòng BHYT cần mã BHYT');
  return p;
}

/** Áp chỉnh sửa vào ChargeItem (thuần, không gọi server). */
export function applyChargeEdit(c: ChargeItem, e: ChargeEdit): ChargeItem {
  const thuoc = isThuocCharge(c);
  const oldQty = c.quantity?.value || 1;
  const qty = e.soLuong ?? oldQty;
  const oldUnit = thuoc ? (c.priceOverride?.value || 0) / oldQty : c.priceOverride?.value || 0;
  const unit = e.donGiaVp ?? oldUnit;
  const currency = c.priceOverride?.currency || 'VND';
  const price = thuoc ? Math.round(unit * qty * 100) / 100 : unit;

  const snap: ChargeSnapshot = { ...(readChargeSnapshot(c.extension) || { code: c.code?.coding?.[0]?.code }) };
  const setIf = <K extends keyof ChargeSnapshot>(k: K, v: ChargeSnapshot[K] | undefined): void => {
    if (v !== undefined) snap[k] = v;
  };
  setIf('priceBhyt', e.priceBhyt);
  setIf('tyLeTt', e.tyLeTt);
  setIf('maNhom', e.maNhom?.trim() || undefined);
  setIf('maBhyt', e.maBhyt?.trim() || undefined);
  setIf('tenBhyt', e.tenBhyt?.trim() || undefined);
  if (e.nonBhyt !== undefined) snap.nonBhyt = e.nonBhyt;
  if (!snap.kind) snap.kind = thuoc ? 'thuoc' : 'dvkt';

  const ext: Extension[] = [
    ...(c.extension || []).filter((x) => x.url !== BHYT_SNAPSHOT_EXT),
    { url: BHYT_SNAPSHOT_EXT, valueString: JSON.stringify(snap) },
  ];
  return {
    ...c,
    quantity: { ...c.quantity, value: qty },
    priceOverride: { value: price, currency },
    extension: ext,
  };
}

/** Lưu các dòng đã sửa (bỏ qua dòng không đổi). Trả về số dòng đã ghi. */
export async function saveChargeEdits(
  medplum: MedplumClient,
  charges: ChargeItem[],
  edits: Record<string, ChargeEdit>
): Promise<number> {
  let n = 0;
  for (const c of charges) {
    const e = c.id ? edits[c.id] : undefined;
    if (!e || !Object.keys(e).length) continue;
    const errs = chargeEditProblems(e);
    if (errs.length) throw new Error(`${c.code?.text || c.id}: ${errs.join('; ')}`);
    await medplum.updateResource(applyChargeEdit(c, e));
    n++;
  }
  return n;
}
