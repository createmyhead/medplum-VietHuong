/** Client legacy-gateway (WinSoft SQL L0/L1 — chỉ đọc). */
import { serviceUrl } from './service-url';
import { getLegacyConnForRequest } from './legacy-session';

const LEGACY_URL = serviceUrl(import.meta.env.VIETHUONG_LEGACY_URL || 'http://localhost:4110');

let accessTokenProvider: (() => string | undefined) | undefined;

export function setLegacyAccessTokenProvider(fn: (() => string | undefined) | undefined): void {
  accessTokenProvider = fn;
}

/** Token Medplum hiện tại (dùng chung cho sync-agent). */
export function currentAccessToken(): string | undefined {
  return accessTokenProvider?.();
}

export type LegacyConnInput = {
  host: string;
  port?: number;
  database: string;
  user: string;
  password?: string;
  encrypt?: boolean;
  cskcbCode?: string;
};

export type LegacyPreviewAction = 'ping' | 'sys-tables' | 'ratebhyt' | 'ratebhyt-count';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) headers['content-type'] = 'application/json';
  const token = accessTokenProvider?.();
  if (token) headers.authorization = `Bearer ${token}`;

  // Kết nối production chỉ lưu trên trình duyệt (màn "Kết nối CSDL") → tự gửi kèm cho mọi lệnh có mã cơ sở,
  // để mọi màn (HSBA, BV01, danh mục, báo cáo…) đọc đúng server đã chọn. Bản sao đang chọn: gateway bỏ qua phần này.
  let payload = body;
  if (
    method === 'POST' &&
    body &&
    typeof body === 'object' &&
    !/^\/legacy\/(auth\/|emr\/|emr-target|winsoft-write\/|winsoft-dm\/|patient-merge\/|bhyt\/ky-so|bhyt\/cong\/)/.test(path) &&
    (body as { cskcbCode?: string }).cskcbCode &&
    !(body as { host?: string }).host
  ) {
    const conn = getLegacyConnForRequest((body as { cskcbCode: string }).cskcbCode);
    if (conn.host && conn.password) {
      payload = { ...conn, ...(body as object), host: conn.host, user: conn.user, password: conn.password, database: (body as { database?: string }).database || conn.database };
    }
  }
  const res = await fetch(`${LEGACY_URL}${path}`, {
    method,
    headers,
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string; ok?: boolean };
  if (!res.ok) {
    throw new Error((json as { error?: string }).error || `legacy ${res.status}`);
  }
  return json;
}

export async function legacyHealth(): Promise<{ ok?: boolean }> {
  return req('GET', '/health');
}

export async function legacyDefaults(): Promise<{
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  encrypt?: boolean;
  cskcbCode?: string;
  hasEnvPassword?: boolean;
}> {
  return req('GET', '/legacy/defaults');
}

export async function legacyTest(conn: LegacyConnInput): Promise<{
  ok: boolean;
  ms?: number;
  error?: string;
  rows?: Record<string, unknown>[];
  meta?: LegacyConnInput;
}> {
  return req('POST', '/legacy/test', conn);
}

export async function legacyPreview(
  conn: LegacyConnInput,
  action: LegacyPreviewAction
): Promise<{
  ok: boolean;
  action?: string;
  label?: string;
  ms?: number;
  error?: string;
  rows?: Record<string, unknown>[];
  meta?: LegacyConnInput;
}> {
  return req('POST', '/legacy/preview', { ...conn, action });
}

export type WinsoftLoginState = {
  accessToken: string;
  refreshToken?: string;
  project: { reference?: string; display?: string };
  profile: { reference?: string; display?: string };
};

export type WinsoftLoginResult = {
  ok: boolean;
  /** Phiên Medplum đã processCode trên gateway (tránh lỗi PKCE Missing code verifier). */
  login?: WinsoftLoginState;
  /** @deprecated */
  code?: string;
  email?: string;
  cskcbCode?: string;
  employee?: {
    employeeCode?: string;
    employeeName?: string;
    username?: string;
  };
  error?: string;
  ms?: number;
};

/** Đăng nhập Employee WinSoft (public, không Bearer). */
export async function winsoftDbLogin(input: {
  cskcbCode: string;
  username: string;
  password: string;
  host?: string;
  port?: number;
  database?: string;
  sqlUser?: string;
  sqlPassword?: string;
  encrypt?: boolean;
}): Promise<WinsoftLoginResult> {
  const res = await fetch(`${LEGACY_URL}/legacy/auth/winsoft-login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  const json = (await res.json().catch(() => ({}))) as WinsoftLoginResult;
  if (!res.ok) {
    return { ok: false, error: json.error || `legacy ${res.status}`, ms: json.ms };
  }
  return json;
}

export async function legacyHealthWinsoft(): Promise<{
  ok?: boolean;
  winsoftLogin?: Record<string, boolean>;
}> {
  return req('GET', '/health');
}

export type LegacyQueueRow = {
  stt?: number;
  patientReceiveId?: number;
  patientCode?: string;
  patientName?: string;
  birthYear?: number;
  gender?: number;
  mobile?: string;
  cmnd?: string;
  departmentCode?: string;
  departmentName?: string;
  objectCode?: number;
  objectName?: string;
  status?: number;
  createDate?: string;
  reason?: string;
  maLk?: string;
  referenceCode?: string;
};

export type LegacyPatientRow = {
  patientCode?: string;
  patientName?: string;
  birthYear?: number;
  gender?: number;
  mobile?: string;
  cmnd?: string;
  address?: string;
};

export async function legacyQueueToday(
  conn: Partial<LegacyConnInput> & { departmentCode?: string; cskcbCode?: string }
): Promise<{
  ok: boolean;
  rows?: LegacyQueueRow[];
  totalToday?: number;
  ms?: number;
  error?: string;
}> {
  return req('POST', '/legacy/queue/today', conn);
}

export type LegacyDeptStatRow = {
  departmentCode?: string;
  departmentName?: string;
  chua?: number;
  da?: number;
  tong?: number;
};

export async function legacyDeptStatsToday(
  conn: Partial<LegacyConnInput> & { cskcbCode?: string }
): Promise<{
  ok: boolean;
  rows?: LegacyDeptStatRow[];
  ms?: number;
  error?: string;
}> {
  return req('POST', '/legacy/queue/dept-stats', conn);
}

export type LegacyDepartmentRow = {
  departmentCode?: string;
  departmentName?: string;
  hide?: number;
};

export type LegacyEmployeeRow = {
  employeeCode?: string;
  employeeName?: string;
  username?: string;
  departmentCode?: string;
  groupId?: number;
};

export async function legacyDepartments(
  conn: Partial<LegacyConnInput> & {
    cskcbCode?: string;
    kindHint?: 'clinic' | 'lab' | 'imaging' | 'pharmacy' | 'generic';
  }
): Promise<{ ok: boolean; rows?: LegacyDepartmentRow[]; ms?: number; error?: string }> {
  return req('POST', '/legacy/departments', conn);
}

export async function legacyEmployees(
  conn: Partial<LegacyConnInput> & { cskcbCode?: string; departmentCode?: string }
): Promise<{ ok: boolean; rows?: LegacyEmployeeRow[]; ms?: number; error?: string }> {
  return req('POST', '/legacy/employees', conn);
}

export type LegacyBv01Row = {
  patientReceiveId?: number;
  patientCode?: string;
  patientName?: string;
  birthYear?: number;
  gender?: number;
  confirmBv01?: number;
  createDate?: string;
  outDate?: string;
  maLk?: string;
  departmentName?: string;
  objectName?: string;
  reportId?: string;
  sendFile?: number;
  totalAmount?: number;
  tongBh?: number;
  bnTraBh?: number;
  serial?: string;
  icd10?: string;
  icd10Name?: string;
};

export type LegacyBv01Detail = LegacyBv01Row & {
  address?: string;
  cmnd?: string;
  reason?: string;
  symptoms?: string;
  diagnosisCustom?: string;
  treatments?: string;
  advices?: string;
  icd10Kt?: string;
  icd10NameKt?: string;
  kcbbdCode?: string;
  bhytStart?: string;
  bhytEnd?: string;
  rateBhyt?: number;
  traiTuyen?: number;
  dateInto?: string;
  dateOut?: string;
  pulse?: string;
  temperature?: string;
  bloodPressure?: string;
  bloodPressure1?: string;
  weight?: string;
  height?: string;
  breath?: string;
  bhytPay?: number;
  patientPay?: number;
  tBntt?: number;
  doctorName?: string;
  lyDoVv?: string;
  maLoaiKcb?: string;
};

export async function legacyBv01List(
  conn: Partial<LegacyConnInput> & {
    cskcbCode?: string;
    date?: string;
    /** yyyy-MM-dd — khoảng ngày (ưu tiên hơn `date`) */
    from?: string;
    to?: string;
    phase?: 'cho' | 'luu' | 'gui' | 'all';
  }
): Promise<{ ok: boolean; rows?: LegacyBv01Row[]; phase?: string; ms?: number; error?: string }> {
  return req('POST', '/legacy/bv01/list', conn);
}

export async function legacyBv01Detail(
  conn: Partial<LegacyConnInput> & { cskcbCode?: string; patientReceiveId: number }
): Promise<{
  ok: boolean;
  row?: LegacyBv01Detail;
  details?: Record<string, unknown>[];
  ms?: number;
  error?: string;
}> {
  return req('POST', '/legacy/bv01/detail', conn);
}

export type LegacyBhytReportMau = '19' | '20' | '21' | '79a' | '79a-qt' | '79a-th' | '79a-tt102' | '80a';
/** Báo cáo BHYT 19/20/21/79a/80a — SP WinSoft (pro_BM19, pro_BM20_3360, pro_BM21_3360, pro_BM_79a…, pro_BM_80a). */
export async function legacyBhytReport(
  conn: Partial<LegacyConnInput> & {
    cskcbCode?: string;
    mau: LegacyBhytReportMau;
    kind: 'ngay' | 'qt';
    from?: string;
    to?: string;
    thangQt?: number;
    namQt?: number;
    round?: number;
    groupKcbbd?: boolean;
  }
): Promise<{ ok: boolean; title?: string; sp?: string; columns?: string[]; rows?: Record<string, unknown>[]; ms?: number; error?: string }> {
  return req('POST', '/legacy/bhyt/report', conn);
}

export type BhytCertInfo = { subject: string; issuer: string; serial: string; validFrom: string; validTo: string; expired: boolean };
export type BhytKySoStatus = {
  ok: boolean;
  signer: { configured: boolean; error?: string } & Partial<BhytCertInfo>;
  cong: { enabled: boolean; account: string | null; base: string };
  error?: string;
};
export function bhytKySoStatus(cskcbCode: string): Promise<BhytKySoStatus> {
  return req('GET', `/legacy/bhyt/ky-so/status?cskcbCode=${encodeURIComponent(cskcbCode)}`);
}
/** Ký số gói GIAMDINHHS / check-in bằng chứng thư của cơ sở (trên gateway). */
export function bhytKySo(cskcbCode: string, xml: string): Promise<{ ok: boolean; xml?: string; cert?: BhytCertInfo; error?: string }> {
  return req('POST', '/legacy/bhyt/ky-so', { cskcbCode, xml });
}
export type BhytCongResult = {
  ok: boolean;
  dryRun?: boolean;
  label?: string;
  message?: string;
  request?: { url: string; headers: string[]; fields: Record<string, string> };
  maKetQua?: string | number;
  maGiaoDich?: string;
  thoiGianTiepNhan?: string;
  thongDiep?: string;
  signedXml?: string;
  error?: string;
};
/** Cổng giám định: 'token' | 'gui-ho-so' | 'check-in'. Không gửi thật khi chưa bật / chưa xác nhận. */
export function bhytCong(cskcbCode: string, op: 'token' | 'gui-ho-so' | 'check-in', xml?: string, confirm = false): Promise<BhytCongResult> {
  return req('POST', `/legacy/bhyt/cong/${op}`, { cskcbCode, xml, confirm });
}
/** Tra cứu thông tuyến thẻ BHYT (KQNhanLichSuKCB) — gateway chỉ gọi cổng thật khi BHXH_CONG_ENABLED=1 và confirm. */
export function bhytTraCuuThe<T>(cskcbCode: string, body: Record<string, unknown>, confirm = false): Promise<T> {
  return req('POST', '/legacy/bhyt/cong/tra-cuu-the', { cskcbCode, ...body, confirm });
}

/** Dược: kho được chọn khi vào duyệt/cấp toa (nhóm 2) hoặc bán lẻ (nhóm 4) — như WinSoft frmChonKho. */
export function duocKhoChon(cskcbCode: string, group: string): Promise<{ ok: boolean; error?: string; kho?: { code: string; name: string; DongY?: number }[]; byPermission?: boolean }> {
  return req('POST', '/legacy/duoc/kho-chon', { cskcbCode, group });
}
/** Quyền menu WinSoft (MenuSecurity) của nhân viên đang đăng nhập → id tab ribbon HIS được thấy. */
export function winsoftMenuQuyen(
  cskcbCode: string
): Promise<{ ok: boolean; winsoft: boolean; error?: string; employeeCode?: string; menuCount?: number; ribbon?: string[]; codes?: string[]; unmapped?: string[] }> {
  return req('POST', '/legacy/menu-quyen', { cskcbCode });
}
/** Đối soát: số WinSoft đã xuất XML 130 (XML1/2/3, chỉ các trường tiền) theo khoảng ngày (≤ 31 ngày). */
export function doiSoatXml130(
  cskcbCode: string,
  from: string,
  to: string
): Promise<{ ok: boolean; error?: string; hoSo?: { maLk: string; sendFile: number; XML1: Record<string, unknown>[]; XML2: Record<string, unknown>[]; XML3: Record<string, unknown>[] }[] }> {
  return req('POST', '/legacy/doi-soat/xml130', { cskcbCode, from, to });
}

export type WsReportForm = { form: string; name: string; group: string; variants: { index: number; label: string; steps: string[]; temp: boolean; sql?: boolean }[] };
export type WsReportParam = { name: string; label?: string; type: string; kind: string; default?: string; dateStyle?: number };
export type WsReportResult = {
  ok: boolean;
  error?: string;
  blocked?: string[];
  name?: string;
  label?: string;
  temp?: boolean;
  ms?: number;
  total?: number;
  truncated?: boolean;
  columns?: { field: string; caption: string }[];
  rows?: Record<string, unknown>[];
};
export type WsCode = { code: string; name: string };
/** Danh mục báo cáo WinSoft (theo form) — group: duoc | vien-phi | bao-cao | bhyt | kham | cls | khac */
export type WsPrintLayoutInfo = { name: string; forms: string[]; paper: string; landscape: boolean; fields: string[] };
export function wsPrintLayoutList(form?: string): Promise<{ ok: boolean; layouts: WsPrintLayoutInfo[] }> {
  return req('GET', `/legacy/print-layout/list${form ? `?form=${encodeURIComponent(form)}` : ''}`);
}
export function wsPrintLayout(name: string): Promise<{ ok: boolean; error?: string; layout?: import('./winsoft-print').PrintLayout }> {
  return req('GET', `/legacy/print-layout/${encodeURIComponent(name)}`);
}
export type DuocItem = {
  code: string;
  name: string;
  unit?: string;
  content?: string;
  packing?: string;
  regNo?: string;
  unitCost?: number;
  sellPrice?: number;
  bhytPrice?: number;
  vatPct?: number;
  vendorCode?: string;
  producerCode?: string;
  countryCode?: string;
  minQty?: number;
};
/** Dược: tìm thuốc/VTTH trong danh mục WinSoft (chỉ đọc). */
export function duocItems(cskcbCode: string, q: string): Promise<{ ok: boolean; rows?: DuocItem[]; error?: string }> {
  return req('POST', '/legacy/duoc/items', { cskcbCode, q });
}
/** Dược: danh mục WinSoft — ncc | hsx | nsx | dvt | duong-dung | cach-dung | phan-nhom | phan-loai | don-vi-thau | kho. */
export function duocDmWinsoft(cskcbCode: string, loai: string): Promise<{ ok: boolean; rows?: { code: string; name: string; [k: string]: unknown }[]; error?: string }> {
  return req('POST', '/legacy/duoc/dm', { cskcbCode, loai });
}
export function wsReportCatalog(group?: string): Promise<{ ok: boolean; forms: WsReportForm[] }> {
  return req('GET', `/legacy/report/catalog${group ? `?group=${encodeURIComponent(group)}` : ''}`);
}
export function wsReportParams(
  cskcbCode: string,
  form: string,
  index: number
): Promise<{ ok: boolean; error?: string; params?: WsReportParam[]; blocked?: string[]; temp?: boolean; steps?: string[]; label?: string }> {
  return req('POST', '/legacy/report/params', { cskcbCode, form, index });
}
export function wsReportRun(cskcbCode: string, form: string, index: number, values: Record<string, unknown>): Promise<WsReportResult> {
  return req('POST', '/legacy/report/run', { cskcbCode, form, index, values });
}
export function wsReportLookups(
  cskcbCode: string
): Promise<{ ok: boolean; kho?: WsCode[]; khoa?: WsCode[]; nhanVien?: WsCode[]; loaiThuoc?: WsCode[]; doiTuong?: WsCode[]; phanHe?: WsCode[]; goi?: WsCode[] }> {
  return req('POST', '/legacy/report/lookups', { cskcbCode });
}
export function wsReportItems(cskcbCode: string, q: string): Promise<{ ok: boolean; items?: WsCode[] }> {
  return req('POST', '/legacy/report/items', { cskcbCode, q });
}
/** Tồn kho hiện tại (SELECT trên sổ kho WinSoft). */
export function wsTonKho(cskcbCode: string, opts: { kho?: string; byLot?: boolean; duoiHanMuc?: boolean; sapHetHanNgay?: number }): Promise<WsReportResult> {
  return req('POST', '/legacy/report/ton-kho', { cskcbCode, ...opts });
}

export type KskLtRow = {
  receiveId: string;
  hoTen: string;
  ngaySinh: string;
  cccd: string;
  ngayKham: string;
  nhom: 'A' | 'B' | 'C';
  tuoi?: number;
  phanLoai: number | null;
  soCls: number;
  bacSi: string;
  missing: string[];
  sent: { status: string; at?: string; note?: string } | null;
};
export type KskLtStatus = {
  ok: boolean;
  base: string;
  sandbox: boolean;
  enabled: boolean;
  senderId: string | null;
  account: string | null;
  rsaKey: { configured: boolean; error?: string };
  caKey: boolean;
  defaults: { doiTuong: string; nguonChiTra: string; maLoaiKcb: string };
};
/** Liên thông KSK (Trục dữ liệu sức khỏe BYT, QĐ 1551 + 2062) — cấu hình của cơ sở. */
export function kskLtStatus(cskcbCode: string): Promise<KskLtStatus> {
  return req('GET', `/legacy/ksk-lt/status?cskcbCode=${encodeURIComponent(cskcbCode)}`);
}
/** Danh sách lượt KSK WinSoft (chỉ đọc) + kiểm tra đủ trường bắt buộc + trạng thái đã gửi. */
export function kskLtList(cskcbCode: string, from: string, to: string): Promise<{ ok: boolean; rows?: KskLtRow[]; warnings?: string[]; error?: string }> {
  return req('POST', '/legacy/ksk-lt/list', { cskcbCode, from, to });
}
/** Dựng + ký bản tin; chỉ gửi thật khi gateway bật KSK_CONG_ENABLED=1 và confirm=true. */
export function kskLtPush(
  cskcbCode: string,
  from: string,
  to: string,
  receiveIds: string[],
  confirm: boolean
): Promise<{
  ok: boolean;
  dryRun?: boolean;
  message?: string;
  error?: string;
  url?: string;
  sandbox?: boolean;
  errors?: string[];
  preview?: { receiveId: string; header: Record<string, string>; dataBytes: number; signature: string; selfCheck: boolean | null }[];
  sample?: { header: Record<string, string>; data: unknown } | null;
  results?: { receiveId: string; ok: boolean; resCode?: string; resMsg?: string; txnId?: string; error?: string }[];
}> {
  return req('POST', '/legacy/ksk-lt/push', { cskcbCode, from, to, receiveIds, confirm });
}

export type DupPatient = {
  id: string;
  name: string;
  birthDate: string;
  gender: string;
  phone: string;
  address: string;
  cccd: string;
  source: 'WinSoft' | 'HIS';
  winsoftCode: string;
  encounters: number | null;
  lastUpdated: string;
};
export type DupGroup = { key: string; reason: string; sure: boolean; patients: DupPatient[] };
/** Nhóm hồ sơ bệnh nhân nghi trùng trong cơ sở (cùng CCCD / cùng họ tên + ngày sinh). */
export function patientDupCandidates(cskcbCode: string): Promise<{ ok: boolean; scanned?: number; groups?: DupGroup[]; error?: string }> {
  return req('POST', '/legacy/patient-merge/candidates', { cskcbCode });
}
/** Ghép hồ sơ: chuyển mọi dữ liệu của dupIds sang masterId; hồ sơ phụ ngừng hoạt động (không xóa). */
export function patientMerge(
  cskcbCode: string,
  masterId: string,
  dupIds: string[]
): Promise<{ ok: boolean; masterId?: string; moved?: Record<string, number>; error?: string }> {
  return req('POST', '/legacy/patient-merge/merge', { cskcbCode, masterId, dupIds });
}

export type EmrCertInfo = { subject: string; issuer: string; serial: string; validFrom: string; validTo: string; expired: boolean };
/** Chứng thư số cá nhân của người đang đăng nhập (bệnh án điện tử). */
export function emrSigner(): Promise<{ ok: boolean; email?: string | null; configured: boolean; error?: string } & Partial<EmrCertInfo>> {
  return req('GET', '/legacy/emr/signer');
}
/** Ký số tài liệu (gửi mã băm SHA-256, không gửi nội dung). */
export function emrSign(
  cskcbCode: string,
  docSha256: string,
  target: string,
  title: string
): Promise<{ ok: boolean; jws?: string; signedAt?: string; cert?: EmrCertInfo; error?: string }> {
  return req('POST', '/legacy/emr/sign', { cskcbCode, docSha256, target, title });
}
export function emrVerify(
  jws: string,
  docSha256: string
): Promise<{ ok: boolean; error?: string; payload?: { signer: string; signedAt: string; target: string }; cert?: EmrCertInfo; certValidAtSigning?: boolean }> {
  return req('POST', '/legacy/emr/verify', { jws, docSha256 });
}

export type EmrSyncJob = {
  id: string;
  cskcb: string;
  from: string;
  to: string;
  dryRun: boolean;
  /** DB HSBA ĐT nhận dữ liệu (Thiết lập kết nối DB). */
  target?: string;
  status: 'running' | 'done' | 'done-with-errors' | 'failed';
  startedAt: string;
  finishedAt?: string;
  counts: Record<string, number>;
  done: number;
  total: number;
  errors: string[];
  logs: string[];
};
/** Đồng bộ HSBA WinSoft → FHIR (chạy nền trên gateway). */
export function emrSyncStart(cskcbCode: string, from: string, to: string, dryRun: boolean): Promise<{ ok: boolean; jobId?: string; error?: string }> {
  return req('POST', '/legacy/emr-sync/start', { cskcbCode, from, to, dryRun });
}
export function emrSyncJob(id: string): Promise<{ ok: boolean; job?: EmrSyncJob; error?: string }> {
  return req('GET', `/legacy/emr-sync/jobs/${encodeURIComponent(id)}`);
}

export type LegacySourceInfo = {
  ok: boolean;
  error?: string;
  kind?: 'copy' | 'live';
  host?: string;
  database?: string;
  label?: string;
  lastSync?: { at: string; ok: boolean };
  chosen?: string | null;
};
/** CSDL WinSoft gateway đang dùng cho cơ sở (bản sao máy dev / server production). */
export function legacySource(cskcbCode: string): Promise<LegacySourceInfo> {
  return req('POST', '/legacy/source', { cskcbCode });
}

/** Thiết lập kết nối › DB Hồ sơ bệnh án điện tử (kho FHIR) + lịch đồng bộ WinSoft → HSBA ĐT. */
export type EmrTargetMode = 'local' | 'remote';
export type EmrScheduleRun = {
  at: string;
  finishedAt?: string;
  status: 'running' | 'done' | 'done-with-errors' | 'failed';
  jobId?: string;
  counts: Record<string, number>;
  errors: string[];
  from: string;
  to: string;
  trigger: 'schedule' | 'manual';
  dryRun?: boolean;
  target?: string;
};
export type EmrSchedule = {
  enabled: boolean;
  everyMinutes: number;
  lookbackDays: number;
  updatedAt?: string;
  updatedBy?: string;
  running?: boolean;
  lastRun?: EmrScheduleRun;
};
export type EmrTargetConfig = {
  ok: boolean;
  error?: string;
  canEditTarget: boolean;
  target: { mode: EmrTargetMode; baseUrl: string; clientId: string; hasSecret: boolean; localBaseUrl: string; updatedAt?: string; updatedBy?: string };
  schedule: Record<string, EmrSchedule>;
};
export type EmrTargetInput = { mode: EmrTargetMode; baseUrl?: string; clientId?: string; clientSecret?: string };

export function emrTargetGet(): Promise<EmrTargetConfig> {
  return req('GET', '/legacy/emr-target');
}
export function emrTargetSave(input: EmrTargetInput): Promise<{ ok: boolean; error?: string }> {
  return req('POST', '/legacy/emr-target', input);
}
/** Kiểm tra DB HSBA ĐT: input = form chưa lưu; bỏ trống = cấu hình đã lưu. */
export function emrTargetTest(input?: EmrTargetInput): Promise<{
  ok: boolean;
  error?: string;
  label?: string;
  ms?: number;
  orgs?: Record<string, { id: string; name?: string } | null>;
}> {
  return req('POST', '/legacy/emr-target/test', input || {});
}
export function emrScheduleSave(
  cskcbCode: string,
  s: { enabled: boolean; everyMinutes: number; lookbackDays: number }
): Promise<{ ok: boolean; error?: string }> {
  return req('POST', '/legacy/emr-target/schedule', { cskcbCode, ...s });
}
export function emrScheduleRunNow(cskcbCode: string, dryRun: boolean): Promise<{ ok: boolean; error?: string; jobId?: string; from?: string; to?: string }> {
  return req('POST', '/legacy/emr-target/run-now', { cskcbCode, dryRun });
}

/** Hồ sơ XML 130 WinSoft (SP p_130_xml1…15) của 1 MA_LK — bảng → dòng như QĐ 130. */
export async function legacyBv01Xml130(
  conn: Partial<LegacyConnInput> & { cskcbCode?: string; maLk: string; date?: string }
): Promise<{
  ok: boolean;
  maLk?: string;
  tables?: Record<string, Record<string, unknown>[] | string>;
  sendFile?: number | null;
  empty?: boolean;
  error?: string;
}> {
  return req('POST', '/legacy/bv01/xml130', conn);
}

export async function legacyPatientsSearch(
  conn: Partial<LegacyConnInput> & { q: string; cskcbCode?: string }
): Promise<{
  ok: boolean;
  rows?: LegacyPatientRow[];
  ms?: number;
  error?: string;
}> {
  return req('POST', '/legacy/patients/search', conn);
}

export async function legacyPatientReceives(
  conn: Partial<LegacyConnInput> & { patientCode: string; cskcbCode?: string }
): Promise<{
  ok: boolean;
  rows?: LegacyQueueRow[];
  ms?: number;
  error?: string;
}> {
  return req('POST', '/legacy/patients/receives', conn);
}

// ---------------------------------------------------------------- HSBA (frmHis_HSBA_TraCuu / frmHis_HSBA_HoSo)

export type HsbaRow = Record<string, unknown>;

export type HsbaSearchFilters = {
  patientCode?: string;
  fullname?: string;
  /** -1 bỏ qua · 0 Nữ · 1 Nam · 2 Khác (SelectedIndex combobox WinSoft) */
  gender?: number;
  birthDate?: string;
  birthYear?: string;
  career?: string;
  ethnic?: string;
  nationality?: string;
  address?: string;
  mobile?: string;
  email?: string;
  company?: string;
  taxCode?: string;
  cmnd?: string;
  objectName?: string;
  department?: string;
};

export type HsbaOp =
  | 'maLk'
  | 'years'
  | 'visits'
  | 'records'
  | 'patient'
  | 'recordOld'
  | 'medicalRecord'
  | 'outputKB'
  | 'outputMAT'
  | 'outputRHM'
  | 'outputTMH'
  | 'outputYHCT'
  | 'diagnosisEnclosed'
  | 'diagnosisEnclosedYHCT'
  | 'clsResults'
  | 'clsOrders'
  | 'prescriptions'
  | 'prescriptionsOut'
  | 'realMedicines';

export type HsbaOpParams = {
  cskcbCode?: string;
  patientCode?: string;
  patientReceiveId?: string | number;
  medicalRecordCode?: string;
  isOld?: boolean;
  year?: number;
  /** "Xem lịch sử theo đợt KCB" */
  byEpisode?: boolean;
};

export async function legacyHsbaSearch(
  cskcbCode: string | undefined,
  filters: HsbaSearchFilters
): Promise<{ ok: boolean; rows?: HsbaRow[]; error?: string }> {
  return req('POST', '/legacy/hsba/search', { cskcbCode, filters });
}

export type HsbaCatalogItem = { code: string | number; name: string };

export async function legacyHsbaCatalogs(cskcbCode: string | undefined): Promise<{
  ok: boolean;
  career?: HsbaCatalogItem[];
  ethnic?: HsbaCatalogItem[];
  nationality?: HsbaCatalogItem[];
  object?: HsbaCatalogItem[];
  department?: HsbaCatalogItem[];
  error?: string;
}> {
  return req('POST', '/legacy/hsba/catalogs', { cskcbCode });
}

export async function legacyHsba(
  op: HsbaOp,
  params: HsbaOpParams
): Promise<{ ok: boolean; rows?: HsbaRow[]; error?: string }> {
  return req('POST', `/legacy/hsba/${op}`, params);
}

/** Danh mục BHYT WinSoft của cơ sở (chỉ đọc) — để nhập vào HIS mới. */
export async function legacyCatalog(
  name: 'bhyt-services' | 'bhyt-items' | 'bhyt-ref',
  cskcbCode: string | undefined
): Promise<{ ok: boolean; rows?: Record<string, unknown>[]; error?: string } & Record<string, unknown>> {
  return req('POST', `/legacy/catalog/${name}`, { cskcbCode });
}

// ---------- Tiếp đón ghi thẳng DB WinSoft (SP WinSoft) — docs/decisions/db-winsoft-hsba.md ----------
export type WsObject = { code: number; name: string; card: boolean };
export type WsService = { priceRowId: number; code: string; name: string; price: number; disparity: number; departments: string[]; maKpByt: string };
export type WsRoom = { code: string; name: string; label: string; maKhoaByt: string; doctor: string };
export type WsTiepDonDm = { objects: WsObject[]; patientTypes: { code: number; name: string }[]; doiTuongKcb: { code: string; name: string }[];
  /** Object_Priority — mặc định RowID 1 (thường) như form WinSoft */
  priorities?: { code: number; name: string; short: string }[];
};

export async function wsTiepDonDm(cskcbCode: string): Promise<WsTiepDonDm> {
  return req('POST', '/legacy/winsoft-dm/tiep-don', { cskcbCode });
}
export async function wsTiepDonServices(cskcbCode: string, objectCode: number): Promise<WsService[]> {
  return (await req<{ services: WsService[] }>('POST', '/legacy/winsoft-dm/tiep-don', { cskcbCode, kind: 'services', objectCode })).services;
}
export async function wsTiepDonRooms(cskcbCode: string, departments: string[]): Promise<WsRoom[]> {
  return (await req<{ rooms: WsRoom[] }>('POST', '/legacy/winsoft-dm/tiep-don', { cskcbCode, kind: 'rooms', departments })).rooms;
}

/** Khóa = đúng tên tham số SP WinSoft (pro_Ins_Patients / pro_Ins_PatientReceive / pro_Ins_BHYT). */
export type WsTiepDonInput = {
  patient: Record<string, string | number | undefined>;
  receive: Record<string, string | number | undefined>;
  bhyt?: Record<string, string | number | undefined>;
  /** Cấp cứu → MA_DOITUONG_KCB '2' khi có thẻ ngoại tuyến (gateway tự suy nếu không gửi mã) */
  capCuu?: boolean;
  services: { ServiceCode: string; DepartmentCode: string }[];
};
export type WsTiepDonResult = {
  ok: boolean;
  mode: 'commit' | 'rollback';
  source: 'copy' | 'live';
  patientCode: string;
  newPatient: boolean;
  referenceCode: string;
  patientReceiveId: number;
  bhyt: boolean;
  orders: (number | null)[];
  error?: string;
};
export async function wsTiepDonSave(cskcbCode: string, input: WsTiepDonInput, mode: 'commit' | 'rollback' = 'commit'): Promise<WsTiepDonResult> {
  return req('POST', '/legacy/winsoft-write/tiep-don', { cskcbCode, mode, ...input });
}

/* ---------- Khám bệnh trên DB WinSoft (frmHoSoNgoaiTru_PhieuKham) ---------- */
export type WsKhamQueueRow = {
  patientReceiveId: number;
  receiptId: number;
  patientCode: string;
  patientName: string;
  birthYear?: number;
  gender?: string;
  address?: string;
  objectCode: number;
  objectName?: string;
  card: boolean;
  stt?: number;
  sttCode?: string;
  serviceCode: string;
  serviceName?: string;
  paid: boolean;
  status: number;
  medicalRecordCode: string;
  referenceCode: string;
  maLoaiKcb: string;
  kbhyt: string;
  createDate?: string;
};
export type WsIcd = { rowId: number; code: string; name: string };
export type WsVitals = Partial<Record<'Pulse' | 'Temperature' | 'BloodPressure' | 'BloodPressure1' | 'Weight' | 'Hight' | 'Breath' | 'SPO2', string>>;
export type WsKhamVisit = {
  medicalRecord: null | {
    MedicalRecordCode: string;
    Symptoms?: string;
    DiagnosisCustom?: string;
    ICD10_Custom?: string;
    ICD10Name_Custom?: string;
    TackleCode?: number;
    Advices?: string;
    Treatments?: string;
    Status?: number;
    ReasonIn?: string;
  };
  vitals: (WsVitals & { RowID?: number }) | null;
  enclosed: { code: string; name: string }[];
  medicalHistory: string;
  reason: string;
  maLoaiKcb: string;
};
export type WsKhamInput = {
  patientReceiveId: number;
  receiptId: number;
  patientCode: string;
  departmentCode: string;
  serviceCode: string;
  referenceCode?: string;
  medicalRecordCode?: string;
  status?: number;
  symptoms?: string;
  medicalHistory?: string;
  reasonIn?: string;
  diagnosisCustom?: string;
  icd10?: string;
  icd10Name?: string;
  enclosed?: { code: string; name?: string }[];
  tackleCode: number;
  tackleName?: string;
  treatments?: string;
  advices?: string;
  appointmentDate?: string;
  soNgayCap?: number;
  maLoaiKcb?: string;
  vitals?: WsVitals;
};

export async function wsKhamDm(cskcbCode: string): Promise<{ tackles: { code: number; name: string }[] }> {
  return req('POST', '/legacy/winsoft-dm/kham', { cskcbCode });
}
export async function wsKhamQueue(
  cskcbCode: string,
  departmentCode: string,
  opts: { from?: string; to?: string; status?: 0 | 1 | 2 } = {}
): Promise<{ rows: WsKhamQueueRow[]; ms?: number }> {
  return req('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'queue', departmentCode, ...opts });
}
export async function wsIcdSearch(cskcbCode: string, q: string): Promise<WsIcd[]> {
  return (await req<{ rows: WsIcd[] }>('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'icd', q })).rows;
}
export async function wsKhamVisit(cskcbCode: string, patientReceiveId: number, receiptId: number): Promise<WsKhamVisit> {
  return req('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'visit', patientReceiveId, receiptId });
}
export async function wsKhamSave(
  cskcbCode: string,
  input: WsKhamInput,
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; medicalRecordCode: string; newRecord: boolean; ms?: number }> {
  return req('POST', '/legacy/winsoft-write/kham', { cskcbCode, mode, ...input });
}
export async function wsKhamRooms(cskcbCode: string): Promise<{ rooms: { code: string; name: string; kbhyt: string }[]; employeeCode: string | null }> {
  return req('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'rooms' });
}
export type WsCdService = { priceRowId: number; code: string; name: string; price: number; disparity: number; group: string; unit: string };
export type WsCdOrder = { receiptId: number; code: string; name: string; department: string; price: number; disparity: number; quantity: number; status: number; paid: boolean; content: string };
export async function wsCdServices(cskcbCode: string, objectCode: number, q: string): Promise<WsCdService[]> {
  return (await req<{ rows: WsCdService[] }>('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'services', objectCode, q })).rows;
}
export async function wsCdOrders(cskcbCode: string, patientReceiveId: number, medicalRecordCode: string): Promise<WsCdOrder[]> {
  return (await req<{ rows: WsCdOrder[] }>('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'orders', patientReceiveId, medicalRecordCode })).rows;
}
export async function wsCdSave(
  cskcbCode: string,
  input: { patientReceiveId: number; patientCode: string; medicalRecordCode: string; departmentCodeOrder: string; services: { serviceCode: string; quantity?: number; content?: string }[] },
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; orders: { serviceCode: string; receiptId: number | null; departmentCode: string }[]; ms?: number }> {
  return req('POST', '/legacy/winsoft-write/chi-dinh', { cskcbCode, mode, ...input });
}
export type WsToaItem = { itemCode: string; name: string; active: string; unit: string; repositoryCode: string; repositoryName: string; stock: number; bhytPrice: number; salesPrice: number; listBhyt: boolean; usageCode: string };
export type WsToaLine = {
  rowId?: number;
  itemCode: string;
  name?: string;
  repositoryCode: string;
  quantity: number;
  dateOfIssues: number;
  morning?: string;
  noon?: string;
  afternoon?: string;
  evening?: string;
  instruction: string;
  unitPrice?: number;
  amount?: number;
  status?: number;
};
export async function wsToaItems(cskcbCode: string, departmentCode: string, q: string): Promise<WsToaItem[]> {
  return (await req<{ rows: WsToaItem[] }>('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'items', departmentCode, q })).rows;
}
export async function wsToaGet(cskcbCode: string, medicalRecordCode: string): Promise<{ rowIdGeneral: string | null; items: WsToaLine[] }> {
  return req('POST', '/legacy/winsoft-dm/kham', { cskcbCode, kind: 'toa', medicalRecordCode });
}
export async function wsToaSave(
  cskcbCode: string,
  input: { patientReceiveId: number; medicalRecordCode: string; departmentCode: string; soNgayCap?: number; items: WsToaLine[] },
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; rowIdGeneral: string; lines: number; ms?: number }> {
  return req('POST', '/legacy/winsoft-write/toa', { cskcbCode, mode, ...input });
}

// ── Viện phí WinSoft (frmVP_PhieuThuTien) ──
export type WsVpQueueRow = { patientReceiveId: number; patientCode: string; patientName: string; gender: string; birthYear: string; objectName: string; createDate: string };
export type WsVpService = {
  receiptId: number; serviceCode: string; serviceName: string; serviceGroupName: string; quantity: number; servicePrice: number; disparityPrice: number;
  objectCode: number; amount: number; bhytPay: number; sytPay: number; patientPay: number; check?: boolean;
};
export type WsVpDrug = {
  rowIdDetail: number; itemCode: string; itemName: string; unitName: string; quantity: number; unitPrice: number; disparityPrice: number;
  objectCode: number; amount: number; bhytPay: number; sytPay: number; patientPay: number; check?: boolean;
};
export type WsVpTotals = {
  totalAmount: number; totalBHYT: number; thuPhi: number; bhytPay: number; sytPay: number; bhytPatientPay: number;
  surcharge: number; exemptions: number; promotions: number; advance: number; totalReal: number;
};
export type WsVpPreview = {
  patientReceiveId: number; patientCode: string; objectCode: number; tileBHYT: number; duoiMuc: boolean; unsupported: string;
  services: WsVpService[]; drugs: WsVpDrug[]; totals: WsVpTotals;
};
export type WsVpReceipt = {
  banksAccountCode: string; postingDate: string; totalAmount: number; totalReal: number; bhytPay: number; patientPay: number;
  cancel: boolean; cashier: string; invoice: number; noteBookId: number; reasonCancel: string;
};
const vpDm = <T,>(cskcbCode: string, body: Record<string, unknown>): Promise<T> => req<T>('POST', '/legacy/winsoft-dm/vien-phi', { cskcbCode, ...body });
export const wsVpQueue = async (c: string, from: string, to: string): Promise<WsVpQueueRow[]> => (await vpDm<{ rows: WsVpQueueRow[] }>(c, { kind: 'queue', from, to })).rows;
export const wsVpNoteBooks = async (c: string): Promise<{ rowId: number; symbol: string; name: string; next: number; full: boolean }[]> =>
  (await vpDm<{ rows: { rowId: number; symbol: string; name: string; next: number; full: boolean }[] }>(c, { kind: 'notebooks' })).rows;
export const wsVpReceipts = async (c: string, patientReceiveId: number): Promise<WsVpReceipt[]> => (await vpDm<{ rows: WsVpReceipt[] }>(c, { kind: 'receipts', patientReceiveId })).rows;
export const wsVpPreview = (c: string, patientReceiveId: number, services?: number[], items?: number[]): Promise<WsVpPreview> =>
  vpDm<WsVpPreview>(c, { kind: 'preview', patientReceiveId, services, items });
export function wsVpThu(
  cskcbCode: string,
  input: { patientReceiveId: number; noteBookId: number; expectedTotalReal: number; services?: number[]; items?: number[]; description?: string },
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; banksAccountCode: string; invoice: number; totals: WsVpTotals; ms?: number }> {
  return req('POST', '/legacy/winsoft-write/thu-tien', { cskcbCode, mode, ...input });
}
export function wsVpHuy(cskcbCode: string, banksAccountCode: string, reason: string): Promise<{ ok: boolean; cancelled: boolean }> {
  return req('POST', '/legacy/winsoft-write/huy-thu', { cskcbCode, mode: 'commit', banksAccountCode, reason });
}

/* ---------- Dược — duyệt toa BHYT - DV trên DB WinSoft (frmDuyetToa_BHYT_DV_MultiKho) ---------- */
export type WsDuocRow = {
  medicalRecordCode: string;
  patientReceiveId: number;
  patientCode: string;
  patientName: string;
  birthYear: number;
  gender: string;
  departmentName: string;
  objectCode: number;
  objectName: string;
  rowIdMedicines: number;
  rowIdGeneral: string;
  postingDate: string;
  approvedBy: string;
  khongLayToa: boolean;
  paid: boolean;
  loai: string;
};
export type WsDuocLine = {
  rowId: number;
  itemCode: string;
  name: string;
  active: string;
  unit: string;
  repositoryCode: string;
  repositoryName: string;
  dateOfIssues: number;
  morning: string;
  noon: string;
  afternoon: string;
  evening: string;
  instruction: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  objectCode: number;
  shipment: string;
};
export function wsDuocQueue(
  cskcbCode: string,
  from: string,
  to: string,
  status: 0 | 1,
  repositories?: string[]
): Promise<{ rows: WsDuocRow[]; kho: { code: string; name: string }[]; khacNgay?: boolean; ms?: number }> {
  return req('POST', '/legacy/winsoft-dm/duoc', { cskcbCode, kind: 'queue', from, to, status, repositories });
}
export async function wsDuocDetail(cskcbCode: string, row: WsDuocRow, status: 0 | 1, repositories?: string[]): Promise<WsDuocLine[]> {
  const r = await req<{ rows: WsDuocLine[] }>('POST', '/legacy/winsoft-dm/duoc', {
    cskcbCode,
    kind: 'detail',
    medicalRecordCode: row.medicalRecordCode,
    rowIdGeneral: row.rowIdGeneral,
    status,
    rowIdMedicines: row.rowIdMedicines,
    repositories,
  });
  return r.rows || [];
}
export function wsDuocDuyet(
  cskcbCode: string,
  input: { medicalRecordCode: string; patientReceiveId: number; rowIdGeneral: string; repositories?: string[]; khongLayToa?: boolean },
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; rowIdMedicines: number; total: number; lines: { itemCode: string; quantity: number; amount: number }[] }> {
  return req('POST', '/legacy/winsoft-write/duyet-toa', { cskcbCode, mode, ...input });
}
export function wsDuocHuy(cskcbCode: string, medicalRecordCode: string, rowIdMedicines: number): Promise<{ ok: boolean; message?: string }> {
  return req('POST', '/legacy/winsoft-write/huy-duyet-toa', { cskcbCode, mode: 'commit', medicalRecordCode, rowIdMedicines });
}

/* ---------- Dược — xuất chuyển kho trên DB WinSoft (frmDuoc_XuatChuyenKho) ---------- */
export type WsCkKho = { code: string; name: string; group: number };
export type WsCkLot = {
  rowId: string;
  itemCode: string;
  name: string;
  active: string;
  unit: string;
  dateEnd: string;
  shipment: string;
  unitPrice: number;
  salesPrice: number;
  bhytPrice: number;
  exist: number;
  category: string;
};
export type WsCkPhieu = {
  code: string;
  date: string;
  number: string;
  from: string;
  to: string;
  note: string;
  receiver: string;
  employeeCode: string;
  employeeName: string;
  lines: number;
};
export type WsCkLine = { itemCode: string; name: string; active: string; unit: string; dateEnd: string; shipment: string; unitPrice: number; quantity: number; amount: number };
const duocReq = <T,>(cskcbCode: string, kind: string, extra: Record<string, unknown> = {}): Promise<T> =>
  req<T>('POST', '/legacy/winsoft-dm/duoc', { cskcbCode, kind, ...extra });
export const wsCkKho = (cskcbCode: string, luanChuyen: boolean): Promise<{ xuat: WsCkKho[]; nhan: WsCkKho[] }> => duocReq(cskcbCode, 'ck-kho', { luanChuyen });
export const wsCkLots = async (cskcbCode: string, repositoryCode: string, q = ''): Promise<WsCkLot[]> =>
  (await duocReq<{ rows: WsCkLot[] }>(cskcbCode, 'ck-lots', { repositoryCode, q })).rows || [];
export const wsCkList = async (cskcbCode: string, from: string, to: string): Promise<WsCkPhieu[]> =>
  (await duocReq<{ rows: WsCkPhieu[] }>(cskcbCode, 'ck-list', { from, to })).rows || [];
export const wsCkDetail = async (cskcbCode: string, code: string): Promise<WsCkLine[]> => (await duocReq<{ rows: WsCkLine[] }>(cskcbCode, 'ck-detail', { code })).rows || [];
export function wsCkSave(
  cskcbCode: string,
  input: { fromRepository: string; toRepository: string; luanChuyen?: boolean; note?: string; receiver?: string; lines: { rowId: string; quantity: number }[] },
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; code: string; number: string; lines: number }> {
  return req('POST', '/legacy/winsoft-write/chuyen-kho', { cskcbCode, mode, ...input });
}
export function wsCkHuy(cskcbCode: string, code: string): Promise<{ ok: boolean; message?: string }> {
  return req('POST', '/legacy/winsoft-write/huy-chuyen-kho', { cskcbCode, mode: 'commit', code });
}

/* ---------- Dược — nhập kho trên DB WinSoft (frmDuoc_NhapKho) ---------- */
export type WsNkDm = { tatCa?: boolean; kho: { code: string; name: string }[]; vendors: { code: string; name: string }[]; supplies: { id: number; name: string }[]; reasons: { id: number; name: string }[] };
export type WsNkItem = { itemCode: string; name: string; active: string; unit: string; unitPrice: number; salesPrice: number; bhytPrice: number; sodkgp: string; category: string };
export type WsNkLine = {
  rowId?: string;
  itemCode: string;
  name?: string;
  unit?: string;
  quantity: number;
  unitPriceNoVat?: number;
  amount?: number;
  tax?: number;
  chietKhau?: number;
  shipment: string;
  dateEnd: string;
  dateBegin?: string;
  sodkgp?: string;
  unitPrice?: number;
  salesPrice?: number;
  perSalesPrice?: number;
  ttChietKhau?: number;
  scot?: number;
  totalTax?: number;
};
export type WsNkPhieu = {
  code: string;
  importDate: string;
  seri: string;
  invoice: string;
  invoiceDate: string;
  reportNumber: string;
  vendorCode: string;
  shipper: string;
  supplies: number;
  repositoryCode: string;
  reason: number;
  note: string;
  status: number;
  inventoryStaff: string;
  formNo: string;
  numberOrder: string;
  hdDauVao: boolean;
  lines: WsNkLine[];
};
export type WsNkListRow = { code: string; date: string; number: string; seri: string; invoice: string; vendor: string; repository: string; status: number; amount: number; vat: number; total: number; employeeName: string; lines: number };
export const wsNkDm = (cskcbCode: string): Promise<WsNkDm> => duocReq(cskcbCode, 'nk-dm');
export const wsNkItems = async (cskcbCode: string, repositoryCode: string, q: string): Promise<WsNkItem[]> =>
  (await duocReq<{ rows: WsNkItem[] }>(cskcbCode, 'nk-items', { repositoryCode, q })).rows || [];
export const wsNkList = async (cskcbCode: string, from: string, to: string): Promise<WsNkListRow[]> =>
  (await duocReq<{ rows: WsNkListRow[] }>(cskcbCode, 'nk-list', { from, to })).rows || [];
export const wsNkGet = async (cskcbCode: string, code: string): Promise<WsNkPhieu | null> => (await duocReq<{ phieu: WsNkPhieu | null }>(cskcbCode, 'nk-get', { code })).phieu;
export function wsNkSave(
  cskcbCode: string,
  input: Omit<WsNkPhieu, 'code' | 'status' | 'numberOrder' | 'lines'> & { code?: string; lines: WsNkLine[] },
  mode: 'commit' | 'rollback' = 'commit'
): Promise<{ ok: boolean; code: string; number: string; lines: number; total: number }> {
  return req('POST', '/legacy/winsoft-write/nhap-kho', { cskcbCode, mode, ...input });
}
export const wsNkCapNhat = (cskcbCode: string, code: string): Promise<{ ok: boolean; lots: number; message?: string }> =>
  req('POST', '/legacy/winsoft-write/nhap-kho-cap-nhat', { cskcbCode, mode: 'commit', code });
export const wsNkHuy = (cskcbCode: string, code: string): Promise<{ ok: boolean; message?: string }> =>
  req('POST', '/legacy/winsoft-write/huy-nhap-kho', { cskcbCode, mode: 'commit', code });

/* ---------- CLS — trả kết quả CĐHA / TDCN trên DB WinSoft (frmPacs_*) ---------- */
export type WsClsDm = {
  menuId: number;
  menuName: string;
  rooms: { code: string; name: string }[];
  machines: { id: number; name: string }[];
  doctors: { code: string; name: string }[];
  ktv: { code: string; name: string }[];
  templates: { code: string; name: string; serviceCode: string; apply: string }[];
  me: { code: string; name: string; department: string; admin: boolean } | null;
  params: { bsKhac: boolean };
};
export type WsClsRow = {
  suggestedId: string;
  patientReceiveId: string;
  patientCode: string;
  patientName: string;
  gender: string;
  birthYear: number;
  address: string;
  objectCode: number;
  objectName: string;
  serviceCode: string;
  serviceName: string;
  departmentOrder: string;
  orderedAt: string;
  stt: number;
  paid: number;
  diagnosis: string;
  doctorName: string;
  conclusion: string;
  doneAt: string;
};
export type WsClsResult = {
  rowId: string;
  contents: string;
  conclusion: string;
  proposal: string;
  postingDate: string;
  startDate: string;
  doctor: string;
  doctorName: string;
  doctorOrder: string;
  ktv1: string;
  ktv2: string;
  diagnosis: string;
  machineId: number;
  images: number;
};
export type WsClsPhieu = {
  suggestedId: string;
  patientCode: string;
  patientName: string;
  birthYear: number;
  gender: string;
  address: string;
  objectCode: number;
  objectName: string;
  serviceCode: string;
  serviceName: string;
  orderedAt: string;
  doctorOrder: string;
  diagnosis: string;
  symptoms: string;
  status: number;
  result: WsClsResult | null;
  history: { suggestedId: string; date: string; service: string; conclusion: string; doctor: string }[];
};
export type WsClsSaveInput = {
  suggestedId: string;
  menuId: number;
  contents: string;
  conclusion: string;
  proposal: string;
  doctor: string;
  doctorOrder?: string;
  ktv1?: string;
  ktv2?: string;
  machineId?: number;
  diagnosis?: string;
  startDate?: string;
  postingDate?: string;
  confirm?: boolean;
};
export const wsClsDm = async (cskcbCode: string, menuId: number): Promise<WsClsDm | null> => (await duocReq<{ dm: WsClsDm | null }>(cskcbCode, 'cls-dm', { menuId })).dm;
export const wsClsQueue = async (cskcbCode: string, p: { menuId: number; departmentCode: string; from: string; to: string; status: 0 | 1; all?: boolean }): Promise<WsClsRow[]> =>
  (await duocReq<{ rows: WsClsRow[] }>(cskcbCode, 'cls-queue', p)).rows || [];
export const wsClsGet = async (cskcbCode: string, suggestedId: string): Promise<WsClsPhieu | null> => (await duocReq<{ phieu: WsClsPhieu | null }>(cskcbCode, 'cls-get', { suggestedId })).phieu;
export const wsClsTemplate = async (cskcbCode: string, code: string): Promise<{ code: string; name: string; contents: string; conclusion: string; proposal: string } | null> =>
  (await duocReq<{ template: { code: string; name: string; contents: string; conclusion: string; proposal: string } | null }>(cskcbCode, 'cls-template', { code })).template;
export const wsClsSave = (
  cskcbCode: string,
  input: WsClsSaveInput
): Promise<{ ok: boolean; saved: boolean; needConfirm?: boolean; warnings?: string[]; rowId?: string; postingDate?: string; startDate?: string; updated?: boolean }> =>
  req('POST', '/legacy/winsoft-write/cls-kq', { cskcbCode, mode: 'commit', ...input });
export const wsClsHuy = (cskcbCode: string, suggestedId: string): Promise<{ ok: boolean; message?: string }> =>
  req('POST', '/legacy/winsoft-write/huy-cls-kq', { cskcbCode, mode: 'commit', suggestedId });

/* ---------- CLS | Xét nghiệm (frmLab_LayMau_KetQua_New) ---------- */
export type WsXnDm = {
  machines: { id: number; code: string; name: string }[];
  doctors: { code: string; name: string }[];
  ktv: { code: string; name: string }[];
  rooms: { code: string; name: string }[];
  me: { code: string; name: string; department: string; admin: boolean } | null;
  params: { autoMay: boolean; autoNhom: string[]; suaCuaNguoiKhac: boolean; sttTuDong: boolean; paid: number };
};
export type WsXnRow = {
  patientReceiveId: string;
  patientCode: string;
  patientName: string;
  birthYear: number;
  gender: string;
  objectCode: number;
  objectName: string;
  orderDate: string;
  postingDate: string;
  resultDate: string;
  stt: string;
  diagnosis: string;
  doctorOrder: string;
  printed: boolean;
  status: number;
};
export type WsXnChiSo = {
  key: string;
  rowId: string;
  suggestedId: string;
  serviceCode: string;
  serviceName: string;
  name: string;
  value: string;
  unit: string;
  rangeMale: string;
  rangeFemale: string;
  minMale: number;
  maxMale: number;
  minFemale: number;
  maxFemale: number;
  normal: number;
  machineParam: string;
  approved: boolean;
  order: number;
};
export type WsXnNhom = {
  code: string;
  name: string;
  entryId: string;
  status: number;
  stt: string;
  machineId: number;
  sampleAt: string;
  resultAt: string;
  employeeCode: string;
  doctorResult: string;
  doctorOrder: string;
  conclusion: string;
  autoMay: boolean;
  rows: WsXnChiSo[];
};
export type WsXnPhieu = {
  patient: { patientReceiveId: string; patientCode: string; name: string; birthYear: number; gender: number; address: string; objectCode: number; objectName: string };
  status: number;
  stt: string;
  categories: WsXnNhom[];
};
export const wsXnDm = async (cskcbCode: string): Promise<WsXnDm | null> => (await duocReq<{ dm: WsXnDm | null }>(cskcbCode, 'xn-dm')).dm;
export const wsXnQueue = async (cskcbCode: string, p: { from: string; to: string; status: 0 | 1 | 2 }): Promise<WsXnRow[]> => (await duocReq<{ rows: WsXnRow[] }>(cskcbCode, 'xn-queue', p)).rows || [];
export const wsXnGet = async (cskcbCode: string, p: { patientReceiveId: string; status: number; stt?: string; diagnosis?: string; from?: string; to?: string }): Promise<WsXnPhieu | null> =>
  (await duocReq<{ phieu: WsXnPhieu | null }>(cskcbCode, 'xn-get', p)).phieu;
export const wsXnMay = async (cskcbCode: string, p: { date: string; stt: string; machineId: number }): Promise<{ ok: boolean; error?: string; values?: { testCode: string; value: string }[] }> =>
  (await duocReq<{ may: { ok: boolean; error?: string; values?: { testCode: string; value: string }[] } }>(cskcbCode, 'xn-may', p)).may;
export const wsXnLayMau = (
  cskcbCode: string,
  input: { patientReceiveId: string; stt: string; sampleAt: string; orderDate?: string; doctorOrder?: string; diagnosis?: string; categories: { code: string; machineId?: number; keys?: string[] }[] }
): Promise<{ ok: boolean; stt: string; entries: { code: string; entryId: string; rows: number }[] }> => req('POST', '/legacy/winsoft-write/xn-lay-mau', { cskcbCode, mode: 'commit', ...input });
export const wsXnTraKq = (
  cskcbCode: string,
  input: { entryId: string; resultAt: string; doctorResult?: string; conclusion?: string; diagnosis?: string; machineId?: number; values: Record<string, string>; unapproved?: string[] }
): Promise<{ ok: boolean; entryId: string; resultAt: string; rows: number; abnormal: number }> => req('POST', '/legacy/winsoft-write/xn-tra-kq', { cskcbCode, mode: 'commit', ...input });
export const wsXnHuy = (cskcbCode: string, entryId: string): Promise<{ ok: boolean; cancelled: 'ket-qua' | 'mau' }> =>
  req('POST', '/legacy/winsoft-write/xn-huy', { cskcbCode, mode: 'commit', entryId });

// ── BHYT — Kiểm, duyệt mẫu BV01 trên DB WinSoft (frmConfirmReportBV01_GDBH_130; ghi qua SP WinSoft) ──
export type WsBv01Phase = 'cho' | 'duyet' | 'gui';
export type WsBv01Row = {
  patientReceiveId: string;
  patientCode: string;
  patientName: string;
  gender: string;
  birthYear: number;
  objectName: string;
  date: string;
  referenceCode: string;
  reportId: string;
  sendFile: number;
  maLk: string;
  phongKham: string;
  khoa: string;
  checkIn: boolean;
};
export type WsBv01Hdr = {
  patientReceiveId: string;
  patientCode: string;
  patientName: string;
  gender: string;
  birthYear: number;
  maLk: string;
  checkIn: boolean;
  shiftWork: string;
  dateInto: string;
  dateOut: string;
  ngayKb: string;
  departmentCode: string;
  doctor: string;
  symptoms: string;
  diagnosis: string;
  icd10: string;
  icd10Name: string;
  kem: { icd: string; name: string }[];
  treatments: string;
  advices: string;
  tackleCode: number;
  ttrv: number;
  kqdt: number;
  appointmentDate: string;
  appointmentNote: string;
  pulse: string;
  temperature: string;
  bloodPressure: string;
  bloodPressure1: string;
  weight: string;
  height: string;
  breath: string;
  serial: string;
  kcbbd: string;
  kcbbdName: string;
  cardFrom: string;
  cardTo: string;
  traiTuyen: number;
  rateBhyt: number;
  rateSyt: number;
  address: string;
  lyDoVv: string;
  maDoiTuongKcb: string;
  maLoaiKcb: string;
  daCoBv01: string[];
};
export type WsBv01Dv = {
  key: string;
  suggestedId: string;
  code: string;
  codePk: string;
  name: string;
  module: string;
  groupName: string;
  qty: number;
  price: number;
  bhytPrice: number;
  rate: number;
  objectCode: number;
  ngayYl: string;
  ngayKq: string;
  ngayThYl: string;
  doctor: string;
  maCchn: string;
  chon: boolean;
  amount: number;
  bhytPay: number;
  patientPay: number;
};
export type WsBv01Thuoc = {
  key: string;
  code: string;
  codePk: string;
  name: string;
  unit: string;
  qty: number;
  price: number;
  rate: number;
  ngayYl: string;
  lieuDung: string;
  doctor: string;
  maCchn: string;
  anBv01: boolean;
  chon: boolean;
  amount: number;
  bhytPay: number;
  patientPay: number;
};
export type WsBv01HoSo = {
  hdr: WsBv01Hdr;
  dv: WsBv01Dv[];
  thuoc: WsBv01Thuoc[];
  kqCls: { serviceCode: string; suggestedId: string; serviceName: string; module: string; tenChiSo: string; giaTri: string; moTa: string; ketLuan: string }[];
  tong: { tongChiPhi: number; tongBh: number; bhytTra: number; sytTra: number; phuThu: number; bnTra: number };
  kiemTra: { loi: string[]; hoi: string[] };
};
export type WsBv01Edit = Partial<Pick<WsBv01Hdr, 'symptoms' | 'diagnosis' | 'treatments' | 'advices' | 'icd10' | 'icd10Name' | 'lyDoVv' | 'tackleCode' | 'kqdt' | 'ttrv'>>;
export const wsBv01Queue = async (cskcbCode: string, p: { from: string; to: string; phase: WsBv01Phase }): Promise<WsBv01Row[]> =>
  (await duocReq<{ rows: WsBv01Row[] }>(cskcbCode, 'bv01-queue', p)).rows || [];
export const wsBv01Xem = async (cskcbCode: string, p: { patientReceiveId: string; dateOut?: string; boDv?: string[]; boThuoc?: string[] }): Promise<WsBv01HoSo | null> =>
  (await duocReq<{ hoSo: WsBv01HoSo | null }>(cskcbCode, 'bv01-xem', p)).hoSo;
export const wsBv01Luu = (
  cskcbCode: string,
  input: {
    patientReceiveId: string;
    dateOut: string;
    shiftWork?: string;
    edit?: WsBv01Edit;
    boDv?: string[];
    boThuoc?: string[];
    gio?: Record<string, { yl?: string; kq?: string; th?: string }>;
    confirm?: boolean;
  }
): Promise<{ ok: boolean; saved: boolean; reportId?: string; loi?: string[]; needConfirm?: string[]; dv?: number; thuoc?: number; kqCls?: number; dienBien?: number }> =>
  req('POST', '/legacy/winsoft-write/bv01-luu', { cskcbCode, mode: 'commit', ...input });
export const wsBv01Huy = (cskcbCode: string, reportId: string): Promise<{ ok: boolean; saved: boolean; loi?: string[] }> =>
  req('POST', '/legacy/winsoft-write/bv01-huy', { cskcbCode, mode: 'commit', reportId });
