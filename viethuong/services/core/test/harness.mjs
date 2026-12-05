/**
 * Khung kiểm thử core trên PostgreSQL thật qua HTTP.
 *
 * - CSDL: TEST_DATABASE_URL (PostgreSQL bất kỳ, sẽ tạo DB tạm `vh_core_test_<pid>` rồi xóa),
 *   hoặc nếu không có thì dùng gói `embedded-postgres` (đường dẫn node_modules ở EMBEDDED_PG_DIR).
 * - Medplum giả lập /auth/me để kiểm tra giới hạn theo cơ sở: token "admin" (toàn hệ thống),
 *   "tp" (chỉ 75440 Tân Phú), "dq" (chỉ 75298 Định Quán).
 * - Chạy migrate.mjs + server.mjs thật của core (không mock SQL).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CORE_DIR = path.join(__dirname, '..');

export const ORG = {
  '75440': '11111111-1111-4111-8111-111111111111',
  '75298': '22222222-2222-4222-8222-222222222222',
};

function memberships(token) {
  if (token === 'admin') return { admin: true, access: [], profile: { reference: 'Practitioner/admin' } };
  const code = token === 'tp' ? '75440' : token === 'dq' ? '75298' : null;
  if (!code) return null;
  return {
    admin: false,
    profile: { reference: `Practitioner/${token}` },
    access: [{ policy: { reference: 'AccessPolicy/x' }, parameter: [{ name: 'organization', valueReference: { reference: `Organization/${ORG[code]}` } }] }],
  };
}

async function freePort() {
  return new Promise((resolve) => {
    const s = http.createServer();
    s.listen(0, () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
}

async function startPg() {
  if (process.env.TEST_DATABASE_URL) {
    const admin = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
    await admin.connect();
    const db = `vh_core_test_${process.pid}`;
    await admin.query(`DROP DATABASE IF EXISTS ${db}`);
    await admin.query(`CREATE DATABASE ${db}`);
    await admin.end();
    const u = new URL(process.env.TEST_DATABASE_URL);
    u.pathname = `/${db}`;
    return {
      url: u.toString(),
      stop: async () => {
        const a = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
        await a.connect();
        await a.query(`DROP DATABASE IF EXISTS ${db} WITH (FORCE)`);
        await a.end();
      },
    };
  }
  const dir = process.env.EMBEDDED_PG_DIR;
  if (!dir) throw new Error('Đặt TEST_DATABASE_URL (PostgreSQL thật) hoặc EMBEDDED_PG_DIR (thư mục có node_modules/embedded-postgres)');
  const mod = await import(pathToFileURL(path.join(dir, 'node_modules/embedded-postgres/dist/index.js')).href);
  const EmbeddedPostgres = mod.default;
  const port = await freePort();
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vhpg-'));
  const epg = new EmbeddedPostgres({ databaseDir: dataDir, user: 'viethuong', password: 'viethuong', port, persistent: false, initdbFlags: ['--encoding=UTF8', '--locale=C'], onLog: () => {} });
  await epg.initialise();
  await epg.start();
  await epg.createDatabase('viethuong_core');
  return {
    url: `postgres://viethuong:viethuong@localhost:${port}/viethuong_core`,
    stop: async () => {
      await epg.stop();
      fs.rmSync(dataDir, { recursive: true, force: true });
    },
  };
}

function run(cmd, args, env) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd: CORE_DIR, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('exit', (code) => (code === 0 ? resolve(out) : reject(new Error(`${args.join(' ')} → ${code}\n${out}`))));
  });
}

export async function startCore() {
  const db = await startPg();
  await run(process.execPath, ['src/migrate.mjs'], { DATABASE_URL: db.url });
  // Chạy migrate lần 2 để chắc chắn idempotent (server khởi động lại nhiều lần)
  await run(process.execPath, ['src/migrate.mjs'], { DATABASE_URL: db.url });
  const pool = new pg.Pool({ connectionString: db.url, max: 3 });
  for (const [code, org] of Object.entries(ORG)) await pool.query('UPDATE site SET fhir_org_id = $2 WHERE cskcb_code = $1', [code, org]);

  const medplum = http.createServer((req, res) => {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    const m = memberships(token);
    if (!m || req.url !== '/auth/me') {
      res.writeHead(401);
      return res.end('{}');
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ membership: m, profile: { reference: m.profile.reference } }));
  });
  const mport = await freePort();
  await new Promise((r) => medplum.listen(mport, r));

  const port = await freePort();
  let log = '';
  const core = spawn(process.execPath, ['src/server.mjs'], {
    cwd: CORE_DIR,
    env: { ...process.env, PORT: String(port), DATABASE_URL: db.url, MEDPLUM_BASE_URL: `http://localhost:${mport}`, CORE_AUTH_OPTIONAL: '' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  core.stdout.on('data', (d) => (log += d));
  core.stderr.on('data', (d) => (log += d));
  const base = `http://localhost:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(`${base}/health`)).ok) break;
    } catch {
      /* chờ */
    }
    await new Promise((r) => setTimeout(r, 100));
  }

  async function api(token, method, p, body) {
    const res = await fetch(base + p, {
      method,
      headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    return { status: res.status, body: json, headers: res.headers };
  }

  return {
    base,
    pool,
    api,
    log: () => log,
    stop: async () => {
      core.kill();
      medplum.close();
      await pool.end();
      await db.stop();
    },
  };
}

/** Bộ kiểm tra nhỏ: ghi kết quả, đếm lỗi. */
export function tester(name) {
  let pass = 0;
  let fail = 0;
  const t = (label, cond, extra) => {
    if (cond) pass++;
    else fail++;
    console.log(`${cond ? '  ✓' : '  ✗'} ${label}${!cond && extra !== undefined ? ` — ${typeof extra === 'string' ? extra : JSON.stringify(extra).slice(0, 400)}` : ''}`);
  };
  t.done = () => {
    console.log(`${name}: ${pass} đạt, ${fail} lỗi`);
    return fail;
  };
  return t;
}
