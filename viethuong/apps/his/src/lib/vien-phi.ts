/** Viện phí (core /vp/*): phiếu thu, hủy phiếu thu có lý do, hóa đơn, quyển sổ, ghi chú DVKT, sổ thu — như WinSoft. */
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, MedicationRequest, ServiceRequest } from '@medplum/fhirtypes';
import { coreReq } from './core-api';
import { chargeLinkedRef, withWaitingPaymentTag } from './payment-gate';

export type ReceiptLine = { chargeId?: string; name: string; qty?: number; amount: number; bhyt?: number; patient?: number };

export type Receipt = {
  id: string;
  doc_number: string;
  receipt_symbol: string;
  book_type: 'thu' | 'tam_ung' | 'hoan';
  direction: 'I' | 'O';
  amount: string | number;
  advance_used: string | number;
  discount_amount?: string | number;
  promotion_code?: string | null;
  promotion_name?: string | null;
  patient_ref?: string | null;
  method: string;
  status: 'posted' | 'cancelled';
  patient_display: string | null;
  encounter_id: string | null;
  lines: ReceiptLine[] | null;
  note: string | null;
  refund_kind: string | null;
  posted_at: string;
  created_by: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  cancel_reason: string | null;
  invoice: string | null;
  audit?: { action: string; reason: string | null; by_user: string | null; at: string }[];
};

export type Invoice = {
  id: string;
  invoice_form: string;
  invoice_symbol: string;
  invoice_no: string;
  invoice_date: string;
  customer_name: string | null;
  company_name: string | null;
  tax_code: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  method: string;
  vat_pct: string | number;
  amount: string | number;
  vat_amount: string | number;
  total: string | number;
  patient_display: string | null;
  status: 'issued' | 'cancelled';
  created_by: string | null;
  created_at: string;
  cancelled_by: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  receipts?: string | { id: string; doc_number: string; amount: string; lines: ReceiptLine[] | null }[];
};

export type ReceiptBook = {
  id: string;
  symbol: string;
  name: string | null;
  book_type: 'thu' | 'tam_ung' | 'hoan';
  from_no: string | number;
  to_no: string | number;
  current_no: string | number;
  active: boolean;
  users: string | null;
};

export type DvktNote = { service_code: string; service_name: string | null; category_name: string | null; note: string; warning: boolean; updated_at: string };

export type SoThuRow = {
  ngay: string;
  nguoi_thu: string;
  book_type: string;
  direction: string;
  so_phieu: number;
  tien: number;
  tru_tam_ung: number;
  so_huy: number;
  tien_huy: number;
};

const qs = (o: Record<string, string | undefined>): string =>
  Object.entries(o)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&');

export const BOOK_LABEL: Record<string, string> = { thu: 'Phiếu thu', tam_ung: 'Tạm ứng', hoan: 'Hoàn trả' };
export const METHOD_LABEL: Record<string, string> = { 'tien-mat': 'Tiền mặt', 'chuyen-khoan': 'Chuyển khoản', the: 'Thẻ', vietqr: 'VietQR' };

export const listReceipts = (c: string, q: { from?: string; to?: string; bookType?: string; status?: string; q?: string; encounterId?: string }): Promise<Receipt[]> =>
  coreReq('GET', `/vp/phieu-thu?${qs({ cskcbCode: c, ...q })}`);
export const getReceipt = (c: string, id: string): Promise<Receipt> => coreReq('GET', `/vp/phieu-thu/get?${qs({ cskcbCode: c, id })}`);
export const cancelReceipt = (c: string, id: string, reason: string): Promise<Receipt> => coreReq('POST', '/vp/phieu-thu/huy', { cskcbCode: c, id, reason });
export const listBooks = (c: string): Promise<ReceiptBook[]> => coreReq('GET', `/vp/quyen-so?${qs({ cskcbCode: c })}`);
export const saveBook = (c: string, b: Partial<ReceiptBook> & { bookType?: string; fromNo?: number; toNo?: number }): Promise<{ id: string }> =>
  coreReq('POST', '/vp/quyen-so/save', { cskcbCode: c, ...b });
export const listInvoices = (c: string, q: { from?: string; to?: string; status?: string }): Promise<Invoice[]> => coreReq('GET', `/vp/hoa-don?${qs({ cskcbCode: c, ...q })}`);
export const getInvoice = (c: string, id: string): Promise<Invoice> => coreReq('GET', `/vp/hoa-don/get?${qs({ cskcbCode: c, id })}`);
export const issueInvoice = (
  c: string,
  b: {
    receiptIds: string[];
    invoiceForm: string;
    invoiceSymbol: string;
    invoiceNo?: string;
    customerName?: string;
    companyName?: string;
    taxCode?: string;
    address?: string;
    phone?: string;
    email?: string;
    method?: string;
    vatPct?: number;
  }
): Promise<Invoice> => coreReq('POST', '/vp/hoa-don/save', { cskcbCode: c, ...b });
export const cancelInvoice = (c: string, id: string, reason: string): Promise<Invoice> => coreReq('POST', '/vp/hoa-don/huy', { cskcbCode: c, id, reason });
export const listDvktNotes = (c: string): Promise<DvktNote[]> => coreReq('GET', `/vp/ghi-chu-dvkt?${qs({ cskcbCode: c })}`);
export const saveDvktNote = (c: string, b: { serviceCode: string; serviceName?: string; categoryName?: string; note: string; warning?: boolean }): Promise<unknown> =>
  coreReq('POST', '/vp/ghi-chu-dvkt/save', { cskcbCode: c, ...b });
export const deleteDvktNote = (c: string, serviceCode: string): Promise<unknown> => coreReq('POST', '/vp/ghi-chu-dvkt/xoa', { cskcbCode: c, serviceCode });
export const soThu = (c: string, from: string, to: string): Promise<{ rows: SoThuRow[]; thu: number; chi: number; conLai: number }> =>
  coreReq('GET', `/vp/so-thu?${qs({ cskcbCode: c, from, to })}`);

/**
 * WinSoft isKiemTra_ThucHien_TruocHoan: không hoàn/hủy phiếu thu khi DVKT trong phiếu đã thực hiện.
 * Trả về tên các DV đã thực hiện (ServiceRequest completed / MedicationRequest completed).
 */
export async function performedServices(medplum: MedplumClient, chargeIds: string[]): Promise<string[]> {
  const done: string[] = [];
  for (const id of chargeIds) {
    const c = await medplum.readResource('ChargeItem', id).catch(() => undefined);
    if (!c) continue;
    const ref = chargeLinkedRef(c);
    if (!ref) continue;
    const [rt, rid] = ref.split('/');
    if (rt === 'ServiceRequest') {
      const sr = await medplum.readResource('ServiceRequest', rid).catch(() => undefined);
      if (sr?.status === 'completed') done.push(c.code?.text || sr.code?.text || ref);
    } else if (rt === 'MedicationRequest') {
      const mr = await medplum.readResource('MedicationRequest', rid).catch(() => undefined);
      if (mr?.status === 'completed') done.push(c.code?.text || ref);
    }
  }
  return done;
}

/** Sau khi hủy phiếu thu: các dòng thu trở về "chờ thu" và khóa lại chỉ định chờ thanh toán (như WinSoft). */
export async function revertChargesAfterCancel(medplum: MedplumClient, chargeIds: string[], reason: string, docNumber: string): Promise<number> {
  let n = 0;
  for (const id of chargeIds) {
    const c = await medplum.readResource('ChargeItem', id).catch(() => undefined);
    if (!c || c.status !== 'billed') continue;
    await medplum.updateResource<ChargeItem>({
      ...c,
      status: 'billable',
      note: [...(c.note || []), { text: `Hủy phiếu thu ${docNumber}: ${reason}` }],
    });
    n++;
    const ref = chargeLinkedRef(c);
    if (!ref) continue;
    const [rt, rid] = ref.split('/');
    if (rt === 'ServiceRequest') {
      const sr = await medplum.readResource('ServiceRequest', rid).catch(() => undefined);
      if (sr && sr.status === 'active') await medplum.updateResource<ServiceRequest>({ ...sr, meta: withWaitingPaymentTag(sr.meta) });
    } else if (rt === 'MedicationRequest') {
      const mr = await medplum.readResource('MedicationRequest', rid).catch(() => undefined);
      if (mr && mr.status === 'active') await medplum.updateResource<MedicationRequest>({ ...mr, meta: withWaitingPaymentTag(mr.meta) });
    }
  }
  return n;
}
