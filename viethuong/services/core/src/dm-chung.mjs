/**
 * Danh mục / khai báo dùng chung HIS mới (đợt 5) — /dmc/*.
 * Cấu trúc từng loại: dm-chung-registry.mjs. Mỗi cơ sở một bộ; kiểm tra kiểu, bắt buộc, khoảng giá trị,
 * tham chiếu sang loại khác; không xóa khi đang được tham chiếu; nhật ký thay đổi.
 * Nhập từ WinSoft: client đọc form WinSoft (chỉ SELECT qua legacy-gateway) rồi gửi dòng lên đây — core không kết nối WinSoft.
 */
import { DM_BY_LOAI, DM_CHUNG } from './dm-chung-registry.mjs';
import { ApiError, by, makeRouter } from './route-util.mjs';

const SYS = new Set(['ma', 'ten', 'stt', 'an']);
const defOf = (loai) => {
  const d = DM_BY_LOAI.get(String(loai || ''));
  if (!d) throw new ApiError(`Loại danh mục không hợp lệ: ${loai}`);
  return d;
};
const str = (v) => (v == null ? '' : String(v).trim());

function toDate(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return undefined;
}
function toBool(v) {
  if (typeof v === 'boolean') return v;
  const s = str(v).toLowerCase();
  return ['1', 'true', 'x', 'có', 'co', 'yes'].includes(s);
}

/** Chuẩn hóa + kiểm tra 1 bản ghi theo định nghĩa; trả { ma, ten, stt, an, data } hoặc ném ApiError. */
export function normalize(def, input, { winsoft = false } = {}) {
  const out = { data: {} };
  const errs = [];
  for (const fd of def.fields) {
    let v = winsoft ? input[fd.s] : input[fd.k];
    if (winsoft && fd.s == null) v = undefined;
    if (winsoft && fd.map && v != null && fd.map[v] != null) v = fd.map[v];
    let val;
    switch (fd.t) {
      case 'int':
      case 'num': {
        if (v == null || str(v) === '') val = null;
        else {
          const x = Number(String(v).replace(/,/g, ''));
          if (!Number.isFinite(x) || (fd.t === 'int' && !Number.isInteger(x))) errs.push(`${fd.c}: phải là ${fd.t === 'int' ? 'số nguyên' : 'số'}`);
          else if (fd.min != null && x < fd.min) errs.push(`${fd.c}: tối thiểu ${fd.min}`);
          else if (fd.max != null && x > fd.max) errs.push(`${fd.c}: tối đa ${fd.max}`);
          val = x;
        }
        break;
      }
      case 'bool':
        val = toBool(v);
        break;
      case 'date': {
        val = toDate(v);
        if (val === undefined) {
          errs.push(`${fd.c}: ngày không hợp lệ`);
          val = null;
        }
        break;
      }
      case 'select': {
        val = str(v) || null;
        if (val && !fd.opts.includes(val)) errs.push(`${fd.c}: chọn một trong ${fd.opts.join(', ')}`);
        break;
      }
      default:
        val = str(v) || null;
        if (val && val.length > (fd.t === 'long' ? 20000 : 500)) errs.push(`${fd.c}: quá dài`);
    }
    if (fd.req && (val == null || val === '')) errs.push(`${fd.c}: bắt buộc nhập`);
    if (SYS.has(fd.k)) out[fd.k] = val;
    else out.data[fd.k] = val;
  }
  if (!errs.length && def.check) {
    const e = def.check({ ...out.data, ma: out.ma, ten: out.ten });
    if (e) errs.push(e);
  }
  if (errs.length) throw new ApiError(errs.join('; '));
  out.ma = out.ma == null ? null : String(out.ma);
  out.ten = out.ten == null ? '' : String(out.ten);
  out.stt = out.stt == null ? 0 : Number(out.stt);
  out.an = !!out.an;
  return out;
}

async function checkRefs(db, cskcb, def, rec) {
  for (const fd of def.fields.filter((x) => x.t === 'ref')) {
    const v = fd.k === 'ten' ? rec.ten : rec.data[fd.k];
    if (!v) continue;
    const { rows } = await db.query(`SELECT 1 FROM dm_chung WHERE cskcb_code = $1 AND loai = $2 AND ma = $3`, [cskcb, fd.ref, String(v)]);
    if (!rows.length) throw new ApiError(`${fd.c}: mã "${v}" chưa có trong danh mục ${DM_BY_LOAI.get(fd.ref)?.title || fd.ref}`);
  }
}
async function nextMa(db, cskcb, loai) {
  const { rows } = await db.query(
    `SELECT coalesce(max(ma::bigint), 0) + 1 AS n FROM dm_chung WHERE cskcb_code = $1 AND loai = $2 AND ma ~ '^[0-9]{1,15}$'`,
    [cskcb, loai]
  );
  return String(rows[0].n);
}
const log = (db, cskcb, loai, ma, action, before, after, caller) =>
  db.query(`INSERT INTO dm_chung_log (cskcb_code, loai, ma, action, before, after, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7)`, [
    cskcb, loai, ma, action, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null, by(caller),
  ]);
const rowOut = (r) => ({ id: r.id, ma: r.ma, ten: r.ten, stt: r.stt, an: r.an, nguon: r.nguon, ...r.data, updated_by: r.updated_by, updated_at: r.updated_at });

// ---------------- Handlers ----------------
function listLoai() {
  return {
    rows: DM_CHUNG.map((d) => ({
      loai: d.loai, title: d.title, group: d.group, forms: [].concat(d.form), autoMa: !!d.autoMa,
      src: d.src || null,
      fields: d.fields.map(({ k, c, t, req, opts, ref, w, min, max, s }) => ({ k, c, t, req: !!req, opts, ref, w, min, max, s })),
    })),
  };
}
async function demLoai(db, cskcb) {
  const { rows } = await db.query(`SELECT loai, count(*)::int AS n FROM dm_chung WHERE cskcb_code = $1 GROUP BY loai`, [cskcb]);
  return { rows };
}
async function list(db, cskcb, q) {
  const def = defOf(q.loai);
  const p = [cskcb, def.loai];
  let w = '';
  if (q.q) {
    p.push(`%${String(q.q).toLowerCase()}%`);
    w += ` AND (lower(ma) LIKE $${p.length} OR lower(ten) LIKE $${p.length} OR lower(data::text) LIKE $${p.length})`;
  }
  if (q.an !== '1') w += ' AND an = false';
  const { rows } = await db.query(`SELECT * FROM dm_chung WHERE cskcb_code = $1 AND loai = $2${w} ORDER BY stt, ma LIMIT 10000`, p);
  return { loai: def.loai, rows: rows.map(rowOut) };
}
async function lichSu(db, cskcb, q) {
  const def = defOf(q.loai);
  const { rows } = await db.query(
    `SELECT id::int AS id, ma, action, before, after, created_by, created_at FROM dm_chung_log WHERE cskcb_code = $1 AND loai = $2 AND ($3 = '' OR ma = $3) ORDER BY created_at DESC, id DESC LIMIT 500`,
    [cskcb, def.loai, str(q.ma)]
  );
  return { rows };
}

async function save(client, cskcb, b, caller) {
  const def = defOf(b.loai);
  const input = { ...(b.row || {}) };
  if (def.autoMa && !str(input.ma)) input.ma = await nextMa(client, cskcb, def.loai);
  const rec = normalize(def, input);
  if (!/^[\p{L}\p{N}._\-/ ]{1,64}$/u.test(rec.ma)) throw new ApiError('Mã chỉ gồm chữ, số, . _ - / (tối đa 64 ký tự)');
  await checkRefs(client, cskcb, def, rec);
  const oldMa = str(b.oldMa) || rec.ma;
  const { rows: ex } = await client.query(`SELECT * FROM dm_chung WHERE cskcb_code = $1 AND loai = $2 AND ma = $3 FOR UPDATE`, [cskcb, def.loai, oldMa]);
  if (b.isNew && ex.length) throw new ApiError(`Mã "${rec.ma}" đã có trong ${def.title}`, 409);
  if (!b.isNew && str(b.oldMa) && !ex.length) throw new ApiError('Không tìm thấy bản ghi cần sửa', 404);
  if (ex.length) {
    if (oldMa !== rec.ma) {
      const used = await usedBy(client, cskcb, def.loai, oldMa);
      if (used) throw new ApiError(`Không đổi mã: "${oldMa}" đang được dùng ở ${used}`, 409);
    }
    await client.query(
      `UPDATE dm_chung SET ma = $4, ten = $5, data = $6, stt = $7, an = $8, updated_by = $9, updated_at = now() WHERE cskcb_code = $1 AND loai = $2 AND ma = $3`,
      [cskcb, def.loai, oldMa, rec.ma, rec.ten, JSON.stringify(rec.data), rec.stt, rec.an, by(caller)]
    );
    await log(client, cskcb, def.loai, rec.ma, 'sua', rowOut(ex[0]), rec, caller);
    return { ma: rec.ma, action: 'sua' };
  }
  await client.query(
    `INSERT INTO dm_chung (cskcb_code, loai, ma, ten, data, stt, an, created_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)`,
    [cskcb, def.loai, rec.ma, rec.ten, JSON.stringify(rec.data), rec.stt, rec.an, by(caller)]
  );
  await log(client, cskcb, def.loai, rec.ma, 'them', null, rec, caller);
  return { ma: rec.ma, action: 'them' };
}

/** Loại khác (cùng cơ sở) đang tham chiếu mã này → tên loại, ngược lại null. */
async function usedBy(db, cskcb, loai, ma) {
  for (const d of DM_CHUNG) {
    for (const fd of d.fields.filter((x) => x.t === 'ref' && x.ref === loai)) {
      const col = fd.k === 'ten' ? 'ten' : `data->>'${fd.k}'`;
      const { rows } = await db.query(`SELECT ma FROM dm_chung WHERE cskcb_code = $1 AND loai = $2 AND ${col} = $3 LIMIT 1`, [cskcb, d.loai, ma]);
      if (rows.length) return `${d.title} (mã ${rows[0].ma})`;
    }
  }
  return null;
}
async function xoa(client, cskcb, b, caller) {
  const def = defOf(b.loai);
  const ma = str(b.ma);
  const { rows } = await client.query(`SELECT * FROM dm_chung WHERE cskcb_code = $1 AND loai = $2 AND ma = $3 FOR UPDATE`, [cskcb, def.loai, ma]);
  if (!rows.length) throw new ApiError('Không tìm thấy bản ghi', 404);
  const used = await usedBy(client, cskcb, def.loai, ma);
  if (used) throw new ApiError(`Không xóa được: đang dùng ở ${used} — hãy Khóa thay vì xóa`, 409);
  await client.query(`DELETE FROM dm_chung WHERE id = $1`, [rows[0].id]);
  await log(client, cskcb, def.loai, ma, 'xoa', rowOut(rows[0]), null, caller);
  return { deleted: 1 };
}
async function khoa(client, cskcb, b, caller) {
  const def = defOf(b.loai);
  const an = !!b.an;
  const { rowCount } = await client.query(`UPDATE dm_chung SET an = $4, updated_by = $5, updated_at = now() WHERE cskcb_code = $1 AND loai = $2 AND ma = $3`, [cskcb, def.loai, str(b.ma), an, by(caller)]);
  if (!rowCount) throw new ApiError('Không tìm thấy bản ghi', 404);
  await log(client, cskcb, def.loai, str(b.ma), an ? 'an' : 'hien', null, { an }, caller);
  return { ok: true };
}

/** Nhập các dòng đọc từ WinSoft (đã SELECT ở gateway). Dòng lỗi được báo lại, không chặn các dòng khác. */
async function nhap(client, cskcb, b, caller) {
  const def = defOf(b.loai);
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (!rows.length) throw new ApiError('Không có dòng nào để nhập');
  if (rows.length > 20000) throw new ApiError('Tối đa 20.000 dòng mỗi lần nhập');
  const ghiDe = !!b.ghiDe;
  const res = { them: 0, cap_nhat: 0, bo_qua: 0, loi: [] };
  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i] || {};
    let rec;
    try {
      rec = normalize(def, raw, { winsoft: true });
      if (!rec.ma) throw new ApiError('thiếu mã');
    } catch (e) {
      res.loi.push({ dong: i + 1, loi: e.message });
      continue;
    }
    // tham chiếu chưa có → bỏ giá trị (không chặn nhập)
    for (const fd of def.fields.filter((x) => x.t === 'ref' && x.k !== 'ten')) {
      const v = rec.data[fd.k];
      if (!v) continue;
      const { rows: r } = await client.query(`SELECT 1 FROM dm_chung WHERE cskcb_code = $1 AND loai = $2 AND ma = $3`, [cskcb, fd.ref, String(v)]);
      if (!r.length) rec.data[fd.k] = null;
    }
    const q = await client.query(
      `INSERT INTO dm_chung (cskcb_code, loai, ma, ten, data, stt, an, nguon, created_by, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7, 'winsoft', $8, $8)
       ON CONFLICT (cskcb_code, loai, ma) DO ${ghiDe ? `UPDATE SET ten = EXCLUDED.ten, data = EXCLUDED.data, stt = EXCLUDED.stt, an = EXCLUDED.an, nguon = 'winsoft', updated_by = EXCLUDED.updated_by, updated_at = now()` : 'NOTHING'}
       RETURNING (xmax = 0) AS inserted`,
      [cskcb, def.loai, rec.ma, rec.ten, JSON.stringify(rec.data), rec.stt, rec.an, by(caller)]
    );
    if (!q.rows.length) res.bo_qua++;
    else if (q.rows[0].inserted) res.them++;
    else res.cap_nhat++;
  }
  await log(client, cskcb, def.loai, '*', 'nhap', null, { them: res.them, cap_nhat: res.cap_nhat, bo_qua: res.bo_qua, loi: res.loi.length }, caller);
  return res;
}

export const handleDmChung = makeRouter('/dmc/', {
  get: { '/dmc/loai': listLoai, '/dmc/dem': demLoai, '/dmc/list': list, '/dmc/lich-su': lichSu },
  tx: { '/dmc/save': save, '/dmc/xoa': xoa, '/dmc/khoa': khoa, '/dmc/nhap': nhap },
});
