/** Client viethuong-core (GĐ3 kho + phiếu thu). Bearer Medplum token bắt buộc. */
import { serviceUrl } from './service-url';

const CORE_URL = serviceUrl(import.meta.env.VIETHUONG_CORE_URL || 'http://localhost:4100');

let accessTokenProvider: (() => string | undefined) | undefined;

/** Wire from App: setCoreAccessTokenProvider(() => medplum.getAccessToken()). */
export function setCoreAccessTokenProvider(fn: (() => string | undefined) | undefined): void {
  accessTokenProvider = fn;
}

export async function coreReq<T>(method: string, path: string, body?: unknown): Promise<T> {
  return req<T>(method, path, body);
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) headers['content-type'] = 'application/json';
  const token = accessTokenProvider?.();
  if (token) headers.authorization = `Bearer ${token}`;

  const res = await fetch(`${CORE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error((json as { error?: string }).error || `core ${res.status}`);
  }
  return json;
}

/** Tồn kho — cột snake_case + alias WinSoft procView_SoLuongTonKho. */
export type StockRow = {
  medication_code: string;
  medication_name: string | null;
  lot_number: string;
  expiry_date: string | null;
  qty_on_hand: string | number;
  unit_cost: string | number;
  sell_price: string | number;
  warehouse_code: string;
  /** WinSoft aliases từ GET /stock */
  ItemCode?: string;
  ItemName?: string | null;
  Shipment?: string;
  DateEnd?: string | null;
  TotalQuantityEnd?: string | number;
  UnitPrice?: string | number;
  SalesPrice?: string | number;
};

export type IssueAllocation = {
  lotNumber: string;
  expiryDate?: string;
  qty: number;
  sellPrice: number;
};

export async function coreHealth(): Promise<boolean> {
  try {
    const h = await req<{ ok?: boolean }>('GET', '/health');
    return !!h.ok;
  } catch {
    return false;
  }
}

export async function postDocNumber(
  cskcbCode: string,
  docType: string
): Promise<{ docNumber: string }> {
  return req('POST', '/doc-numbers', { cskcbCode, docType });
}

export async function listStock(cskcbCode: string, warehouseCode = 'le'): Promise<StockRow[]> {
  return req(
    'GET',
    `/stock?cskcbCode=${encodeURIComponent(cskcbCode)}&warehouseCode=${encodeURIComponent(warehouseCode)}`
  );
}

export async function receiveStock(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  medicationName?: string;
  lotNumber: string;
  expiryDate?: string;
  qty: number;
  unitCost?: number;
  sellPrice?: number;
}): Promise<{ docNumber: string }> {
  return req('POST', '/stock/receive', input);
}

export async function issueStockFefo(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  qty: number;
  refFhir?: string;
}): Promise<{ docNumber: string; allocations: IssueAllocation[] }> {
  return req('POST', '/stock/issue', input);
}

export async function postCashReceipt(input: {
  cskcbCode: string;
  amount: number;
  encounterId?: string;
  invoiceId?: string;
  method?: string;
  patientDisplay?: string;
  symbol?: string;
  bookType?: 'thu' | 'tam_ung' | 'hoan';
  /** Dòng thu (ChargeItem) — để hủy phiếu trả lại đúng dòng */
  lines?: { chargeId?: string; name: string; qty?: number; amount: number; bhyt?: number; patient?: number }[];
  /** Phần trừ vào tạm ứng (server kiểm tra số dư) */
  advanceUsed?: number;
  discountAmount?: number;
  /** Hoàn trả: 'tam_ung' (hoàn ứng) hay 'dich_vu' (hoàn tiền DV đã thu) */
  refundKind?: 'tam_ung' | 'dich_vu';
  patientRef?: string;
  note?: string;
  /** Chương trình ưu đãi áp trên phiếu (frm_KB_KhuyenMai) */
  promotionCode?: string;
  promotionName?: string;
}): Promise<{ id: string; receiptNo: string; docNumber: string; amount: number; advanceUsed?: number; bookType?: string }> {
  return req('POST', '/cash/receipt', input);
}

export async function listCashToday(cskcbCode: string): Promise<
  {
    doc_number: string;
    amount: string | number;
    method: string;
    patient_display: string | null;
    posted_at: string;
    book_type?: string;
    direction?: string;
    id?: string;
    status?: string;
    advance_used?: string | number;
    encounter_id?: string | null;
    cancel_reason?: string | null;
  }[]
> {
  return req('GET', `/cash/today?cskcbCode=${encodeURIComponent(cskcbCode)}`);
}

export async function advanceBalance(
  cskcbCode: string,
  encounterId: string
): Promise<{ advances: number; refunds: number; paid: number; balance: number; used?: number }> {
  return req(
    'GET',
    `/cash/advance-balance?cskcbCode=${encodeURIComponent(cskcbCode)}&encounterId=${encodeURIComponent(encounterId)}`
  );
}

export async function adjustStock(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  lotNumber: string;
  qtyOnHand: number;
  reason?: string;
}): Promise<{ docNumber: string; prev: number; next: number }> {
  return req('POST', '/stock/adjust', input);
}

/** Hoàn trả NCC (Duoc_HoanTraNCC). */
export async function returnStockNcc(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  lotNumber: string;
  qty: number;
  nccName?: string;
}): Promise<{ docNumber: string; prev: number; next: number; nccName?: string }> {
  return req('POST', '/stock/return-ncc', input);
}

/** Chuyển kho FEFO (Duoc_XuatChuyenKho / ChuyenKho / HoanTraKho). */
export async function transferStock(input: {
  cskcbCode: string;
  fromWarehouse: string;
  toWarehouse: string;
  medicationCode: string;
  qty: number;
}): Promise<{
  docNumber: string;
  fromWarehouse: string;
  toWarehouse: string;
  allocations: { lotNumber: string; qty: number }[];
}> {
  return req('POST', '/stock/transfer', input);
}

export async function stockNxt(
  cskcbCode: string,
  from?: string,
  to?: string
): Promise<{
  from: string;
  to: string;
  summary: { medicationCode: string; qtyIn: number; qtyOut: number }[];
  lines: {
    medication_code: string;
    lot_number: string;
    doc_type: string;
    qty_in: string | number;
    qty_out: string | number;
    at: string;
  }[];
}> {
  const q = new URLSearchParams({ cskcbCode });
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  return req('GET', `/stock/nxt?${q}`);
}

/** Ưu tiên mã kho trên coding; fallback slug từ tên. */
export function medicationCodeFromMr(
  text?: string,
  coding?: { system?: string; code?: string }[]
): string {
  const stock = coding?.find(
    (c) => c.system === 'https://viethuong.vn/fhir/CodeSystem/thuoc-kho' && c.code
  )?.code;
  if (stock) return stock;
  const anyCode = coding?.find((c) => c.code)?.code;
  if (anyCode && /^[A-Z0-9][A-Z0-9_-]+$/i.test(anyCode)) return anyCode.toUpperCase();
  const t = (text || 'THUOC').toUpperCase();
  const ascii = t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return ascii || 'THUOC';
}

export type SyncQueueRow = {
  id: number;
  channel: string;
  ref_type: string | null;
  ref_id: string | null;
  status: string;
  remote_id: string | null;
  message: string | null;
  attempts: number;
  created_at: string;
  updated_at?: string;
  payload_json?: unknown;
};

export async function listSyncQueue(
  cskcbCode: string,
  opts?: { status?: string; channel?: string }
): Promise<SyncQueueRow[]> {
  const q = new URLSearchParams({ cskcbCode });
  if (opts?.status) q.set('status', opts.status);
  if (opts?.channel) q.set('channel', opts.channel);
  return req('GET', `/sync/queue?${q}`);
}

export async function enqueueSync(input: {
  cskcbCode: string;
  channel: string;
  refType?: string;
  refId?: string;
  payload?: unknown;
  status?: string;
  remoteId?: string;
  message?: string;
  attempts?: number;
}): Promise<{ id: number; channel: string; status: string; remote_id: string | null }> {
  return req('POST', '/sync/enqueue', input);
}

export async function updateSync(input: {
  id: number;
  status?: string;
  remoteId?: string;
  message?: string;
  attempts?: number;
  payload?: unknown;
}): Promise<SyncQueueRow> {
  return req('POST', '/sync/update', input);
}

export async function getSyncItem(id: number): Promise<SyncQueueRow & { payload_json?: unknown; cskcb_code?: string }> {
  return req('GET', `/sync/item?id=${id}`);
}

export async function syncStats(
  cskcbCode: string
): Promise<{ cskcbCode: string; rows: { channel: string; status: string; n: number }[] }> {
  return req('GET', `/sync/stats?cskcbCode=${encodeURIComponent(cskcbCode)}`);
}

export type DuocQgMapRow = {
  medication_code: string;
  ma_duoc_qg: string;
  ten_thuoc: string | null;
  updated_at?: string;
};

export async function listDuocQgMapDb(): Promise<DuocQgMapRow[]> {
  return req('GET', '/duoc-qg/map');
}

export async function upsertDuocQgMapDb(input: {
  medicationCode: string;
  maDuocQg: string;
  tenThuoc?: string;
}): Promise<DuocQgMapRow> {
  return req('POST', '/duoc-qg/map', input);
}

export type RevenueReport = {
  cskcbCode: string;
  day: string;
  lines: { book_type: string; direction: string; n: number; total: number }[];
  thu: number;
  chi: number;
  net: number;
};

export async function reportRevenue(cskcbCode: string, day?: string): Promise<RevenueReport> {
  const q = new URLSearchParams({ cskcbCode });
  if (day) q.set('day', day);
  return req('GET', `/reports/revenue?${q}`);
}

export type ExpiryRow = {
  medication_code: string;
  medication_name: string | null;
  lot_number: string;
  expiry_date: string;
  qty_on_hand: string | number;
  days_to_expiry: number;
  warehouse_code: string;
};

export async function reportExpiry(
  cskcbCode: string,
  withinDays = 180
): Promise<{ cskcbCode: string; withinDays: number; rows: ExpiryRow[] }> {
  return req(
    'GET',
    `/reports/expiry?cskcbCode=${encodeURIComponent(cskcbCode)}&withinDays=${withinDays}`
  );
}

/** Reserve qty on prescribe (M4) — soft hold until dispense/cancel. */
export async function reserveStock(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  qty: number;
  refFhir?: string;
}): Promise<{ docNumber: string; reserved: number }> {
  return req('POST', '/stock/reserve', input);
}

export async function releaseReserve(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  qty: number;
  refFhir?: string;
  /** Lý do khi toa bị hủy không cấp phát (báo cáo toa duyệt không cấp phát) */
  reason?: string;
}): Promise<{ docNumber: string }> {
  return req('POST', '/stock/release-reserve', input);
}

export async function returnStock(input: {
  cskcbCode: string;
  warehouseCode?: string;
  medicationCode: string;
  lotNumber: string;
  qty: number;
  refFhir?: string;
  reason?: string;
}): Promise<{ docNumber: string }> {
  return req('POST', '/stock/return', input);
}
