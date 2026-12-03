/** Phiếu kho Dược (core /duoc/*) — lập → gửi duyệt → ghi sổ → hủy ghi sổ, như WinSoft. */
import { coreReq } from './core-api';

export type VoucherType =
  | 'NHAP_NCC'
  | 'HOAN_TRA_NCC'
  | 'CHUYEN_KHO'
  | 'HOAN_TRA_KHO'
  | 'DU_TRU'
  | 'XUAT_HAO_PHI'
  | 'XUAT_NOI_BO'
  | 'XUAT_HUY'
  | 'KIEM_KE';

export type VoucherStatus = 'luu' | 'gui' | 'ghi_so' | 'huy';

export type VoucherLine = {
  medication_code: string;
  medication_name?: string | null;
  unit?: string | null;
  lot_number?: string | null;
  expiry_date?: string | null;
  mfg_date?: string | null;
  reg_no?: string | null;
  qty_request?: number | string | null;
  qty: number | string;
  unit_cost?: number | string;
  vat_pct?: number | string;
  discount_pct?: number | string;
  sell_price?: number | string;
  bhyt_price?: number | string;
  note?: string | null;
  allocations?: { lot: string; qty: number; expiry?: string; prev?: number; delta?: number }[] | null;
};

export type Voucher = {
  id: string;
  voucher_type: VoucherType;
  doc_number: string;
  status: VoucherStatus;
  warehouse_code: string;
  to_warehouse?: string | null;
  department_code?: string | null;
  supplier_code?: string | null;
  supplier_name?: string | null;
  invoice_no?: string | null;
  invoice_symbol?: string | null;
  invoice_form?: string | null;
  invoice_date?: string | null;
  doc_date: string;
  shipper?: string | null;
  reason?: string | null;
  source?: string | null;
  note?: string | null;
  vat_pct?: number | string;
  created_by?: string | null;
  created_at?: string;
  posted_by?: string | null;
  posted_at?: string | null;
  cancel_reason?: string | null;
  line_count?: number;
  amount?: number | string;
  lines?: VoucherLine[];
  totals?: { truocThue: number; chietKhau: number; thue: number; sauThue: number };
};

export type LotRow = {
  medication_code: string;
  medication_name: string | null;
  lot_number: string;
  expiry_date: string | null;
  unit?: string | null;
  qty_on_hand: number | string;
  unit_cost: number | string;
  sell_price: number | string;
  bhyt_price?: number | string;
};

export type VoucherConfig = {
  type: VoucherType;
  title: string;
  winsoft: string;
  dir: 'in' | 'out' | 'transfer' | 'count';
  approve?: boolean;
  /** Ô tiêu đề hiển thị */
  fields: ('supplier' | 'invoice' | 'toWarehouse' | 'department' | 'shipper' | 'reason' | 'source')[];
  toLabel?: string;
  fromLabel?: string;
};

export const VOUCHER_CONFIG: Record<VoucherType, VoucherConfig> = {
  NHAP_NCC: { type: 'NHAP_NCC', title: 'Nhập kho', winsoft: 'frmDuoc_NhapKho', dir: 'in', fields: ['supplier', 'invoice', 'shipper', 'reason', 'source'], fromLabel: 'Kho nhập' },
  HOAN_TRA_NCC: { type: 'HOAN_TRA_NCC', title: 'Hoàn trả nhà cung cấp', winsoft: 'frmDuoc_HoanTraNCC', dir: 'out', fields: ['supplier', 'reason'], fromLabel: 'Kho xuất trả' },
  CHUYEN_KHO: { type: 'CHUYEN_KHO', title: 'Xuất chuyển kho', winsoft: 'frmDuoc_XuatChuyenKho', dir: 'transfer', fields: ['toWarehouse', 'shipper', 'reason'], fromLabel: 'Kho xuất', toLabel: 'Kho nhận' },
  HOAN_TRA_KHO: { type: 'HOAN_TRA_KHO', title: 'Hoàn trả kho (lập / duyệt)', winsoft: 'frmDuoc_HoanTra_LapPhieuHT · DuyetPhieuHT', dir: 'transfer', approve: true, fields: ['toWarehouse', 'reason'], fromLabel: 'Kho hoàn trả', toLabel: 'Kho nhận lại' },
  DU_TRU: { type: 'DU_TRU', title: 'Dự trù kho cấp (lập / duyệt cấp)', winsoft: 'frmDuoc_DuTruKhoCap · DuTruKhoCapDuyet', dir: 'transfer', approve: true, fields: ['toWarehouse', 'reason'], fromLabel: 'Kho cấp', toLabel: 'Kho dự trù' },
  XUAT_HAO_PHI: { type: 'XUAT_HAO_PHI', title: 'Xuất hao phí khoa phòng', winsoft: 'frmDuoc_XuatHaoPhiKhoaPhong', dir: 'out', fields: ['department', 'reason'], fromLabel: 'Kho xuất' },
  XUAT_NOI_BO: { type: 'XUAT_NOI_BO', title: 'Xuất sử dụng nội bộ', winsoft: 'frmDuoc_XuatSuDungNoiBo', dir: 'out', fields: ['department', 'reason'], fromLabel: 'Kho xuất' },
  XUAT_HUY: { type: 'XUAT_HUY', title: 'Xuất hủy (hết hạn / hư hỏng)', winsoft: 'Duoc_XuatHuy', dir: 'out', fields: ['reason'], fromLabel: 'Kho xuất' },
  KIEM_KE: { type: 'KIEM_KE', title: 'Kiểm kê / điều chỉnh tồn', winsoft: 'frmDuoc_DieuChinhSoLuongKho · KiemKeKho', dir: 'count', fields: ['shipper', 'reason'], fromLabel: 'Kho kiểm kê' },
};

export const STATUS_LABEL: Record<VoucherStatus, string> = { luu: 'Đang lập', gui: 'Chờ duyệt', ghi_so: 'Đã ghi sổ', huy: 'Đã hủy' };

const qs = (o: Record<string, string | undefined>): string =>
  Object.entries(o)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&');

export function listVouchers(cskcbCode: string, q: { type?: string; from?: string; to?: string; status?: string; warehouse?: string }): Promise<Voucher[]> {
  return coreReq('GET', `/duoc/phieu?${qs({ cskcbCode, ...q })}`);
}
export function getVoucher(cskcbCode: string, id: string): Promise<Voucher> {
  return coreReq('GET', `/duoc/phieu/get?${qs({ cskcbCode, id })}`);
}
export function saveVoucher(cskcbCode: string, v: { id?: string; voucherType: VoucherType; header: Partial<Voucher>; lines: VoucherLine[] }): Promise<Voucher> {
  const header: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v.header)) header[k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())] = val === '' ? null : val;
  const lines = v.lines.map((l) => {
    const o: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(l)) if (k !== 'allocations') o[k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase())] = val === '' ? null : val;
    return o;
  });
  return coreReq('POST', '/duoc/phieu/save', { cskcbCode, id: v.id, voucherType: v.voucherType, header, lines });
}
export function voucherAction(cskcbCode: string, id: string, action: 'gui' | 'ghi-so' | 'huy-ghi-so' | 'huy', reason?: string): Promise<Voucher> {
  return coreReq('POST', '/duoc/phieu/action', { cskcbCode, id, action, reason });
}
export function listLots(cskcbCode: string, warehouse: string, q = '', all = false): Promise<LotRow[]> {
  return coreReq('GET', `/duoc/lots?${qs({ cskcbCode, warehouse, q, all: all ? '1' : undefined })}`);
}
export function coreKhoList(cskcbCode: string): Promise<{ code: string }[]> {
  return coreReq('GET', `/duoc/kho?${qs({ cskcbCode })}`);
}
export function theKho(
  cskcbCode: string,
  q: { warehouse: string; medicationCode: string; from?: string; to?: string }
): Promise<{ from: string; to: string; opening: number; closing: number; rows: { at: string; doc_type: string; doc_number: string; lot_number: string; qty_in: string; qty_out: string; balance: number }[] }> {
  return coreReq('GET', `/duoc/the-kho?${qs({ cskcbCode, ...q })}`);
}

/** Thành tiền dòng (sau CK, có VAT) — như cột "T.Tiền Sau VAT_CK" WinSoft. */
export function lineAmount(l: VoucherLine): number {
  const n = (v: unknown): number => Number(v) || 0;
  const tt = n(l.qty) * n(l.unit_cost);
  const ck = (tt * n(l.discount_pct)) / 100;
  return Math.round((tt - ck) * (1 + n(l.vat_pct) / 100));
}
