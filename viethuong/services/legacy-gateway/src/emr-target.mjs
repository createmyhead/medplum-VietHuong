/**
 * Kết nối DB Hồ sơ bệnh án điện tử (HSBA ĐT) + lịch đồng bộ WinSoft → HSBA ĐT theo cơ sở.
 *
 * DB HSBA ĐT = kho FHIR (Medplum). Hai chế độ:
 *   - local : Medplum của chính hệ thống (MEDPLUM_BASE_URL + tài khoản quản trị trong .env) — mặc định
 *   - remote: Medplum/FHIR server khác (base URL + Client ID / Client Secret của ClientApplication)
 *
 * Lưu trong file JSON trên volume của gateway (cạnh registry bản sao WinSoft), quyền 0600.
 * Client Secret mã hóa AES-256-GCM (khóa: EMR_TARGET_KEY, không có thì dẫn xuất từ LEGACY_BRIDGE_SECRET);
 * KHÔNG bao giờ trả secret về trình duyệt (chỉ cờ hasSecret).
 *
 * {
 *   target:   { mode: 'local' | 'remote', baseUrl?, clientId?, secretEnc?, updatedAt?, updatedBy? },
 *   schedule: { [cskcbCode]: { enabled, everyMinutes, lookbackDays, updatedAt?, updatedBy?,
 *                              lastRun?: { at, finishedAt?, status, jobId, counts, errors, from, to, trigger } } }
 * }
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ClientStorage, MedplumClient, MemoryStorage } from '@medplum/core';

export const SITES = ['75440', '75298', '75461', '75466'];
// Docker: /data/legacy-gateway (volume). Chạy dev bằng npm: viethuong/.data/legacy-gateway (gitignore)
const DIR = () =>
  process.env.EMR_TARGET_DIR || fileURLToPath(new URL('../../../.data/legacy-gateway/', import.meta.url));
const FILE = () => path.join(DIR(), 'emr-target.json');

export const SCHEDULE_DEFAULT = { enabled: false, everyMinutes: 60, lookbackDays: 2 };
export const EVERY_MIN = 15;
export const EVERY_MAX = 1440;
export const LOOKBACK_MAX = 31;

function key() {
  const base = process.env.EMR_TARGET_KEY || `emr-target|${process.env.LEGACY_BRIDGE_SECRET || 'viethuong-dev-bridge-change-me'}`;
  return crypto.createHash('sha256').update(base).digest();
}

export function encryptSecret(plain) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(String(plain), 'utf8'), c.final()]);
  return `v1:${iv.toString('base64')}:${c.getAuthTag().toString('base64')}:${enc.toString('base64')}`;
}

export function decryptSecret(blob) {
  const [v, iv, tag, enc] = String(blob || '').split(':');
  if (v !== 'v1' || !iv || !tag || !enc) throw new Error('Client Secret đã lưu không hợp lệ — nhập lại');
  const d = crypto.createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  try {
    return Buffer.concat([d.update(Buffer.from(enc, 'base64')), d.final()]).toString('utf8');
  } catch {
    throw new Error('Không giải mã được Client Secret (đổi EMR_TARGET_KEY / LEGACY_BRIDGE_SECRET?) — nhập lại');
  }
}

export function emptyConfig() {
  return { target: { mode: 'local' }, schedule: {} };
}

export function loadEmrConfig() {
  try {
    const d = JSON.parse(fs.readFileSync(FILE(), 'utf8'));
    return { target: d.target || { mode: 'local' }, schedule: d.schedule || {} };
  } catch {
    return emptyConfig();
  }
}

function saveEmrConfig(cfg) {
  fs.mkdirSync(DIR(), { recursive: true });
  const tmp = FILE() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, FILE());
}

export function scheduleFor(cfg, code) {
  return { ...SCHEDULE_DEFAULT, ...(cfg.schedule?.[code] || {}) };
}

/** Cấu hình trả về trình duyệt: không có secret; lịch chỉ của các cơ sở người gọi được xem. */
export function publicEmrConfig(cfg, sites = SITES) {
  const t = cfg.target || { mode: 'local' };
  return {
    target: {
      mode: t.mode === 'remote' ? 'remote' : 'local',
      baseUrl: t.mode === 'remote' ? t.baseUrl || '' : '',
      clientId: t.mode === 'remote' ? t.clientId || '' : '',
      hasSecret: t.mode === 'remote' && !!t.secretEnc,
      localBaseUrl: (process.env.MEDPLUM_BASE_URL || 'http://localhost:8103').replace(/\/$/, ''),
      updatedAt: t.updatedAt,
      updatedBy: t.updatedBy,
    },
    schedule: Object.fromEntries(sites.map((c) => [c, scheduleFor(cfg, c)])),
  };
}

export function normalizeBaseUrl(v) {
  const s = String(v || '').trim().replace(/\/+$/, '');
  let u;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  if (u.username || u.password) return null;
  return s;
}

/** Kiểm tra + chuẩn hóa dữ liệu form DB HSBA ĐT. Trả { target } hoặc { error }. */
export function validateTarget(input, prev = {}) {
  const mode = input?.mode === 'remote' ? 'remote' : 'local';
  if (mode === 'local') return { target: { mode: 'local' } };
  const baseUrl = normalizeBaseUrl(input.baseUrl);
  if (!baseUrl) return { error: 'Địa chỉ server HSBA ĐT không hợp lệ (http(s)://máy:cổng, không kèm user/mật khẩu)' };
  const clientId = String(input.clientId || '').trim();
  if (!clientId) return { error: 'Nhập Client ID (ClientApplication trên server HSBA ĐT)' };
  const secret = String(input.clientSecret || '');
  const sameServer = prev.mode === 'remote' && prev.baseUrl === baseUrl && prev.clientId === clientId;
  if (!secret && !(sameServer && prev.secretEnc)) return { error: 'Nhập Client Secret' };
  return { target: { mode, baseUrl, clientId, secretEnc: secret ? encryptSecret(secret) : prev.secretEnc } };
}

export function saveTarget(input, by) {
  const cfg = loadEmrConfig();
  const v = validateTarget(input, cfg.target);
  if (v.error) return v;
  cfg.target = { ...v.target, updatedAt: new Date().toISOString(), updatedBy: by };
  saveEmrConfig(cfg);
  return { ok: true };
}

export function validateSchedule(input) {
  const every = Math.round(Number(input?.everyMinutes));
  const back = Math.round(Number(input?.lookbackDays));
  if (!Number.isFinite(every) || every < EVERY_MIN || every > EVERY_MAX) {
    return { error: `Chu kỳ đồng bộ ${EVERY_MIN}–${EVERY_MAX} phút` };
  }
  if (!Number.isFinite(back) || back < 1 || back > LOOKBACK_MAX) return { error: `Số ngày quét lại 1–${LOOKBACK_MAX}` };
  return { schedule: { enabled: !!input.enabled, everyMinutes: every, lookbackDays: back } };
}

export function saveSchedule(code, input, by) {
  if (!SITES.includes(code)) return { error: `Mã cơ sở không hợp lệ: ${code}` };
  const v = validateSchedule(input);
  if (v.error) return v;
  const cfg = loadEmrConfig();
  const prev = cfg.schedule[code] || {};
  cfg.schedule[code] = { ...prev, ...v.schedule, updatedAt: new Date().toISOString(), updatedBy: by };
  saveEmrConfig(cfg);
  return { ok: true };
}

export function recordRun(code, run) {
  const cfg = loadEmrConfig();
  cfg.schedule[code] = { ...scheduleFor(cfg, code), ...(cfg.schedule[code] || {}), lastRun: run };
  saveEmrConfig(cfg);
}

const isoDay = (d) => d.toISOString().slice(0, 10);

/** Khoảng ngày tiếp nhận cần quét: lookbackDays ngày gần nhất tính cả hôm nay (giờ VN). */
export function syncWindow(lookbackDays, now = new Date()) {
  const vn = new Date(now.getTime() + 7 * 3600000);
  const to = isoDay(vn);
  const from = isoDay(new Date(vn.getTime() - (Math.max(1, lookbackDays) - 1) * 86400000));
  return { from, to };
}

/** Cơ sở tới hạn đồng bộ: bật lịch, không đang chạy, lần chạy trước đã quá everyMinutes. */
export function dueSites(cfg, now = Date.now(), running = new Set()) {
  return SITES.filter((c) => {
    const s = scheduleFor(cfg, c);
    if (!s.enabled || running.has(c)) return false;
    const last = Date.parse(s.lastRun?.at || '');
    return !Number.isFinite(last) || now - last >= s.everyMinutes * 60000;
  });
}

/**
 * Client ghi vào DB HSBA ĐT. local → adminMedplum() hiện có (truyền vào để tránh import vòng);
 * remote → đăng nhập client credentials trên server HSBA ĐT.
 */
export async function emrMedplum(adminMedplum, cfg = loadEmrConfig()) {
  const t = cfg.target || {};
  if (t.mode !== 'remote') {
    const { medplum } = await adminMedplum();
    return { medplum, label: `Medplum của hệ thống (${(process.env.MEDPLUM_BASE_URL || 'http://localhost:8103').replace(/\/$/, '')})` };
  }
  const medplum = new MedplumClient({ baseUrl: t.baseUrl, storage: new ClientStorage(new MemoryStorage()) });
  await medplum.startClientLogin(t.clientId, decryptSecret(t.secretEnc));
  return { medplum, label: `Server HSBA ĐT ${t.baseUrl}` };
}

/** Kiểm tra kết nối DB HSBA ĐT: đăng nhập + tìm Organization của cơ sở. */
export async function testEmrTarget(adminMedplum, cskcbCodes, cfgOverride) {
  const started = Date.now();
  const { medplum, label } = await emrMedplum(adminMedplum, cfgOverride);
  const orgs = {};
  for (const c of cskcbCodes) {
    const org = await medplum.searchOne('Organization', { identifier: `https://viethuong.vn/fhir/sid/ma-cskcb|${c}` });
    orgs[c] = org ? { id: org.id, name: org.name } : null;
  }
  return { ok: true, label, orgs, ms: Date.now() - started };
}
