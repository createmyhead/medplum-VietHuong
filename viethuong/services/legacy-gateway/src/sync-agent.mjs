/**
 * winsoft-sync-agent — sync CSDL WinSoft về máy DEV từ giao diện HIS.
 *
 * Mỗi SERVER nguồn (host:port) = 1 container SQL Server 2022 Developer riêng, volume riêng, cổng máy riêng.
 * Agent điều khiển Docker qua /var/run/docker.sock → CHỈ chạy trên máy dev (profile docker "dev").
 *
 * API (Bearer Medplum, chỉ quản trị hệ thống / admin project):
 *   GET  /health
 *   GET  /sync/servers                    danh sách bản sao + trạng thái container + cơ sở đang dùng
 *   POST /sync/test                       thử kết nối server nguồn, liệt kê DB WinSoft có trên server
 *   POST /sync/start                      tạo/khởi động container của server đó rồi sync (job chạy nền)
 *   GET  /sync/jobs/:id?since=N           tiến độ + log
 *   POST /sync/jobs/:id/cancel
 *   POST /sync/active                     { cskcbCode, serverId|null } — cơ sở dùng bản sao nào (null = server thật)
 *   POST /sync/servers/:id/remove         { deleteData } — xóa container (+ dữ liệu)
 *   POST /sync/servers/:id/schedule       lịch tự chạy (hằng ngày / theo thứ, giờ VN) + khoảng ngày + bổ sung/thay thế
 * /sync/start nhận thêm: range {kind:'all'|'between'|'lastDays'}, mode 'replace'|'merge', savePassword
 *
 * Nguồn chỉ SELECT. Không lưu mật khẩu server nguồn.
 */
import http from 'node:http';
import os from 'node:os';
import { URL } from 'node:url';
import sql from 'mssql';
import {
  activeCopyForSite,
  loadRegistry,
  newSaPassword,
  saveRegistry,
  serverId,
} from './winsoft-dev-registry.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { defaultDatabases, resolveRange, runSync, sourceConfig, summarize, targetConfig } from './winsoft-sync-core.mjs';
import { REGISTRY_DIR } from './winsoft-dev-registry.mjs';

const port = Number(process.env.PORT || 4120);
const MEDPLUM_BASE = (process.env.MEDPLUM_BASE_URL || 'http://localhost:8103').replace(/\/$/, '');
const DOCKER_SOCK = process.env.DOCKER_SOCK || '/var/run/docker.sock';
const MSSQL_IMAGE = process.env.WINSOFT_DEV_IMAGE || 'mcr.microsoft.com/mssql/server:2022-latest';
const PORT_FROM = Number(process.env.WINSOFT_DEV_PORT_FROM || 14400);
const PORT_TO = Number(process.env.WINSOFT_DEV_PORT_TO || 14499);
const CORS_ORIGINS = String(process.env.CORS_ORIGINS || 'http://localhost:3010')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const AUTH_OPTIONAL = process.env.SYNC_AGENT_AUTH_OPTIONAL === '1';
const SITES = ['75440', '75298', '75461', '75466'];

// ---------------------------------------------------------------- Docker Engine API (unix socket)

export function docker(method, apiPath, body, { raw = false } = {}) {
  return new Promise((resolve, reject) => {
    const data = body == null ? null : Buffer.from(JSON.stringify(body));
    const req = http.request(
      {
        socketPath: DOCKER_SOCK,
        path: apiPath,
        method,
        headers: data ? { 'content-type': 'application/json', 'content-length': data.length } : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode >= 400) {
            let msg = text;
            try {
              msg = JSON.parse(text).message || text;
            } catch {
              /* text */
            }
            const err = new Error(`Docker ${method} ${apiPath}: ${res.statusCode} ${msg}`);
            err.status = res.statusCode;
            return reject(err);
          }
          if (raw) return resolve(text);
          try {
            resolve(text ? JSON.parse(text) : {});
          } catch {
            resolve(text);
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function inspectContainer(name) {
  try {
    return await docker('GET', `/containers/${encodeURIComponent(name)}/json`);
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

async function ensureImage(log) {
  try {
    await docker('GET', `/images/${encodeURIComponent(MSSQL_IMAGE)}/json`);
    return;
  } catch (err) {
    if (err.status !== 404) throw err;
  }
  const [repo, tag = 'latest'] = MSSQL_IMAGE.split(/:(?=[^/]+$)/);
  log(`Tải image ${MSSQL_IMAGE} (lần đầu ~1.5 GB, có thể mất vài phút)...`);
  await docker('POST', `/images/create?fromImage=${encodeURIComponent(repo)}&tag=${encodeURIComponent(tag)}`, null, { raw: true });
  log('Đã tải image SQL Server.');
}

/** Mạng compose của chính agent → container SQL mới gắn vào cùng mạng (gateway gọi bằng tên). */
let networkCache;
async function composeNetwork() {
  if (networkCache) return networkCache;
  if (process.env.WINSOFT_DEV_NETWORK) return (networkCache = process.env.WINSOFT_DEV_NETWORK);
  const me = await inspectContainer(os.hostname());
  const nets = Object.keys(me?.NetworkSettings?.Networks || {});
  networkCache = nets.find((n) => n.endsWith('_default')) || nets[0] || 'bridge';
  return networkCache;
}

async function usedHostPorts() {
  const list = await docker('GET', '/containers/json?all=1');
  const used = new Set();
  for (const c of list) for (const p of c.Ports || []) if (p.PublicPort) used.add(p.PublicPort);
  for (const s of Object.values(loadRegistry().servers)) if (s.hostPort) used.add(s.hostPort);
  return used;
}

async function pickHostPort() {
  const used = await usedHostPorts();
  for (let p = PORT_FROM; p <= PORT_TO; p++) if (!used.has(p)) return p;
  throw new Error(`Hết cổng trống trong ${PORT_FROM}-${PORT_TO}`);
}

/**
 * Thư mục .bak trên máy (BACKUP_DIR → WINSOFT_BACKUP_HOST_DIR) gắn vào /var/opt/mssql/backup.
 * Gọi Docker API từ trong container nên đường dẫn Windows (D:/x, D:\x) đổi sang /run/desktop/mnt/host/d/x.
 * Chỉ áp dụng cho container tạo mới; container cũ giữ nguyên (xóa bản sao rồi tạo lại nếu cần).
 */
export function backupBind(dir = process.env.WINSOFT_BACKUP_HOST_DIR) {
  const d = String(dir || '').trim();
  if (!d) return [];
  const m = /^([A-Za-z]):[\\/]?(.*)$/.exec(d);
  const host = m ? `/run/desktop/mnt/host/${m[1].toLowerCase()}/${m[2].replace(/\\/g, '/')}` : d;
  return [`${host.replace(/\/+$/, '') || '/'}:/var/opt/mssql/backup`];
}

/** Tạo (nếu chưa có) và khởi động container SQL của 1 server. */
export async function ensureContainer(server, log) {
  await ensureImage(log);
  let info = await inspectContainer(server.container);
  if (!info) {
    log(`Tạo container ${server.container} (cổng máy ${server.hostPort})...`);
    await docker('POST', `/containers/create?name=${encodeURIComponent(server.container)}`, {
      Image: MSSQL_IMAGE,
      Env: ['ACCEPT_EULA=Y', 'MSSQL_PID=Developer', `MSSQL_SA_PASSWORD=${server.saPassword}`],
      Labels: {
        'vn.viethuong.winsoft-dev': '1',
        'vn.viethuong.winsoft-dev.server': server.id,
        'vn.viethuong.winsoft-dev.source': `${server.host}:${server.port}`,
      },
      ExposedPorts: { '1433/tcp': {} },
      HostConfig: {
        PortBindings: { '1433/tcp': [{ HostPort: String(server.hostPort) }] },
        Binds: [`${server.volume}:/var/opt/mssql`, ...backupBind()],
        RestartPolicy: { Name: 'unless-stopped' },
      },
      NetworkingConfig: { EndpointsConfig: { [await composeNetwork()]: { Aliases: [server.container] } } },
    });
    info = await inspectContainer(server.container);
  }
  if (!info.State?.Running) {
    log(`Khởi động container ${server.container}...`);
    await docker('POST', `/containers/${encodeURIComponent(server.container)}/start`);
  }
  // Chờ SQL Server nhận kết nối
  const cfg = targetConfig({ host: server.container, password: server.saPassword });
  for (let i = 0; i < 80; i++) {
    try {
      const pool = await new sql.ConnectionPool({ ...cfg, database: 'master', connectionTimeout: 5000 }).connect();
      await pool.close();
      log('SQL Server dev sẵn sàng.');
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error(`Container ${server.container} không sẵn sàng sau 4 phút (xem: docker logs ${server.container})`);
}

async function containerState(name) {
  const info = await inspectContainer(name).catch(() => null);
  if (!info) return 'không có';
  return info.State?.Running ? 'đang chạy' : info.State?.Status || 'dừng';
}

// ---------------------------------------------------------------- mật khẩu lưu cho lịch sync

/** Khóa AES trong volume của agent (máy dev). Chỉ để không lưu mật khẩu dạng chữ rõ trong registry.json. */
function secretKey() {
  const f = `${REGISTRY_DIR}/.sync-key`;
  try {
    return fs.readFileSync(f);
  } catch {
    fs.mkdirSync(REGISTRY_DIR, { recursive: true });
    const k = crypto.randomBytes(32);
    fs.writeFileSync(f, k, { mode: 0o600 });
    return k;
  }
}

export function sealSecret(text, key = secretKey()) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return { iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') };
}

export function openSecret(sealed, key = secretKey()) {
  if (!sealed?.data) return undefined;
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(sealed.iv, 'base64'));
    d.setAuthTag(Buffer.from(sealed.tag, 'base64'));
    return Buffer.concat([d.update(Buffer.from(sealed.data, 'base64')), d.final()]).toString('utf8');
  } catch {
    return undefined;
  }
}

// ---------------------------------------------------------------- lịch sync (giờ Việt Nam)

/** Giờ hiện tại theo Asia/Ho_Chi_Minh: { date:'yyyy-MM-dd', hm:'HH:mm', weekday:1..7 (T2..CN) } */
export function vnNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  const wd = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[parts.weekday];
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hm: `${parts.hour}:${parts.minute}`, weekday: wd };
}

export function validateSchedule(sc) {
  if (!sc || !sc.enabled) return { enabled: false };
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(sc.time || ''))) throw new Error('Giờ chạy không hợp lệ (HH:mm)');
  const kind = sc.kind === 'weekly' ? 'weekly' : 'daily';
  const weekdays = kind === 'weekly' ? [...new Set((sc.weekdays || []).map(Number).filter((d) => d >= 1 && d <= 7))].sort() : [];
  if (kind === 'weekly' && !weekdays.length) throw new Error('Chọn ít nhất 1 thứ trong tuần');
  const range = sc.range?.kind === 'all' ? { kind: 'all' } : { kind: 'lastDays', days: Math.max(1, Math.min(3650, Number(sc.range?.days) || 2)) };
  return {
    enabled: true,
    kind,
    time: sc.time,
    weekdays,
    range,
    mode: range.kind === 'all' ? 'replace' : sc.mode === 'replace' ? 'replace' : 'merge',
    dbs: Array.isArray(sc.dbs) ? sc.dbs.map(String).filter(Boolean) : undefined,
    tables: sc.tables ? String(sc.tables) : undefined,
  };
}

/** Có đến giờ chạy chưa: đúng ngày (hằng ngày / thứ đã chọn), đã qua giờ hẹn, chưa chạy lượt này, trễ không quá 6 giờ. */
export function isDue(sc, lastSlot, now = new Date()) {
  if (!sc?.enabled) return null;
  const n = vnNow(now);
  if (sc.kind === 'weekly' && !sc.weekdays.includes(n.weekday)) return null;
  if (n.hm < sc.time) return null;
  const slot = `${n.date} ${sc.time}`;
  if (lastSlot === slot) return null;
  const [h, m] = sc.time.split(':').map(Number);
  const [nh, nm] = n.hm.split(':').map(Number);
  if (nh * 60 + nm - (h * 60 + m) > 360) return null;
  return slot;
}

/** Lượt chạy kế tiếp (hiển thị) dạng 'yyyy-MM-dd HH:mm' giờ VN. */
export function nextRun(sc, lastSlot, now = new Date()) {
  if (!sc?.enabled) return null;
  for (let i = 0; i < 8; i++) {
    const n = vnNow(new Date(now.getTime() + i * 86400000));
    if (sc.kind === 'weekly' && !sc.weekdays.includes(n.weekday)) continue;
    const slot = `${n.date} ${sc.time}`;
    if (i === 0 && (n.hm > sc.time || lastSlot === slot)) {
      if (isDue(sc, lastSlot, now)) return `${slot} (đang đến lượt)`;
      continue;
    }
    return slot;
  }
  return null;
}

// ---------------------------------------------------------------- nguồn: kết nối nhập tay / đã lưu

/** Kết nối đã lưu của cơ sở (cau-hinh-winsoft.cmd) — dùng khi để trống mật khẩu. */
export function savedSourceForSite(code, env = process.env) {
  const prefixes = code === '75298' ? ['LEGACY_75298_', 'LEGACY_DQ_'] : [`LEGACY_${code}_`];
  const get = (k) => {
    for (const p of prefixes) if (env[`${p}${k}`]) return env[`${p}${k}`];
    return undefined;
  };
  return { host: get('HOST'), port: get('PORT'), database: get('DATABASE'), user: get('USER'), password: get('PASSWORD'), encrypt: get('ENCRYPT') === 'true' };
}

export function resolveSource(body, env = process.env) {
  // Không gửi host: dùng kết nối WinSoft đã lưu của cơ sở (cau-hinh-winsoft.cmd)
  if (!String(body.host || '').trim() && body.cskcbCode) {
    const saved = savedSourceForSite(String(body.cskcbCode), env);
    if (saved.host) body = { ...body, host: saved.host, port: saved.port, database: body.database || saved.database, user: saved.user, encrypt: saved.encrypt };
  }
  const host = String(body.host || '').trim();
  const p = Number(body.port) || 1433;
  let { user, password } = body;
  const saved = body.cskcbCode ? savedSourceForSite(String(body.cskcbCode), env) : {};
  if (!password && saved.host && saved.host === host && (Number(saved.port) || 1433) === p) {
    password = saved.password;
    user ||= saved.user;
  }
  if (!password) {
    const stored = loadRegistry().servers[serverId(host, p)];
    if (stored?.secret) {
      password = openSecret(stored.secret);
      user ||= stored.user;
    }
  }
  if (!host || !user || !password) return { error: 'Thiếu server / user / mật khẩu SQL nguồn' };
  return {
    host,
    port: p,
    user: String(user).trim(),
    password,
    database: String(body.database || 'iHIS_VietHuong').trim(),
    encrypt: !!body.encrypt,
  };
}

async function testSource(src) {
  const pool = await new sql.ConnectionPool({ ...sourceConfig(src), database: 'master', requestTimeout: 15000 }).connect();
  try {
    const r = await pool
      .request()
      .query(
        "SELECT d.name AS name, CAST(SUM(CAST(mf.size AS bigint)) * 8 / 1024 AS int) AS sizeMb, d.state_desc AS state FROM sys.databases d LEFT JOIN sys.master_files mf ON mf.database_id = d.database_id WHERE d.database_id > 4 GROUP BY d.name, d.state_desc ORDER BY d.name"
      );
    const who = await pool
      .request()
      .query("SELECT SYSTEM_USER AS u, @@SERVERNAME AS s, CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(64)) AS v");
    return {
      databases: r.recordset,
      user: who.recordset[0]?.u,
      serverName: who.recordset[0]?.s,
      version: who.recordset[0]?.v,
    };
  } finally {
    await pool.close().catch(() => {});
  }
}

// ---------------------------------------------------------------- jobs

const jobs = new Map();
let jobSeq = 0;

function newJob(serverIdValue) {
  const id = `${Date.now().toString(36)}${(++jobSeq).toString(36)}`;
  const job = {
    id,
    serverId: serverIdValue,
    status: 'preparing',
    startedAt: new Date().toISOString(),
    logs: [],
    progress: null,
    summary: null,
    controller: new AbortController(),
  };
  job.log = (...a) => {
    const line = `${new Date().toLocaleTimeString('vi-VN', { hour12: false })} ${a.join(' ')}`;
    job.logs.push(line);
    if (job.logs.length > 3000) job.logs.splice(0, job.logs.length - 3000);
    console.log(`[sync ${id}]`, ...a);
  };
  jobs.set(id, job);
  return job;
}

function runningJobFor(sid) {
  for (const j of jobs.values()) if (j.serverId === sid && ['preparing', 'running'].includes(j.status)) return j;
  return null;
}

export function publicJob(j, since = 0) {
  return {
    id: j.id,
    serverId: j.serverId,
    status: j.status,
    startedAt: j.startedAt,
    finishedAt: j.finishedAt,
    progress: j.progress,
    summary: j.summary,
    error: j.error,
    logFrom: since,
    logTotal: j.logs.length,
    logs: j.logs.slice(since),
  };
}

async function startSync(body, { scheduled = false } = {}) {
  const src = resolveSource(body);
  if (src.error) return { status: 400, error: src.error };
  let rangeResolved;
  try {
    rangeResolved = resolveRange(body.range);
  } catch (err) {
    return { status: 400, error: err.message };
  }
  const mode = rangeResolved && body.mode === 'merge' ? 'merge' : 'replace';
  const reg = loadRegistry();
  const sid = serverId(src.host, src.port);
  if (runningJobFor(sid)) return { status: 409, error: 'Server này đang được sync' };
  let server = reg.servers[sid];
  if (!server) {
    server = {
      id: sid,
      label: String(body.label || `${src.host}:${src.port}`).slice(0, 80),
      host: src.host,
      port: src.port,
      container: `vh-winsoft-${sid}`,
      volume: `vh_winsoft_${sid.replace(/-/g, '_')}`,
      hostPort: await pickHostPort(),
      saPassword: newSaPassword(),
      createdAt: new Date().toISOString(),
    };
  }
  Object.assign(server, {
    database: src.database,
    user: src.user,
    cskcbCode: body.cskcbCode ? String(body.cskcbCode) : server.cskcbCode,
    label: body.label ? String(body.label).slice(0, 80) : server.label,
  });
  if (body.savePassword && body.password) server.secret = sealSecret(body.password);
  const firstCopy = !server.lastSync?.ok;
  reg.servers[sid] = server;

  const job = newJob(sid);
  // Đánh dấu đang sync (nếu dịch vụ sync bị khởi động lại giữa chừng → lần chạy sau báo "bị gián đoạn")
  reg.servers[sid].running = { jobId: job.id, startedAt: new Date().toISOString() };
  saveRegistry(reg);
  job.scheduled = scheduled;
  const dbs = Array.isArray(body.dbs) && body.dbs.length ? body.dbs.map(String) : defaultDatabases(src.database, !!body.withImages);
  (async () => {
    try {
      job.log(`${scheduled ? '[THEO LỊCH] ' : ''}Server nguồn ${src.host}:${src.port} (user ${src.user}) → container ${server.container}`);
      job.log(
        rangeResolved
          ? `Khoảng ngày: ${rangeResolved.from} → ${rangeResolved.to} · ${mode === 'merge' ? 'bổ sung vào bản sao' : 'thay thế bản sao'}`
          : 'Chép toàn bộ (thay thế bản sao)'
      );
      await ensureContainer(server, job.log);
      job.status = 'running';
      job.log(`Bắt đầu sync: ${dbs.join(', ')}`);
      const r = await runSync({
        srcBase: sourceConfig(src),
        tgtBase: targetConfig({ host: server.container, password: server.saPassword }),
        dbs,
        opts: {
          log: job.log,
          signal: job.controller.signal,
          tables: body.tables || undefined,
          // Mặc định bỏ qua bảng nhật ký (Log…, …_Log) — rất lớn, HIS không dùng
          excludeLogs: body.excludeLogs !== false,
          skipExisting: !!body.skipExisting,
          range: body.range,
          mode,
          mainDb: src.database,
          // Bản sao chưa từng sync thành công → luôn tạo view / function / procedure
          forceModules: firstCopy,
          onProgress: (p) => {
            job.progress = p;
          },
        },
      });
      const lines = summarize(r.results);
      lines.forEach((l) => job.log(l));
      job.summary = { ok: r.ok, ms: r.ms, lines };
      job.status = job.controller.signal.aborted ? 'cancelled' : r.ok ? 'done' : 'failed';
      const reg2 = loadRegistry();
      if (reg2.servers[sid]) {
        reg2.servers[sid].lastSync = {
          at: new Date().toISOString(),
          ok: r.ok,
          ms: r.ms,
          lines,
          dbs,
          range: rangeResolved,
          mode,
          scheduled,
        };
        // Sync xong lần đầu cho cơ sở chưa dùng bản sao nào → tự chuyển cơ sở đó sang bản sao này
        const code = reg2.servers[sid].cskcbCode;
        // Dùng được khi CSDL chính đã chép (vài bảng lỗi không chặn — xem log); hủy giữa chừng thì không chuyển
        const mainOk = (r.results || []).some((x) => x.db === src.database && !x.skipped && x.tables > 0);
        if ((r.ok || mainOk) && !job.controller.signal.aborted && body.useForSite !== false && code) reg2.active[code] = sid;
        saveRegistry(reg2);
      }
    } catch (err) {
      job.error = err.message || String(err);
      job.status = job.controller.signal.aborted ? 'cancelled' : 'failed';
      job.log(`LỖI: ${job.error}`);
    } finally {
      job.finishedAt = new Date().toISOString();
      try {
        const reg3 = loadRegistry();
        if (reg3.servers[sid]) {
          delete reg3.servers[sid].running;
          if (job.status === 'failed' || job.status === 'cancelled') {
            reg3.servers[sid].lastSync = {
              ...(reg3.servers[sid].lastSync || {}),
              at: job.finishedAt,
              ok: false,
              lines: [job.status === 'cancelled' ? 'Đã hủy' : `Lỗi: ${job.error || ''}`],
            };
          }
          saveRegistry(reg3);
        }
      } catch {
        /* ignore */
      }
    }
  })();
  return { status: 200, job, server };
}

/** Mỗi 30 giây: bản sao nào đến giờ theo lịch thì chạy sync (bỏ qua nếu đang sync). */
export async function schedulerTick(now = new Date()) {
  const reg = loadRegistry();
  for (const sv of Object.values(reg.servers)) {
    const slot = isDue(sv.schedule, sv.scheduleLastSlot, now);
    if (!slot || runningJobFor(sv.id)) continue;
    const fresh = loadRegistry();
    fresh.servers[sv.id].scheduleLastSlot = slot;
    saveRegistry(fresh);
    const sc = sv.schedule;
    const r = await startSync(
      {
        host: sv.host,
        port: sv.port,
        user: sv.user,
        database: sv.database,
        cskcbCode: sv.cskcbCode,
        dbs: sc.dbs,
        tables: sc.tables,
        range: sc.range,
        mode: sc.mode,
        useForSite: false,
      },
      { scheduled: true }
    );
    console.log(`[sync] lịch ${sv.id} ${slot}: ${r.error ? `LỖI ${r.error}` : `job ${r.job.id}`}`);
    if (r.error) {
      const f2 = loadRegistry();
      f2.servers[sv.id].lastSync = { ...(f2.servers[sv.id].lastSync || {}), scheduleError: `${slot}: ${r.error}` };
      saveRegistry(f2);
    }
  }
}

/** Khi máy dev bật lại (docker-up): khởi động container của các bản sao đang được cơ sở dùng. */
/** Khởi động: job đang dở từ lần chạy trước (dịch vụ sync bị khởi động lại / build lại) → ghi "bị gián đoạn". */
function markInterruptedJobs() {
  try {
    const reg = loadRegistry();
    let changed = false;
    for (const sv of Object.values(reg.servers)) {
      if (!sv.running) continue;
      sv.lastSync = {
        ...(sv.lastSync || {}),
        at: new Date().toISOString(),
        ok: false,
        interrupted: true,
        lines: [`Sync bắt đầu ${sv.running.startedAt} bị gián đoạn (dịch vụ sync khởi động lại) — bấm Sync lại`],
      };
      delete sv.running;
      changed = true;
    }
    if (changed) saveRegistry(reg);
  } catch {
    /* ignore */
  }
}

async function startActiveCopies() {
  const reg = loadRegistry();
  for (const sid of new Set(Object.values(reg.active))) {
    const s = reg.servers[sid];
    if (!s) continue;
    try {
      const info = await inspectContainer(s.container);
      if (info && !info.State?.Running) {
        await docker('POST', `/containers/${encodeURIComponent(s.container)}/start`);
        console.log(`[sync] đã khởi động bản sao ${s.container}`);
      }
    } catch (err) {
      console.warn(`[sync] không khởi động được ${s.container}: ${err.message}`);
    }
  }
}

// ---------------------------------------------------------------- HTTP

const tokenCache = new Map();

/**
 * Máy dev: cho dùng màn "Kết nối CSDL & Sync" ngay trên màn đăng nhập (chưa có phiên Medplum).
 * Chỉ an toàn vì cổng 4120 chỉ mở trên 127.0.0.1 (docker-compose) và dịch vụ chỉ chạy ở profile dev.
 */
const LOCAL_OPEN = process.env.SYNC_AGENT_LOCAL_OPEN === '1';

async function resolveAdmin(req) {
  if (AUTH_OPTIONAL) return { email: 'dev', admin: true };
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return LOCAL_OPEN ? { email: 'local-dev', admin: true, sites: [], local: true } : null;
  const token = auth.slice(7).trim();
  const hit = tokenCache.get(token);
  if (hit && Date.now() - hit.at < 30_000) return hit.v;
  const r = await fetch(`${MEDPLUM_BASE}/auth/me`, { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) return null;
  const me = await r.json();
  const m = me.membership || me.projectMembership || {};
  const orgIds = [];
  for (const a of m.access || []) {
    for (const p of a.parameter || []) {
      const ref = p?.name === 'organization' ? p.valueReference?.reference || '' : '';
      if (ref.startsWith('Organization/')) orgIds.push(ref.slice('Organization/'.length));
    }
  }
  const sites = [];
  for (const id of orgIds) {
    try {
      const o = await fetch(`${MEDPLUM_BASE}/fhir/R4/Organization/${encodeURIComponent(id)}`, { headers: { authorization: `Bearer ${token}` } });
      if (!o.ok) continue;
      const org = await o.json();
      const code = org.identifier?.find?.((x) => x.system === 'https://viethuong.vn/fhir/sid/ma-cskcb')?.value;
      if (code) sites.push(String(code));
    } catch {
      /* bỏ qua */
    }
  }
  const v = {
    email: me.profile?.telecom?.find?.((t) => t.system === 'email')?.value || me.login?.email,
    // Admin project / tài khoản toàn chuỗi: mọi thao tác. Nhân viên theo cơ sở: chỉ sync server của cơ sở mình
    admin: !!m.admin || orgIds.length === 0,
    sites,
  };
  tokenCache.set(token, { at: Date.now(), v });
  return v;
}

function cors(req) {
  const origin = req.headers.origin || '';
  const allow = CORS_ORIGINS.includes('*') || CORS_ORIGINS.includes(origin) ? origin || CORS_ORIGINS[0] : CORS_ORIGINS[0];
  return {
    'access-control-allow-origin': allow || '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type,authorization',
    vary: 'Origin',
  };
}

async function readJson(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function publicServer(s, reg) {
  const { saPassword, secret, ...rest } = s;
  void saPassword;
  const savedSite = s.cskcbCode ? savedSourceForSite(s.cskcbCode) : {};
  return {
    ...rest,
    hasStoredPassword: !!secret,
    hasSiteSavedPassword: !!(savedSite.host === s.host && (Number(savedSite.port) || 1433) === s.port && savedSite.password),
    nextRun: nextRun(s.schedule, s.scheduleLastSlot),
    activeFor: Object.entries(reg.active).filter(([, id]) => id === s.id).map(([c]) => c),
  };
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...cors(req) });
      res.end(status === 204 ? '' : JSON.stringify(body ?? {}));
    };
    try {
      if (req.method === 'OPTIONS') return reply(204);
      const url = new URL(req.url || '/', 'http://x');
      const p = url.pathname;

      if (req.method === 'GET' && p === '/health') {
        let dockerOk = false;
        try {
          await docker('GET', '/_ping', null, { raw: true });
          dockerOk = true;
        } catch {
          /* không có docker.sock */
        }
        return reply(200, { ok: true, service: 'winsoft-sync-agent', docker: dockerOk, localOpen: LOCAL_OPEN });
      }

      const caller = await resolveAdmin(req);
      if (!caller) return reply(401, { error: 'Cần đăng nhập' });
      const staffAllowed = p === '/sync/servers' || p === '/sync/test' || p === '/sync/start' || p.startsWith('/sync/jobs/');
      if (!caller.admin && !(staffAllowed && caller.sites?.length)) {
        return reply(403, { error: 'Chỉ quản trị hệ thống được thao tác này' });
      }

      if (req.method === 'GET' && p === '/sync/servers') {
        const reg = loadRegistry();
        const servers = [];
        for (const s of Object.values(reg.servers)) {
          if (!caller.admin && !caller.sites.includes(String(s.cskcbCode))) continue;
          servers.push({
            ...publicServer(s, reg),
            state: await containerState(s.container),
            job: runningJobFor(s.id) ? publicJob(runningJobFor(s.id), Number.MAX_SAFE_INTEGER) : null,
          });
        }
        const lastJobs = Object.fromEntries([...jobs.values()].map((j) => [j.serverId, j.id]));
        return reply(200, { ok: true, servers, active: reg.active, sites: SITES, lastJobs });
      }

      const siteGuard = (b) =>
        caller.admin || (b.cskcbCode && caller.sites.includes(String(b.cskcbCode))) ? null : 'Chỉ được sync CSDL WinSoft của cơ sở mình';
      if (req.method === 'POST' && p === '/sync/test') {
        const tb = await readJson(req);
        const g = siteGuard(tb);
        if (g) return reply(403, { ok: false, error: g });
        const src = resolveSource(tb);
        if (src.error) return reply(400, { ok: false, error: src.error });
        try {
          const t0 = Date.now();
          const r = await testSource(src);
          r.ms = Date.now() - t0;
          const sid = serverId(src.host, src.port);
          const reg = loadRegistry();
          return reply(200, { ok: true, ...r, serverId: sid, existing: reg.servers[sid] ? publicServer(reg.servers[sid], reg) : null });
        } catch (err) {
          return reply(200, { ok: false, error: err.message || String(err) });
        }
      }

      if (req.method === 'POST' && p === '/sync/start') {
        const sb = await readJson(req);
        const g = siteGuard(sb);
        if (g) return reply(403, { ok: false, error: g });
        const r = await startSync(sb);
        if (r.error) return reply(r.status, { ok: false, error: r.error });
        console.log(`[sync] start by ${caller.email} server=${r.server.id}`);
        return reply(200, { ok: true, jobId: r.job.id, serverId: r.server.id });
      }

      const jm = /^\/sync\/jobs\/([a-z0-9]+)(\/cancel)?$/.exec(p);
      if (jm) {
        const j = jobs.get(jm[1]);
        if (!j) return reply(404, { error: 'Không thấy job' });
        if (jm[2] && req.method === 'POST') {
          j.controller.abort();
          j.log('Đang hủy (dừng sau bảng hiện tại)...');
          return reply(200, { ok: true });
        }
        return reply(200, { ok: true, job: publicJob(j, Number(url.searchParams.get('since')) || 0) });
      }

      if (req.method === 'POST' && p === '/sync/active') {
        const b = await readJson(req);
        const code = String(b.cskcbCode || '').trim();
        if (!SITES.includes(code)) return reply(400, { error: 'Mã cơ sở không hợp lệ' });
        const reg = loadRegistry();
        if (b.serverId === 'live') {
          // Chọn rõ "server production (chỉ đọc)" — không tự dùng bản sao dự phòng
          reg.active[code] = 'live';
        } else if (b.serverId) {
          if (!reg.servers[b.serverId]) return reply(404, { error: 'Không thấy bản sao' });
          if (!reg.servers[b.serverId].lastSync?.at) return reply(400, { error: 'Bản sao chưa sync lần nào' });
          reg.active[code] = b.serverId;
        } else {
          delete reg.active[code];
        }
        saveRegistry(reg);
        console.log(`[sync] active ${code} → ${b.serverId || 'live'} by ${caller.email}`);
        return reply(200, { ok: true, active: reg.active });
      }

      const sm = /^\/sync\/servers\/([a-z0-9-]+)\/schedule$/.exec(p);
      if (sm && req.method === 'POST') {
        const b = await readJson(req);
        const reg = loadRegistry();
        const sv = reg.servers[sm[1]];
        if (!sv) return reply(404, { error: 'Không thấy bản sao' });
        let sc;
        try {
          sc = validateSchedule(b);
        } catch (err) {
          return reply(400, { error: err.message });
        }
        if (b.password && b.savePassword !== false) sv.secret = sealSecret(b.password);
        if (b.forgetPassword) delete sv.secret;
        if (sc.enabled) {
          const site = sv.cskcbCode ? savedSourceForSite(sv.cskcbCode) : {};
          const sitePw = site.host === sv.host && (Number(site.port) || 1433) === sv.port && site.password;
          if (!sv.secret && !sitePw) return reply(400, { error: 'Lịch tự chạy cần mật khẩu server nguồn: nhập mật khẩu để lưu (hoặc lưu kết nối của cơ sở bằng cau-hinh-winsoft.cmd)' });
        }
        sv.schedule = sc;
        // Đặt lịch sau giờ hẹn của hôm nay → không chạy bù ngay, chờ lượt kế tiếp
        const n = vnNow();
        sv.scheduleLastSlot = sc.enabled && n.hm >= sc.time ? `${n.date} ${sc.time}` : sv.scheduleLastSlot;
        saveRegistry(reg);
        console.log(`[sync] schedule ${sv.id} ${sc.enabled ? `${sc.kind} ${sc.time}` : 'tắt'} by ${caller.email}`);
        return reply(200, { ok: true, server: publicServer(sv, reg) });
      }

      const rm = /^\/sync\/servers\/([a-z0-9-]+)\/remove$/.exec(p);
      if (rm && req.method === 'POST') {
        const b = await readJson(req);
        const reg = loadRegistry();
        const s = reg.servers[rm[1]];
        if (!s) return reply(404, { error: 'Không thấy bản sao' });
        if (runningJobFor(s.id)) return reply(409, { error: 'Đang sync — hủy trước' });
        await docker('DELETE', `/containers/${encodeURIComponent(s.container)}?force=1`).catch((e) => {
          if (e.status !== 404) throw e;
        });
        if (b.deleteData) {
          await docker('DELETE', `/volumes/${encodeURIComponent(s.volume)}`).catch((e) => {
            if (e.status !== 404) throw e;
          });
        }
        for (const [c, id] of Object.entries(reg.active)) if (id === s.id) delete reg.active[c];
        if (b.deleteData) delete reg.servers[s.id];
        saveRegistry(reg);
        return reply(200, { ok: true });
      }

      return reply(404, { error: 'not found' });
    } catch (err) {
      console.error(err);
      return reply(500, { error: err.message || String(err) });
    }
  });
}

import { fileURLToPath } from 'node:url';
import path from 'node:path';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  createServer().listen(port, () => {
    console.log(`winsoft-sync-agent on :${port} (docker ${DOCKER_SOCK})`);
    markInterruptedJobs();
    void startActiveCopies();
    setInterval(() => {
      schedulerTick().catch((err) => console.warn('[sync] lịch lỗi:', err.message));
    }, 30_000);
  });
}

export { activeCopyForSite };
