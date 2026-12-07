/**
 * Đợt 8g — xét nghiệm KSK (/kskxn/*), ghi CSDL core, giới hạn theo cơ sở (qua ksk_contract.cskcb_code):
 *   GET  /kskxn/ds          frmKSK_Lab_LayMau / KetQuaNew_Result — DS dịch vụ XN của nhân viên KSK (lọc HĐ, ngày, trạng thái)
 *   POST /kskxn/lay-mau     lấy mẫu (cấp ID mẫu theo ngày của cơ sở) / hủy lấy mẫu (khi chưa có KQ)
 *   POST /kskxn/ket-qua     nhập kết quả theo chỉ số (tự gắn cờ H/L theo khoảng tham chiếu) → dịch vụ "đã thực hiện"
 *   GET  /kskxn/so          frmKSK_BC_SoXetNghiem — sổ XN KSK (mỗi dòng 1 XN có kết quả)
 *   GET  /kskxn/tong-hop    frmKSK_BC_TongHopKQCLS_BenhLy — tổng hợp KQ CLS bất thường theo chỉ số / dịch vụ
 * Dịch vụ XN = nhóm chứa "xét nghiệm" hoặc mã bắt đầu "XN". Hồ sơ đã duyệt thì không sửa.
 */
import { ApiError, by, day, makeRouter } from './route-util.mjs';

const IS_XN = `(s.group_name ILIKE '%xét nghiệm%' OR s.group_name ILIKE '%xet nghiem%' OR s.service_code ILIKE 'XN%')`;
const VN = (col) => `(${col} AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`;
const NORMAL_RE = /bình thường|chưa (ghi nhận|phát hiện) bất thường|không (thấy|phát hiện) bất thường|^\s*(bt|âm tính)\s*$/i;
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const num = (v) => {
  if (v == null || v === '') return null;
  const x = Number(String(v).replace(',', '.'));
  return Number.isFinite(x) ? x : null;
};

function range(q) {
  const to = day(q.to) || new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const from = day(q.from) || to;
  if (from > to) throw new ApiError('Từ ngày phải trước đến ngày');
  return { from, to };
}

/** Cờ theo khoảng tham chiếu: H (cao), L (thấp), '' (bình thường / không so được). */
export function flagOf(value, low, high) {
  const v = num(value);
  if (v == null) return '';
  if (low != null && v < low) return 'L';
  if (high != null && v > high) return 'H';
  return '';
}

const BASE = `FROM ksk_member_service s JOIN ksk_member m ON m.id = s.member_id JOIN ksk_contract c ON c.id = m.contract_id`;
const COLS = `s.id, s.service_code, s.service_name, s.group_name, s.performed, s.sample_at, s.sample_by, s.sample_no, s.lab_values, s.result_at, s.result_by, s.result_text,
  m.id AS member_id, m.staff_code, m.full_name, m.gender, m.birth_date, m.package_code, m.status AS member_status, m.checkin_at,
  c.id AS contract_id, c.contract_code, c.company_name`;

async function ds(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.contract_id) {
    p.push(q.contract_id);
    w += ` AND c.id = $${p.length}`;
  }
  if (q.trang_thai === 'cho-lay') w += ' AND s.sample_at IS NULL';
  else if (q.trang_thai === 'da-lay') w += ' AND s.sample_at IS NOT NULL AND s.result_at IS NULL';
  else if (q.trang_thai === 'co-kq') w += ' AND s.result_at IS NOT NULL';
  if (q.q) {
    p.push(`%${str(q.q, 60)}%`);
    w += ` AND (m.full_name ILIKE $${p.length} OR m.staff_code ILIKE $${p.length})`;
  }
  // Ngày: ngày tiếp nhận của nhân viên (hoặc ngày lấy mẫu nếu chưa tiếp nhận)
  const { rows } = await db.query(
    `SELECT ${COLS} ${BASE}
      WHERE c.cskcb_code = $1 AND ${IS_XN} AND ${VN('COALESCE(m.checkin_at, s.sample_at, s.created_at)')} BETWEEN $2 AND $3${w}
      ORDER BY c.contract_code, m.full_name, s.service_code LIMIT 5000`,
    p
  );
  return { rows };
}

async function layMau(client, cskcb, b, caller) {
  const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).filter(Boolean).map(String);
  if (!ids.length) throw new ApiError('Chọn dịch vụ xét nghiệm');
  const { rows } = await client.query(
    `SELECT s.id, s.sample_at, s.result_at, s.service_name, m.status, m.full_name ${BASE}
      WHERE s.id = ANY($1::uuid[]) AND c.cskcb_code = $2 AND ${IS_XN} FOR UPDATE OF s`,
    [ids, cskcb]
  );
  if (rows.length !== ids.length) throw new ApiError('Không tìm thấy dịch vụ XN', 404);
  for (const r of rows) if (r.status === 'da_duyet') throw new ApiError(`Hồ sơ ${r.full_name} đã duyệt`, 409);
  if (b.undo) {
    for (const r of rows) if (r.result_at) throw new ApiError(`${r.full_name} — ${r.service_name} đã có kết quả, không hủy lấy mẫu`, 409);
    await client.query('UPDATE ksk_member_service SET sample_at = NULL, sample_by = NULL, sample_no = NULL WHERE id = ANY($1::uuid[])', [ids]);
    return { huy: rows.length };
  }
  // ID mẫu: số thứ tự trong ngày của cơ sở; các XN của cùng nhân viên lấy cùng lúc dùng chung 1 ID mẫu
  await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`kskxn-sample-${cskcb}`]);
  const max = (await client.query(`SELECT COALESCE(max(s.sample_no), 0)::int AS n ${BASE} WHERE c.cskcb_code = $1 AND ${VN('s.sample_at')} = ${VN('now()')}`, [cskcb])).rows[0].n;
  const todo = (await client.query(`SELECT s.id, s.member_id FROM ksk_member_service s WHERE s.id = ANY($1::uuid[]) AND s.sample_at IS NULL ORDER BY s.member_id`, [ids])).rows;
  const noOf = new Map();
  let next = max;
  for (const r of todo) {
    if (!noOf.has(r.member_id)) noOf.set(r.member_id, ++next);
    await client.query('UPDATE ksk_member_service SET sample_at = now(), sample_by = $2, sample_no = $3 WHERE id = $1', [r.id, by(caller), noOf.get(r.member_id)]);
  }
  await client.query(`UPDATE ksk_member SET status = 'dang_kham', checkin_at = COALESCE(checkin_at, now()) WHERE id = ANY($1::uuid[]) AND status = 'cho_kham'`, [[...noOf.keys()]]);
  return { lay: todo.length, bo_qua: ids.length - todo.length };
}

async function ketQua(client, cskcb, b, caller) {
  const r = (
    await client.query(`SELECT s.id, s.sample_at, m.status, m.id AS member_id ${BASE} WHERE s.id = $1 AND c.cskcb_code = $2 AND ${IS_XN} FOR UPDATE OF s`, [str(b.id, 40), cskcb])
  ).rows[0];
  if (!r) throw new ApiError('Không tìm thấy dịch vụ XN', 404);
  if (r.status === 'da_duyet') throw new ApiError('Hồ sơ đã duyệt — hủy duyệt trước khi sửa', 409);
  if (!r.sample_at) throw new ApiError('Chưa lấy mẫu', 409);
  const values = [];
  for (const v of Array.isArray(b.values) ? b.values : []) {
    const code = str(v.code, 40);
    const value = str(v.value, 60);
    if (!code || !value) continue;
    const low = num(v.refLow ?? v.ref_low);
    const high = num(v.refHigh ?? v.ref_high);
    values.push({ code, name: str(v.name, 120) || code, value, unit: str(v.unit, 30) || null, ref_low: low, ref_high: high, flag: flagOf(value, low, high) });
  }
  if (!values.length) throw new ApiError('Nhập ít nhất một chỉ số');
  const bat = values.filter((v) => v.flag);
  const summary = str(b.conclusion, 500) || (bat.length ? `Bất thường: ${bat.map((v) => `${v.name} ${v.value}${v.unit ? ` ${v.unit}` : ''} (${v.flag === 'H' ? 'tăng' : 'giảm'})`).join('; ')}` : 'Các chỉ số trong giới hạn bình thường');
  await client.query(
    `UPDATE ksk_member_service SET lab_values = $2, result_text = $3, result_at = now(), result_by = $4, performed = true,
       performed_at = COALESCE(performed_at, now()), performed_by = COALESCE(performed_by, $4) WHERE id = $1`,
    [r.id, JSON.stringify(values), summary, by(caller)]
  );
  return { id: r.id, bat_thuong: bat.length, result_text: summary };
}

async function so(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.contract_id) {
    p.push(q.contract_id);
    w = ` AND c.id = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT ${COLS} ${BASE} WHERE c.cskcb_code = $1 AND ${IS_XN} AND s.result_at IS NOT NULL AND ${VN('s.result_at')} BETWEEN $2 AND $3${w}
      ORDER BY s.sample_at, s.sample_no, m.full_name, s.service_code`,
    p
  );
  return { rows };
}

async function tongHop(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.contract_id) {
    p.push(q.contract_id);
    w = ` AND c.id = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT ${COLS}, ${IS_XN} AS la_xn ${BASE}
      WHERE c.cskcb_code = $1 AND s.performed AND (s.result_text IS NOT NULL OR s.lab_values IS NOT NULL)
        AND NOT (s.group_name ILIKE '%khám%' AND NOT ${IS_XN}) AND ${VN('COALESCE(s.result_at, s.performed_at)')} BETWEEN $2 AND $3${w}`,
    p
  );
  // Gom: XN theo chỉ số (số làm, tăng, giảm); CĐHA / TDCN theo dịch vụ (số làm, có bệnh lý)
  const g = new Map();
  const chiTiet = [];
  const nv = new Set();
  for (const r of rows) {
    if (r.la_xn) {
      for (const v of r.lab_values || []) {
        const k = `XN|${v.code}`;
        const o = g.get(k) || { loai: 'Xét nghiệm', ma: v.code, ten: v.name, so_lam: 0, tang: 0, giam: 0, bat_thuong: 0 };
        o.so_lam++;
        if (v.flag === 'H') o.tang++;
        if (v.flag === 'L') o.giam++;
        if (v.flag) {
          o.bat_thuong++;
          nv.add(r.member_id);
          chiTiet.push({ ...pick(r), chi_so: v.name, ket_qua: `${v.value}${v.unit ? ` ${v.unit}` : ''}`, danh_gia: v.flag === 'H' ? 'Tăng' : 'Giảm' });
        }
        g.set(k, o);
      }
    } else {
      const k = `CLS|${r.service_code}`;
      const o = g.get(k) || { loai: r.group_name || 'CLS', ma: r.service_code, ten: r.service_name, so_lam: 0, tang: 0, giam: 0, bat_thuong: 0 };
      o.so_lam++;
      const benhLy = !!r.result_text && !NORMAL_RE.test(r.result_text);
      if (benhLy) {
        o.bat_thuong++;
        nv.add(r.member_id);
        chiTiet.push({ ...pick(r), chi_so: r.service_name, ket_qua: r.result_text, danh_gia: 'Bệnh lý' });
      }
      g.set(k, o);
    }
  }
  const tong = [...g.values()].map((o) => ({ ...o, ty_le: o.so_lam ? Math.round((o.bat_thuong / o.so_lam) * 1000) / 10 : 0 })).sort((a, b) => b.bat_thuong - a.bat_thuong || a.ten.localeCompare(b.ten));
  return { tong, chi_tiet: chiTiet, so_nv_bat_thuong: nv.size, so_nv: new Set(rows.map((r) => r.member_id)).size };
}
const pick = (r) => ({ contract_code: r.contract_code, company_name: r.company_name, staff_code: r.staff_code, full_name: r.full_name, gender: r.gender, birth_date: r.birth_date });

export const handleKskXn = makeRouter('/kskxn/', {
  get: { '/kskxn/ds': ds, '/kskxn/so': so, '/kskxn/tong-hop': tongHop },
  tx: { '/kskxn/lay-mau': layMau, '/kskxn/ket-qua': ketQua },
});
