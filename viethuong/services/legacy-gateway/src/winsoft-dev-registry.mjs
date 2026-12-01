/**
 * Sổ đăng ký các bản sao WinSoft trên máy dev (mỗi SERVER nguồn = 1 container SQL Server riêng).
 * File JSON trong volume Docker dùng chung:
 *   - sync-agent: đọc + ghi (tạo container, sync, chọn bản sao cho cơ sở)
 *   - legacy-gateway: chỉ đọc (cơ sở nào đang "dùng bản sao" thì nối vào container đó)
 *
 * {
 *   servers: { [id]: { id, label, host, port, database, user, cskcbCode, container, hostPort, volume,
 *                      saPassword, createdAt, lastSync?: { at, ok, ms, lines[] } } },
 *   active:  { [cskcbCode]: serverId }      // cơ sở → bản sao đang dùng (không có = server thật)
 * }
 * Không lưu mật khẩu server nguồn. saPassword là mật khẩu sa của container dev (sinh ngẫu nhiên).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const REGISTRY_DIR = process.env.WINSOFT_DEV_REGISTRY_DIR || '/data/winsoft-dev';
const FILE = () => path.join(REGISTRY_DIR, 'registry.json');

let cache = { mtime: -1, data: null };

export function emptyRegistry() {
  return { servers: {}, active: {} };
}

export function loadRegistry() {
  try {
    const st = fs.statSync(FILE());
    if (cache.data && st.mtimeMs === cache.mtime) return cache.data;
    const data = JSON.parse(fs.readFileSync(FILE(), 'utf8'));
    data.servers ||= {};
    data.active ||= {};
    cache = { mtime: st.mtimeMs, data };
    return data;
  } catch {
    return emptyRegistry();
  }
}

export function saveRegistry(data) {
  fs.mkdirSync(REGISTRY_DIR, { recursive: true });
  const tmp = FILE() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE());
  cache = { mtime: -1, data: null };
}

/** id ổn định theo server nguồn: host + port (vd "10-8-0-5-1433"). */
export function serverId(host, port = 1433) {
  const h = String(host || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${h || 'server'}-${Number(port) || 1433}`;
}

export function newSaPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const b = crypto.randomBytes(24);
  return `Vh_${[...b].map((x) => chars[x % chars.length]).join('')}9a`;
}

/** Bản sao đang dùng cho cơ sở (gateway gọi). */
export function activeCopyForSite(cskcbCode) {
  const reg = loadRegistry();
  const id = reg.active?.[String(cskcbCode || '').trim()];
  return id ? reg.servers?.[id] || null : null;
}
