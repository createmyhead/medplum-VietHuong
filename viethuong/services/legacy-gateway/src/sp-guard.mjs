/**
 * Kiểm tra stored procedure WinSoft CHỈ ĐỌC trước khi gọi (quy tắc dự án: không bao giờ ghi CSDL WinSoft).
 *
 * Đọc định nghĩa SP (OBJECT_DEFINITION — chỉ đọc catalog), bỏ chú thích / chuỗi, rồi từ chối nếu có:
 *   - INSERT / UPDATE / DELETE / MERGE / TRUNCATE / SELECT … INTO vào bảng thật (chỉ cho #bảng_tạm, @biến_bảng)
 *   - CREATE / ALTER / DROP bảng thật, DDL khác (CREATE PROC/INDEX/VIEW…), GRANT/DENY
 *   - SQL động (EXEC(@x), sp_executesql) — không kiểm được
 *   - Gọi SP khác → kiểm đệ quy (tối đa 4 tầng); SP hệ thống (sp_/xp_) bị từ chối, trừ danh sách an toàn
 * Bảo thủ: không chắc → từ chối (kèm lý do). Kết quả lưu đệm 10 phút theo server/CSDL.
 */
const SAFE_SYSTEM = new Set([]);

/** Bỏ chú thích -- và / * * /, thay chuỗi '...' bằng '' (giữ cấu trúc câu lệnh). */
export function stripSql(text) {
  let out = '';
  let i = 0;
  const t = String(text || '');
  while (i < t.length) {
    const c = t[i];
    const n = t[i + 1];
    if (c === '-' && n === '-') {
      while (i < t.length && t[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && n === '*') {
      let depth = 1;
      i += 2;
      while (i < t.length && depth) {
        if (t[i] === '/' && t[i + 1] === '*') {
          depth++;
          i += 2;
        } else if (t[i] === '*' && t[i + 1] === '/') {
          depth--;
          i += 2;
        } else i++;
      }
      out += ' ';
      continue;
    }
    if (c === "'") {
      i++;
      while (i < t.length) {
        if (t[i] === "'" && t[i + 1] === "'") i += 2;
        else if (t[i] === "'") break;
        else i++;
      }
      i++;
      out += "''";
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

const ID = String.raw`(?:\[[^\]]+\]|[#@A-Za-z_][\w#@$]*)`;
const NAME = String.raw`${ID}(?:\s*\.\s*${ID}){0,3}`;
const lastPart = (n) => n.split('.').pop().replace(/[[\]\s]/g, '');
const isTemp = (n) => /^[#@]/.test(lastPart(n));

/**
 * Phân tích 1 định nghĩa. Trả { ok, reasons[], calls[] } (calls = SP khác được gọi, cần kiểm tiếp).
 */
export function analyzeDefinition(def) {
  const reasons = [];
  const calls = new Set();
  let body = stripSql(def);
  // bỏ phần khai báo CREATE/ALTER PROC ... AS ở đầu
  body = body.replace(new RegExp(String.raw`^\s*(CREATE|ALTER)\s+(OR\s+ALTER\s+)?PROC(EDURE)?\s+${NAME}`, 'i'), ' ');
  const u = body.replace(/\s+/g, ' ');

  // alias → bảng: "#tmp a", "#tmp AS a", "@t a"
  const aliasTemp = new Set();
  for (const m of u.matchAll(new RegExp(String.raw`(?:FROM|JOIN|,)\s+(${NAME})\s+(?:AS\s+)?([A-Za-z_]\w*)`, 'gi'))) {
    if (isTemp(m[1])) aliasTemp.add(m[2].toLowerCase());
  }
  const realTarget = (n) => {
    const p = lastPart(n);
    if (isTemp(n)) return false;
    if (aliasTemp.has(p.toLowerCase())) return false;
    return true;
  };

  const targets = [];
  const check = (re, label) => {
    for (const m of u.matchAll(re)) {
      if (realTarget(m[1])) {
        reasons.push(`${label} ${lastPart(m[1])}`);
        targets.push(lastPart(m[1]));
      }
    }
  };
  check(new RegExp(String.raw`\bINSERT\s+(?:INTO\s+)?(${NAME})`, 'gi'), 'INSERT');
  check(new RegExp(String.raw`\bUPDATE\s+(?:TOP\s*\([^)]*\)\s*)?(${NAME})\s+SET\b`, 'gi'), 'UPDATE');
  check(new RegExp(String.raw`\bDELETE\s+(?:TOP\s*\([^)]*\)\s*)?(?:FROM\s+)?(${NAME})`, 'gi'), 'DELETE');
  check(new RegExp(String.raw`\bMERGE\s+(?:TOP\s*\([^)]*\)\s*)?(?:INTO\s+)?(${NAME})`, 'gi'), 'MERGE');
  check(new RegExp(String.raw`\bTRUNCATE\s+TABLE\s+(${NAME})`, 'gi'), 'TRUNCATE');
  check(new RegExp(String.raw`\bINTO\s+(${NAME})\s+FROM\b`, 'gi'), 'SELECT INTO');
  check(new RegExp(String.raw`\b(?:CREATE|ALTER|DROP)\s+TABLE\s+(?:IF\s+EXISTS\s+)?(${NAME})`, 'gi'), 'DDL TABLE');
  let other = false;
  if (/\b(CREATE|ALTER|DROP)\s+(PROC|PROCEDURE|FUNCTION|VIEW|TRIGGER|INDEX|SCHEMA|DATABASE|LOGIN|USER)\b/i.test(u)) {
    reasons.push('DDL');
    other = true;
  }
  if (/\b(GRANT|DENY|REVOKE)\b\s+\w/i.test(u)) {
    reasons.push('Phân quyền');
    other = true;
  }
  if (/\bsp_executesql\b/i.test(u) || /\bEXEC(UTE)?\s*\(/i.test(u)) {
    reasons.push('SQL động');
    other = true;
  }
  if (/\bOPENROWSET\b|\bOPENQUERY\b|\bBULK\s+INSERT\b/i.test(u)) {
    reasons.push('Truy cập ngoài');
    other = true;
  }

  // gọi SP khác: EXEC [@rc =] name
  for (const m of u.matchAll(new RegExp(String.raw`\bEXEC(?:UTE)?\s+(?:@\w+\s*=\s*)?(${NAME})`, 'gi'))) {
    const n = lastPart(m[1]);
    if (n.startsWith('@')) {
      reasons.push('SQL động');
      other = true;
      continue;
    }
    if (/^(sp_|xp_)/i.test(n) && !SAFE_SYSTEM.has(n.toLowerCase())) {
      reasons.push(`Gọi SP hệ thống ${n}`);
      other = true;
      continue;
    }
    calls.add(n);
  }
  return { ok: reasons.length === 0, reasons: [...new Set(reasons)], calls: [...calls], targets: [...new Set(targets)], other };
}

/**
 * Kiểm đệ quy với nguồn định nghĩa getDef(name) → string|null.
 * Trả { ok, reasons[] } (lý do kèm tên SP con).
 */
export async function checkReadOnly(name, getDef, depth = 0, seen = new Set()) {
  const key = name.toLowerCase();
  if (seen.has(key)) return { ok: true, reasons: [] };
  seen.add(key);
  const def = await getDef(name);
  if (!def) return { ok: false, reasons: [`${name}: không đọc được định nghĩa (mã hóa / không tồn tại)`] };
  const a = analyzeDefinition(def);
  const reasons = a.reasons.map((r) => (depth ? `${name}: ${r}` : r));
  if (depth >= 4 && a.calls.length) reasons.push(`${name}: gọi lồng quá sâu`);
  else {
    for (const c of a.calls) {
      const sub = await checkReadOnly(c, getDef, depth + 1, seen);
      reasons.push(...sub.reasons);
    }
  }
  return { ok: reasons.length === 0, reasons };
}

const cache = new Map();
/** Kiểm trên CSDL đang kết nối (pool mssql). */
export async function ensureReadOnlySp(pool, sp, cacheKey = '') {
  const k = `${pool?.config?.server || ''}|${pool?.config?.database || ''}|${cacheKey}|${sp.toLowerCase()}`;
  const hit = cache.get(k);
  if (hit && Date.now() - hit.at < 600000) return hit.r;
  const getDef = async (n) => {
    if (!/^[A-Za-z0-9_]{1,128}$/.test(n)) return null;
    const r = await pool.request().query(`SELECT OBJECT_DEFINITION(OBJECT_ID(N'dbo.${n}')) AS d`);
    return r.recordset?.[0]?.d || null;
  };
  const r = await checkReadOnly(sp, getDef);
  cache.set(k, { at: Date.now(), r });
  return r;
}
