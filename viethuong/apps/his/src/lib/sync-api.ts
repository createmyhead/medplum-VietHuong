/**
 * Client winsoft-sync-agent (:4120) — sync CSDL WinSoft về máy dev, mỗi server nguồn = 1 container SQL riêng.
 * Chỉ có trên máy dev (docker compose chạy service winsoft-sync-agent).
 */
import { currentAccessToken } from './legacy-api';

const SYNC_URL = import.meta.env.VIETHUONG_SYNC_URL || 'http://localhost:4120';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) headers['content-type'] = 'application/json';
  const token = currentAccessToken();
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${SYNC_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error || `sync-agent ${res.status}`);
  return json;
}

export type SyncSource = {
  host: string;
  port?: number;
  database?: string;
  user?: string;
  /** Để trống: dùng mật khẩu đã lưu của cơ sở nếu cùng server */
  password?: string;
  encrypt?: boolean;
  cskcbCode?: string;
};

/** Khoảng ngày (theo ngày tiếp nhận PatientReceive.CreateDate, giờ VN). Danh mục luôn chép đủ. */
export type SyncRange =
  | { kind: 'all' }
  | { kind: 'between'; from: string; to: string }
  | { kind: 'lastDays'; days: number };

/** merge = bổ sung vào bản sao hiện có (xóa + chép lại phần trong khoảng); replace = thay thế toàn bộ bản sao */
export type SyncMode = 'merge' | 'replace';

export type SyncSchedule = {
  enabled: boolean;
  kind?: 'daily' | 'weekly';
  time?: string;
  /** 1 = Thứ 2 … 7 = Chủ nhật */
  weekdays?: number[];
  range?: { kind: 'all' } | { kind: 'lastDays'; days: number };
  mode?: SyncMode;
  dbs?: string[];
  tables?: string;
};

export type SyncServer = {
  id: string;
  label: string;
  host: string;
  port: number;
  database?: string;
  user?: string;
  cskcbCode?: string;
  container: string;
  hostPort: number;
  volume: string;
  createdAt: string;
  state: string;
  activeFor: string[];
  lastSync?: {
    at: string;
    ok: boolean;
    ms: number;
    lines: string[];
    dbs?: string[];
    range?: { from: string; to: string } | null;
    mode?: SyncMode;
    scheduled?: boolean;
    scheduleError?: string;
  };
  job?: SyncJob | null;
  schedule?: SyncSchedule;
  nextRun?: string | null;
  hasStoredPassword?: boolean;
  hasSiteSavedPassword?: boolean;
};

export type SyncJob = {
  id: string;
  serverId: string;
  status: 'preparing' | 'running' | 'done' | 'failed' | 'cancelled';
  startedAt: string;
  finishedAt?: string;
  progress?: { db: string; done: number; total: number; table: string } | null;
  summary?: { ok: boolean; ms: number; lines: string[] } | null;
  error?: string;
  logFrom: number;
  logTotal: number;
  logs: string[];
};

export async function syncAgentHealth(): Promise<{ ok: boolean; docker: boolean; localOpen?: boolean }> {
  const res = await fetch(`${SYNC_URL}/health`);
  return res.json();
}

export function syncServers(): Promise<{ ok: boolean; servers: SyncServer[]; active: Record<string, string>; sites: string[]; lastJobs: Record<string, string> }> {
  return req('GET', '/sync/servers');
}

export function syncTest(src: SyncSource): Promise<{
  ok: boolean;
  error?: string;
  serverId?: string;
  serverName?: string;
  user?: string;
  version?: string;
  ms?: number;
  databases?: { name: string; sizeMb: number; state?: string }[];
  existing?: SyncServer | null;
}> {
  return req('POST', '/sync/test', src);
}

export function syncStart(
  src: SyncSource & {
    label?: string;
    dbs?: string[];
    withImages?: boolean;
    tables?: string;
    /** Bỏ qua bảng nhật ký (Log…, …_Log) — mặc định có */
    excludeLogs?: boolean;
    skipExisting?: boolean;
    useForSite?: boolean;
    range?: SyncRange;
    mode?: SyncMode;
    /** Lưu mật khẩu (mã hóa, trên máy dev) để lịch tự chạy dùng */
    savePassword?: boolean;
  }
): Promise<{ ok: boolean; jobId: string; serverId: string }> {
  return req('POST', '/sync/start', src);
}

export async function syncJob(id: string, since = 0): Promise<SyncJob> {
  const r = await req<{ job: SyncJob }>('GET', `/sync/jobs/${id}?since=${since}`);
  return r.job;
}

export function syncCancel(id: string): Promise<{ ok: boolean }> {
  return req('POST', `/sync/jobs/${id}/cancel`, {});
}

/** serverId: id bản sao · 'live' = chọn rõ server production · null = bỏ chọn */
export function syncSetActive(cskcbCode: string, serverId: string | null): Promise<{ ok: boolean }> {
  return req('POST', '/sync/active', { cskcbCode, serverId });
}

export function syncSchedule(
  serverId: string,
  body: SyncSchedule & { password?: string; forgetPassword?: boolean }
): Promise<{ ok: boolean; server: SyncServer }> {
  return req('POST', `/sync/servers/${serverId}/schedule`, body);
}

export function syncRemove(serverId: string, deleteData: boolean): Promise<{ ok: boolean }> {
  return req('POST', `/sync/servers/${serverId}/remove`, { deleteData });
}

/** Các DB WinSoft mặc định sẽ chép (lọc theo DB có trên server). */
export const WINSOFT_DBS = ['iHIS_VietHuong', 'iLAB_VietHuong', 'winsoftBase', 'winsoft_Img'];
