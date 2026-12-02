/**
 * Đăng nhập bằng tài khoản Employee WinSoft → phiên Medplum HIS.
 * Xác thực Username/[Password] trên SQL (chỉ đọc), rồi invite/upsert + startLogin.
 */
import { activeCopyForSite, copyStatusForSite, latestCopyForSite } from './winsoft-dev-registry.mjs';
import { createHmac, createHash } from 'node:crypto';
import { ClientStorage, MedplumClient, MemoryStorage } from '@medplum/core';
import sql from 'mssql';

const MEDPLUM_BASE = (process.env.MEDPLUM_BASE_URL || 'http://localhost:8103').replace(/\/$/, '') + '/';
const MA_CSKCB = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const EMP_ID = (cskcb) => `https://viethuong.vn/fhir/sid/ihis-${cskcb}-employee`;
const BRIDGE_SECRET =
  process.env.LEGACY_BRIDGE_SECRET || 'viethuong-dev-bridge-change-me';

const QUERY_TIMEOUT_MS = Number(process.env.LEGACY_QUERY_TIMEOUT_MS || 8000);
const CONNECT_TIMEOUT_MS = Number(process.env.LEGACY_CONNECT_TIMEOUT_MS || 8000);

/** @type {Map<string, { n: number, reset: number }>} */
const rate = new Map();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = Number(process.env.LEGACY_AUTH_RATE_MAX || 20);

export function authRateLimit(ip) {
  const key = ip || 'unknown';
  const now = Date.now();
  let row = rate.get(key);
  if (!row || now > row.reset) {
    row = { n: 0, reset: now + RATE_WINDOW_MS };
    rate.set(key, row);
  }
  row.n += 1;
  return row.n <= RATE_MAX;
}

/**
 * Cấu hình SQL theo CSKCB — mỗi cơ sở dùng biến của CHÍNH cơ sở đó:
 *   LEGACY_<mã CSKCB>_HOST / _PORT / _DATABASE / _USER / _PASSWORD / _ENCRYPT
 *   (Định Quán 75298 nhận thêm tiền tố cũ LEGACY_DQ_*).
 * KHÔNG dùng cấu hình của cơ sở khác (tránh đăng nhập/đọc nhầm CSDL cơ sở khác).
 */
/**
 * Bản sao dev: cơ sở được gán bản sao trên giao diện (Kết nối DB WinSoft → Sync) đọc container
 * `vh-winsoft-<server>`; hoặc cách cũ LEGACY_USE_DEV_COPY=1 + WINSOFT_DEV_SITES → `winsoft-<mã CSKCB>`.
 */
function devCopyValue(code, key, opts = {}) {
  // 1) Bản sao chọn trên giao diện (sync-agent → registry.json): mỗi server nguồn = 1 container riêng
  // Chưa chọn bản sao nhưng cơ sở không có cấu hình server nào (và form không gửi kết nối) → bản sao mới nhất
  const copy = activeCopyForSite(code) || (!opts.noFallback && !hasLiveConfig(code) ? latestCopyForSite(code) : null);
  if (copy) {
    if (key === 'HOST') return copy.container;
    if (key === 'PORT') return '1433';
    if (key === 'USER') return 'sa';
    if (key === 'PASSWORD') return copy.saPassword;
    if (key === 'ENCRYPT') return 'false';
    if (key === 'DATABASE') return copy.database || undefined;
    return undefined;
  }
  // 2) Cách cũ: sync-winsoft.cmd (container winsoft-<mã CSKCB>)
  if (process.env.LEGACY_USE_DEV_COPY !== '1') return undefined;
  const sites = String(process.env.WINSOFT_DEV_SITES || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  if (!sites.includes(code)) return undefined;
  if (key === 'HOST') return `winsoft-${code}`;
  if (key === 'PORT') return '1433';
  if (key === 'USER') return 'sa';
  if (key === 'PASSWORD') return process.env.WINSOFT_DEV_SA_PASSWORD || undefined;
  if (key === 'ENCRYPT') return 'false';
  return undefined; // DATABASE: giữ tên DB gốc
}

function hasLiveConfig(code) {
  const prefixes = code === '75298' ? ['LEGACY_75298_', 'LEGACY_DQ_'] : [`LEGACY_${code}_`];
  return prefixes.some((p) => !!process.env[`${p}HOST`]);
}

/** Cơ sở có cấu hình server production trong .env (gateway). */
export function hasLiveServerConfig(cskcbCode) {
  return hasLiveConfig(String(cskcbCode || '').trim());
}

export function isDevCopySite(cskcbCode) {
  return devCopyValue(String(cskcbCode || '').trim(), 'HOST') !== undefined;
}

function envForSite(code, key, opts = {}) {
  const dev = devCopyValue(code, key, opts);
  if (dev !== undefined) return dev;
  const prefixes = code === '75298' ? ['LEGACY_75298_', 'LEGACY_DQ_'] : [`LEGACY_${code}_`];
  for (const p of prefixes) {
    const v = process.env[`${p}${key}`];
    if (v != null && v !== '') return v;
  }
  return undefined;
}

export function sqlConfigForCskcb(cskcbCode, bodyOverride = {}) {
  const code = String(cskcbCode || '').trim();
  // Thứ tự nguồn: (1) bản sao cơ sở đang CHỌN → luôn dùng, bỏ qua kết nối gửi từ form;
  // (2) form gửi kết nối server (production) → dùng nó, không tự chuyển sang bản sao;
  // (3) cấu hình server trong .env; (4) bản sao mới nhất đã sync của cơ sở (máy dev).
  const explicitCopy = !!activeCopyForSite(code);
  if (explicitCopy) bodyOverride = {};
  const o = { noFallback: !explicitCopy && !!String(bodyOverride.host || '').trim() };
  const envHost = envForSite(code, 'HOST', o) || '';
  const envDatabase = envForSite(code, 'DATABASE', o) || 'iHIS_VietHuong';
  const envUser = envForSite(code, 'USER', o) || '';
  const envPassword = envForSite(code, 'PASSWORD', o) || '';
  const envPort = Number(envForSite(code, 'PORT', o) || 1433) || 1433;

  const host = String(bodyOverride.host || envHost || '').trim();
  const database = String(bodyOverride.database || envDatabase || 'iHIS_VietHuong').trim();
  const user = String(bodyOverride.user || envUser || '').trim();
  // Form luôn gửi port (vd 1433) — chỉ ghi đè env khi khác mặc định hoặc không có env
  const bodyPort = bodyOverride.port != null ? Number(bodyOverride.port) : NaN;
  const port =
    Number.isFinite(bodyPort) && bodyPort > 0 && (bodyPort !== 1433 || !envPort || envPort === 1433)
      ? bodyPort
      : envPort;
  const password =
    bodyOverride.password != null && String(bodyOverride.password) !== ''
      ? String(bodyOverride.password)
      : envPassword;
  const encrypt =
    bodyOverride.encrypt != null
      ? !!bodyOverride.encrypt
      : envForSite(code, 'ENCRYPT', o) === 'true';

  if (!host || !user || !password) {
    return {
      error:
        `Chưa có kết nối CSDL WinSoft cho cơ sở ${code || '?'}. ` +
        `Bản sao trên máy dev: ${copyStatusForSite(code)} ` +
        `→ Cấu hình HT › DB WinSoft: sync / bấm "Dùng bản sao này"; hoặc đăng nhập WinSoft có nhập kết nối SQL; ` +
        `hoặc chạy .\\cau-hinh-winsoft.cmd để lưu kết nối server.`,
    };
  }

  return {
    meta: { host, port, database, user, encrypt, cskcbCode: code },
    config: {
      server: host,
      port,
      database,
      user,
      password,
      options: {
        encrypt,
        trustServerCertificate: true,
        enableArithAbort: true,
        readOnlyIntent: true,
        connectTimeout: CONNECT_TIMEOUT_MS,
        requestTimeout: QUERY_TIMEOUT_MS,
      },
      pool: { max: 1, min: 0, idleTimeoutMillis: 1000 },
    },
  };
}

function splitName(full) {
  const parts = String(full || 'WinSoft User').trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: 'NV' };
  return { firstName: parts.slice(0, -1).join(' '), lastName: parts[parts.length - 1] };
}

export function winsoftEmail(cskcbCode, username) {
  const u = String(username || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '');
  return `${u || 'user'}@ws-${cskcbCode}.viethuong.local`;
}

/** MK Medplum dẫn xuất (≥8) — đổi theo MK WinSoft, không lưu MK gốc. */
export function bridgeMedplumPassword(cskcbCode, username, winsoftPassword) {
  const digest = createHmac('sha256', BRIDGE_SECRET)
    .update(`${cskcbCode}|${String(username).trim().toLowerCase()}|${winsoftPassword}`)
    .digest('base64url');
  return `Ws!${digest.slice(0, 24)}`;
}

/**
 * WinSoft: cột [Password] thường trống; Password_Hash là mã hóa riêng (không phải MD5/SHA thường).
 * Nhiều user mặc định 1111 vẫn còn plaintext ở user khác cùng hash → đối chiếu theo “cohort”.
 */
async function passwordAccepted(pool, row, plain) {
  const p = String(plain ?? '');
  const col = row.Password != null ? String(row.Password) : '';
  const hash = row.Password_Hash != null ? String(row.Password_Hash).trim() : '';
  if (col && col === p) return { ok: true, via: 'password-column' };
  if (hash && hash === p) return { ok: true, via: 'hash-as-plain' };
  if (hash && /^[a-f0-9]{32}$/i.test(hash)) {
    const md5 = createHash('md5').update(p, 'utf8').digest('hex');
    if (md5.toLowerCase() === hash.toLowerCase()) return { ok: true, via: 'md5-hex' };
  }
  if (hash && p) {
    const cohort = await pool
      .request()
      .input('h', sql.NVarChar(200), hash)
      .input('p', sql.VarChar(50), p)
      .query(`
        SELECT TOP 1 Username
        FROM Employee
        WHERE Password_Hash = @h
          AND [Password] IS NOT NULL
          AND LEN(LTRIM(RTRIM([Password]))) > 0
          AND LTRIM(RTRIM([Password])) = LTRIM(RTRIM(@p))
      `);
    if (cohort.recordset?.length) {
      return { ok: true, via: 'hash-cohort-plaintext' };
    }
  }
  return { ok: false };
}

/**
 * @returns {Promise<{ ok: true, employee: object } | { ok: false, error: string }>}
 */
export async function verifyWinsoftEmployee(sqlConfig, username, password) {
  const pool = new sql.ConnectionPool(sqlConfig);
  await pool.connect();
  try {
    const r = await pool
      .request()
      .input('u', sql.NVarChar(50), String(username).trim())
      .query(`
        SELECT TOP 1
          EmployeeCode, EmployeeName, Username, [Password], Password_Hash,
          OffWork, DepartmentCode, EmployeeGroupID
        FROM Employee
        WHERE LTRIM(RTRIM(Username)) = LTRIM(RTRIM(@u))
      `);
    const row = r.recordset?.[0];
    if (!row) return { ok: false, error: 'Không tìm thấy tài khoản trên WinSoft (Employee.Username)' };
    if (row.OffWork === 1 || row.OffWork === true || row.OffWork === '1') {
      return { ok: false, error: 'Tài khoản WinSoft đã nghỉ (OffWork)' };
    }
    const check = await passwordAccepted(pool, row, password);
    if (!check.ok) {
      const hasHash = !!(row.Password_Hash && String(row.Password_Hash).trim());
      const hasPlain = !!(row.Password && String(row.Password).trim());
      // Gợi ý theo dữ liệu thật Định Quán: user MK=123 thường có Password plaintext + Hash null;
      // user có Hash (vd minhtan) thường cùng cohort mặc định 1111.
      let hint = '';
      if (hasHash && !hasPlain) {
        hint =
          ' Tài khoản này chỉ có Password_Hash (cột Password trống). Trên DB Định Quán hash này trùng nhóm MK mặc định 1111 — thử 1111. MK 123 thường nằm ở cột Password plaintext (Hash null), không phải user này.';
      } else if (hasPlain) {
        hint = ' Sai khớp cột Password.';
      }
      return {
        ok: false,
        error: (hasPlain ? 'Sai mật khẩu WinSoft.' : hasHash ? 'Sai mật khẩu WinSoft.' : 'Tài khoản chưa có mật khẩu trên WinSoft.') + hint,
      };
    }
    return {
      ok: true,
      employee: {
        employeeCode: row.EmployeeCode,
        employeeName: row.EmployeeName,
        username: row.Username,
        departmentCode: row.DepartmentCode,
        groupId: row.EmployeeGroupID,
      },
    };
  } finally {
    try {
      await pool.close();
    } catch {
      /* ignore */
    }
  }
}

export async function adminMedplum() {
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  // Node không có localStorage — MemoryStorage giữ PKCE code_verifier giữa startLogin và processCode
  const medplum = new MedplumClient({
    baseUrl: MEDPLUM_BASE,
    storage: new ClientStorage(new MemoryStorage()),
  });
  const login = await medplum.startLogin({ email, password });
  if (!login.code) throw new Error('Admin Medplum login incomplete — kiểm tra MEDPLUM_EMAIL/PASSWORD');
  await medplum.processCode(login.code);
  const projectId = process.env.MEDPLUM_PROJECT_ID || medplum.getProject()?.id;
  if (!projectId) throw new Error('Thiếu MEDPLUM_PROJECT_ID / project trên admin');
  return { medplum, projectId };
}

/** Chọn AccessPolicy cho tài khoản đăng nhập WinSoft. */
async function winsoftStaffPolicy(medplum) {
  const policies = await medplum.searchResources('AccessPolicy', { name: 'VH', _count: 50 });
  return (
    policies.find((p) => /^VH bac-si —/.test(p.name || '')) ||
    policies.find((p) => /^VH tiep-don —/.test(p.name || '')) ||
    policies[0]
  );
}

/**
 * Lúc gateway khởi động: bổ sung quyền cho policy của tài khoản WinSoft (không đợi tới lần đăng nhập kế).
 * Medplum có thể chưa sẵn sàng → thử lại vài lần.
 */
export async function ensureWinsoftStaffPolicyOnStartup(tries = 10) {
  for (let i = 1; i <= tries; i++) {
    try {
      const { medplum } = await adminMedplum();
      const policy = await winsoftStaffPolicy(medplum);
      if (!policy?.id) {
        console.warn('[winsoft-auth] chưa có AccessPolicy VH (seed:orgs)');
        return;
      }
      await ensureWinsoftStaffResources(medplum, policy);
      console.log(`[winsoft-auth] AccessPolicy "${policy.name}" có: ${(policy.resource || []).map((r) => r.resourceType).join(', ')}`);
      return;
    } catch (err) {
      if (i === tries) console.warn(`[winsoft-auth] không kiểm tra được AccessPolicy: ${err.message}`);
      await new Promise((r) => setTimeout(r, 6000));
    }
  }
}

async function resolveOrgAndPolicy(medplum, cskcbCode) {
  const org = await medplum.searchOne('Organization', {
    identifier: `${MA_CSKCB}|${cskcbCode}`,
  });
  if (!org?.id) {
    throw new Error(`Chưa có Organization CSKCB ${cskcbCode} — chạy npm run seed:orgs`);
  }
  const policy = await winsoftStaffPolicy(medplum);
  if (!policy?.id) throw new Error('Chưa có AccessPolicy VH — chạy npm run seed:orgs');
  await ensureWinsoftStaffResources(medplum, policy);
  return { org, policy };
}

/**
 * Tài khoản WinSoft dùng chung 1 AccessPolicy (phân quyền chi tiết vẫn theo nhóm nhân viên WinSoft).
 * Bổ sung các loại tài nguyên luồng KCB/BHYT cần (danh mục giá BHYT, thẻ, kiểm tra thẻ, hồ sơ BV01, thu ngân)
 * nếu policy tạo từ seed cũ còn thiếu — không cần chạy lại seed:orgs. Chỉ thêm, không bớt quyền.
 */
const WINSOFT_STAFF_TYPES = [
  'Coverage',
  'CoverageEligibilityRequest',
  'CoverageEligibilityResponse',
  'ChargeItem',
  'ChargeItemDefinition',
  'Claim',
  'ClaimResponse',
  'Invoice',
  'Account',
  'ServiceRequest',
  'MedicationRequest',
  // Bệnh án điện tử: tài liệu đã ký + dấu vết chữ ký
  'DocumentReference',
  'Provenance',
  'DiagnosticReport',
  'Observation',
  'Condition',
];
async function ensureWinsoftStaffResources(medplum, policy) {
  const have = new Set((policy.resource || []).map((r) => r.resourceType));
  if (have.has('Resource')) return;
  const missing = WINSOFT_STAFF_TYPES.filter((t) => !have.has(t));
  if (!missing.length) return;
  try {
    const updated = await medplum.updateResource({
      ...policy,
      resource: [...(policy.resource || []), ...missing.map((t) => ({ resourceType: t, criteria: `${t}?_compartment=%organization` }))],
    });
    policy.resource = updated.resource;
    console.log(`[winsoft-auth] AccessPolicy ${policy.name}: thêm ${missing.join(', ')}`);
  } catch (err) {
    console.warn(`[winsoft-auth] không cập nhật được AccessPolicy: ${err.message}`);
  }
}

/**
 * Xác thực WinSoft → đảm bảo user Medplum → trả authorization code cho HIS.
 */
export async function winsoftLoginToMedplum({ cskcbCode, username, password, sqlBody }) {
  const built = sqlConfigForCskcb(cskcbCode, sqlBody || {});
  if (built.error) return { ok: false, error: built.error };

  const verified = await verifyWinsoftEmployee(built.config, username, password);
  if (!verified.ok) return verified;

  const email = winsoftEmail(cskcbCode, username);
  const medplumPassword = bridgeMedplumPassword(cskcbCode, username, password);
  const { firstName, lastName } = splitName(verified.employee.employeeName);

  const { medplum, projectId } = await adminMedplum();
  const { org, policy } = await resolveOrgAndPolicy(medplum, cskcbCode);

  const membership = await medplum.invite(projectId, {
    resourceType: 'Practitioner',
    firstName,
    lastName,
    email,
    password: medplumPassword,
    sendEmail: false,
    scope: 'project',
    upsert: true,
    membership: {
      access: [
        {
          policy: {
            reference: `AccessPolicy/${policy.id}`,
            display: policy.name,
          },
          parameter: [
            {
              name: 'organization',
              valueReference: {
                reference: `Organization/${org.id}`,
                display: org.name,
              },
            },
          ],
        },
      ],
    },
  });

  // Gắn identifier Employee (best-effort)
  try {
    const pracId = membership?.profile?.reference?.split('/')?.[1];
    if (pracId) {
      const prac = await medplum.readResource('Practitioner', pracId);
      const sys = EMP_ID(cskcbCode);
      const ids = [...(prac.identifier || []).filter((i) => i.system !== sys)];
      ids.push({ system: sys, value: String(verified.employee.employeeCode || username) });
      await medplum.updateResource({ ...prac, identifier: ids });
    }
  } catch {
    /* ignore identifier stamp */
  }

  // Đăng nhập user trên CÙNG MedplumClient rồi processCode tại đây.
  // Không trả `code` sang browser — PKCE code_verifier chỉ có trên client này
  // (trả code → HIS processCode sẽ lỗi "Missing code verifier").
  const userLogin = await medplum.startLogin({
    email,
    password: medplumPassword,
    projectId,
  });
  if (!userLogin.code) {
    return {
      ok: false,
      error: 'WinSoft OK nhưng Medplum không cấp code — kiểm tra invite/AccessPolicy',
      detail: userLogin,
    };
  }

  await medplum.processCode(userLogin.code);
  const active = medplum.getActiveLogin();
  if (!active?.accessToken) {
    return { ok: false, error: 'Medplum processCode không tạo được accessToken' };
  }

  return {
    ok: true,
    login: {
      accessToken: active.accessToken,
      refreshToken: active.refreshToken,
      project: active.project,
      profile: active.profile,
    },
    email,
    cskcbCode,
    employee: verified.employee,
    meta: built.meta,
  };
}

export function winsoftAuthConfigured(cskcbCode) {
  const built = sqlConfigForCskcb(cskcbCode, {});
  return !built.error;
}
