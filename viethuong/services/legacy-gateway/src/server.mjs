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
} from './winsoft-auth.mjs';
import {
  bv01Detail,
  bv01List,
  deptStatsToday,
  listDepartments,
  listEmployees,
  patientReceives,
  queueToday,
  searchPatients,
} from './winsoft-data.mjs';

const port = Number(process.env.PORT || 4110);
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

function corsHeaders(req) {
  const origin = req.headers.origin || '';
  const allow =
    CORS_ORIGINS.includes('*') || CORS_ORIGINS.includes(origin)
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
  const caller = {
    at: Date.now(),
    ok: true,
    email,
    admin: !!membership.admin,
  };
  tokenCache.set(token, caller);
  return caller;
}

function envDefaults() {
  return {
    host: process.env.LEGACY_DQ_HOST || '',
    port: Number(process.env.LEGACY_DQ_PORT || 1433),
    database: process.env.LEGACY_DQ_DATABASE || 'iHIS_VietHuong',
    user: process.env.LEGACY_DQ_USER || '',
    password: process.env.LEGACY_DQ_PASSWORD || '',
    encrypt: process.env.LEGACY_DQ_ENCRYPT === 'true',
    cskcbCode: '75298',
    label: 'Định Quán',
  };
}

function buildConfig(body = {}) {
  const d = envDefaults();
  const host = String(body.host || d.host || '').trim();
  const database = String(body.database || d.database || '').trim();
  const user = String(body.user || d.user || '').trim();
  const password =
    body.password != null && String(body.password) !== '' ? String(body.password) : d.password;
  const bodyPort = body.port != null ? Number(body.port) : NaN;
  // Form hay gửi 1433 — giữ port env Định Quán (vd 52329) nếu body chỉ là mặc định
  const portNum =
    Number.isFinite(bodyPort) && bodyPort > 0 && (bodyPort !== 1433 || !d.port || d.port === 1433)
      ? bodyPort
      : Number(d.port) || 1433;
  const encrypt = body.encrypt != null ? !!body.encrypt : d.encrypt;
  if (!host || !database || !user) {
    return { error: 'Thiếu host / database / user' };
  }
  if (!password) {
    return { error: 'Thiếu mật khẩu (nhập form hoặc LEGACY_DQ_PASSWORD)' };
  }
  return {
    config: {
      server: host,
      port: portNum,
      database,
      user,
      password,
      options: {
        encrypt,
        trustServerCertificate: true,
        enableArithAbort: true,
        /** Chỉ đọc — ApplicationIntent */
        readOnlyIntent: true,
        connectTimeout: CONNECT_TIMEOUT_MS,
        requestTimeout: QUERY_TIMEOUT_MS,
      },
      pool: { max: 1, min: 0, idleTimeoutMillis: 1000 },
    },
    meta: {
      host,
      port: portNum,
      database,
      user,
      encrypt,
      cskcbCode: String(body.cskcbCode || d.cskcbCode),
    },
  };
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
        winsoftLogin: {
          '75298': winsoftAuthConfigured('75298'),
        },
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
      if (!caller) return reply(401, { error: 'Authorization Bearer required' });
      const d = envDefaults();
      return reply(200, {
        host: d.host,
        port: d.port,
        database: d.database,
        user: d.user,
        encrypt: d.encrypt,
        cskcbCode: d.cskcbCode,
        label: d.label,
        hasEnvPassword: !!d.password,
      });
    }

    let caller = await resolveCaller(req);
    if (!caller && AUTH_OPTIONAL) caller = { ok: true, email: 'optional', admin: true };
    if (!caller) return reply(401, { error: 'Authorization Bearer (Medplum) required' });

    if (req.method === 'POST' && pathName === '/legacy/test') {
      const body = await readJson(req);
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
      const started = Date.now();
      try {
        const result = await withPool(built.config, async (pool) =>
          bv01List(pool, { date: body.date, phase: body.phase })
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

    /** L1 — BHYT Kiểm duyệt BV01 chi tiết. */
    if (req.method === 'POST' && pathName === '/legacy/bv01/detail') {
      const body = await readJson(req);
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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
      const built = buildConfig(body);
      if (built.error) return reply(400, { error: built.error });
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

    return reply(404, { error: 'not found' });
  } catch (err) {
    console.error(err);
    return reply(500, { error: err.message || String(err) });
  }
});

server.listen(port, () => {
  console.log(`viethuong-legacy-gateway L1 on :${port} (auth ${AUTH_OPTIONAL ? 'optional' : 'required'})`);
});