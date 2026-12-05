/**
 * Danh mục Dược của HIS mới (đợt 3) — /dm/*:
 *   thuốc & VTYT (frmDuoc_DMThuoc_VTTH, nhập Excel / nhập từ WinSoft), kho (frmDuoc_DanhMucKho),
 *   toa mẫu (frmDuoc_ToaMau), thiết lập người dùng — DHST mặc định (frmConfig_DauHieuSinhTon).
 * Ghi CSDL core, không ghi WinSoft. Mọi truy vấn gắn cskcb_code của người gọi.
 */
import { ApiError, by, makeRouter, n } from './route-util.mjs';

const str = (v) => {
  const s = v == null ? '' : String(v).trim();
  return s || null;
};
const bool = (v, d = false) => (v == null || v === '' ? d : v === true || v === 1 || /^(1|true|x|có|co|yes)$/i.test(String(v).trim()));

// ---------------- Thuốc & VTYT ----------------
/** field (camelCase từ client) → cột + kiểu */
const THUOC_COLS = {
  name: ['name', 'text'],
  kind: ['kind', 'text'],
  activeIngredient: ['active_ingredient', 'text'],
  atcCode: ['atc_code', 'text'],
  content: ['content', 'text'],
  dosageForm: ['dosage_form', 'text'],
  unit: ['unit', 'text'],
  rxUnit: ['rx_unit', 'text'],
  rxQtyConvert: ['rx_qty_convert', 'num1'],
  packUnit: ['pack_unit', 'text'],
  packQtyConvert: ['pack_qty_convert', 'num1'],
  packing: ['packing', 'text'],
  regNo: ['reg_no', 'text'],
  routeCode: ['route_code', 'text'],
  groupCode: ['group_code', 'text'],
  categoryCode: ['category_code', 'text'],
  producer: ['producer', 'text'],
  country: ['country', 'text'],
  vendorCode: ['vendor_code', 'text'],
  bidCode: ['bid_code', 'text'],
  unitCost: ['unit_cost', 'num'],
  wholesalePrice: ['wholesale_price', 'num'],
  sellPrice: ['sell_price', 'num'],
  bhytPrice: ['bhyt_price', 'num'],
  bhytSurcharge: ['bhyt_surcharge', 'num'],
  vatPct: ['vat_pct', 'num'],
  minQty: ['min_qty', 'num'],
  isBhyt: ['is_bhyt', 'bool'],
  isService: ['is_service', 'bool1'],
  doctorRx: ['doctor_rx', 'bool1'],
  printGroup: ['print_group', 'text'],
  note: ['note', 'text'],
  hidden: ['hidden', 'bool'],
};
const KINDS = new Set(['thuoc', 'vtyt', 'hoa_chat', 'dong_y']);

function normThuoc(r, rowLabel = '') {
  const code = str(r.code);
  const name = str(r.name);
  if (!code) throw new ApiError(`${rowLabel}Vui lòng nhập mã thuốc-vtyt`);
  if (!name) throw new ApiError(`${rowLabel}Vui lòng nhập tên thuốc-vtyt (${code})`);
  if (code.length > 50) throw new ApiError(`${rowLabel}Mã thuốc-vtyt quá dài (${code})`);
  const out = { code };
  for (const [f, [, t]] of Object.entries(THUOC_COLS)) {
    const v = r[f];
    if (t === 'text') out[f] = str(v);
    else if (t === 'num' || t === 'num1') {
      if (v == null || v === '') out[f] = t === 'num1' ? 1 : 0;
      else {
        const x = Number(String(v).replace(/[ ,](?=\d{3}\b)/g, ''));
        if (!Number.isFinite(x) || x < 0) throw new ApiError(`${rowLabel}Giá trị số không hợp lệ ở "${f}" (${code})`);
        out[f] = t === 'num1' && x === 0 ? 1 : x;
      }
    } else out[f] = bool(v, t === 'bool1');
  }
  out.name = name;
  out.kind = KINDS.has(out.kind) ? out.kind : 'thuoc';
  if (out.vatPct > 100) throw new ApiError(`${rowLabel}VAT không quá 100% (${code})`);
  return out;
}

/**
 * @param fields  field cần ghi khi CẬP NHẬT (nhập Excel chỉ ghi cột có trong file, không xóa trắng cột thiếu);
 *                bỏ trống = ghi mọi field (màn hình khai báo).
 */
async function upsertThuoc(db, cskcb, t, user, source, mustBeNew, fields) {
  const keys = Object.keys(THUOC_COLS);
  const cols = keys.map((f) => THUOC_COLS[f][0]);
  const vals = keys.map((f) => t[f]);
  const ph = vals.map((_, i) => '$' + (i + 4));
  const userPh = '$' + (vals.length + 4);
  const upd = (fields && fields.length ? keys.filter((f) => f === 'name' || fields.includes(f)) : keys).map((f) => THUOC_COLS[f][0]);
  const onConflict = mustBeNew
    ? 'NOTHING'
    : 'UPDATE SET ' + upd.map((c) => c + ' = EXCLUDED.' + c).join(', ') + ', updated_by = EXCLUDED.updated_by, updated_at = now()';
  const sql =
    'INSERT INTO dm_thuoc (cskcb_code, code, source, ' + cols.join(', ') + ', created_by, updated_by) ' +
    'VALUES ($1, $2, $3, ' + ph.join(', ') + ', ' + userPh + ', ' + userPh + ') ' +
    'ON CONFLICT (cskcb_code, code) DO ' + onConflict + ' RETURNING id, (xmax = 0) AS inserted';
  const { rows } = await db.query(sql, [cskcb, t.code, source, ...vals, user]);
  return rows[0];
}

async function listThuoc(db, cskcb, q) {
  const p = [cskcb];
  let w = 'cskcb_code = $1';
  if (q.hidden === '1') w += ' AND hidden';
  else if (q.hidden !== 'all') w += ' AND NOT hidden';
  if (q.kind) {
    p.push(q.kind);
    w += ` AND kind = $${p.length}`;
  }
  if (q.q) {
    p.push(`%${String(q.q).toLowerCase()}%`);
    w += ` AND (lower(code) LIKE $${p.length} OR lower(name) LIKE $${p.length} OR lower(coalesce(active_ingredient,'')) LIKE $${p.length})`;
  }
  const lim = Math.min(Number(q.limit) || 5000, 20000);
  const { rows } = await db.query(`SELECT * FROM dm_thuoc WHERE ${w} ORDER BY name LIMIT ${lim}`, p);
  return rows;
}

async function saveThuoc(db, cskcb, body, caller) {
  const t = normThuoc(body.item || {});
  const isNew = !body.item?.id;
  if (!isNew) {
    const cur = await db.query('SELECT code FROM dm_thuoc WHERE id = $1 AND cskcb_code = $2', [body.item.id, cskcb]);
    if (!cur.rowCount) throw new ApiError('Không tìm thấy thuốc-vtyt', 404);
    if (cur.rows[0].code !== t.code) throw new ApiError('Không đổi mã thuốc-vtyt đã khai báo — thêm mới mã khác');
  }
  const r = await upsertThuoc(db, cskcb, t, by(caller), 'his', isNew);
  if (!r) throw new ApiError(`Mã thuốc-vtyt ${t.code} đã tồn tại vui lòng xem lại!`, 409);
  return { id: r.id, created: isNew };
}

async function usedThuoc(db, cskcb, code) {
  const { rows } = await db.query(
    `SELECT (SELECT count(*) FROM stock_voucher_line l JOIN stock_voucher v ON v.id = l.voucher_id
              WHERE v.cskcb_code = $1 AND l.medication_code = $2)
          + (SELECT count(*) FROM inventory_lot WHERE cskcb_code = $1 AND medication_code = $2)
          + (SELECT count(*) FROM dm_toa_mau_line l JOIN dm_toa_mau t ON t.id = l.toa_id WHERE t.cskcb_code = $1 AND l.med_code = $2) AS c`,
    [cskcb, code]
  );
  return Number(rows[0].c) > 0;
}

async function deleteThuoc(db, cskcb, body) {
  const ids = Array.isArray(body.ids) ? body.ids : [body.id];
  let deleted = 0;
  for (const id of ids) {
    const cur = await db.query('SELECT code, name FROM dm_thuoc WHERE id = $1 AND cskcb_code = $2', [id, cskcb]);
    if (!cur.rowCount) throw new ApiError('Không tìm thấy thuốc-vtyt', 404);
    const { code, name } = cur.rows[0];
    if (await usedThuoc(db, cskcb, code)) {
      throw new ApiError(`Thuốc-vtyt : ${name} (${code}) đã phát sinh nhập/xuất hoặc toa mẫu, không cho phép xóa — chuyển sang "DM không dùng" (Ẩn).`, 409);
    }
    await db.query('DELETE FROM dm_thuoc WHERE id = $1', [id]);
    deleted++;
  }
  return { deleted };
}

async function hideThuoc(db, cskcb, body, caller) {
  const ids = Array.isArray(body.ids) ? body.ids : [];
  if (!ids.length) throw new ApiError('Chọn thuốc-vtyt');
  const r = await db.query(
    'UPDATE dm_thuoc SET hidden = $3, updated_by = $4, updated_at = now() WHERE cskcb_code = $1 AND id = ANY($2::uuid[])',
    [cskcb, ids, !!body.hidden, by(caller)]
  );
  return { updated: r.rowCount };
}

/** Nhập hàng loạt (Excel / WinSoft): mã trùng → cập nhật (mode 'update') hoặc bỏ qua (mode 'skip'); dòng lỗi được liệt kê, dòng đúng vẫn nhập. */
async function importThuoc(db, cskcb, body, caller) {
  const rows = Array.isArray(body.rows) ? body.rows : [];
  if (!rows.length) throw new ApiError('Không có dòng dữ liệu');
  if (rows.length > 20000) throw new ApiError('Tối đa 20.000 dòng mỗi lần nhập');
  const source = body.source === 'winsoft' ? 'winsoft' : 'excel';
  const mode = body.mode === 'skip' ? 'skip' : 'update';
  const errors = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;
  const seen = new Set();
  for (let i = 0; i < rows.length; i++) {
    let t;
    try {
      t = normThuoc(rows[i], `Dòng ${rows[i].__row ?? i + 1}: `);
    } catch (e) {
      errors.push(e.message);
      continue;
    }
    if (seen.has(t.code)) {
      errors.push(`Dòng ${rows[i].__row ?? i + 1}: mã ${t.code} lặp trong file`);
      continue;
    }
    seen.add(t.code);
    await db.query('SAVEPOINT r');
    try {
      const given = Object.keys(rows[i]).filter((f) => f in THUOC_COLS && rows[i][f] != null && rows[i][f] !== '');
      const r = await upsertThuoc(db, cskcb, t, by(caller), source, mode === 'skip', given);
      if (!r) skipped++;
      else if (r.inserted) created++;
      else updated++;
      await db.query('RELEASE SAVEPOINT r');
    } catch (e) {
      await db.query('ROLLBACK TO SAVEPOINT r');
      errors.push(`Dòng ${rows[i].__row ?? i + 1}: ${e.message}`);
    }
  }
  return { created, updated, skipped, errors: errors.slice(0, 200), errorCount: errors.length };
}

// ---------------- Kho ----------------
async function listKho(db, cskcb) {
  return (await db.query('SELECT * FROM dm_kho WHERE cskcb_code = $1 ORDER BY stt, code', [cskcb])).rows;
}

async function saveKho(db, cskcb, body, caller) {
  const k = body.kho || {};
  const code = str(k.code);
  const name = str(k.name);
  if (!code || !name) throw new ApiError('Nhập mã kho và tên kho');
  const base = [cskcb, code, name, str(k.groupCode), bool(k.isDuTru), bool(k.isDongY), bool(k.duyetBv01), bool(k.locked), str(k.reportFrom), n(k.stt)];
  const vals = [...base, by(caller)];
  if (k.id) {
    const r = await db.query(
      `UPDATE dm_kho SET name = $3, group_code = $4, is_du_tru = $5, is_dong_y = $6, duyet_bv01 = $7, locked = $8, report_from = $9, stt = $10, updated_at = now()
        WHERE id = $11 AND cskcb_code = $1 AND code = $2 RETURNING id`,
      [...base, k.id]
    );
    if (!r.rowCount) throw new ApiError('Không tìm thấy kho (không đổi mã kho đã dùng)', 404);
    return { id: r.rows[0].id, message: 'Cập nhật danh mục kho thành công!' };
  }
  const r = await db.query(
    `INSERT INTO dm_kho (cskcb_code, code, name, group_code, is_du_tru, is_dong_y, duyet_bv01, locked, report_from, stt, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (cskcb_code, code) DO NOTHING RETURNING id`,
    vals
  );
  if (!r.rowCount) throw new ApiError(`Mã kho ${code} đã tồn tại`, 409);
  return { id: r.rows[0].id, message: 'Thêm danh mục kho thành công!' };
}

async function deleteKho(db, cskcb, body) {
  const cur = await db.query('SELECT code FROM dm_kho WHERE id = $1 AND cskcb_code = $2', [body.id, cskcb]);
  if (!cur.rowCount) throw new ApiError('Không tìm thấy kho', 404);
  const code = cur.rows[0].code;
  const used = await db.query(
    'SELECT 1 FROM stock_voucher WHERE cskcb_code = $1 AND (warehouse_code = $2 OR to_warehouse = $2) LIMIT 1',
    [cskcb, code]
  );
  if (used.rowCount) throw new ApiError('Kho đã sử dụng không cho phép xóa !', 409);
  await db.query('DELETE FROM dm_kho WHERE id = $1', [body.id]);
  return { deleted: 1 };
}

// ---------------- Toa mẫu ----------------
async function listToaMau(db, cskcb, q) {
  const p = [cskcb];
  let w = 't.cskcb_code = $1';
  if (q.kind) {
    p.push(q.kind);
    w += ` AND t.kind = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT t.*, (SELECT count(*)::int FROM dm_toa_mau_line l WHERE l.toa_id = t.id) AS line_count
       FROM dm_toa_mau t WHERE ${w} ORDER BY t.code`,
    p
  );
  return rows;
}

async function getToaMau(db, cskcb, q) {
  const t = await db.query('SELECT * FROM dm_toa_mau WHERE id = $1 AND cskcb_code = $2', [q.id, cskcb]);
  if (!t.rowCount) throw new ApiError('Vui lòng chọn toa mẫu cần xem chi tiết toa.', 404);
  const lines = await db.query('SELECT * FROM dm_toa_mau_line WHERE toa_id = $1 ORDER BY line_no', [q.id]);
  return { ...t.rows[0], lines: lines.rows };
}

async function saveToaMau(db, cskcb, body, caller) {
  const h = body.toa || {};
  const name = str(h.name);
  if (!name) throw new ApiError('Nhập tên toa thuốc mẫu!');
  const lines = Array.isArray(h.lines) ? h.lines : [];
  if (!lines.length) throw new ApiError('Nhập chi tiết thuốc cho toa mẫu!');
  const seen = new Set();
  for (const l of lines) {
    const c = str(l.medCode);
    if (!c) throw new ApiError('Chọn thuốc cho từng dòng toa mẫu');
    if (seen.has(c)) throw new ApiError(`Thuốc đã được kê trong toa thuốc! (${c})`);
    seen.add(c);
  }
  let id = h.id;
  let code = str(h.code);
  const kind = h.kind === 'dong-y' ? 'dong-y' : 'tay-y';
  if (id) {
    const r = await db.query(
      'UPDATE dm_toa_mau SET name = $3, kind = $4, owner = $5, note = $6, updated_at = now() WHERE id = $1 AND cskcb_code = $2 RETURNING code',
      [id, cskcb, name, kind, str(h.owner), str(h.note)]
    );
    if (!r.rowCount) throw new ApiError('Không tìm thấy toa mẫu', 404);
    code = r.rows[0].code;
    await db.query('DELETE FROM dm_toa_mau_line WHERE toa_id = $1', [id]);
  } else {
    if (!code) {
      await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`toa-mau:${cskcb}`]);
      const { rows } = await db.query(
        `SELECT coalesce(max(substring(code from 3)::int), 0) + 1 AS s FROM dm_toa_mau WHERE cskcb_code = $1 AND code ~ '^TM[0-9]+$'`,
        [cskcb]
      );
      code = `TM${String(rows[0].s).padStart(4, '0')}`;
    }
    const r = await db.query(
      `INSERT INTO dm_toa_mau (cskcb_code, code, name, kind, owner, note, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (cskcb_code, code) DO NOTHING RETURNING id`,
      [cskcb, code, name, kind, str(h.owner), str(h.note), by(caller)]
    );
    if (!r.rowCount) throw new ApiError(`Mã toa mẫu ${code} đã tồn tại`, 409);
    id = r.rows[0].id;
  }
  const meds = await db.query('SELECT code, name, unit, rx_unit, active_ingredient, content FROM dm_thuoc WHERE cskcb_code = $1 AND code = ANY($2)', [cskcb, [...seen]]);
  const byCode = new Map(meds.rows.map((m) => [m.code, m]));
  let i = 0;
  for (const l of lines) {
    const m = byCode.get(String(l.medCode).trim());
    const days = Math.max(1, Math.round(n(l.days) || 1));
    const perDay = n(l.sang) + n(l.trua) + n(l.chieu) + n(l.toi);
    const qty = n(l.qty) > 0 ? n(l.qty) : perDay * days;
    if ([l.sang, l.trua, l.chieu, l.toi, l.qty].some((v) => n(v) < 0)) throw new ApiError('Số lượng không được âm');
    await db.query(
      `INSERT INTO dm_toa_mau_line (toa_id, line_no, med_code, med_name, active_ingredient, content, unit, sang, trua, chieu, toi, days, qty, usage, note)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [id, ++i, String(l.medCode).trim(), str(l.medName) || m?.name || null, m?.active_ingredient ?? str(l.activeIngredient), m?.content ?? str(l.content),
        str(l.unit) || m?.rx_unit || m?.unit || null, n(l.sang), n(l.trua), n(l.chieu), n(l.toi), days, qty, str(l.usage), str(l.note)]
    );
  }
  return { id, code };
}

async function deleteToaMau(db, cskcb, body) {
  const r = await db.query('DELETE FROM dm_toa_mau WHERE id = $1 AND cskcb_code = $2', [body.id, cskcb]);
  if (!r.rowCount) throw new ApiError('Không tìm thấy toa mẫu', 404);
  return { deleted: 1 };
}

// ---------------- Thiết lập người dùng ----------------
const userOf = (caller) => {
  const u = by(caller);
  if (!u) throw new ApiError('Không xác định được người dùng', 401);
  return u;
};
const PREF_KEYS = new Set(['dhst-mac-dinh', 'ksk-mac-dinh', 'in-mac-dinh', 'lcd-2-day-so']);

async function getPref(db, cskcb, q, caller) {
  if (!PREF_KEYS.has(q.key)) throw new ApiError('Khóa thiết lập không hợp lệ');
  const { rows } = await db.query('SELECT value FROM user_pref WHERE cskcb_code = $1 AND user_ref = $2 AND key = $3', [cskcb, userOf(caller), q.key]);
  return { value: rows[0]?.value ?? null };
}

const DHST_RANGE = { mach: [20, 250], nhietDo: [30, 45], haTren: [40, 300], haDuoi: [20, 200], nhipTho: [5, 80], canNang: [0.5, 300], chieuCao: [20, 250] };

async function savePref(db, cskcb, body, caller) {
  if (!PREF_KEYS.has(body.key)) throw new ApiError('Khóa thiết lập không hợp lệ');
  const v = body.value ?? null;
  if (body.key === 'dhst-mac-dinh' && v) {
    for (const [k, [lo, hi]] of Object.entries(DHST_RANGE)) {
      if (v[k] == null || v[k] === '') continue;
      const x = Number(v[k]);
      if (!Number.isFinite(x) || x < lo || x > hi) throw new ApiError(`Giá trị DHST "${k}" phải trong khoảng ${lo}–${hi}`);
    }
  }
  await db.query(
    `INSERT INTO user_pref (cskcb_code, user_ref, key, value) VALUES ($1,$2,$3,$4)
     ON CONFLICT (cskcb_code, user_ref, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [cskcb, userOf(caller), body.key, JSON.stringify(v)]
  );
  return { ok: true };
}

export const handleDanhMuc = makeRouter('/dm/', {
  get: {
    '/dm/thuoc': listThuoc,
    '/dm/kho': listKho,
    '/dm/toa-mau': listToaMau,
    '/dm/toa-mau/get': getToaMau,
    '/dm/pref': getPref,
  },
  tx: {
    '/dm/thuoc/save': saveThuoc,
    '/dm/thuoc/xoa': deleteThuoc,
    '/dm/thuoc/an': hideThuoc,
    '/dm/thuoc/import': importThuoc,
    '/dm/kho/save': saveKho,
    '/dm/kho/xoa': deleteKho,
    '/dm/toa-mau/save': saveToaMau,
    '/dm/toa-mau/xoa': deleteToaMau,
    '/dm/pref/save': savePref,
  },
});
