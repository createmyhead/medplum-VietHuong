/**
 * Lõi sync CSDL WinSoft → SQL Server dev. Dùng chung cho:
 *   - scripts/winsoft-sync.mjs (dòng lệnh, sync-winsoft.cmd)
 *   - src/sync-agent.mjs (chạy từ giao diện HIS)
 * Nguồn: CHỈ SELECT (READ UNCOMMITTED mặc định). Đích: DROP + CREATE + bulk insert.
 */
import sql from 'mssql';

// ---------------------------------------------------------------- helpers (export để test)

export function q(name) {
  return `[${String(name).replace(/]/g, ']]')}]`;
}

const CONVERT_TO_TEXT = new Set(['sql_variant', 'hierarchyid', 'geography', 'geometry']);

/** Kiểu cột khi CREATE TABLE trên SQL Server dev. */
export function typeDecl(c) {
  const t = String(c.base_type).toLowerCase();
  const len = Number(c.max_length);
  switch (t) {
    case 'varchar':
    case 'char':
    case 'varbinary':
    case 'binary':
      return `${t}(${len === -1 ? 'max' : len})`;
    case 'nvarchar':
    case 'nchar':
      return `${t}(${len === -1 ? 'max' : Math.max(1, len / 2)})`;
    case 'decimal':
    case 'numeric':
      return `${t}(${c.precision},${c.scale})`;
    case 'datetime2':
    case 'time':
    case 'datetimeoffset':
      return `${t}(${c.scale})`;
    case 'timestamp':
    case 'rowversion':
      return 'binary(8)';
    case 'sysname':
      return 'nvarchar(128)';
    case 'text':
      return 'varchar(max)';
    case 'ntext':
      return 'nvarchar(max)';
    case 'image':
      return 'varbinary(max)';
    case 'xml':
      return 'nvarchar(max)';
    default:
      if (CONVERT_TO_TEXT.has(t)) return 'nvarchar(max)';
      return t; // int, bigint, smallint, tinyint, bit, money, smallmoney, float, real, datetime, smalldatetime, date, uniqueidentifier
  }
}

/** Biểu thức SELECT trên nguồn (đổi kiểu khó chép sang chuỗi). */
export function selectExpr(c) {
  const t = String(c.base_type).toLowerCase();
  const col = q(c.column_name);
  if (t === 'geography' || t === 'geometry') return `${col}.STAsText() AS ${col}`;
  if (t === 'xml' || CONVERT_TO_TEXT.has(t)) return `CONVERT(nvarchar(max), ${col}) AS ${col}`;
  return col;
}

/** Kiểu mssql cho bulk insert / tham số. */
export function bulkType(c) {
  const t = String(c.base_type).toLowerCase();
  const len = Number(c.max_length);
  switch (t) {
    case 'int':
      return sql.Int;
    case 'bigint':
      return sql.BigInt;
    case 'smallint':
      return sql.SmallInt;
    case 'tinyint':
      return sql.TinyInt;
    case 'bit':
      return sql.Bit;
    case 'decimal':
    case 'numeric':
      return sql.Decimal(c.precision, c.scale);
    case 'money':
      return sql.Money;
    case 'smallmoney':
      return sql.SmallMoney;
    case 'float':
      return sql.Float;
    case 'real':
      return sql.Real;
    case 'datetime':
      return sql.DateTime;
    case 'smalldatetime':
      return sql.SmallDateTime;
    case 'date':
      return sql.Date;
    case 'datetime2':
      return sql.DateTime2(c.scale);
    case 'time':
      return sql.Time(c.scale);
    case 'datetimeoffset':
      return sql.DateTimeOffset(c.scale);
    case 'char':
      return sql.Char(len);
    case 'varchar':
      return sql.VarChar(len === -1 ? sql.MAX : len);
    case 'nchar':
      return sql.NChar(Math.max(1, len / 2));
    case 'nvarchar':
      return sql.NVarChar(len === -1 ? sql.MAX : Math.max(1, len / 2));
    case 'sysname':
      return sql.NVarChar(128);
    case 'text':
      return sql.VarChar(sql.MAX);
    case 'ntext':
      return sql.NVarChar(sql.MAX);
    case 'binary':
      return sql.Binary(len);
    case 'varbinary':
      return sql.VarBinary(len === -1 ? sql.MAX : len);
    case 'image':
      return sql.VarBinary(sql.MAX);
    case 'timestamp':
    case 'rowversion':
      return sql.Binary(8);
    case 'uniqueidentifier':
      return sql.UniqueIdentifier;
    default:
      return sql.NVarChar(sql.MAX); // xml / sql_variant / hierarchyid / geography… đã đổi sang chuỗi
  }
}

export function createTableSql(schema, table, cols, pkCols) {
  const lines = cols.map(
    (c) => `  ${q(c.column_name)} ${typeDecl(c)} ${c.is_nullable ? 'NULL' : 'NOT NULL'}`
  );
  if (pkCols?.length) {
    lines.push(`  CONSTRAINT ${q(`PK_${schema}_${table}`)} PRIMARY KEY (${pkCols.map(q).join(', ')})`);
  }
  return `CREATE TABLE ${q(schema)}.${q(table)} (\n${lines.join(',\n')}\n)`;
}



// ---------------------------------------------------------------- sync

// ---------------------------------------------------------------- lọc theo khoảng ngày

/**
 * Khoảng ngày → { from, to } dạng 'yyyy-MM-dd' (giờ Việt Nam).
 *   { kind: 'all' } → null (chép toàn bộ)
 *   { kind: 'between', from, to }
 *   { kind: 'lastDays', days }  → từ (hôm nay - days + 1) đến hôm nay
 */
export function resolveRange(range, now = new Date()) {
  if (!range || range.kind === 'all' || !range.kind) return null;
  const vnDate = (d) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const ok = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || ''));
  if (range.kind === 'between') {
    if (!ok(range.from) || !ok(range.to)) throw new Error('Khoảng ngày không hợp lệ (yyyy-MM-dd)');
    if (range.from > range.to) throw new Error('Từ ngày phải trước đến ngày');
    return { from: range.from, to: range.to };
  }
  if (range.kind === 'lastDays') {
    const days = Math.max(1, Math.min(3650, Number(range.days) || 1));
    const to = vnDate(now);
    const from = vnDate(new Date(now.getTime() - (days - 1) * 86400000));
    return { from, to };
  }
  throw new Error(`Kiểu khoảng ngày không hỗ trợ: ${range.kind}`);
}

const IN_RANGE = (pr) => `SELECT PatientReceiveID FROM ${pr} WHERE CreateDate >= @rangeFrom AND CreateDate < DATEADD(day, 1, @rangeTo)`;

/**
 * Điều kiện WHERE để chỉ lấy dữ liệu thuộc các lượt tiếp nhận (PatientReceive.CreateDate) trong khoảng.
 * Bảng không có PatientReceiveID / MedicalRecordCode / PatientCode (danh mục, cấu hình…) → null = chép đủ.
 * prRef / mrRef: tên đầy đủ bảng PatientReceive / MedicalRecord (khác DB thì dùng tên 3 phần).
 */
export function rangeFilterFor(table, colNames, { prRef = 'dbo.PatientReceive', mrRef = 'dbo.MedicalRecord', isMainDb = true } = {}) {
  const cols = new Set(colNames.map((c) => String(c).toLowerCase()));
  const t = String(table).toLowerCase();
  if (isMainDb && t === 'patientreceive' && cols.has('createdate')) {
    return { where: 'CreateDate >= @rangeFrom AND CreateDate < DATEADD(day, 1, @rangeTo)', by: 'CreateDate' };
  }
  if (cols.has('patientreceiveid')) return { where: `PatientReceiveID IN (${IN_RANGE(prRef)})`, by: 'PatientReceiveID' };
  if (cols.has('medicalrecordcode')) {
    return {
      where: `MedicalRecordCode IN (SELECT m.MedicalRecordCode FROM ${mrRef} m WHERE m.PatientReceiveID IN (${IN_RANGE(prRef)}))`,
      by: 'MedicalRecordCode',
    };
  }
  if (cols.has('patientcode')) {
    return {
      where: `PatientCode IN (SELECT PatientCode FROM ${prRef} WHERE CreateDate >= @rangeFrom AND CreateDate < DATEADD(day, 1, @rangeTo))`,
      by: 'PatientCode',
    };
  }
  return null;
}

/** Thứ tự xử lý ở chế độ bổ sung: PatientReceive → MedicalRecord → còn lại (điều kiện xóa trên đích dựa vào 2 bảng này). */
export function mergeOrder(list) {
  const rank = (t) => (t.table.toLowerCase() === 'patientreceive' ? 0 : t.table.toLowerCase() === 'medicalrecord' ? 1 : 2);
  return [...list].sort((a, b) => rank(a) - rank(b));
}

function bindRange(request, range) {
  request.input('rangeFrom', sql.Date, range.from);
  request.input('rangeTo', sql.Date, range.to);
  return request;
}

/** Bảng nhật ký: tên bắt đầu bằng "Log" hoặc kết thúc "_Log" (không bắt "Catalog"). */
export const LOG_TABLE_RE = /^log|_log$/i;

async function copyTable(src, tgt, schema, table, cols, opts, rowEst, where) {
  const log = opts.log;
  const sel = cols.map(selectExpr).join(', ');
  const iso = opts.nolock ? 'SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; ' : '';
  let useBulk = true;

  const flush = async (rows) => {
    if (!rows.length) return;
    if (useBulk) {
      try {
        const t = new sql.Table(`${q(schema)}.${q(table)}`);
        t.create = false;
        for (const c of cols) t.columns.add(c.column_name, bulkType(c), { nullable: true });
        for (const r of rows) t.rows.add(...cols.map((c) => r[c.column_name]));
        await tgt.request().bulk(t, { tableLock: true });
        return;
      } catch (err) {
        log(`   ! bulk lỗi (${err.message}) → chuyển sang INSERT từng dòng`);
        useBulk = false;
      }
    }
    const tx = new sql.Transaction(tgt);
    await tx.begin();
    try {
      const names = cols.map((c) => q(c.column_name)).join(', ');
      const params = cols.map((_, i) => `@p${i}`).join(', ');
      for (const r of rows) {
        const rq = new sql.Request(tx);
        cols.forEach((c, i) => rq.input(`p${i}`, bulkType(c), r[c.column_name]));
        await rq.query(`INSERT INTO ${q(schema)}.${q(table)} (${names}) VALUES (${params})`);
      }
      await tx.commit();
    } catch (err) {
      await tx.rollback().catch(() => {});
      throw err;
    }
  };

  return new Promise((resolve, reject) => {
    const rq = src.request();
    rq.stream = true;
    let batch = [];
    let total = 0;
    let chain = Promise.resolve();
    let failed = null;
    let lastLog = Date.now();
    let settled = false;
    // Watchdog: nguồn không trả dòng nào quá STALL_MS (VPN rớt / server treo) → hủy bảng này, sang bảng sau.
    // (requestTimeout = 0 để bảng lớn đọc lâu vẫn chạy, nên cần watchdog thay cho timeout.)
    const STALL_MS = Number(process.env.WINSOFT_SYNC_STALL_MS || 180000);
    let lastActivity = Date.now();
    let flushing = false;
    const finish = (fn, v) => {
      if (settled) return;
      settled = true;
      clearInterval(watch);
      fn(v);
    };
    const watch = setInterval(() => {
      if (opts.signal?.aborted && !failed) {
        failed = new Error('Đã hủy');
        rq.cancel();
      } else if (!flushing && !failed && Date.now() - lastActivity > STALL_MS) {
        failed = new Error(`nguồn không trả dữ liệu > ${Math.round(STALL_MS / 60000)} phút (VPN rớt / server chậm) — bỏ qua bảng, sync lại sau`);
        log(`   ! ${schema}.${table}: ${failed.message}`);
        rq.cancel();
      } else {
        return;
      }
      // Kết nối chết có thể không bao giờ báo "done" → tự kết thúc sau 30 giây
      setTimeout(() => finish(reject, failed), 30000);
    }, 10000);
    rq.on('row', (row) => {
      lastActivity = Date.now();
      batch.push(row);
      if (batch.length >= opts.batch) {
        rq.pause();
        const rows = batch;
        batch = [];
        flushing = true;
        chain = chain
          .then(() => flush(rows))
          .then(() => {
            flushing = false;
            lastActivity = Date.now();
            total += rows.length;
            if (Date.now() - lastLog > 5000) {
              lastLog = Date.now();
              log(`   ${schema}.${table}: ${total.toLocaleString('en')}${rowEst && !where ? ` / ~${Number(rowEst).toLocaleString('en')}` : ''}`);
            }
            rq.resume();
          })
          .catch((err) => {
            flushing = false;
            failed = err;
            rq.cancel();
          });
      }
    });
    rq.on('error', (err) => {
      if (!failed) failed = err;
    });
    rq.on('done', () => {
      chain
        .then(async () => {
          if (failed) throw failed;
          await flush(batch);
          total += batch.length;
          finish(resolve, total);
        })
        .catch((err) => finish(reject, err));
    });
    if (where) bindRange(rq, opts.rangeResolved);
    rq.query(`${iso}SELECT ${sel} FROM ${q(schema)}.${q(table)}${where ? ` WHERE ${where}` : ''}`);
  });
}

async function syncModules(src, tgt, dbName, opts) {
  const log = opts.log;
  let ok = 0;
  const failedNames = [];
  // 1) user-defined table types (tham số SP)
  try {
    const tt = await src.request().query(`
      SELECT SCHEMA_NAME(tt.schema_id) AS sch, tt.name AS type_name, c.column_id, c.name AS column_name,
             TYPE_NAME(c.system_type_id) AS base_type, c.max_length, c.precision, c.scale, c.is_nullable
      FROM sys.table_types tt JOIN sys.columns c ON c.object_id = tt.type_table_object_id
      ORDER BY sch, type_name, c.column_id`);
    const byType = new Map();
    for (const r of tt.recordset) {
      const k = `${r.sch}.${r.type_name}`;
      if (!byType.has(k)) byType.set(k, { sch: r.sch, name: r.type_name, cols: [] });
      byType.get(k).cols.push(r);
    }
    for (const t of byType.values()) {
      try {
        const exists = await tgt
          .request()
          .query(`SELECT 1 AS x FROM sys.table_types WHERE name = N'${t.name.replace(/'/g, "''")}' AND SCHEMA_NAME(schema_id) = N'${t.sch.replace(/'/g, "''")}'`);
        if (!exists.recordset.length) {
          const cols = t.cols
            .map((c) => `${q(c.column_name)} ${typeDecl(c)} ${c.is_nullable ? 'NULL' : 'NOT NULL'}`)
            .join(', ');
          await tgt.request().batch(`CREATE TYPE ${q(t.sch)}.${q(t.name)} AS TABLE (${cols})`);
        }
        ok++;
      } catch (err) {
        failedNames.push(`TYPE ${t.sch}.${t.name}: ${err.message}`);
      }
    }
  } catch (err) {
    log(`   ! không đọc được table types: ${err.message}`);
  }

  // 2) function / view / procedure — nhiều lượt để xử lý phụ thuộc
  const mods = (
    await src.request().query(`
      SELECT o.type, SCHEMA_NAME(o.schema_id) AS sch, o.name, m.definition
      FROM sys.sql_modules m JOIN sys.objects o ON o.object_id = m.object_id
      WHERE o.is_ms_shipped = 0 AND o.type IN ('FN','IF','TF','V','P')`)
  ).recordset;
  const noDef = mods.filter((m) => !m.definition);
  if (noDef.length) log(`   ! ${noDef.length} đối tượng không đọc được định nghĩa (thiếu quyền VIEW DEFINITION)`);
  const order = { FN: 0, IF: 0, TF: 0, V: 1, P: 2 };
  let pending = mods.filter((m) => m.definition).sort((a, b) => order[a.type.trim()] - order[b.type.trim()]);
  const kind = (t) => (t.trim() === 'V' ? 'VIEW' : t.trim() === 'P' ? 'PROCEDURE' : 'FUNCTION');
  const lastErr = new Map();
  for (let pass = 1; pass <= 4 && pending.length; pass++) {
    const next = [];
    for (const m of pending) {
      const full = `${q(m.sch)}.${q(m.name)}`;
      try {
        await tgt.request().batch(`IF OBJECT_ID(N'${full.replace(/'/g, "''")}') IS NOT NULL DROP ${kind(m.type)} ${full}`);
        await tgt.request().batch(m.definition);
        ok++;
      } catch (err) {
        lastErr.set(m, err.message);
        next.push(m);
      }
    }
    if (next.length === pending.length) break;
    pending = next;
  }
  for (const m of pending) failedNames.push(`${kind(m.type)} ${m.sch}.${m.name}: ${lastErr.get(m)}`);
  log(`   [${dbName}] đối tượng: ${ok} OK, ${failedNames.length} lỗi`);
  for (const f of failedNames.slice(0, 30)) log(`     - ${f}`);
  if (failedNames.length > 30) log(`     … và ${failedNames.length - 30} lỗi khác`);
  return { ok, failed: failedNames.length };
}

export async function syncDatabase(dbName, srcBase, tgtBase, opts) {
  const log = opts.log;
  const summary = { db: dbName, tables: 0, rows: 0, tableErrors: [], modules: null };
  const src = new sql.ConnectionPool({ ...srcBase, database: dbName });
  try {
    await src.connect();
  } catch (err) {
    log(`[${dbName}] BỎ QUA — không mở được trên nguồn: ${err.message}`);
    summary.skipped = err.message;
    return summary;
  }
  const master = await new sql.ConnectionPool({ ...tgtBase, database: 'master' }).connect();
  await master
    .request()
    .batch(
      `IF DB_ID(N'${dbName.replace(/'/g, "''")}') IS NULL CREATE DATABASE ${q(dbName)};` +
        ` ALTER DATABASE ${q(dbName)} SET RECOVERY SIMPLE;`
    );
  await master.close();
  const tgt = await new sql.ConnectionPool({ ...tgtBase, database: dbName }).connect();

  try {
    const meta = (
      await src.request().query(`
        SELECT s.name AS schema_name, t.name AS table_name, c.column_id, c.name AS column_name,
               TYPE_NAME(c.system_type_id) AS base_type, c.max_length, c.precision, c.scale,
               c.is_nullable,
               CAST(ISNULL((SELECT SUM(p.rows) FROM sys.partitions p
                            WHERE p.object_id = t.object_id AND p.index_id IN (0,1)), 0) AS bigint) AS row_est
        FROM sys.tables t
        JOIN sys.schemas s ON s.schema_id = t.schema_id
        JOIN sys.columns c ON c.object_id = t.object_id
        WHERE t.is_ms_shipped = 0
        ORDER BY s.name, t.name, c.column_id`)
    ).recordset;
    const pk = (
      await src.request().query(`
        SELECT s.name AS schema_name, t.name AS table_name, c.name AS column_name, ic.key_ordinal
        FROM sys.indexes i
        JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id
        JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
        JOIN sys.tables t ON t.object_id = i.object_id
        JOIN sys.schemas s ON s.schema_id = t.schema_id
        WHERE i.is_primary_key = 1
        ORDER BY s.name, t.name, ic.key_ordinal`)
    ).recordset;

    const tables = new Map();
    for (const r of meta) {
      const k = `${r.schema_name}.${r.table_name}`;
      if (!tables.has(k)) tables.set(k, { schema: r.schema_name, table: r.table_name, cols: [], pk: [], rowEst: r.row_est });
      tables.get(k).cols.push(r);
    }
    for (const r of pk) tables.get(`${r.schema_name}.${r.table_name}`)?.pk.push(r.column_name);

    const filter = opts.tables ? new RegExp(opts.tables, 'i') : null;
    let list = [...tables.values()].filter((t) => !filter || filter.test(t.table) || filter.test(`${t.schema}.${t.table}`));
    if (opts.excludeLogs) {
      // Bảng nhật ký (vd LogEventInsUpdDel): rất lớn, HIS không dùng → bỏ qua cho nhanh
      const logs = list.filter((t) => LOG_TABLE_RE.test(t.table));
      if (logs.length) {
        list = list.filter((t) => !LOG_TABLE_RE.test(t.table));
        log(`${dbName}: bỏ qua ${logs.length} bảng nhật ký (${logs.slice(0, 8).map((t) => t.table).join(', ')}${logs.length > 8 ? ', …' : ''})`);
      }
    }
    const range = opts.rangeResolved || null;
    const merge = !!range && opts.mode === 'merge';
    if (merge) list = mergeOrder(list);
    const mainDb = opts.mainDb || 'iHIS_VietHuong';
    const isMainDb = dbName.toLowerCase() === mainDb.toLowerCase();
    const refs = {
      isMainDb,
      prRef: isMainDb ? 'dbo.PatientReceive' : `${q(mainDb)}.dbo.PatientReceive`,
      mrRef: isMainDb ? 'dbo.MedicalRecord' : `${q(mainDb)}.dbo.MedicalRecord`,
    };
    if (range) log(`[${dbName}] Khoảng ngày ${range.from} → ${range.to} · ${merge ? 'BỔ SUNG vào bản sao hiện có' : 'THAY THẾ bản sao'}`);
    log(`[${dbName}] ${list.length} bảng cần chép`);

    for (const s of new Set(list.map((t) => t.schema))) {
      if (s !== 'dbo') {
        await tgt.request().batch(`IF SCHEMA_ID(N'${s.replace(/'/g, "''")}') IS NULL EXEC(N'CREATE SCHEMA ${q(s).replace(/'/g, "''")}')`);
      }
    }

    let i = 0;
    for (const t of list) {
      if (opts.signal?.aborted) throw new Error('Đã hủy');
      i++;
      const full = `${q(t.schema)}.${q(t.table)}`;
      try {
        if (opts.skipExisting) {
          const ex = await tgt
            .request()
            .query(`SELECT CASE WHEN OBJECT_ID(N'${full.replace(/'/g, "''")}','U') IS NULL THEN -1 ELSE (SELECT COUNT_BIG(*) FROM ${full}) END AS n`);
          if (Number(ex.recordset[0].n) > 0) {
            log(`(${i}/${list.length}) ${t.schema}.${t.table} — đã có, bỏ qua`);
            summary.tables++;
            continue;
          }
        }
        // Lọc theo khoảng ngày (nếu có) — kiểm tra trước câu lệnh trên nguồn, lỗi thì chép đủ
        let rf = range ? rangeFilterFor(t.table, t.cols.map((c) => c.column_name), refs) : null;
        if (rf) {
          try {
            await bindRange(src.request(), range).query(`SELECT TOP 0 1 AS x FROM ${full} WHERE ${rf.where}`);
          } catch (err) {
            log(`   ${t.schema}.${t.table}: không lọc được theo ngày (${err.message}) → chép đủ`);
            rf = null;
          }
        }
        let replaced = true;
        if (merge && rf) {
          // Bổ sung: giữ bảng đích nếu cùng cấu trúc, xóa phần thuộc khoảng ngày rồi chép lại phần đó
          const tc = await tgt
            .request()
            .query(`SELECT c.name FROM sys.columns c WHERE c.object_id = OBJECT_ID(N'${full.replace(/'/g, "''")}','U') ORDER BY c.column_id`);
          const same =
            tc.recordset.length === t.cols.length &&
            tc.recordset.every((r, k) => String(r.name).toLowerCase() === String(t.cols[k].column_name).toLowerCase());
          if (same) {
            // Bản sao giữ nguyên tên DB → cùng tham chiếu PatientReceive / MedicalRecord như nguồn
            const tf = rangeFilterFor(t.table, t.cols.map((c) => c.column_name), refs);
            const del = await bindRange(tgt.request(), range).query(`DELETE FROM ${full} WHERE ${tf.where}`);
            log(`   ${t.schema}.${t.table}: xóa ${del.rowsAffected?.[0] ?? 0} dòng cũ trong khoảng`);
            replaced = false;
          } else if (tc.recordset.length) {
            log(`   ${t.schema}.${t.table}: cấu trúc khác bản sao → tạo lại bảng (chỉ còn dữ liệu trong khoảng)`);
          }
        }
        if (replaced) {
          await tgt.request().batch(`IF OBJECT_ID(N'${full.replace(/'/g, "''")}','U') IS NOT NULL DROP TABLE ${full}`);
          await tgt.request().batch(createTableSql(t.schema, t.table, t.cols, t.pk));
        }
        const started = Date.now();
        const n = await copyTable(src, tgt, t.schema, t.table, t.cols, opts, t.rowEst, rf?.where);
        summary.tables++;
        summary.rows += n;
        opts.onProgress?.({ db: dbName, done: i, total: list.length, table: `${t.schema}.${t.table}` });
        log(
          `(${i}/${list.length}) ${t.schema}.${t.table}: ${n.toLocaleString('en')} dòng (${((Date.now() - started) / 1000).toFixed(1)}s)` +
            (range ? (rf ? ` · lọc theo ${rf.by}` : ' · đủ (danh mục)') : '')
        );
      } catch (err) {
        summary.tableErrors.push(`${t.schema}.${t.table}: ${err.message}`);
        log(`(${i}/${list.length}) ${t.schema}.${t.table}: LỖI ${err.message}`);
      }
    }

    if (merge && !opts.forceModules) {
      log(`[${dbName}] Chế độ bổ sung: giữ nguyên view / function / procedure đã có`);
    } else if (!opts.skipModules) {
      summary.modules = await syncModules(src, tgt, dbName, opts);
    }
  } finally {
    await src.close().catch(() => {});
    await tgt.close().catch(() => {});
  }
  return summary;
}


/** Danh sách DB mặc định của 1 cơ sở WinSoft. */
export function defaultDatabases(mainDb = 'iHIS_VietHuong', withImages = false) {
  return [...new Set([mainDb || 'iHIS_VietHuong', 'iLAB_VietHuong', 'winsoftBase', ...(withImages ? ['winsoft_Img'] : [])])];
}

export function sourceConfig({ host, port, user, password, encrypt }) {
  return {
    server: host,
    port: Number(port) || 1433,
    user,
    password,
    options: { encrypt: !!encrypt, trustServerCertificate: true, readOnlyIntent: true, enableArithAbort: true },
    connectionTimeout: 15000,
    requestTimeout: 0,
    pool: { max: 2, min: 0 },
  };
}

export function targetConfig({ host, port = 1433, password }) {
  return {
    server: host,
    port,
    user: 'sa',
    password,
    options: { encrypt: false, trustServerCertificate: true, enableArithAbort: true },
    connectionTimeout: 30000,
    requestTimeout: 0,
    pool: { max: 2, min: 0 },
  };
}

/**
 * Chạy sync nhiều DB. opts: { log, onProgress, signal, batch, nolock, tables, skipExisting, skipModules,
 *   range: {kind:'all'|'between'|'lastDays',...}, mode: 'replace'|'merge', mainDb }
 * Trả về { results, ms, ok }.
 */
export async function runSync({ srcBase, tgtBase, dbs, opts }) {
  const o = { batch: 2000, nolock: true, log: () => {}, ...opts };
  o.rangeResolved = resolveRange(o.range);
  o.mainDb ||= dbs[0];
  const started = Date.now();
  const results = [];
  for (const db of dbs) {
    if (o.signal?.aborted) break;
    results.push(await syncDatabase(db, srcBase, tgtBase, o));
  }
  const ok = results.some((r) => !r.skipped && r.tables > 0);
  return { results, ms: Date.now() - started, ok };
}

export function summarize(results) {
  const lines = [];
  for (const r of results) {
    if (r.skipped) {
      lines.push(`${r.db}: BỎ QUA (${r.skipped})`);
      continue;
    }
    lines.push(
      `${r.db}: ${r.tables} bảng, ${r.rows.toLocaleString('en')} dòng` +
        (r.tableErrors.length ? `, ${r.tableErrors.length} bảng lỗi` : '') +
        (r.modules ? ` | đối tượng: ${r.modules.ok} OK, ${r.modules.failed} lỗi` : '')
    );
    for (const e of r.tableErrors.slice(0, 20)) lines.push(`   - ${e}`);
  }
  return lines;
}
