/**
 * Chạy báo cáo WinSoft (dược, viện phí, thống kê… theo từng form) — KHÔNG GHI CSDL WinSoft.
 *
 * Danh mục winsoft-report-catalog.json (sinh từ mã nguồn e.Medical + lược đồ docs/parity/schema):
 *   form WinSoft → các "phương án" (variants), mỗi phương án = chuỗi SP form đó gọi (form → BLL → DAL → SP):
 *     - SP chỉ đọc                → chạy thẳng;
 *     - SP "xử lý số liệu" chỉ ghi vào bảng kết quả báo cáo (report_*, *_BC) → chạy MÃ CỦA CHÍNH SP đó trong phiên
 *       riêng, bảng kết quả được thay bằng bảng tạm #… (tạo rỗng theo cấu trúc bảng thật) → số liệu y như WinSoft,
 *       không ghi gì vào bảng thật; bản đã thay được kiểm lại bằng sp-guard trước khi chạy;
 *     - "Xử lý → Xem" (vd. nhập xuất tồn): 2 SP chạy nối tiếp trên cùng bảng tạm.
 * Mỗi lần chạy đều kiểm lại định nghĩa SP thật trên server đang kết nối (sp-guard) — SP nào ghi bảng nghiệp vụ,
 * SQL động… bị từ chối (vd. proView_TK_DoanhThu_KhoaPhong UPDATE BanksAccountDetail, pro_ViewInventory sửa kho).
 */
import fs from 'node:fs';
import sql from 'mssql';
import { analyzeDefinition, ensureReadOnlySp, stripSql } from './sp-guard.mjs';

const CATALOG = JSON.parse(fs.readFileSync(new URL('./winsoft-report-catalog.json', import.meta.url), 'utf8'));
const BY_FORM = new Map(CATALOG.map((f) => [f.form, f]));
const MAX_ROWS = 20000;
/** Bảng kết quả báo cáo của WinSoft (SP xóa rồi đổ lại mỗi lần xem) — được thay bằng bảng tạm #. */
const WORK = /^(report_\w+|Report_TagRepository(Detail)?|(BanksAccountDetail|BanksAccount|PatientReceive|SuggestedServiceReceipt|MedicalRecord)_BC(_PT)?)$/i;

export const REPORT_GROUPS = {
  duoc: /^(Dược, kho|Dược lâm sàng|Kê toa|Liên thông Đơn thuốc)/,
  'vien-phi': /^Viện phí/,
  'bao-cao': /^Báo cáo/,
  bhyt: /^BHYT/,
  kham: /^(Khám bệnh|Tiếp đón|Chỉ định|Giấy tờ|Hẹn khám)/,
  cls: /^(Xét nghiệm|Chẩn đoán hình ảnh)/,
  khac: /./,
};
const groupKey = (g) => Object.entries(REPORT_GROUPS).find(([, r]) => r.test(g))?.[0];

export function reportCatalog(group) {
  return CATALOG.filter((f) => !group || group === 'all' || groupKey(f.group) === group).map((f) => ({
    form: f.form,
    name: f.name || f.form,
    group: f.group,
    variants: f.variants.map((v, i) => ({ index: i, label: v.label, steps: v.steps || [], temp: !!v.work, sql: !!v.sql })),
  }));
}

function kindOf(name, type) {
  const n = name.toLowerCase();
  const dateish = /(date|ngay)/.test(n) || /date/.test(type);
  if (dateish && /(from|^@fr|tungay|ngaybd|_tu$|^@tu|begin|start)/.test(n)) return 'date-from';
  if (dateish && /(^@to|todate|dateto|denngay|ngaykt|_den$|^@den|end)/.test(n)) return 'date-to';
  if (/repositorycode/.test(n)) return 'kho';
  if (/departmentcode/.test(n)) return 'khoa';
  if (/employeecode|doctor/.test(n)) return 'nhan-vien';
  if (/itemcategorycode/.test(n)) return 'loai-thuoc';
  if (/itemcode$/.test(n)) return 'thuoc';
  if (/objectcode/.test(n)) return 'doi-tuong';
  if (/servicemodulecode/.test(n)) return 'phan-he';
  if (/servicepackagecode/.test(n)) return 'goi';
  if (/^@(is)?paid$/.test(n)) return 'paid';
  if (type === 'bit') return 'bit';
  if (/int|decimal|numeric|float|real|money/.test(type)) return 'number';
  if (/date/.test(type)) return 'date';
  return 'text';
}

/** Bỏ chú thích nhưng GIỮ chuỗi (để chạy lại mã SP). */
function stripComments(text) {
  let out = '';
  const t = String(text || '');
  for (let i = 0; i < t.length; ) {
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
        if (t[i] === '/' && t[i + 1] === '*') (depth++, (i += 2));
        else if (t[i] === '*' && t[i + 1] === '/') (depth--, (i += 2));
        else i++;
      }
      out += ' ';
      continue;
    }
    if (c === "'") {
      let j = i + 1;
      while (j < t.length) {
        if (t[j] === "'" && t[j + 1] === "'") j += 2;
        else if (t[j] === "'") break;
        else j++;
      }
      out += t.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** Thân SP (sau "AS" của phần khai báo). */
export function procBody(def) {
  const t = stripComments(def);
  const m = /^\s*(?:CREATE|ALTER)\s+(?:OR\s+ALTER\s+)?PROC(?:EDURE)?\s+(?:\[?\w+\]?\s*\.\s*)?\[?\w+\]?/i.exec(t);
  if (!m) return null;
  const rest = t.slice(m[0].length);
  const as = /\bAS\b/i.exec(rest);
  return as ? rest.slice(as.index + 2) : null;
}

function headerDefaults(def) {
  const t = stripComments(def);
  const m = /^\s*(?:CREATE|ALTER)\s+(?:OR\s+ALTER\s+)?PROC(?:EDURE)?\s+(?:\[?\w+\]?\s*\.\s*)?\[?\w+\]?/i.exec(t);
  const rest = m ? t.slice(m[0].length) : t;
  const head = rest.slice(0, /\bAS\b/i.exec(rest)?.index ?? 0);
  const out = {};
  for (const x of head.matchAll(/(@\w+)\s+[\w(), ]+?=\s*(N?'[^']*'|-?[\d.]+|NULL)/gi)) out[x[1].toLowerCase()] = x[2];
  return out;
}
function dateStyle(def, param) {
  const m = new RegExp(String.raw`convert\s*\(\s*(?:small)?date(?:time2?)?\s*,\s*@${param.replace('@', '')}\s*,\s*(\d+)`, 'i').exec(stripSql(def));
  return m ? Number(m[1]) : 0;
}

async function spDef(pool, sp) {
  return (await pool.request().input('n', sql.NVarChar, `dbo.${sp}`).query('SELECT OBJECT_DEFINITION(OBJECT_ID(@n)) AS d')).recordset?.[0]?.d || null;
}
async function spParams(pool, sp, def) {
  const ps = (
    await pool
      .request()
      .input('n', sql.NVarChar, `dbo.${sp}`)
      .query(`SELECT p.name, TYPE_NAME(p.user_type_id) AS type, p.max_length, p.precision, p.scale, p.is_output
                FROM sys.parameters p WHERE p.object_id = OBJECT_ID(@n) ORDER BY p.parameter_id`)
  ).recordset;
  const defaults = def ? headerDefaults(def) : {};
  return ps
    .filter((p) => !p.is_output)
    .map((p) => {
      const type = String(p.type).toLowerCase();
      return {
        name: p.name,
        type,
        maxLength: p.max_length,
        precision: p.precision,
        scale: p.scale,
        kind: kindOf(p.name, type),
        default: defaults[p.name.toLowerCase()],
        dateStyle: def ? dateStyle(def, p.name) : 0,
      };
    });
}

function variantOf(form, index) {
  const f = BY_FORM.get(String(form || ''));
  const v = f?.variants?.[Number(index) || 0];
  return f && v ? { f, v } : null;
}

/** Tham số gộp của các bước trong phương án (trùng tên → 1 ô nhập). */
export async function reportParams(pool, form, index, cacheKey) {
  const x = variantOf(form, index);
  if (!x) return { error: 'Không có báo cáo này trong danh mục' };
  if (x.v.sql) return { form: x.f.form, name: x.f.name, label: x.v.label, steps: [], temp: false, sql: true, params: sqlParams(x.v) };
  const params = [];
  const checks = [];
  for (const sp of x.v.steps) {
    const def = await spDef(pool, sp);
    if (!def) return { error: `Server này không có SP ${sp} (bản WinSoft khác?)` };
    checks.push(await checkStep(pool, sp, def, x.v, cacheKey));
    for (const p of await spParams(pool, sp, def)) if (!params.some((q) => q.name.toLowerCase() === p.name.toLowerCase())) params.push(p);
  }
  const blocked = checks.flatMap((c) => c.blocked || []);
  return { form: x.f.form, name: x.f.name, label: x.v.label, steps: x.v.steps, temp: !!x.v.work, params, blocked: blocked.length ? blocked : undefined };
}

/** Kiểm 1 bước: chỉ đọc → OK; ghi bảng kết quả (phương án temp) → kiểm bản đã thay #. */
async function checkStep(pool, sp, def, v, cacheKey) {
  const g = await ensureReadOnlySp(pool, sp, cacheKey);
  if (g.ok) return { mode: 'plain' };
  if (!v.work) return { blocked: g.reasons.map((r) => `${sp}: ${r}`) };
  const a = analyzeDefinition(def);
  if (a.other || a.calls.length || !a.targets.every((t) => WORK.test(t))) return { blocked: a.reasons.map((r) => `${sp}: ${r}`) };
  return { mode: 'temp' };
}

function typeText(p) {
  const t = p.type;
  if (/^(n?var)?char$|^n?varchar$|^varbinary$|^binary$/.test(t)) {
    const len = p.maxLength < 0 ? 'MAX' : t.startsWith('n') ? p.maxLength / 2 : p.maxLength;
    return `${t}(${len})`;
  }
  if (t === 'decimal' || t === 'numeric') return `${t}(${p.precision},${p.scale})`;
  if (t === 'datetime2' || t === 'time') return `${t}(${p.scale})`;
  return t;
}
function sqlType(p) {
  const t = p.type;
  if (t === 'bit') return sql.Bit;
  if (t === 'tinyint') return sql.TinyInt;
  if (t === 'smallint') return sql.SmallInt;
  if (t === 'int') return sql.Int;
  if (t === 'bigint') return sql.BigInt;
  if (t === 'decimal' || t === 'numeric') return sql.Decimal(p.precision || 18, p.scale || 0);
  if (t === 'float' || t === 'real') return sql.Float;
  if (t === 'money') return sql.Money;
  if (t === 'date') return sql.Date;
  if (t === 'datetime' || t === 'smalldatetime') return sql.DateTime;
  if (t === 'datetime2') return sql.DateTime2;
  if (t === 'nchar') return sql.NChar(p.maxLength > 0 ? p.maxLength / 2 : 4000);
  if (t === 'char') return sql.Char(p.maxLength > 0 ? p.maxLength : 8000);
  if (t === 'nvarchar') return sql.NVarChar(p.maxLength > 0 ? p.maxLength / 2 : sql.MAX);
  return sql.VarChar(p.maxLength > 0 ? p.maxLength : sql.MAX);
}
function fmtDate(iso, style, type) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return null;
  if (/date/.test(type)) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (style === 103 || style === 3) return `${m[3]}/${m[2]}/${m[1]}`;
  if (style === 112 || style === 12) return `${m[1]}${m[2]}${m[3]}`;
  if (style === 101 || style === 1) return `${m[2]}/${m[3]}/${m[1]}`;
  return `${m[1]}-${m[2]}-${m[3]}`;
}
function valueFor(p, values) {
  const key = Object.keys(values).find((k) => k.toLowerCase() === p.name.toLowerCase());
  let v = key != null ? values[key] : undefined;
  if (v === undefined || v === null || v === '') {
    if (p.default !== undefined) return { useDefault: true };
    v = /int|bit|decimal|numeric|float|real|money/.test(p.type) ? 0 : /date/.test(p.type) ? null : '';
  }
  if (/^date/.test(p.kind) || /^\d{4}-\d{2}-\d{2}$/.test(String(v))) {
    const d = fmtDate(v, p.dateStyle, p.type);
    if (d) v = d;
  }
  if (p.type === 'bit') v = v === true || v === 1 || v === '1' || v === 'true' ? 1 : 0;
  else if (/int|decimal|numeric|float|real|money/.test(p.type)) v = Number(v) || 0;
  return { v };
}

/** Thay tên bảng kết quả → #bảng tạm trong mã SP. */
export function tempify(body, tables) {
  let out = body;
  for (const t of [...tables].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(String.raw`(?<![#\w\]@.])(?:\[?dbo\]?\s*\.\s*)?\[?${t}\]?(?![\w\]])`, 'gi');
    out = out.replace(re, `#${t}`);
  }
  return out;
}

/**
 * Chạy 1 phương án. values: { '@FromDate': 'yyyy-MM-dd', '@RepositoryCode': 'K01', ... }
 */
export async function runReport(pool, form, index, values = {}, cacheKey) {
  const x = variantOf(form, index);
  if (!x) return { error: 'Không có báo cáo này trong danh mục' };
  if (x.v.sql) return runSqlVariant(pool, x, values);
  const steps = [];
  for (const sp of x.v.steps) {
    const def = await spDef(pool, sp);
    if (!def) return { error: `Server này không có SP ${sp}` };
    const c = await checkStep(pool, sp, def, x.v, cacheKey);
    if (c.blocked) return { error: `Từ chối chạy: SP ghi dữ liệu WinSoft (${c.blocked.slice(0, 3).join('; ')})`, blocked: c.blocked };
    steps.push({ sp, def, mode: c.mode, params: await spParams(pool, sp, def) });
  }
  const work = x.v.work || [];
  const t0 = Date.now();
  let result;
  if (!work.length) {
    // chỉ đọc: EXEC thẳng
    const s = steps[0];
    const rq = pool.request();
    const assigns = [];
    for (const p of s.params) {
      const r = valueFor(p, values);
      if (r.useDefault) continue;
      rq.input(p.name.slice(1), sqlType(p), r.v);
      assigns.push(`${p.name} = @${p.name.slice(1)}`);
    }
    result = await rq.query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SET NOCOUNT ON; EXEC dbo.[${s.sp}] ${assigns.join(', ')}`);
  } else {
    // bảng kết quả → bảng tạm, chạy mã SP trên cùng 1 kết nối (transaction luôn ROLLBACK — dù không ghi bảng thật)
    const tx = new sql.Transaction(pool);
    await tx.begin(sql.ISOLATION_LEVEL.READ_UNCOMMITTED);
    try {
      const prelude = work
        .filter((t) => /^\w+$/.test(t))
        .map((t) => `IF OBJECT_ID('tempdb..#${t}') IS NOT NULL DROP TABLE #${t}; SELECT TOP 0 * INTO #${t} FROM dbo.[${t}];`)
        .join('\n');
      await new sql.Request(tx).query(`SET NOCOUNT ON; ${prelude}`);
      for (const s of steps) {
        const body = procBody(s.def);
        if (!body) throw new Error(`Không tách được thân SP ${s.sp}`);
        const rq = new sql.Request(tx);
        const decl = [];
        for (const p of s.params) {
          const r = valueFor(p, values);
          const nm = `in_${p.name.slice(1)}`;
          if (r.useDefault) decl.push(`DECLARE ${p.name} ${typeText(p)} = ${p.default};`);
          else {
            rq.input(nm, sqlType(p), r.v);
            decl.push(`DECLARE ${p.name} ${typeText(p)} = @${nm};`);
          }
        }
        const batch = `SET NOCOUNT ON;\n${decl.join('\n')}\n${tempify(body, work)}`;
        const chk = analyzeDefinition(`CREATE PROC x AS ${batch}`);
        if (!chk.ok) throw new Error(`Bản chạy tạm của ${s.sp} vẫn ghi bảng thật: ${chk.reasons.slice(0, 3).join('; ')}`);
        result = await rq.query(batch);
      }
    } finally {
      await tx.rollback().catch(() => {});
    }
  }
  const sets = (result?.recordsets || []).filter(Boolean);
  const main = sets.reduce((a, b) => (b.length > (a?.length || 0) ? b : a), sets[0] || []);
  const columns = main?.columns ? Object.keys(main.columns) : Object.keys(main?.[0] || {});
  return {
    form: x.f.form,
    name: x.f.name,
    label: x.v.label,
    temp: !!work.length,
    ms: Date.now() - t0,
    total: main?.length || 0,
    truncated: (main?.length || 0) > MAX_ROWS,
    columns: columns.map((c) => ({ field: c, caption: x.f.cols?.[c] || c })),
    rows: (main || []).slice(0, MAX_ROWS),
  };
}

/** Tham số của câu SELECT trích từ DAL WinSoft (giữ chỗ {n} đã đổi thành @pn, tên = cột được so sánh). */
function sqlParams(v) {
  return v.params.map((p) => {
    const type = p.kind === 'bit' ? 'bit' : p.kind === 'number' ? 'int' : 'nvarchar';
    const k = kindOf(`@${p.name}`, type);
    let kind = k === 'number' || k === 'text' || k === 'bit' ? p.kind : k;
    if (kind === 'text' && /(date|ngay)/i.test(p.name)) kind = 'date';
    return { name: `@p${p.i}`, label: p.name, type, kind };
  });
}

/** Chạy câu SELECT trích từ mã WinSoft — kiểm lại chỉ đọc mỗi lần, tham số gắn kiểu (không ghép chuỗi). */
async function runSqlVariant(pool, x, values) {
  const chk = analyzeDefinition(`CREATE PROC x AS ${x.v.sql}`);
  if (!chk.ok || chk.calls.length || !/^\s*select\b/i.test(x.v.sql)) return { error: 'Từ chối: câu lệnh không phải SELECT chỉ đọc' };
  const rq = pool.request();
  for (const p of sqlParams(x.v)) {
    const key = Object.keys(values).find((k) => k.toLowerCase() === p.name.toLowerCase());
    let v = key != null ? values[key] : undefined;
    if (p.type === 'bit') rq.input(p.name.slice(1), sql.Bit, v === true || v === 1 || v === '1' ? 1 : 0);
    else if (p.type === 'int') rq.input(p.name.slice(1), sql.Decimal(18, 0), Number(v) || 0);
    else {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
      if (m) {
        // Ngày: theo cách câu SQL tự CONVERT (103 → dd/MM/yyyy), còn lại yyyyMMdd (SQL Server luôn hiểu đúng)
        const s103 = new RegExp(String.raw`convert\s*\([^,]+,\s*${p.name}\s*,\s*103\s*\)`, 'i').test(x.v.sql);
        v = s103 ? `${m[3]}/${m[2]}/${m[1]}` : `${m[1]}${m[2]}${m[3]}`;
      }
      rq.input(p.name.slice(1), sql.NVarChar(4000), v == null ? '' : String(v));
    }
  }
  const t0 = Date.now();
  const r = await rq.query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SET ROWCOUNT ${MAX_ROWS + 1}; ${x.v.sql}; SET ROWCOUNT 0`);
  const main = r.recordset || [];
  const columns = main.columns ? Object.keys(main.columns) : Object.keys(main[0] || {});
  return {
    form: x.f.form,
    name: x.f.name,
    label: x.v.label,
    temp: false,
    ms: Date.now() - t0,
    total: main.length,
    truncated: main.length > MAX_ROWS,
    columns: columns.map((c) => ({ field: c, caption: x.f.cols?.[c] || c })),
    rows: main.slice(0, MAX_ROWS),
  };
}

/** Tồn kho hiện tại theo lô (InventoryGumshoe: nhập − xuất + chênh lệch, như WinSoft) — SELECT thuần. */
export async function tonKho(pool, { kho, byLot, duoiHanMuc, sapHetHanNgay }) {
  const rq = pool.request().input('kho', sql.VarChar(50), String(kho || ''));
  const lotCols = byLot ? ', g.Shipment, g.DateEnd, g.UnitPrice, g.SalesPrice, g.BHYTPrice' : '';
  const having = [`SUM(g.AmountImport - g.AmountExport + ISNULL(g.Quantity_CL, 0)) <> 0`];
  if (duoiHanMuc) having.push('SUM(g.AmountImport - g.AmountExport + ISNULL(g.Quantity_CL, 0)) < MAX(ISNULL(i.SafelyQuantity, 0))');
  let where = `(@kho = '' OR g.RepositoryCode = @kho)`;
  if (sapHetHanNgay) {
    rq.input('days', sql.Int, Number(sapHetHanNgay) || 90);
    where += ' AND g.DateEnd IS NOT NULL AND g.DateEnd <= DATEADD(day, @days, CAST(GETDATE() AS date))';
  }
  const r = await rq.query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
    SELECT g.RepositoryCode, MAX(rc.RepositoryName) AS RepositoryName, g.ItemCode, MAX(i.ItemName) AS ItemName,
           MAX(u.UnitOfMeasureName) AS UnitOfMeasureName, MAX(c.ItemCategoryName) AS ItemCategoryName${lotCols},
           SUM(g.AmountImport - g.AmountExport + ISNULL(g.Quantity_CL, 0)) AS TonKho, MAX(ISNULL(i.SafelyQuantity, 0)) AS HanMuc
      FROM InventoryGumshoe g INNER JOIN Items i ON i.ItemCode = g.ItemCode
      LEFT JOIN UnitOfMeasure u ON u.UnitOfMeasureCode = i.UnitOfMeasureCode
      LEFT JOIN ItemCategory c ON c.ItemCategoryCode = i.ItemCategoryCode
      LEFT JOIN RepositoryCatalog rc ON rc.RepositoryCode = g.RepositoryCode
     WHERE ${where}
     GROUP BY g.RepositoryCode, g.ItemCode${lotCols}
    HAVING ${having.join(' AND ')}
     ORDER BY MAX(i.ItemName)`);
  const cap = {
    RepositoryName: 'Kho',
    ItemCode: 'Mã',
    ItemName: 'Thuốc - VTYT',
    UnitOfMeasureName: 'ĐVT',
    ItemCategoryName: 'Loại',
    Shipment: 'Số lô',
    DateEnd: 'Hạn dùng',
    UnitPrice: 'Giá nhập',
    SalesPrice: 'Giá bán',
    BHYTPrice: 'Giá BHYT',
    TonKho: 'Tồn kho',
    HanMuc: 'Hạn mức tồn',
  };
  const rows = r.recordset || [];
  const columns = Object.keys(r.recordset?.columns || {}).filter((c) => c !== 'RepositoryCode');
  return { name: 'Tồn kho hiện tại', total: rows.length, truncated: rows.length > MAX_ROWS, columns: columns.map((c) => ({ field: c, caption: cap[c] || c })), rows: rows.slice(0, MAX_ROWS) };
}

/** Danh mục chọn tham số (chỉ mã + tên). */
export async function reportLookups(pool) {
  const q = async (text) => {
    try {
      return (await pool.request().query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; ${text}`)).recordset;
    } catch {
      return [];
    }
  };
  const [kho, khoa, nhanVien, loaiThuoc, doiTuong, phanHe, goi] = await Promise.all([
    q('SELECT RepositoryCode AS code, RepositoryName AS name FROM RepositoryCatalog WHERE ISNULL(Hide,0) = 0 ORDER BY RepositoryName'),
    q('SELECT DepartmentCode AS code, DepartmentName AS name FROM Department WHERE ISNULL(Hide,0) = 0 ORDER BY DepartmentName'),
    q('SELECT EmployeeCode AS code, EmployeeName AS name FROM Employee WHERE ISNULL(OffWork,0) = 0 ORDER BY EmployeeName'),
    q('SELECT ItemCategoryCode AS code, ItemCategoryName AS name FROM ItemCategory ORDER BY ItemCategoryName'),
    q('SELECT CONVERT(varchar(10), ObjectCode) AS code, ObjectName AS name FROM Object ORDER BY ObjectCode'),
    q('SELECT ServiceModuleCode AS code, ServiceModuleName AS name FROM ServiceModule ORDER BY STT'),
    q('SELECT ServicePackageCode AS code, ServicePackageName AS name FROM ServicePackage WHERE ISNULL(Hide,0) = 0 ORDER BY ServicePackageName'),
  ]);
  return { kho, khoa, nhanVien, loaiThuoc, doiTuong, phanHe, goi };
}

export async function searchItems(pool, text) {
  const t = String(text || '').trim();
  if (t.length < 2) return [];
  return (
    await pool
      .request()
      .input('t', sql.NVarChar(100), `%${t}%`)
      .query('SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SELECT TOP 50 ItemCode AS code, ItemName AS name FROM Items WHERE ItemName LIKE @t OR ItemCode LIKE @t ORDER BY ItemName')
  ).recordset;
}
