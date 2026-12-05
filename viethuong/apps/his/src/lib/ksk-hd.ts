/** KSK theo hợp đồng (core /ksk/*) — như WinSoft iHealth. */
import { coreReq } from './core-api';
import { excelDate, fold, mapHeader, type SheetRows } from './xlsx-read';

export type KskPackageItem = { service_code: string; service_name: string; group_name?: string | null; price: number | string; line_no?: number };
export type KskPackage = { id: string; code: string; name: string; hidden: boolean; items: KskPackageItem[]; total: number };

export type KskContract = {
  id: string;
  contract_code: string;
  company_code?: string | null;
  company_name: string;
  tax_code?: string | null;
  company_address?: string | null;
  contract_number?: string | null;
  title?: string | null;
  content?: string | null;
  sign_date?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  signer?: string | null;
  manager?: string | null;
  contract_value?: number | string;
  pay_installments?: number;
  company_pays_all?: boolean;
  locked?: boolean;
  created_by?: string | null;
  member_count?: number;
  approved_count?: number;
  paid?: number;
};

export type KskMember = {
  id?: string;
  staff_code?: string;
  full_name: string;
  gender: 'nam' | 'nu' | 'khac' | '';
  birth_date: string;
  id_number?: string | null;
  id_issue_date?: string | null;
  id_issue_place?: string | null;
  phone?: string | null;
  address?: string | null;
  department?: string | null;
  position?: string | null;
  occupation?: string | null;
  package_code?: string | null;
  status?: 'cho_kham' | 'dang_kham' | 'da_kham' | 'da_duyet';
  service_count?: number;
  performed_count?: number;
  amount?: number;
  health_class?: string | null;
  conclusion?: string | null;
  has_history?: boolean;
  checkin_at?: string | null;
  services_approved_at?: string | null;
};

export type KskPayment = { id: string; serial: number; pay_date: string; amount: string | number; method?: string; payer?: string; receiver?: string; invoice_no?: string; note?: string };

export type KskContractFull = KskContract & {
  members: KskMember[];
  payments: KskPayment[];
  totals: { service_total: number; company_total: number; patient_total: number; company_performed: number; paid: number; value: number; remaining: number };
};

export type KskService = {
  id: string;
  service_code: string;
  service_name: string;
  group_name?: string | null;
  price: string | number;
  qty: string | number;
  source: 'goi' | 'them';
  payer: 'cty' | 'bn';
  performed: boolean;
  performed_at?: string | null;
  result_text?: string | null;
};

export type KskVitals = { height?: number; weight?: number; bmi?: number; pulse?: number; bp?: string; temp?: number; resp?: number; visionL?: string; visionR?: string };
export type KskResult = {
  history?: string | null;
  family_history?: string | null;
  vitals?: KskVitals | null;
  specialties?: Record<string, string> | null;
  cls_summary?: string | null;
  conclusion?: string | null;
  health_class?: string | null;
  diseases?: string | null;
  advice?: string | null;
  doctor?: string | null;
  approved_by?: string | null;
  approved_at?: string | null;
};

export type KskMemberDetail = KskMember & {
  contract_id: string;
  company_pays_all: boolean;
  services: KskService[];
  result: KskResult | null;
  contract: { id: string; contract_code: string; contract_number?: string; company_name: string; title?: string; start_date?: string; end_date?: string };
};

export const STATUS_LABEL: Record<string, string> = { cho_kham: 'Chờ khám', dang_kham: 'Đang khám', da_kham: 'Đã khám', da_duyet: 'Đã duyệt' };

/** Chuyên khoa theo mẫu giấy KSK (TT 25/2026 — tương tự TT 14/2013). */
export const KSK_SPECIALTIES: { key: string; label: string }[] = [
  { key: 'noi', label: 'Nội khoa (tuần hoàn, hô hấp, tiêu hóa, thận-tiết niệu, nội tiết, cơ xương khớp, thần kinh, tâm thần)' },
  { key: 'ngoai', label: 'Ngoại khoa' },
  { key: 'san', label: 'Sản phụ khoa' },
  { key: 'mat', label: 'Mắt' },
  { key: 'tmh', label: 'Tai - Mũi - Họng' },
  { key: 'rhm', label: 'Răng - Hàm - Mặt' },
  { key: 'da_lieu', label: 'Da liễu' },
];

const qs = (o: Record<string, string | undefined>): string =>
  Object.entries(o)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&');

export const listPackages = (c: string, all = false): Promise<KskPackage[]> => coreReq('GET', `/ksk/goi?${qs({ cskcbCode: c, all: all ? '1' : '' })}`);
export const savePackage = (c: string, p: { code: string; name: string; hidden?: boolean; items: { serviceCode: string; serviceName: string; groupName?: string; price: number }[] }): Promise<{ id: string }> =>
  coreReq('POST', '/ksk/goi/save', { cskcbCode: c, ...p });
export const listDm = (c: string, kind?: string): Promise<{ kind: string; code: string; name: string }[]> => coreReq('GET', `/ksk/dm?${qs({ cskcbCode: c, kind })}`);
export const saveDm = (c: string, d: { kind: string; code: string; name: string; delete?: boolean }): Promise<unknown> => coreReq('POST', '/ksk/dm/save', { cskcbCode: c, ...d });
export const listContracts = (c: string, q: { locked?: boolean; byDate?: boolean; from?: string; to?: string; q?: string }): Promise<KskContract[]> =>
  coreReq('GET', `/ksk/hop-dong?${qs({ cskcbCode: c, locked: q.locked ? '1' : '0', byDate: q.byDate ? '1' : '', from: q.from, to: q.to, q: q.q })}`);
export const getContract = (c: string, id: string): Promise<KskContractFull> => coreReq('GET', `/ksk/hop-dong/get?${qs({ cskcbCode: c, id })}`);
export const saveContract = (c: string, id: string | undefined, contract: Partial<KskContract>): Promise<KskContractFull> =>
  coreReq('POST', '/ksk/hop-dong/save', { cskcbCode: c, id, contract });
export const lockContract = (c: string, id: string, locked: boolean): Promise<KskContractFull> => coreReq('POST', '/ksk/hop-dong/khoa', { cskcbCode: c, id, locked });
export const addPayment = (c: string, contractId: string, p: { amount: number; payDate?: string; method?: string; payer?: string; receiver?: string; invoiceNo?: string; note?: string }): Promise<KskContractFull> =>
  coreReq('POST', '/ksk/hop-dong/thanh-toan', { cskcbCode: c, contractId, ...p });
export const deletePayment = (c: string, id: string): Promise<KskContractFull> => coreReq('POST', '/ksk/hop-dong/thanh-toan/xoa', { cskcbCode: c, id });
export const saveMembers = (c: string, contractId: string, members: KskMember[]): Promise<KskContractFull> => coreReq('POST', '/ksk/nhan-vien/save', { cskcbCode: c, contractId, members });
export const deleteMembers = (c: string, ids: string[]): Promise<KskContractFull> => coreReq('POST', '/ksk/nhan-vien/xoa', { cskcbCode: c, ids });
export const memberDetail = (c: string, id: string): Promise<KskMemberDetail> => coreReq('GET', `/ksk/nhan-vien/get?${qs({ cskcbCode: c, id })}`);
export const memberHistory = (c: string, id: string): Promise<{ contract_code: string; company_name: string; service_name: string; result_text: string | null; performed_at: string; health_class: string | null }[]> =>
  coreReq('GET', `/ksk/nhan-vien/lich-su?${qs({ cskcbCode: c, id })}`);
export const approveServices = (
  c: string,
  memberId: string,
  services: { serviceCode: string; serviceName: string; groupName?: string | null; price: number; qty?: number; source: 'goi' | 'them'; payer?: 'cty' | 'bn' }[]
): Promise<KskMemberDetail> => coreReq('POST', '/ksk/nhan-vien/dich-vu', { cskcbCode: c, memberId, services });
export const checkinMember = (c: string, memberId: string, refs?: { patientRef?: string; encounterRef?: string }): Promise<KskMemberDetail> =>
  coreReq('POST', '/ksk/nhan-vien/tiep-nhan', { cskcbCode: c, memberId, ...refs });
export const performService = (c: string, id: string, performed: boolean, resultText?: string): Promise<KskMemberDetail> =>
  coreReq('POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: c, id, performed, resultText });
export const saveResult = (c: string, memberId: string, result: KskResult): Promise<KskMemberDetail> => coreReq('POST', '/ksk/ket-qua/save', { cskcbCode: c, memberId, result });
export const approveResult = (c: string, memberId: string, undo = false): Promise<KskMemberDetail> => coreReq('POST', '/ksk/ket-qua/duyet', { cskcbCode: c, memberId, undo });
export type KskMemberRow = KskMember & { contract_id: string; contract_code: string; company_name: string; todo: number; extra: number; approved_at?: string; vitals?: KskVitals; history?: string };
export const listMembers = (c: string, q: { contractId?: string; from?: string; to?: string; kind?: string; q?: string }): Promise<KskMemberRow[]> =>
  coreReq('GET', `/ksk/nhan-vien?${qs({ cskcbCode: c, ...q })}`);
export type BangKeRow = {
  contract_code: string;
  company_name: string;
  staff_code: string;
  full_name: string;
  gender: string;
  birth_year: number;
  id_number?: string;
  package_code?: string;
  checkin_at?: string;
  services_approved_at?: string;
  status: string;
  service_code: string;
  service_name: string;
  group_name?: string;
  qty: number;
  price: number;
  amount: number;
  payer: string;
  source: string;
  performed: boolean;
  performed_at?: string;
  performed_by?: string;
  ordered_by?: string;
};
export const bangKe = (c: string, q: { contractId?: string; from?: string; to?: string; performed?: string; source?: string }): Promise<{ rows: BangKeRow[]; totals: { all: number; company: number; patient: number; performed: number; members: number } }> =>
  coreReq('GET', `/ksk/bang-ke?${qs({ cskcbCode: c, ...q })}`);
export const congNo = (c: string, q: { locked?: boolean }): Promise<{ id: string; contract_code: string; contract_number?: string; company_name: string; sign_date?: string; value: number; company_total: number; company_performed: number; patient_total: number; paid: number; remaining: number }[]> =>
  coreReq('GET', `/ksk/cong-no?${qs({ cskcbCode: c, locked: q.locked ? '1' : '0' })}`);

/** Đọc danh sách nhân viên từ Excel/CSV (frmKSK_ThemMoiNhanVien_FileExcel): dò cột theo tiêu đề. */
export function membersFromSheet(allRows: SheetRows, defaultPackage: string): KskMember[] {
  if (!allRows.length) return [];
  // File thật thường có vài dòng tiêu đề (tên đơn vị…) trước dòng tên cột → tìm dòng có cột "Họ tên"
  const hr = allRows.slice(0, 20).findIndex((r) => r.some((c) => /^(ho (va )?ten|ten (nv|nhan vien)|full name)/.test(fold(c))));
  const rows = hr > 0 ? allRows.slice(hr) : allRows;
  const idx = mapHeader(rows[0], {
    staff_code: ['ma nv', 'ma nhan vien', 'staff'],
    full_name: ['ho ten', 'ho va ten', 'ten nv', 'ten nhan vien', 'full name'],
    gender: ['gioi', 'phai', 'gender'],
    birth_date: ['ngay sinh', 'nam sinh', 'birth'],
    id_number: ['cmnd', 'cccd', 'so dinh danh', 'can cuoc'],
    phone: ['so dt', 'dien thoai', 'sdt', 'phone'],
    address: ['dia chi', 'address'],
    department: ['phong ban', 'bo phan', 'phong'],
    position: ['chuc vu'],
    occupation: ['nghe nghiep'],
    package_code: ['ma goi', 'goi kham', 'goi'],
  });
  const hasHeader = idx.full_name != null;
  const order: (keyof KskMember)[] = ['staff_code', 'full_name', 'gender', 'birth_date', 'id_number', 'phone', 'address', 'department', 'position', 'package_code'];
  const col = (r: string[], k: keyof KskMember, i: number): string => (hasHeader ? r[(idx as Record<string, number>)[k as string] ?? -1] : r[i]) ?? '';
  return rows.slice(hasHeader ? 1 : 0).map((r) => {
    const m: Record<string, string | undefined> = {};
    order.forEach((k, i) => (m[k as string] = col(r, k, i)));
    for (const k of ['occupation'] as const) if (hasHeader) m[k] = col(r, k, -1);
    const g = (m.gender || '').toLowerCase();
    return {
      staff_code: m.staff_code || undefined,
      full_name: m.full_name || '',
      gender: /^(nam|male|m|1)$/.test(g) ? 'nam' : /^(nu|nữ|female|f|0|2)$/.test(g) ? 'nu' : '',
      birth_date: excelDate(m.birth_date) || '',
      id_number: m.id_number || null,
      phone: m.phone || null,
      address: m.address || null,
      department: m.department || null,
      position: m.position || null,
      occupation: m.occupation || null,
      package_code: m.package_code || defaultPackage,
    } as KskMember;
  }).filter((m) => m.full_name);
}
