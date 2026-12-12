/**
 * Legacy WinSoft SQL gateway — L0 catalog + L1 đọc nghiệp vụ (whitelist SELECT).
 * Không chạy SQL tùy ý; không ghi.
 */
import http from 'node:http';
import { URL } from 'node:url';
import sql from 'mssql';
import {
  authRateLimit,
  winsoftAuthConfigured,
  winsoftLoginToMedplum,
  isDevCopySite,
  hasLiveServerConfig,
  sqlConfigForCskcb,
  ensureWinsoftStaffPolicyOnStartup,
  adminMedplum,
} from './winsoft-auth.mjs';
import { emrJob, startEmrSync } from './emr-sync.mjs';
import {
  SITES,
  dueSites,
  emrMedplum,
  loadEmrConfig,
  publicEmrConfig,
  recordRun,
  saveSchedule,
  saveTarget,
  scheduleFor,
  syncWindow,
  testEmrTarget,
  validateTarget,
} from './emr-target.mjs';
import { findDuplicates, mergePatients } from './patient-link.mjs';
import { xml130Range } from './doi-soat.mjs';
import { winsoftMenuPages } from './winsoft-menu.mjs';
import { printLayout, printLayoutList } from './winsoft-print.mjs';
import { duocDm, duocItems } from './duoc-dm.mjs';
import { reportCatalog, reportLookups, reportParams, runReport, searchItems, tonKho } from './winsoft-report.mjs';
import { buildKskRecord, findKskDb, kskConfig, kskPush, kskStatus, readKsk } from './ksk-lienthong.mjs';
import { signWithUser, userSignerStatus, verifySignature } from './emr-sign.mjs';
import { hsbaCatalogs, hsbaOp, hsbaSearch } from './winsoft-hsba.mjs';
import { bhytReport } from './winsoft-bhyt-report.mjs';
import { loadRegistry } from './winsoft-dev-registry.mjs';
import { declaredCopyHosts, runWrite, writeConfig } from './winsoft-write.mjs';
import { tiepDon } from './winsoft-tiep-don.mjs';
import { tiepDonInit, tiepDonRooms, tiepDonServices } from './winsoft-tiep-don-dm.mjs';
import { toaItems, toaList, toaLuu } from './winsoft-toa.mjs';
import { clsDm, clsGet, clsHuy, clsLuu, clsQueue, clsTemplate } from './winsoft-cls.mjs';
import { xnDm, xnGet, xnHuy, xnLayMau, xnMay, xnQueue, xnTraKq } from './winsoft-xn.mjs';
import { bv01Huy, bv01Luu, bv01Queue, bv01Xem, poolRunner } from './winsoft-bv01.mjs';
import { nhapKhoCapNhat, nhapKhoHuy, nhapKhoLuu, nkDm, nkGet, nkItems, nkList } from './winsoft-nhap-kho.mjs';
import { chuyenKho, ckDetail, ckKho, ckList, ckLots, huyChuyenKho } from './winsoft-chuyen-kho.mjs';
import { duocDetail, duocQueue, duyetToa, huyDuyetToa } from './winsoft-duoc.mjs';
import { huyThu, poolQ, thuTien, vpNoteBooks, vpPreview, vpQueue, vpReceipts } from './winsoft-vien-phi.mjs';
import { chiDinhList, chiDinhLuu, chiDinhServices, khamDm, khamLuu, khamQueue, khamRooms, khamVisit, icdSearch } from './winsoft-kham.mjs';

/**
 * Host đang nối là bản sao WinSoft trong Docker: bản sao chọn trên giao diện, container winsoft-<mã CSKCB>,
 * hoặc bản sao ở máy khác khai báo rõ trong WINSOFT_COPY_HOSTS (host:port). Trước khi ghi còn kiểm tra Linux/Developer.
 */
function isCopyHost(code, host, port) {
  const h = String(host || '').trim();
  if (!h) return false;
  if (Object.values(loadRegistry().servers || {}).some((s) => s.container === h)) return true;
  if (h === `winsoft-${code}`) return true;
  return declaredCopyHosts().includes(`${h.toLowerCase()}:${Number(port) || 1433}`);
}
import { congCall, signForSite, signerStatus } from './cong-bhxh.mjs';
import { bhytItems, bhytRefCatalogs, bhytServices } from './winsoft-catalog.mjs';
import {
  bv01Detail,
  bv01List,
  bv01Xml130,
  deptStatsToday,
  listDepartments,
  listEmployees,
  patientReceives,
  queueToday,
  searchPatients,
} from './winsoft-data.mjs';

const port = Number(process.env.PORT || 4110);
const MA_CSKCB_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const MEDPLUM_BASE = (process.env.MEDPLUM_BASE_URL || 'http://localhost:8103').replace(/\/$/, '');
const AUTH_OPTIONAL = process.env.LEGACY_AUTH_OPTIONAL === '1';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:3010,http://127.0.0.1:3010')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const QUERY_TIMEOUT_MS = Number(process.env.LEGACY_QUERY_TIMEOUT_MS || 8000);
const CONNECT_TIMEOUT_MS = Number(process.env.LEGACY_CONNECT_TIMEOUT_MS || 8000);

/** @type {Map<string, { at: number, ok: boolean, email?: string, admin?: boolean }>} */
const tokenCache = new Map();
const TOKEN_CACHE_MS = 30_000;

/** Web HIS mở từ máy khác cùng server (IP LAN / Tailscale): cho phép origin cùng hostname, cổng web 3010–3012. */
function sameServerOrigin(req, origin) {
  try {
    const o = new URL(origin);
    const host = String(req.headers.host || '').replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
    return !!host && o.hostname === host && ['3010', '3011', '3012'].includes(o.port);
  } catch {
    return false;
  }
}

function corsHeaders(req) {
  const origin = req.headers.origin || '';
  const allow =
    CORS_ORIGINS.includes('*') || CORS_ORIGINS.includes(origin) || sameServerOrigin(req, origin)
      ? origin || CORS_ORIGINS[0]
      : CORS_ORIGINS[0];
  return {
    'access-control-allow-origin': allow || '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type,authorization',
    vary: 'Origin',
  };
}

function sendJson(req, res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    ...corsHeaders(req),
  });
  res.end(status === 204 ? '' : JSON.stringify(body ?? {}));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function resolveCaller(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;
  const hit = tokenCache.get(token);
  if (hit && Date.now() - hit.at < TOKEN_CACHE_MS) return hit;

  const meRes = await fetch(`${MEDPLUM_BASE}/auth/me`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
  });
  if (!meRes.ok) return null;
  const me = await meRes.json();
  const membership = me.membership || me.projectMembership || {};
  const email =
    me.profile?.telecom?.find?.((t) => t.system === 'email')?.value || me.login?.email;
  // Cơ sở của người gọi = tham số `organization` trên ProjectMembership → mã CSKCB
  const orgIds = [];
  for (const a of membership.access || []) {
    for (const p of a.parameter || []) {
      const ref = p?.name === 'organization' ? p.valueReference?.reference || '' : '';
      if (ref.startsWith('Organization/')) orgIds.push(ref.slice('Organization/'.length));
    }
  }
  const sites = [];
  for (const id of orgIds) {
    try {
      const r = await fetch(`${MEDPLUM_BASE}/fhir/R4/Organization/${encodeURIComponent(id)}`, {
        headers: { authorization: `Bearer ${token}`, accept: 'application/fhir+json' },
      });
      if (!r.ok) continue;
      const org = await r.json();
      const code = org.identifier?.find?.((x) => x.system === MA_CSKCB_SYSTEM)?.value;
      if (code) sites.push(String(code));
    } catch {
      /* bỏ qua org lỗi */
    }
  }
  // Mã nhân viên WinSoft theo cơ sở (Practitioner.identifier ihis-<CSKCB>-employee) — dùng cho phân quyền menu WinSoft
  const winsoftEmployee = {};
  for (const id of me.profile?.identifier || []) {
    const m = /ihis-(\d+)-employee$/.exec(String(id?.system || ''));
    if (m && id.value) winsoftEmployee[m[1]] = String(id.value);
  }
  const caller = {
    at: Date.now(),
    ok: true,
    email,
    winsoftEmployee,
    admin: !!membership.admin,
    sites,
    // Không có tham số organization (quản trị hệ thống) hoặc admin project → toàn chuỗi
    siteWide: !!membership.admin || orgIds.length === 0,
  };
  tokenCache.set(token, caller);
  return caller;
}


/**
 * Kết nối SQL theo CƠ SỞ của người gọi (không mặc định Định Quán).
 * - Mã CSKCB: body.cskcbCode, nếu trống thì cơ sở đầu tiên của người gọi.
 * - Nhân viên theo cơ sở chỉ được đọc CSDL WinSoft của cơ sở mình (403 nếu khác).
 * - Host/user/password: theo cấu hình server của cơ sở đó (hoặc bản sao dev), form có thể ghi đè tạm.
 */
function buildConfig(body = {}, caller) {
  const code = String(body.cskcbCode || caller?.sites?.[0] || '').trim();
  if (!code) return { error: 'Thiếu mã CSKCB (cơ sở)', status: 400 };
  if (caller && !caller.siteWide && !(caller.sites || []).includes(code)) {
    return { error: `Không có quyền đọc dữ liệu WinSoft của cơ sở ${code}`, status: 403 };
  }
  return sqlConfigForCskcb(code, {
    host: body.host,
    port: body.port,
    database: body.database,
    user: body.user,
    password: body.password,
    encrypt: body.encrypt,
  });
}

async function withPool(sqlConfig, fn) {
  const pool = new sql.ConnectionPool(sqlConfig);
  await pool.connect();
  try {
    return await fn(pool);
  } finally {
    try {
      await pool.close();
    } catch {
      /* ignore */
    }
  }
}

/** Whitelist preview — không SELECT bảng BN / nghiệp vụ. */
const PREVIEWS = {
  ping: {
    label: 'SELECT 1 + thông tin server',
    run: async (pool) => {
      const r = await pool.request().query(`
        SELECT
          1 AS ok,
          DB_NAME() AS database_name,
          @@SERVERNAME AS server_name,
          CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(32)) AS product_version,
          CAST(SERVERPROPERTY('Edition') AS nvarchar(128)) AS edition
      `);
      return { rows: r.recordset };
    },
  },
  'sys-tables': {
    label: 'sys.tables (TOP 40)',
    run: async (pool) => {
      const r = await pool.request().query(`
        SELECT TOP 40 s.name AS schema_name, t.name AS table_name
        FROM sys.tables t
        INNER JOIN sys.schemas s ON t.schema_id = s.schema_id
        ORDER BY s.name, t.name
      `);
      return { rows: r.recordset };
    },
  },
  ratebhyt: {
    label: 'RateBHYT TOP 20 (danh mục mức hưởng)',
    run: async (pool) => {
      const r = await pool.request().query(`
        SELECT TOP 20 RateCard, RateTrue, RateFalse, RateName
        FROM RateBHYT
        ORDER BY RateCard
      `);
      return { rows: r.recordset };
    },
  },
  'ratebhyt-count': {
    label: 'COUNT(*) RateBHYT',
    run: async (pool) => {
      const r = await pool.request().query(`SELECT COUNT(*) AS cnt FROM RateBHYT`);
      return { rows: r.recordset };
    },
  },
};

const server = http.createServer(async (req, res) => {
  const reply = (status, body) => sendJson(req, res, status, body);
  try {
    if (req.method === 'OPTIONS') return reply(204, {});

    const url = new URL(req.url || '/', `http://localhost:${port}`);
    const pathName = url.pathname;

    if (req.method === 'GET' && pathName === '/health') {
      return reply(200, {
        ok: true,
        service: 'viethuong-legacy-gateway',
        phase: 'L1',
        auth: !AUTH_OPTIONAL,
        previews: Object.keys(PREVIEWS),
        data: [
          'queue-today',
          'queue-dept-stats',
          'departments',
          'employees',
          'bv01-list',
          'bv01-detail',
          'patients-search',
          'patients-receives',
        ],
        winsoftSource: Object.fromEntries(
          ['75440', '75298', '75461', '75466'].map((c) => [c, isDevCopySite(c) ? 'dev-copy' : 'live'])
        ),
        // Có cấu hình server production (.env) cho cơ sở — màn đăng nhập hiện lựa chọn "Server production"
        winsoftLive: Object.fromEntries(['75440', '75298', '75461', '75466'].map((c) => [c, hasLiveServerConfig(c)])),
        winsoftLogin: Object.fromEntries(
          ['75440', '75298', '75461', '75466'].map((c) => [c, winsoftAuthConfigured(c)])
        ),
      });
    }

    /** Public — đăng nhập Employee WinSoft → code Medplum (rate-limit theo IP). */
    if (req.method === 'POST' && pathName === '/legacy/auth/winsoft-login') {
      const ip = req.socket.remoteAddress || '';
      if (!authRateLimit(ip)) {
        return reply(429, { error: 'Quá nhiều lần thử đăng nhập — chờ 1 phút' });
      }
      const body = await readJson(req);
      const cskcbCode = String(body.cskcbCode || '75298').trim();
      const username = String(body.username || '').trim();
      const password = String(body.password ?? '');
      if (!username || !password) {
        return reply(400, { error: 'Thiếu username / password WinSoft' });
      }
      const started = Date.now();
      try {
        const result = await winsoftLoginToMedplum({
          cskcbCode,
          username,
          password,
          sqlBody: {
            host: body.host,
            port: body.port,
            database: body.database,
            user: body.sqlUser,
            password: body.sqlPassword,
            encrypt: body.encrypt,
          },
        });
        if (!result.ok) {
          console.warn(`[legacy] winsoft-login fail ${username}@${cskcbCode}: ${result.error}`);
          return reply(401, { ok: false, error: result.error, ms: Date.now() - started });
        }
        console.log(
          `[legacy] winsoft-login ok ${username}@${cskcbCode} → ${result.email} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          login: result.login,
          email: result.email,
          cskcbCode: result.cskcbCode,
          employee: result.employee,
          ms: Date.now() - started,
        });
      } catch (err) {
        console.error('[legacy] winsoft-login error', err);
        return reply(502, { ok: false, error: err.message || String(err), ms: Date.now() - started });
      }
    }

    if (req.method === 'GET' && pathName === '/legacy/defaults') {
      let caller = await resolveCaller(req);
      if (!caller && AUTH_OPTIONAL) caller = { ok: true, admin: true };
      // Màn đăng nhập gọi trước khi có phiên → không lộ cấu hình, chỉ trả rỗng (tránh lỗi 401 trên console)
      if (!caller) return reply(200, {});
      const url0 = new URL(req.url || '/', 'http://x');
      const built = buildConfig({ cskcbCode: url0.searchParams.get('cskcbCode') || undefined }, caller);
      if (built.error && built.status === 403) return reply(403, { error: built.error });
      const meta = built.meta || {};
      return reply(200, {
        host: meta.host || '',
        port: meta.port || 1433,
        database: meta.database || 'iHIS_VietHuong',
        user: meta.user || '',
        encrypt: !!meta.encrypt,
        cskcbCode: meta.cskcbCode || caller.sites?.[0] || '',
        hasEnvPassword: !built.error,
      });
    }

    let caller = await resolveCaller(req);
    if (!caller && AUTH_OPTIONAL) caller = { ok: true, email: 'optional', admin: true };
    if (!caller) return reply(401, { error: 'Authorization Bearer (Medplum) required' });

    if (req.method === 'POST' && pathName === '/legacy/test') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => PREVIEWS.ping.run(pool));
        console.log(
          `[legacy] test ok user=${caller.email || '?'} host=${built.meta.host} db=${built.meta.database} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(
          `[legacy] test fail user=${caller.email || '?'} host=${built.meta.host}: ${err.message}`
        );
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    if (req.method === 'POST' && pathName === '/legacy/preview') {
      const body = await readJson(req);
      const action = String(body.action || 'ratebhyt');
      const preview = PREVIEWS[action];
      if (!preview) {
        return reply(400, {
          error: `action không hợp lệ. Cho phép: ${Object.keys(PREVIEWS).join(', ')}`,
        });
      }
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => preview.run(pool));
        console.log(
          `[legacy] preview ${action} ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          action,
          label: preview.label,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] preview ${action} fail: ${err.message}`);
        return reply(502, {
          ok: false,
          action,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — hàng đợi tiếp nhận hôm nay (PatientReceive). */
    if (req.method === 'POST' && pathName === '/legacy/queue/today') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          queueToday(pool, { departmentCode: body.departmentCode })
        );
        console.log(
          `[legacy] queue-today ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0}/${result.totalToday} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] queue-today fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — thống kê phòng hôm nay (Chưa / Đã / Tổng). */
    if (req.method === 'POST' && pathName === '/legacy/queue/dept-stats') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => deptStatsToday(pool));
        console.log(
          `[legacy] dept-stats ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] dept-stats fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — danh mục Department (phòng WinSoft). */
    if (req.method === 'POST' && pathName === '/legacy/departments') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          listDepartments(pool, { kindHint: body.kindHint })
        );
        console.log(
          `[legacy] departments ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] departments fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — danh sách Employee (bác sĩ / người TH / KTV). */
    if (req.method === 'POST' && pathName === '/legacy/employees') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          listEmployees(pool, { departmentCode: body.departmentCode })
        );
        console.log(
          `[legacy] employees ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] employees fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — BHYT Kiểm duyệt BV01 danh sách. */
    if (req.method === 'POST' && pathName === '/legacy/bv01/list') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          bv01List(pool, { date: body.date, from: body.from, to: body.to, phase: body.phase })
        );
        console.log(
          `[legacy] bv01-list ok user=${caller.email || '?'} phase=${result.phase} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] bv01-list fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** Bệnh án điện tử: ký số bằng chứng thư CÁ NHÂN của người đang đăng nhập (email từ phiên Medplum). */
    if (req.method === 'GET' && pathName === '/legacy/emr/signer') {
      return reply(200, { ok: true, email: caller.email || null, ...userSignerStatus(caller.email) });
    }
    if (req.method === 'POST' && pathName === '/legacy/emr/sign') {
      const body = await readJson(req);
      const code = String(body.cskcbCode || caller.sites?.[0] || '').trim();
      if (!caller.siteWide && !(caller.sites || []).includes(code)) return reply(403, { ok: false, error: `Không có quyền ký hồ sơ của cơ sở ${code}` });
      const r = signWithUser(caller.email, body);
      if (r.error) return reply(400, { ok: false, error: r.error });
      console.log(`[emr] ký số ${body.target || ''} by=${caller.email} cert=${r.cert.serial}`);
      return reply(200, { ok: true, ...r });
    }
    if (req.method === 'POST' && pathName === '/legacy/emr/verify') {
      const body = await readJson(req);
      return reply(200, verifySignature(body));
    }

    /** Ghép hồ sơ bệnh nhân trùng (HIS mới ↔ WinSoft) — chỉ trong Medplum của dự án, trong 1 cơ sở. */
    if (req.method === 'POST' && (pathName === '/legacy/patient-merge/candidates' || pathName === '/legacy/patient-merge/merge')) {
      const body = await readJson(req);
      const code = String(body.cskcbCode || caller.sites?.[0] || '').trim();
      if (!caller.email) return reply(401, { ok: false, error: 'Cần đăng nhập' });
      if (!caller.siteWide && !(caller.sites || []).includes(code)) return reply(403, { ok: false, error: `Không có quyền với cơ sở ${code}` });
      try {
        const { medplum } = await adminMedplum();
        const org = await medplum.searchOne('Organization', { identifier: `https://viethuong.vn/fhir/sid/ma-cskcb|${code}` });
        if (!org?.id) return reply(400, { ok: false, error: `Chưa có Organization cơ sở ${code}` });
        if (pathName.endsWith('/candidates')) return reply(200, { ok: true, ...(await findDuplicates(medplum, org.id)) });
        const dupIds = Array.isArray(body.dupIds) ? body.dupIds.map(String) : [];
        if (!body.masterId || !dupIds.length) return reply(400, { ok: false, error: 'Chọn hồ sơ chính và hồ sơ cần ghép' });
        const r = await mergePatients(medplum, org.id, String(body.masterId), dupIds, caller.email);
        return reply(200, { ok: true, masterId: r.master.id, moved: r.moved });
      } catch (err) {
        return reply(500, { ok: false, error: err.message || String(err) });
      }
    }

    /** Đồng bộ HSBA: WinSoft (chỉ đọc) → FHIR Medplum — nền hồ sơ bệnh án điện tử. */
    if (req.method === 'POST' && pathName === '/legacy/emr-sync/start') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const iso = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null);
      const from = iso(body.from);
      const to = iso(body.to);
      if (!from || !to || from > to) return reply(400, { ok: false, error: 'Chọn từ ngày – đến ngày hợp lệ' });
      if ((Date.parse(to) - Date.parse(from)) / 86400000 > 366) return reply(400, { ok: false, error: 'Tối đa 1 năm mỗi lần đồng bộ' });
      try {
        // Đích = DB HSBA ĐT đã thiết lập (Thiết lập kết nối › DB HSBA điện tử); mặc định Medplum của hệ thống
        const { medplum, label } = await emrMedplum(adminMedplum);
        const pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 300000 }).connect();
        const job = startEmrSync({ cskcb: built.meta.cskcbCode, pool, medplum, from, to, dryRun: !!body.dryRun, by: caller.email, target: label });
        console.log(`[emr-sync] start ${job.id} site=${built.meta.cskcbCode} ${from}→${to} dry=${!!body.dryRun} by=${caller.email || '?'} src=${built.meta.host} dst=${label}`);
        return reply(200, { ok: true, jobId: job.id });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    /**
     * GHI vào DB WinSoft bằng SP WinSoft (docs/decisions/db-winsoft-hsba.md §5) — chỉ bản sao trong Docker,
     * server thật chỉ khi bật WINSOFT_WRITE_LIVE theo cơ sở. mode 'rollback' = chạy thử rồi hoàn tác.
     */
    /** Danh mục màn Tiếp đón theo DB WinSoft (đối tượng, loại BN, công khám theo đối tượng, phòng + BS trực) — chỉ đọc. */
    if (req.method === 'POST' && pathName === '/legacy/winsoft-dm/tiep-don') {
      const body = await readJson(req);
      const built = buildConfig({ cskcbCode: body.cskcbCode }, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const started = Date.now();
      try {
        const out = await withPool(built.config, async (pool) => {
          if (body.kind === 'services') return { services: await tiepDonServices(pool, Number(body.objectCode) || 0) };
          if (body.kind === 'rooms') {
            const ngay = /^\d{4}-\d{2}-\d{2}$/.test(String(body.ngay || '')) ? body.ngay : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
            return { rooms: await tiepDonRooms(pool, Array.isArray(body.departments) ? body.departments : [], ngay) };
          }
          return tiepDonInit(pool);
        });
        return reply(200, { ok: true, ms: Date.now() - started, ...out });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    /** Viện phí theo DB WinSoft (frmVP_PhieuThuTien) — DS chờ thu, quyển sổ, xem trước phiếu (tính như form), phiếu đã thu. Chỉ đọc. */
    if (req.method === 'POST' && pathName === '/legacy/winsoft-dm/vien-phi') {
      const body = await readJson(req);
      const built = buildConfig({ cskcbCode: body.cskcbCode }, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const started = Date.now();
      const ymd = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
      const ids = (v) => (Array.isArray(v) ? v.slice(0, 300).map(Number) : undefined);
      try {
        const out = await withPool(built.config, async (pool) => {
          if (body.kind === 'queue') return { rows: await vpQueue(pool, { from: ymd(body.from), to: ymd(body.to || body.from) }) };
          if (body.kind === 'notebooks') return { rows: await vpNoteBooks(pool) };
          if (body.kind === 'receipts') return { rows: await vpReceipts(pool, Number(body.patientReceiveId)) };
          if (body.kind === 'preview') return vpPreview(poolQ(pool), { patientReceiveId: Number(body.patientReceiveId), services: ids(body.services), items: ids(body.items) });
          return { error: 'kind?' };
        });
        return reply(200, { ok: true, ms: Date.now() - started, ...out });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    /** Dược — duyệt toa BHYT - DV theo DB WinSoft (DS chờ/đã duyệt, chi tiết toa). Chỉ đọc; kho theo quyền NV WinSoft. */
    if (req.method === 'POST' && pathName === '/legacy/winsoft-dm/duoc') {
      const body = await readJson(req);
      const built = buildConfig({ cskcbCode: body.cskcbCode }, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const employeeCode = (caller.winsoftEmployee || {})[String(body.cskcbCode || '').trim()] || (AUTH_OPTIONAL ? body.employeeCode : undefined);
      if (!employeeCode) return reply(403, { ok: false, error: 'Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này' });
      const started = Date.now();
      const ymd = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
      const repos = Array.isArray(body.repositories) ? body.repositories.slice(0, 20).map(String) : undefined;
      try {
        const out = await withPool(built.config, async (pool) => {
          const q = poolQ(pool).query;
          if (body.kind === 'queue') return duocQueue(pool, q, { employeeCode, from: ymd(body.from), to: ymd(body.to || body.from), status: body.status ? 1 : 0, repositories: repos });
          if (body.kind === 'detail')
            return {
              rows: await duocDetail(pool, q, {
                employeeCode,
                medicalRecordCode: String(body.medicalRecordCode || ''),
                rowIdGeneral: String(body.rowIdGeneral || ''),
                status: body.status ? 1 : 0,
                rowIdMedicines: Number(body.rowIdMedicines) || 0,
                repositories: repos,
              }),
            };
          // Xuất chuyển kho
          if (body.kind === 'ck-kho') return ckKho(q, employeeCode, !!body.luanChuyen);
          if (body.kind === 'ck-lots') return { rows: await ckLots(q, String(body.repositoryCode || ''), String(body.q || '')) };
          if (body.kind === 'ck-list') return { rows: await ckList(q, employeeCode, ymd(body.from), ymd(body.to || body.from)) };
          if (body.kind === 'ck-detail') return { rows: await ckDetail(q, String(body.code || '')) };
          // Nhập kho
          if (body.kind === 'nk-dm') return nkDm(q, employeeCode);
          if (body.kind === 'nk-items') return { rows: await nkItems(q, String(body.repositoryCode || ''), String(body.q || '')) };
          if (body.kind === 'nk-list') return { rows: await nkList(q, employeeCode, ymd(body.from), ymd(body.to || body.from)) };
          if (body.kind === 'nk-get') return { phieu: await nkGet(q, String(body.code || '')) };
          // CLS — CĐHA / TDCN
          if (body.kind === 'cls-dm') return { dm: await clsDm(q, Number(body.menuId), employeeCode) };
          if (body.kind === 'cls-queue')
            return { rows: await clsQueue(pool, q, { menuId: Number(body.menuId), departmentCode: String(body.departmentCode || ''), from: ymd(body.from), to: ymd(body.to || body.from), status: body.status ? 1 : 0, employeeCode, all: !!body.all }) };
          if (body.kind === 'cls-get') return { phieu: await clsGet(q, String(body.suggestedId || '')) };
          if (body.kind === 'cls-template') return { template: await clsTemplate(q, String(body.code || '')) };
          // CLS — Xét nghiệm (lấy mẫu / trả KQ; KQ máy từ iLAB)
          if (body.kind === 'xn-dm') return { dm: await xnDm(q, employeeCode) };
          if (body.kind === 'xn-queue') return { rows: await xnQueue(pool, q, { from: ymd(body.from), to: ymd(body.to || body.from), status: Number(body.status) || 0 }) };
          if (body.kind === 'xn-get')
            return {
              phieu: await xnGet(pool, q, { patientReceiveId: String(body.patientReceiveId || ''), status: Number(body.status) || 0, stt: String(body.stt || ''), diagnosis: String(body.diagnosis || ''), from: ymd(body.from), to: ymd(body.to || body.from) }),
            };
          if (body.kind === 'xn-may') return { may: await xnMay(pool, { date: ymd(body.date), stt: String(body.stt || ''), machineId: Number(body.machineId) || 0 }) };
          // BHYT — Kiểm, duyệt mẫu BV01 (chờ / đã duyệt / đã gửi; xem trước hồ sơ + tiền + kiểm tra)
          if (body.kind === 'bv01-queue') {
            const phase = ['cho', 'duyet', 'gui'].includes(body.phase) ? body.phase : 'cho';
            return { rows: await bv01Queue(poolRunner(pool), { from: ymd(body.from), to: ymd(body.to || body.from), phase }) };
          }
          if (body.kind === 'bv01-xem') {
            const dateOut = /^d{4}-d{2}-d{2}Td{2}:d{2}$/.test(String(body.dateOut || '')) ? String(body.dateOut) : undefined;
            const list = (v) => (Array.isArray(v) ? v.slice(0, 500).map(String) : []);
            return { hoSo: await bv01Xem(poolRunner(pool), { patientReceiveId: String(body.patientReceiveId || ''), dateOut, boDv: list(body.boDv), boThuoc: list(body.boThuoc) }) };
          }
          return { error: 'kind?' };
        });
        return reply(200, { ok: true, ms: Date.now() - started, ...out });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    /** Màn Khám bệnh theo DB WinSoft — hàng đợi phòng (pro_PatientWaiting), xử trí, ICD-10, hồ sơ khám của công khám. Chỉ đọc. */
    if (req.method === 'POST' && pathName === '/legacy/winsoft-dm/kham') {
      const body = await readJson(req);
      const built = buildConfig({ cskcbCode: body.cskcbCode }, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const started = Date.now();
      const ymd = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10));
      try {
        const out = await withPool(built.config, async (pool) => {
          if (body.kind === 'queue') {
            return {
              rows: await khamQueue(pool, {
                departmentCode: String(body.departmentCode || ''),
                from: ymd(body.from),
                to: ymd(body.to || body.from),
                status: [0, 1, 2].includes(Number(body.status)) ? Number(body.status) : 0,
              }),
            };
          }
          if (body.kind === 'rooms') {
            const emp = (caller.winsoftEmployee || {})[String(body.cskcbCode || '')] || (AUTH_OPTIONAL ? body.employeeCode : undefined);
            return { rooms: await khamRooms(pool, emp), employeeCode: emp || null };
          }
          if (body.kind === 'services') return { rows: await chiDinhServices(pool, Number(body.objectCode) || 0, String(body.q || '').slice(0, 60)) };
          if (body.kind === 'orders') return { rows: await chiDinhList(pool, { patientReceiveId: Number(body.patientReceiveId), medicalRecordCode: String(body.medicalRecordCode || '') }) };
          if (body.kind === 'items') {
            const emp = (caller.winsoftEmployee || {})[String(body.cskcbCode || '')] || (AUTH_OPTIONAL ? body.employeeCode : undefined);
            return { rows: await toaItems(pool, { departmentCode: String(body.departmentCode || ''), employeeCode: emp, q: String(body.q || '').slice(0, 60) }) };
          }
          if (body.kind === 'toa') return toaList(pool, String(body.medicalRecordCode || ''));
          if (body.kind === 'icd') return { rows: await icdSearch(pool, String(body.q || '').slice(0, 60)) };
          if (body.kind === 'visit') return khamVisit(pool, { patientReceiveId: Number(body.patientReceiveId), receiptId: Number(body.receiptId) });
          return khamDm(pool);
        });
        return reply(200, { ok: true, ms: Date.now() - started, ...out });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    if (req.method === 'POST' && pathName.startsWith('/legacy/winsoft-write/')) {
      const op = pathName.slice('/legacy/winsoft-write/'.length);
      if (!['tiep-don', 'kham', 'chi-dinh', 'toa', 'thu-tien', 'huy-thu', 'duyet-toa', 'huy-duyet-toa', 'chuyen-kho', 'huy-chuyen-kho', 'nhap-kho', 'nhap-kho-cap-nhat', 'huy-nhap-kho', 'cls-kq', 'huy-cls-kq', 'xn-lay-mau', 'xn-tra-kq', 'xn-huy', 'bv01-luu', 'bv01-huy'].includes(op)) return reply(404, { ok: false, error: `Chưa có nghiệp vụ ghi "${op}"` });
      const body = await readJson(req);
      // Không nhận kết nối từ form: chỉ ghi vào nguồn cấu hình phía server (bản sao / server đã bật)
      const code = String(body.cskcbCode || '').trim();
      const built = buildConfig({ cskcbCode: code }, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const isCopy = isCopyHost(code, built.meta.host, built.meta.port);
      const mode = body.mode === 'rollback' ? 'rollback' : 'commit';
      const r = await runWrite({
        code,
        isCopy,
        by: caller.email || '?',
        op,
        mode,
        connect: () => new sql.ConnectionPool(writeConfig(built.config)).connect(),
        fn: (ctx) => {
          const employeeCode = (caller.winsoftEmployee || {})[code] || (AUTH_OPTIONAL ? body.employeeCode : undefined);
          if (op === 'kham') return khamLuu(ctx, body, { employeeCode });
          if (op === 'chi-dinh') return chiDinhLuu(ctx, body, { employeeCode });
          if (op === 'toa') return toaLuu(ctx, body, { employeeCode });
          if (op === 'thu-tien') return thuTien(ctx, body, { employeeCode });
          if (op === 'huy-thu') return huyThu(ctx, body, { employeeCode });
          if (op === 'duyet-toa') return duyetToa(ctx, body, { employeeCode });
          if (op === 'huy-duyet-toa') return huyDuyetToa(ctx, body, { employeeCode });
          if (op === 'chuyen-kho') return chuyenKho(ctx, body, { employeeCode });
          if (op === 'huy-chuyen-kho') return huyChuyenKho(ctx, body, { employeeCode });
          if (op === 'nhap-kho') return nhapKhoLuu(ctx, body, { employeeCode });
          if (op === 'nhap-kho-cap-nhat') return nhapKhoCapNhat(ctx, body, { employeeCode });
          if (op === 'huy-nhap-kho') return nhapKhoHuy(ctx, body, { employeeCode });
          if (op === 'cls-kq') return clsLuu(ctx, body, { employeeCode });
          if (op === 'huy-cls-kq') return clsHuy(ctx, body, { employeeCode });
          if (op === 'xn-lay-mau') return xnLayMau(ctx, body, { employeeCode });
          if (op === 'xn-tra-kq') return xnTraKq(ctx, body, { employeeCode });
          if (op === 'xn-huy') return xnHuy(ctx, body, { employeeCode });
          if (op === 'bv01-luu') return bv01Luu(ctx, body, { employeeCode });
          if (op === 'bv01-huy') return bv01Huy(ctx, body, { employeeCode });
          return tiepDon(ctx, body, { kcbbdCode: code, employeeCode });
        },
      });
      console.log(`[winsoft-write] ${op} site=${code} src=${isCopy ? 'copy' : 'live'} mode=${mode} ok=${r.ok} by=${caller.email || '?'}${r.ok ? '' : ` err=${r.error}`}`);
      return reply(r.ok ? 200 : r.status || 400, r);
    }

    /** Thiết lập kết nối › DB HSBA điện tử + lịch đồng bộ WinSoft → HSBA ĐT (theo cơ sở người gọi). */
    if (pathName.startsWith('/legacy/emr-target')) {
      const mySites = caller.siteWide || caller.admin ? SITES : SITES.filter((c) => (caller.sites || []).includes(c));
      if (req.method === 'GET' && pathName === '/legacy/emr-target') {
        const pub = publicEmrConfig(loadEmrConfig(), mySites);
        for (const c of mySites) pub.schedule[c].running = runningSites.has(c);
        return reply(200, { ok: true, canEditTarget: !!caller.admin, ...pub });
      }
      if (req.method !== 'POST') return reply(405, { ok: false, error: 'method' });
      const body = await readJson(req);
      if (pathName === '/legacy/emr-target' || pathName === '/legacy/emr-target/test') {
        if (!caller.admin) return reply(403, { ok: false, error: 'Chỉ quản trị dự án được đổi / kiểm tra DB HSBA điện tử' });
        if (pathName === '/legacy/emr-target') {
          const r = saveTarget(body, caller.email);
          if (r.error) return reply(400, { ok: false, error: r.error });
          console.log(`[emr-target] đổi DB HSBA ĐT mode=${body.mode === 'remote' ? 'remote' : 'local'} by=${caller.email || '?'}`);
          return reply(200, { ok: true });
        }
        // Kiểm tra: form chưa lưu (có nhập) hoặc cấu hình đã lưu
        try {
          const saved = loadEmrConfig();
          let cfg = saved;
          if (body.mode) {
            const v = validateTarget(body, saved.target);
            if (v.error) return reply(400, { ok: false, error: v.error });
            cfg = { ...saved, target: v.target };
          }
          return reply(200, await testEmrTarget(adminMedplum, mySites, cfg));
        } catch (err) {
          return reply(200, { ok: false, error: err.message || String(err) });
        }
      }
      const code = String(body.cskcbCode || '').trim();
      if (!mySites.includes(code)) return reply(403, { ok: false, error: `Không có quyền với cơ sở ${code || '?'}` });
      if (pathName === '/legacy/emr-target/schedule') {
        const r = saveSchedule(code, body, caller.email);
        if (r.error) return reply(400, { ok: false, error: r.error });
        console.log(`[emr-target] lịch đồng bộ ${code} enabled=${!!body.enabled} every=${body.everyMinutes}m back=${body.lookbackDays}d by=${caller.email || '?'}`);
        return reply(200, { ok: true });
      }
      if (pathName === '/legacy/emr-target/run-now') {
        const r = await runScheduledSync(code, 'manual', caller.email, body);
        return reply(r.ok ? 200 : 400, r);
      }
      return reply(404, { ok: false, error: 'not found' });
    }
    if (req.method === 'GET' && pathName.startsWith('/legacy/emr-sync/jobs/')) {
      const j = emrJob(pathName.split('/').pop());
      if (!j) return reply(404, { ok: false, error: 'Không thấy job (gateway đã khởi động lại?)' });
      if (!caller.siteWide && !(caller.sites || []).includes(j.cskcb)) return reply(403, { ok: false, error: 'Không có quyền' });
      return reply(200, { ok: true, job: j });
    }

    /** Đang đọc CSDL WinSoft nào cho cơ sở (hiện trên thanh đầu trang): bản sao máy dev hay server production. */
    if (req.method === 'POST' && pathName === '/legacy/source') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(200, { ok: false, error: built.error });
      const code = built.meta.cskcbCode;
      const copy = Object.values(loadRegistry().servers || {}).find((x) => x.container === built.meta.host);
      // Bản sao restore từ .bak (restore-winsoft.cmd): container winsoft-<mã CSKCB>, cổng máy theo docker-compose.yml
      const restored = !copy && built.meta.host === `winsoft-${code}`;
      const RESTORE_PORT = { 75440: 14340, 75298: 14398, 75461: 14361, 75466: 14366 };
      return reply(200, {
        ok: true,
        cskcbCode: code,
        kind: copy || restored ? 'copy' : 'live',
        host: copy ? `localhost,${copy.hostPort}` : restored ? `localhost,${RESTORE_PORT[code] || 1433}` : built.meta.host,
        database: built.meta.database,
        label: copy?.label || (restored ? `restore .bak · winsoft-${code}` : undefined),
        lastSync: copy?.lastSync ? { at: copy.lastSync.at, ok: copy.lastSync.ok } : undefined,
        chosen: (loadRegistry().active || {})[code] || null,
      });
    }

    /** Dược: danh sách kho như WinSoft frmChonKho (nhóm kho + quyền kho của nhân viên Employee.PermissionRepository). */
    /** Dược: danh mục / thuốc WinSoft để lập phiếu kho HIS mới (chỉ đọc). */
    if (req.method === 'POST' && (pathName === '/legacy/duoc/dm' || pathName === '/legacy/duoc/items')) {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      let pool;
      try {
        pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 30000 }).connect();
        const rows = pathName === '/legacy/duoc/dm' ? await duocDm(pool, String(body.loai || '')) : await duocItems(pool, body.q);
        return reply(200, { ok: true, rows });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      } finally {
        await pool?.close().catch(() => {});
      }
    }

    if (req.method === 'POST' && pathName === '/legacy/duoc/kho-chon') {
      const body = await readJson(req);
      const code = String(body.cskcbCode || caller.sites?.[0] || '').trim();
      const groups = String(body.group || '2')
        .split(',')
        .map((x) => x.trim())
        .filter((x) => /^\w{1,10}$/.test(x));
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      let pool;
      try {
        pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 30000 }).connect();
        const rq = pool.request();
        groups.forEach((g, i) => rq.input(`g${i}`, sql.VarChar(10), g));
        let permFilter = '';
        const emp = caller.winsoftEmployee?.[code];
        if (emp) {
          const e = await pool.request().input('e', sql.VarChar(50), emp).query('SELECT PermissionRepository FROM Employee WHERE EmployeeCode = @e');
          const perms = String(e.recordset?.[0]?.PermissionRepository || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);
          perms.forEach((p, i) => rq.input(`p${i}`, sql.VarChar(50), p));
          permFilter = perms.length ? ` AND RepositoryCode IN (${perms.map((_, i) => `@p${i}`).join(',')})` : ' AND 1 = 0';
        }
        const r = await rq.query(
          `SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SELECT RepositoryCode AS code, RepositoryName AS name, DongY FROM RepositoryCatalog
            WHERE Hide = 0 AND RepositoryGroupCode IN (${groups.map((_, i) => `@g${i}`).join(',') || "''"})${permFilter} ORDER BY RowID`
        );
        return reply(200, { ok: true, kho: r.recordset || [], byPermission: !!emp });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      } finally {
        await pool?.close().catch(() => {});
      }
    }

    /** Quyền menu WinSoft của nhân viên đang đăng nhập (MenuSecurity) → các tab ribbon được thấy (như e.Medical). */
    if (req.method === 'POST' && pathName === '/legacy/menu-quyen') {
      const body = await readJson(req);
      const code = String(body.cskcbCode || caller.sites?.[0] || '').trim();
      const emp = caller.winsoftEmployee?.[code];
      if (!emp) return reply(200, { ok: true, winsoft: false });
      const built = buildConfig(body, caller);
      if (built.error) return reply(200, { ok: false, winsoft: true, error: built.error });
      let pool;
      try {
        pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 30000 }).connect();
        return reply(200, { ok: true, winsoft: true, employeeCode: emp, ...(await winsoftMenuPages(pool, emp)) });
      } catch (err) {
        return reply(200, { ok: false, winsoft: true, error: err.message || String(err) });
      } finally {
        await pool?.close().catch(() => {});
      }
    }

    /** Đối soát tiền BHYT: số WinSoft đã xuất XML 130 theo khoảng ngày (chỉ đọc). */
    if (req.method === 'POST' && pathName === '/legacy/doi-soat/xml130') {
      const body = await readJson(req);
      const iso = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null);
      const from = iso(body.from);
      const to = iso(body.to);
      if (!from || !to || from > to) return reply(400, { ok: false, error: 'Chọn từ ngày – đến ngày hợp lệ' });
      if ((Date.parse(to) - Date.parse(from)) / 86400000 > 31) return reply(400, { ok: false, error: 'Tối đa 31 ngày mỗi lần' });
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      let pool;
      try {
        pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 300000 }).connect();
        const r = await xml130Range(pool, { from, to });
        if (r.error) return reply(400, { ok: false, error: r.error });
        console.log(`[doi-soat] xml130 site=${built.meta.cskcbCode} ${from}→${to} n=${r.hoSo.length} user=${caller.email || '?'}`);
        return reply(200, { ok: true, ...r });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      } finally {
        await pool?.close().catch(() => {});
      }
    }

    /** Mẫu in WinSoft (rpt_*) dạng bố cục JSON — không truy cập CSDL. */
    if (req.method === 'GET' && pathName === '/legacy/print-layout/list') {
      const u = new URL(req.url || '/', 'http://x');
      return reply(200, { ok: true, layouts: printLayoutList(u.searchParams.get('form') || undefined) });
    }
    if (req.method === 'GET' && pathName.startsWith('/legacy/print-layout/')) {
      const l = printLayout(decodeURIComponent(pathName.slice('/legacy/print-layout/'.length)));
      return l ? reply(200, { ok: true, layout: l }) : reply(404, { ok: false, error: 'Không có mẫu in này' });
    }

    /** Báo cáo WinSoft theo form (dược, viện phí, thống kê…) — không ghi CSDL WinSoft (xem winsoft-report.mjs). */
    if (pathName.startsWith('/legacy/report/')) {
      const url0 = new URL(req.url || '/', 'http://x');
      if (req.method === 'GET' && pathName === '/legacy/report/catalog') {
        return reply(200, { ok: true, forms: reportCatalog(url0.searchParams.get('group') || undefined) });
      }
      if (req.method !== 'POST') return reply(405, { ok: false, error: 'POST' });
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const cacheKey = `${built.meta.host}|${built.meta.database}`;
      let pool;
      try {
        pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 300000 }).connect();
        if (pathName === '/legacy/report/params') {
          const r = await reportParams(pool, body.form, body.index, cacheKey);
          return reply(r.error ? 400 : 200, { ok: !r.error, ...r });
        }
        if (pathName === '/legacy/report/run') {
          const r = await runReport(pool, body.form, body.index, body.values || {}, cacheKey);
          console.log(`[report] ${body.form}#${body.index} site=${built.meta.cskcbCode} user=${caller.email || '?'} ${r.error ? 'LỖI ' + r.error.slice(0, 120) : r.total + ' dòng ' + r.ms + 'ms'}`);
          return reply(r.error ? 400 : 200, { ok: !r.error, ...r });
        }
        if (pathName === '/legacy/report/lookups') return reply(200, { ok: true, ...(await reportLookups(pool)) });
        if (pathName === '/legacy/report/items') return reply(200, { ok: true, items: await searchItems(pool, body.q) });
        if (pathName === '/legacy/report/ton-kho') return reply(200, { ok: true, ...(await tonKho(pool, body)) });
        return reply(404, { ok: false, error: 'Không có' });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      } finally {
        await pool?.close().catch(() => {});
      }
    }

    /** Liên thông KSK lên Trục dữ liệu sức khỏe BYT (QĐ 1551 + 2062) — đọc WinSoft chỉ SELECT; mặc định chạy thử. */
    if (pathName.startsWith('/legacy/ksk-lt/')) {
      const url0 = new URL(req.url || '/', 'http://x');
      const body = req.method === 'POST' ? await readJson(req) : {};
      const code = String(body.cskcbCode || url0.searchParams.get('cskcbCode') || caller.sites?.[0] || '').trim();
      if (!code) return reply(400, { ok: false, error: 'Thiếu mã CSKCB' });
      if (!caller.siteWide && !(caller.sites || []).includes(code)) return reply(403, { ok: false, error: `Không có quyền với cơ sở ${code}` });
      if (req.method === 'GET' && pathName === '/legacy/ksk-lt/status') return reply(200, { ok: true, ...kskStatus(code) });
      const iso = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null);
      const from = iso(body.from);
      const to = iso(body.to);
      if (!from || !to || from > to) return reply(400, { ok: false, error: 'Chọn từ ngày – đến ngày hợp lệ' });
      if ((Date.parse(to) - Date.parse(from)) / 86400000 > 93) return reply(400, { ok: false, error: 'Tối đa 3 tháng mỗi lần' });
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { ok: false, error: built.error });
      const SENT_SYS = `https://viethuong.vn/fhir/sid/ksk-byt-${code}`;
      let pool;
      try {
        pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 180000 }).connect();
        const cfg = kskConfig(code);
        const kskDb = await findKskDb(pool, cfg.kskDb);
        if (!kskDb) return reply(400, { ok: false, error: 'Không thấy CSDL kết quả KSK (bảng health_MedicalRecordOutput_KSK, thường là winsoftBase) trên server này. Nếu dùng bản sao máy dev: sync thêm CSDL winsoftBase.' });
        const data = await readKsk(pool, { from, to, kskDb, receiveIds: pathName.endsWith('/push') ? body.receiveIds : undefined });
        const built2 = data.base.map((row) => ({ row, ...buildKskRecord(code, cfg, data, row) }));
        const { medplum } = await adminMedplum();
        const org = await medplum.searchOne('Organization', { identifier: `https://viethuong.vn/fhir/sid/ma-cskcb|${code}` });
        const sentMap = new Map();
        if (built2.length) {
          for (let i = 0; i < built2.length; i += 100) {
            const part = built2.slice(i, i + 100).map((b) => `${SENT_SYS}|${b.row.PatientReceiveID}`);
            const list = await medplum.searchResources('Communication', { identifier: part.join(','), _count: '200' }).catch(() => []);
            for (const c of list) {
              const v = c.identifier?.find((x) => x.system === SENT_SYS)?.value;
              if (v) sentMap.set(v, { status: c.status, at: c.sent, note: c.note?.[0]?.text });
            }
          }
        }
        if (pathName === '/legacy/ksk-lt/list') {
          return reply(200, {
            ok: true,
            kskDb,
            warnings: data.warnings,
            rows: built2.map((b) => ({
              receiveId: String(b.row.PatientReceiveID),
              hoTen: b.record.HO_TEN || '',
              ngaySinh: b.record.NGAY_SINH || '',
              cccd: b.record.SO_CCCD || '',
              ngayKham: b.record.NGAY_VAO || '',
              nhom: b.group,
              tuoi: b.tuoi,
              phanLoai: b.record.PHAN_LOAI_SK ?? null,
              soCls: (b.record.CHI_TIET_CLS || []).length,
              bacSi: b.doctor,
              missing: b.missing,
              sent: sentMap.get(String(b.row.PatientReceiveID)) || null,
            })),
          });
        }
        if (pathName === '/legacy/ksk-lt/push') {
          const want = new Set((body.receiveIds || []).map(String));
          const items = built2
            .filter((b) => want.has(String(b.row.PatientReceiveID)) && !b.missing.length)
            .map((b) => ({ receiveId: String(b.row.PatientReceiveID), record: b.record }));
          if (!items.length) return reply(400, { ok: false, error: 'Không có hồ sơ đủ dữ liệu để gửi' });
          const r = await kskPush(code, items, { confirm: !!body.confirm });
          if (!r.dryRun && org?.id) {
            for (const x of r.results || []) {
              await medplum
                .upsertResource(
                  {
                    resourceType: 'Communication',
                    identifier: [{ system: SENT_SYS, value: x.receiveId }],
                    status: x.ok ? 'completed' : 'stopped',
                    category: [{ text: 'Liên thông KSK — Trục dữ liệu BYT' }],
                    sent: new Date().toISOString(),
                    note: [{ text: [x.resCode, x.resMsg, x.txnId && `txn ${x.txnId}`, x.error].filter(Boolean).join(' · ') }],
                    meta: { accounts: [{ reference: `Organization/${org.id}` }] },
                  },
                  { identifier: `${SENT_SYS}|${x.receiveId}` }
                )
                .catch((e) => console.log(`[ksk-lt] ghi trạng thái lỗi ${x.receiveId}: ${e.message}`));
            }
            console.log(`[ksk-lt] gửi site=${code} n=${items.length} ok=${(r.results || []).filter((x) => x.ok).length} by=${caller.email || '?'}`);
          }
          return reply(200, { ok: !r.error, ...r });
        }
        return reply(404, { ok: false, error: 'Không có' });
      } catch (err) {
        return reply(502, { ok: false, error: err.message || String(err) });
      } finally {
        await pool?.close().catch(() => {});
      }
    }

    /** Ký số XML BHYT + cổng giám định (mặc định chỉ thử, không gửi — xem cong-bhxh.mjs). */
    if (pathName.startsWith('/legacy/bhyt/ky-so') || pathName.startsWith('/legacy/bhyt/cong/')) {
      const url0 = new URL(req.url || '/', 'http://x');
      const body = req.method === 'POST' ? await readJson(req) : {};
      const code = String(body.cskcbCode || url0.searchParams.get('cskcbCode') || caller.sites?.[0] || '').trim();
      if (!code) return reply(400, { ok: false, error: 'Thiếu mã CSKCB' });
      if (!caller.siteWide && !(caller.sites || []).includes(code)) {
        return reply(403, { ok: false, error: `Không có quyền ký / gửi hồ sơ của cơ sở ${code}` });
      }
      try {
        if (req.method === 'GET' && pathName === '/legacy/bhyt/ky-so/status') {
          return reply(200, { ok: true, ...signerStatus(code) });
        }
        if (req.method === 'POST' && pathName === '/legacy/bhyt/ky-so') {
          const r = signForSite(code, String(body.xml || ''));
          if (r.error) return reply(400, { ok: false, error: r.error });
          console.log(`[bhyt] ký số user=${caller.email || '?'} site=${code} bytes=${r.xml.length}`);
          return reply(200, { ok: true, ...r });
        }
        if (req.method === 'POST' && pathName.startsWith('/legacy/bhyt/cong/')) {
          const op = pathName.slice('/legacy/bhyt/cong/'.length);
          const r = await congCall(code, op, body);
          if (r.error) return reply(400, { ok: false, error: r.error });
          console.log(`[bhyt] cổng ${op} user=${caller.email || '?'} site=${code} ${r.dryRun ? 'DRY-RUN' : `maKetQua=${r.maKetQua} maGiaoDich=${r.maGiaoDich || ''}`}`);
          return reply(200, { ok: r.ok !== false, ...r });
        }
        return reply(404, { error: 'not found' });
      } catch (err) {
        console.warn(`[bhyt] ký số / cổng lỗi: ${err.message}`);
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    /** Báo cáo BHYT 19/20/21/79a/80a — SP WinSoft (whitelist, chỉ đọc). */
    if (req.method === 'POST' && pathName === '/legacy/bhyt/report') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => bhytReport(pool, body));
        if (result.error) return reply(400, { ok: false, error: result.error });
        console.log(`[legacy] bhyt-report ${result.sp} ok user=${caller.email || '?'} site=${built.meta?.cskcbCode} rows=${result.rows.length} ms=${Date.now() - started}`);
        return reply(200, { ok: true, ms: Date.now() - started, ...result });
      } catch (err) {
        console.warn(`[legacy] bhyt-report fail: ${err.message}`);
        return reply(502, { ok: false, error: err.message || String(err), ms: Date.now() - started });
      }
    }

    /** BHYT Kiểm duyệt BV01 — hồ sơ XML 130 WinSoft (p_130_xml1…15, chỉ đọc). */
    if (req.method === 'POST' && pathName === '/legacy/bv01/xml130') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => bv01Xml130(pool, { maLk: body.maLk, date: body.date }));
        if (result.error) return reply(400, { ok: false, error: result.error });
        console.log(`[legacy] bv01-xml130 ok user=${caller.email || '?'} site=${built.meta?.cskcbCode} tables=${Object.keys(result.tables).length} ms=${Date.now() - started}`);
        return reply(200, { ok: true, ms: Date.now() - started, ...result });
      } catch (err) {
        console.warn(`[legacy] bv01-xml130 fail: ${err.message}`);
        return reply(502, { ok: false, error: err.message || String(err), ms: Date.now() - started });
      }
    }

    /** L1 — BHYT Kiểm duyệt BV01 chi tiết. */
    if (req.method === 'POST' && pathName === '/legacy/bv01/detail') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          bv01Detail(pool, body.patientReceiveId)
        );
        if (result.error) return reply(400, { ok: false, error: result.error });
        console.log(
          `[legacy] bv01-detail ok user=${caller.email || '?'} id=${body.patientReceiveId} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] bv01-detail fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — tra cứu Patients (tên / mã / CCCD / SĐT). */
    if (req.method === 'POST' && pathName === '/legacy/patients/search') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => searchPatients(pool, body.q));
        if (result.error) return reply(400, { ok: false, error: result.error });
        console.log(
          `[legacy] patients-search ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] patients-search fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    /** L1 — lịch sử tiếp nhận theo PatientCode. */
    if (req.method === 'POST' && pathName === '/legacy/patients/receives') {
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          patientReceives(pool, body.patientCode)
        );
        if (result.error) return reply(400, { ok: false, error: result.error });
        console.log(
          `[legacy] patients-receives ok user=${caller.email || '?'} rows=${result.rows?.length ?? 0} ms=${Date.now() - started}`
        );
        return reply(200, {
          ok: true,
          ms: Date.now() - started,
          meta: built.meta,
          ...result,
        });
      } catch (err) {
        console.warn(`[legacy] patients-receives fail: ${err.message}`);
        return reply(502, {
          ok: false,
          error: err.message || String(err),
          ms: Date.now() - started,
          meta: built.meta,
        });
      }
    }

    // ---------- Danh mục BHYT WinSoft (nhập vào HIS mới) — chỉ đọc ----------
    if (req.method === 'POST' && pathName.startsWith('/legacy/catalog/')) {
      const name = pathName.slice('/legacy/catalog/'.length);
      const fn = { 'bhyt-services': bhytServices, 'bhyt-items': bhytItems, 'bhyt-ref': bhytRefCatalogs }[name];
      if (!fn) return reply(404, { error: 'not found' });
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, (pool) => fn(pool));
        console.log(`[legacy] catalog/${name} ok user=${caller.email || '?'} site=${built.meta?.cskcbCode} rows=${result.rows?.length ?? '-'} ms=${Date.now() - started}`);
        return reply(200, { ok: true, ms: Date.now() - started, ...result });
      } catch (err) {
        console.warn(`[legacy] catalog/${name} fail: ${err.message}`);
        return reply(502, { ok: false, error: err.message || String(err) });
      }
    }

    // ---------- HSBA (frmHis_HSBA_TraCuu / frmHis_HSBA_HoSo) — chỉ đọc ----------
    if (req.method === 'POST' && pathName.startsWith('/legacy/hsba/')) {
      const op = pathName.slice('/legacy/hsba/'.length);
      const body = await readJson(req);
      const built = buildConfig(body, caller);
      if (built.error) return reply(built.status || 400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) => {
          if (op === 'search') return hsbaSearch(pool, body.filters || {});
          if (op === 'catalogs') return hsbaCatalogs(pool);
          return hsbaOp(pool, op, body);
        });
        if (result.error) return reply(400, { ok: false, error: result.error });
        console.log(
          `[legacy] hsba/${op} ok user=${caller.email || '?'} site=${built.meta?.cskcbCode} rows=${result.rows?.length ?? '-'} ms=${Date.now() - started}`
        );
        return reply(200, { ok: true, ms: Date.now() - started, ...result });
      } catch (err) {
        console.warn(`[legacy] hsba/${op} fail: ${err.message}`);
        return reply(502, { ok: false, error: err.message || String(err), ms: Date.now() - started });
      }
    }

    return reply(404, { error: 'not found' });
  } catch (err) {
    console.error(err);
    return reply(500, { error: err.message || String(err) });
  }
});

/**
 * Đồng bộ WinSoft → DB HSBA ĐT cho 1 cơ sở theo lịch (hoặc "Chạy ngay").
 * Nguồn WinSoft = cấu hình phía server (bản sao dev / .env) — kết nối chỉ lưu trên trình duyệt không dùng được ở đây.
 */
const runningSites = new Set();
async function runScheduledSync(code, trigger, by, opts = {}) {
  if (runningSites.has(code)) return { ok: false, error: `Cơ sở ${code} đang đồng bộ — chờ lần này xong` };
  const cfg = loadEmrConfig();
  const { from, to } = syncWindow(scheduleFor(cfg, code).lookbackDays);
  const at = new Date().toISOString();
  const fail = (error) => {
    recordRun(code, { at, finishedAt: at, status: 'failed', errors: [error], counts: {}, from, to, trigger });
    return { ok: false, error };
  };
  const built = sqlConfigForCskcb(code);
  if (built.error) return fail(built.error);
  runningSites.add(code);
  try {
    const { medplum, label } = await emrMedplum(adminMedplum, cfg);
    const pool = await new sql.ConnectionPool({ ...built.config, requestTimeout: 300000 }).connect();
    const job = startEmrSync({
      cskcb: code,
      pool,
      medplum,
      from,
      to,
      dryRun: !!opts.dryRun,
      by: by || 'lich-dong-bo',
      target: label,
      onDone: (j) => {
        runningSites.delete(code);
        recordRun(code, {
          at,
          finishedAt: j.finishedAt,
          status: j.status,
          jobId: j.id,
          counts: j.counts,
          errors: j.errors.slice(0, 20),
          from,
          to,
          trigger,
          dryRun: j.dryRun,
          target: label,
        });
      },
    });
    recordRun(code, { at, status: 'running', jobId: job.id, counts: {}, errors: [], from, to, trigger, dryRun: job.dryRun, target: label });
    console.log(`[emr-sync] ${trigger} ${job.id} site=${code} ${from}→${to} src=${built.meta.host} dst=${label}`);
    return { ok: true, jobId: job.id, from, to };
  } catch (err) {
    runningSites.delete(code);
    return fail(err.message || String(err));
  }
}

// Lịch đồng bộ: mỗi phút xem cơ sở nào tới hạn (tắt hẳn: EMR_SCHEDULER=0)
if (process.env.EMR_SCHEDULER !== '0') {
  setInterval(() => {
    let due = [];
    try {
      due = dueSites(loadEmrConfig(), Date.now(), runningSites);
    } catch (err) {
      console.warn(`[emr-sync] lịch: ${err.message}`);
    }
    for (const code of due) void runScheduledSync(code, 'schedule');
  }, 60000).unref();
}

server.listen(port, () => {
  void ensureWinsoftStaffPolicyOnStartup();
  console.log(`viethuong-legacy-gateway L1 on :${port} (auth ${AUTH_OPTIONAL ? 'optional' : 'required'})`);
});