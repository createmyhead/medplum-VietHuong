/** Client viethuong-core (GĐ3 kho + phiếu thu). */

const CORE_URL = import.meta.env.VIETHUONG_CORE_URL || 'http://localhost:4100';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${CORE_URL}${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error((json as { error?: string }).error || `core ${res.status}`);
  }
  return json;
}

export type StockRow = {
  medication_code: string;
  medication_name: string | null;
  lot_number: string;
  expiry_date: string | null;
  qty_on_hand: string | number;
  unit_cost: string | number;
  sell_price: string | number;
  warehouse_code: string;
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
}): Promise<{ receiptNo: string; docNumber: string; amount: number; bookType?: string }> {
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
  }[]
> {
  return req('GET', `/cash/today?cskcbCode=${encodeURIComponent(cskcbCode)}`);
}

export async function advanceBalance(
  cskcbCode: string,
  encounterId: string
): Promise<{ advances: number; refunds: number; paid: number; balance: number }> {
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

export function medicationCodeFromMr(text?: string): string {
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
