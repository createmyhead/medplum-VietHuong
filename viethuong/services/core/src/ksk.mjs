/**
 * Luồng 2 — Khám sức khỏe theo hợp đồng như WinSoft (iHealth):
 *  Gói khám (frmKSK_DMGoiKSK) → Hợp đồng (frmKSK_HopDong / DanhSachHopDong) → Danh sách nhân viên (thêm tay / Excel)
 *  → Duyệt chi tiết gói nhân viên (frmKSK_DuyetChiTietGoiDVNhanVien) → Tiếp nhận / thực hiện DV → Nhập kết quả
 *  (tiền sử, DHST, chuyên khoa, CLS, kết luận, phân loại) → Duyệt hồ sơ → Bảng kê chi phí, công nợ, thanh toán HĐ (frmKSK_PayContract).
 * Chỉ ghi CSDL core HIS mới.
 */
import { ApiError, by, day, makeRouter, n, round2 } from './route-util.mjs';

const MEMBER_FIELDS = [
  'staff_code', 'full_name', 'gender', 'birth_date', 'id_number', 'id_issue_date', 'id_issue_place', 'phone', 'address',
  'department', 'position', 'occupation', 'start_work', 'package_code',
];
const CONTRACT_FIELDS = [
  'company_code', 'company_name', 'tax_code', 'company_address', 'contract_number', 'title', 'content', 'sign_date', 'start_date',
  'end_date', 'signer', 'manager', 'contract_value', 'pay_installments', 'company_pays_all',
];
const DATE_F = new Set(['birth_date', 'id_issue_date', 'start_work', 'sign_date', 'start_date', 'end_date']);
const snake = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), v]));
const val = (k, v) => (DATE_F.has(k) ? day(v) : k === 'contract_value' ? n(v) : k === 'pay_installments' ? Math.max(1, n(v) || 1) : k === 'company_pays_all' ? !!v : v === '' ? null : v ?? null);

async function nextCode(client, cskcb, type, prefix, pad = 5) {
  const year = new Date().getFullYear();
  await client.query(`INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value) VALUES ($1,$2,$3,0) ON CONFLICT DO NOTHING`, [cskcb, type, year]);
  const seq = (await client.query(`UPDATE doc_sequence SET last_value = last_value + 1 WHERE cskcb_code=$1 AND doc_type=$2 AND year_num=$3 RETURNING last_value`, [cskcb, type, year])).rows[0].last_value;
  return `${prefix}${String(year).slice(2)}${String(seq).padStart(pad, '0')}`;
}

async function lockContract(client, cskcb, id, { allowLocked = false } = {}) {
  const { rows } = await client.query('SELECT * FROM ksk_contract WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [id, cskcb]);
  if (!rows[0]) throw new ApiError('Không tìm thấy hợp đồng', 404);
  if (rows[0].locked && !allowLocked) throw new ApiError('Hợp đồng đã khóa — mở khóa trước khi sửa', 409);
  return rows[0];
}

async function memberOf(db, cskcb, memberId, lock = false) {
  const { rows } = await db.query(
    `SELECT m.*, c.locked, c.cskcb_code, c.company_pays_all FROM ksk_member m JOIN ksk_contract c ON c.id = m.contract_id
      WHERE m.id = $1 AND c.cskcb_code = $2 ${lock ? 'FOR UPDATE OF m' : ''}`,
    [memberId, cskcb]
  );
  if (!rows[0]) throw new ApiError('Không tìm thấy nhân viên KSK', 404);
  return rows[0];
}

// ---------------- Gói khám ----------------
async function listPackages(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT p.*, COALESCE((SELECT json_agg(i ORDER BY i.line_no) FROM ksk_package_item i WHERE i.package_id = p.id), '[]') AS items,
            (SELECT COALESCE(sum(price),0) FROM ksk_package_item i WHERE i.package_id = p.id)::float AS total
       FROM ksk_package p WHERE p.cskcb_code = $1 AND ($2 = '1' OR NOT p.hidden) ORDER BY p.code`,
    [cskcb, q.all || '']
  );
  return rows;
}

async function savePackage(client, cskcb, b) {
  const code = String(b.code || '').trim();
  const name = String(b.name || '').trim();
  if (!code || !name) throw new ApiError('Nhập mã gói và tên gói');
  const r = await client.query(
    `INSERT INTO ksk_package (cskcb_code, code, name, hidden) VALUES ($1,$2,$3,$4)
     ON CONFLICT (cskcb_code, code) DO UPDATE SET name = EXCLUDED.name, hidden = EXCLUDED.hidden, updated_at = now() RETURNING id`,
    [cskcb, code, name, !!b.hidden]
  );
  const id = r.rows[0].id;
  if (Array.isArray(b.items)) {
    await client.query('DELETE FROM ksk_package_item WHERE package_id = $1', [id]);
    const seen = new Set();
    let i = 0;
    for (const it of b.items.map(snake)) {
      if (!it.service_code || seen.has(it.service_code)) continue;
      seen.add(it.service_code);
      await client.query(
        `INSERT INTO ksk_package_item (package_id, line_no, service_code, service_name, group_name, price) VALUES ($1,$2,$3,$4,$5,$6)`,
        [id, ++i, it.service_code, it.service_name || it.service_code, it.group_name || null, n(it.price)]
      );
    }
  }
  return { id };
}

// ---------------- Danh mục chức vụ / phòng ban ----------------
async function listDm(db, cskcb, q) {
  return (await db.query('SELECT kind, code, name FROM ksk_dm WHERE cskcb_code = $1 AND ($2 = \'\' OR kind = $2) ORDER BY kind, name', [cskcb, q.kind || ''])).rows;
}
async function saveDm(db, cskcb, b) {
  if (!['chuc_vu', 'phong_ban'].includes(b.kind)) throw new ApiError('Loại danh mục không hợp lệ');
  if (!b.code || !b.name) throw new ApiError('Nhập mã và tên');
  if (b.delete) await db.query('DELETE FROM ksk_dm WHERE cskcb_code=$1 AND kind=$2 AND code=$3', [cskcb, b.kind, b.code]);
  else
    await db.query(`INSERT INTO ksk_dm (cskcb_code, kind, code, name) VALUES ($1,$2,$3,$4) ON CONFLICT (cskcb_code, kind, code) DO UPDATE SET name = EXCLUDED.name`, [
      cskcb, b.kind, b.code, b.name,
    ]);
  return { ok: true };
}

// ---------------- Hợp đồng ----------------
async function contractTotals(db, contractId) {
  const { rows } = await db.query(
    `SELECT COALESCE(sum(s.price * s.qty),0)::float AS service_total,
            COALESCE(sum(s.price * s.qty) FILTER (WHERE s.payer = 'cty'),0)::float AS company_total,
            COALESCE(sum(s.price * s.qty) FILTER (WHERE s.payer = 'bn'),0)::float AS patient_total,
            COALESCE(sum(s.price * s.qty) FILTER (WHERE s.payer = 'cty' AND s.performed),0)::float AS company_performed,
            (SELECT COALESCE(sum(amount),0) FROM ksk_contract_payment p WHERE p.contract_id = $1)::float AS paid
       FROM ksk_member m JOIN ksk_member_service s ON s.member_id = m.id WHERE m.contract_id = $1`,
    [contractId]
  );
  return rows[0];
}

async function getContract(db, cskcb, q) {
  const { rows } = await db.query('SELECT * FROM ksk_contract WHERE id = $1 AND cskcb_code = $2', [q.id, cskcb]);
  if (!rows[0]) throw new ApiError('Không tìm thấy hợp đồng', 404);
  const c = rows[0];
  const members = (
    await db.query(
      `SELECT m.*, r.health_class, r.conclusion, r.approved_at AS result_approved_at, (r.history IS NOT NULL AND r.history <> '') AS has_history,
              (SELECT count(*) FROM ksk_member_service s WHERE s.member_id = m.id)::int AS service_count,
              (SELECT count(*) FROM ksk_member_service s WHERE s.member_id = m.id AND s.performed)::int AS performed_count,
              (SELECT COALESCE(sum(price*qty),0) FROM ksk_member_service s WHERE s.member_id = m.id)::float AS amount
         FROM ksk_member m LEFT JOIN ksk_result r ON r.member_id = m.id WHERE m.contract_id = $1 ORDER BY m.staff_code`,
      [c.id]
    )
  ).rows;
  const payments = (await db.query('SELECT * FROM ksk_contract_payment WHERE contract_id = $1 ORDER BY serial', [c.id])).rows;
  const t = await contractTotals(db, c.id);
  const value = n(c.contract_value) || t.company_total;
  return { ...c, members, payments, totals: { ...t, value, remaining: round2(value - t.paid) } };
}

async function listContracts(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT c.*, (SELECT count(*) FROM ksk_member m WHERE m.contract_id = c.id)::int AS member_count,
            (SELECT count(*) FROM ksk_member m WHERE m.contract_id = c.id AND m.status = 'da_duyet')::int AS approved_count,
            (SELECT COALESCE(sum(amount),0) FROM ksk_contract_payment p WHERE p.contract_id = c.id)::float AS paid
       FROM ksk_contract c
      WHERE c.cskcb_code = $1 AND c.locked = ($2 = '1')
        AND ($3::date IS NULL OR c.sign_date >= $3::date) AND ($4::date IS NULL OR c.sign_date <= $4::date)
        AND ($5 = '' OR c.company_name ILIKE '%' || $5 || '%' OR c.contract_code ILIKE '%' || $5 || '%' OR c.contract_number ILIKE '%' || $5 || '%')
      ORDER BY c.created_at DESC LIMIT 500`,
    [cskcb, q.locked || '0', q.byDate === '1' ? day(q.from) : null, q.byDate === '1' ? day(q.to) : null, q.q || '']
  );
  return rows;
}

async function saveContract(client, cskcb, body, caller) {
  const b = snake(body.contract || body);
  if (!String(b.company_name || '').trim()) throw new ApiError('Chọn công ty');
  if (b.start_date && b.end_date && day(b.end_date) < day(b.start_date)) throw new ApiError('Ngày kết thúc phải sau ngày bắt đầu');
  let id = body.id || b.id;
  if (id) {
    await lockContract(client, cskcb, id);
    await client.query(
      `UPDATE ksk_contract SET ${CONTRACT_FIELDS.map((k, i) => `${k} = $${i + 3}`).join(', ')}, updated_at = now() WHERE id = $1 AND cskcb_code = $2`,
      [id, cskcb, ...CONTRACT_FIELDS.map((k) => val(k, b[k]))]
    );
  } else {
    const code = await nextCode(client, cskcb, 'KSK_HD', 'HD');
    const r = await client.query(
      `INSERT INTO ksk_contract (cskcb_code, contract_code, created_by, ${CONTRACT_FIELDS.join(', ')})
       VALUES ($1,$2,$3,${CONTRACT_FIELDS.map((_, i) => `$${i + 4}`).join(',')}) RETURNING id`,
      [cskcb, code, by(caller), ...CONTRACT_FIELDS.map((k) => val(k, b[k]))]
    );
    id = r.rows[0].id;
  }
  return (db) => getContract(db, cskcb, { id });
}

async function setLock(client, cskcb, b) {
  await lockContract(client, cskcb, b.id, { allowLocked: true });
  await client.query('UPDATE ksk_contract SET locked = $2, updated_at = now() WHERE id = $1', [b.id, !!b.locked]);
  return (db) => getContract(db, cskcb, { id: b.id });
}

async function addPayment(client, cskcb, b, caller) {
  const c = await lockContract(client, cskcb, b.contractId, { allowLocked: true });
  if (!(n(b.amount) > 0)) throw new ApiError('Nhập số tiền thanh toán > 0');
  const t = await contractTotals(client, c.id);
  const value = n(c.contract_value) || t.company_total;
  if (value > 0 && t.paid + n(b.amount) - value > 0.001) throw new ApiError(`Vượt giá trị hợp đồng — còn phải thanh toán ${round2(value - t.paid)}`, 409);
  const serial = (await client.query('SELECT COALESCE(max(serial),0)+1 AS s FROM ksk_contract_payment WHERE contract_id = $1', [c.id])).rows[0].s;
  await client.query(
    `INSERT INTO ksk_contract_payment (contract_id, serial, pay_date, amount, method, payer, receiver, invoice_no, note, created_by)
     VALUES ($1,$2,COALESCE($3::date, CURRENT_DATE),$4,$5,$6,$7,$8,$9,$10)`,
    [c.id, serial, day(b.payDate), n(b.amount), b.method || null, b.payer || null, b.receiver || null, b.invoiceNo || null, b.note || null, by(caller)]
  );
  return (db) => getContract(db, cskcb, { id: c.id });
}

async function deletePayment(client, cskcb, b) {
  const { rows } = await client.query(
    `SELECT p.contract_id FROM ksk_contract_payment p JOIN ksk_contract c ON c.id = p.contract_id WHERE p.id = $1 AND c.cskcb_code = $2`,
    [b.id, cskcb]
  );
  if (!rows[0]) throw new ApiError('Không tìm thấy đợt thanh toán', 404);
  await client.query('DELETE FROM ksk_contract_payment WHERE id = $1', [b.id]);
  return (db) => getContract(db, cskcb, { id: rows[0].contract_id });
}

// ---------------- Nhân viên ----------------
async function copyPackage(client, cskcb, memberId, packageCode, payer) {
  const items = (
    await client.query(
      `SELECT i.* FROM ksk_package_item i JOIN ksk_package p ON p.id = i.package_id WHERE p.cskcb_code = $1 AND p.code = $2 ORDER BY i.line_no`,
      [cskcb, packageCode]
    )
  ).rows;
  if (!items.length) throw new ApiError(`Gói ${packageCode} chưa có dịch vụ`);
  for (const it of items)
    await client.query(
      `INSERT INTO ksk_member_service (member_id, service_code, service_name, group_name, price, source, payer)
       VALUES ($1,$2,$3,$4,$5,'goi',$6) ON CONFLICT (member_id, service_code) DO NOTHING`,
      [memberId, it.service_code, it.service_name, it.group_name, it.price, payer]
    );
}

async function saveMembers(client, cskcb, b) {
  const c = await lockContract(client, cskcb, b.contractId);
  const list = (b.members || []).map(snake);
  if (!list.length) throw new ApiError('Chưa có nhân viên');
  const codes = new Set();
  const saved = [];
  for (const [i, m] of list.entries()) {
    const row = `Dòng ${i + 1}${m.full_name ? ` (${m.full_name})` : ''}: `;
    if (!String(m.full_name || '').trim()) throw new ApiError(`${row}Nhập tên nhân viên!`);
    const g = String(m.gender || '').toLowerCase();
    m.gender = ['nam', 'male', 'm', '1'].includes(g) ? 'nam' : ['nu', 'nữ', 'female', 'f', '0', '2'].includes(g) ? 'nu' : g === 'khac' ? 'khac' : '';
    if (!m.gender) throw new ApiError(`${row}Chọn giới tính!`);
    if (!day(m.birth_date)) throw new ApiError(`${row}Nhập ngày sinh nhân viên!`);
    if (!m.package_code) throw new ApiError(`${row}Chọn gói dịch vụ khám sức khỏe!`);
    const pk = await client.query('SELECT 1 FROM ksk_package WHERE cskcb_code = $1 AND code = $2', [cskcb, m.package_code]);
    if (!pk.rowCount) throw new ApiError(`${row}Gói ${m.package_code} không có trong danh mục`);
    if (!m.staff_code) m.staff_code = await nextCode(client, cskcb, `KSK_NV_${c.contract_code}`.slice(0, 64), 'NV', 4);
    if (codes.has(m.staff_code)) throw new ApiError(`${row}Mã nhân viên đã tồn tại vui lòng xem lại!`, 409);
    codes.add(m.staff_code);
    const payer = 'cty';
    if (m.id) {
      const old = await memberOf(client, cskcb, m.id, true);
      if (old.contract_id !== c.id) throw new ApiError(`${row}Nhân viên không thuộc hợp đồng`, 400);
      await client.query(
        `UPDATE ksk_member SET ${MEMBER_FIELDS.map((k, j) => `${k} = $${j + 2}`).join(', ')} WHERE id = $1`,
        [m.id, ...MEMBER_FIELDS.map((k) => val(k, m[k]))]
      );
      if (old.package_code !== m.package_code) {
        const done = await client.query('SELECT 1 FROM ksk_member_service WHERE member_id = $1 AND performed', [m.id]);
        if (done.rowCount) throw new ApiError(`${row}Đã thực hiện dịch vụ — không đổi gói`, 409);
        await client.query(`DELETE FROM ksk_member_service WHERE member_id = $1 AND source = 'goi'`, [m.id]);
        await copyPackage(client, cskcb, m.id, m.package_code, payer);
      }
      saved.push(m.id);
    } else {
      const ex = await client.query('SELECT 1 FROM ksk_member WHERE contract_id = $1 AND staff_code = $2', [c.id, m.staff_code]);
      if (ex.rowCount) throw new ApiError(`${row}Mã nhân viên đã tồn tại vui lòng xem lại!`, 409);
      const r = await client.query(
        `INSERT INTO ksk_member (contract_id, ${MEMBER_FIELDS.join(', ')}) VALUES ($1,${MEMBER_FIELDS.map((_, j) => `$${j + 2}`).join(',')}) RETURNING id`,
        [c.id, ...MEMBER_FIELDS.map((k) => val(k, m[k]))]
      );
      await copyPackage(client, cskcb, r.rows[0].id, m.package_code, payer);
      saved.push(r.rows[0].id);
    }
  }
  return (db) => getContract(db, cskcb, { id: c.id }).then((x) => ({ ...x, saved }));
}

async function deleteMembers(client, cskcb, b) {
  const ids = b.ids || [];
  let contractId;
  for (const id of ids) {
    const m = await memberOf(client, cskcb, id, true);
    if (m.locked) throw new ApiError('Hợp đồng đã khóa', 409);
    if (m.status !== 'cho_kham') throw new ApiError(`${m.full_name} đã tiếp nhận khám — không xóa được`, 409);
    contractId = m.contract_id;
    await client.query('DELETE FROM ksk_member WHERE id = $1', [id]);
  }
  return (db) => (contractId ? getContract(db, cskcb, { id: contractId }) : { ok: true });
}

async function memberDetail(db, cskcb, q) {
  const m = await memberOf(db, cskcb, q.id);
  const services = (await db.query('SELECT * FROM ksk_member_service WHERE member_id = $1 ORDER BY source, group_name NULLS LAST, service_name', [m.id])).rows;
  const result = (await db.query('SELECT * FROM ksk_result WHERE member_id = $1', [m.id])).rows[0] || null;
  const contract = (await db.query('SELECT id, contract_code, contract_number, company_name, title, start_date, end_date FROM ksk_contract WHERE id = $1', [m.contract_id])).rows[0];
  return { ...m, services, result, contract };
}

/** Duyệt chi tiết gói nhân viên: DV theo gói + DV chỉ định thêm (công ty hoặc nhân viên trả). DV đã thực hiện không được bỏ. */
async function approveServices(client, cskcb, b, caller) {
  const m = await memberOf(client, cskcb, b.memberId, true);
  if (m.locked) throw new ApiError('Hợp đồng đã khóa', 409);
  if (m.status === 'da_duyet') throw new ApiError('Hồ sơ đã duyệt — hủy duyệt trước', 409);
  const want = new Map((b.services || []).map(snake).filter((s) => s.service_code).map((s) => [s.service_code, s]));
  const cur = (await client.query('SELECT * FROM ksk_member_service WHERE member_id = $1', [m.id])).rows;
  for (const s of cur) {
    if (!want.has(s.service_code)) {
      if (s.performed) throw new ApiError(`${s.service_name} đã thực hiện — không bỏ được`, 409);
      await client.query('DELETE FROM ksk_member_service WHERE id = $1', [s.id]);
    }
  }
  for (const s of want.values()) {
    const source = s.source === 'them' ? 'them' : 'goi';
    // DV theo gói: công ty trả; DV chỉ định thêm: công ty trả nếu HĐ "CTy chi trả tất cả DVKT phát sinh", ngược lại nhân viên trả
    const payer = s.payer ? (s.payer === 'bn' ? 'bn' : 'cty') : source === 'them' && !m.company_pays_all ? 'bn' : 'cty';
    await client.query(
      `INSERT INTO ksk_member_service (member_id, service_code, service_name, group_name, price, qty, source, payer, ordered_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (member_id, service_code) DO UPDATE SET price = EXCLUDED.price, qty = EXCLUDED.qty, payer = EXCLUDED.payer,
         source = EXCLUDED.source, service_name = EXCLUDED.service_name, group_name = EXCLUDED.group_name`,
      [m.id, s.service_code, s.service_name || s.service_code, s.group_name || null, n(s.price), n(s.qty) || 1, source, payer, by(caller)]
    );
  }
  await client.query('UPDATE ksk_member SET services_approved_at = COALESCE($2::timestamptz, now()), services_approved_by = $3 WHERE id = $1', [
    m.id, b.approvedAt || null, by(caller),
  ]);
  return (db) => memberDetail(db, cskcb, { id: m.id });
}

async function checkin(client, cskcb, b) {
  const m = await memberOf(client, cskcb, b.memberId, true);
  if (m.status === 'da_duyet') throw new ApiError('Hồ sơ đã duyệt', 409);
  await client.query(
    `UPDATE ksk_member SET status = CASE WHEN status = 'cho_kham' THEN 'dang_kham' ELSE status END, checkin_at = COALESCE(checkin_at, now()),
       patient_ref = COALESCE($2, patient_ref), encounter_ref = COALESCE($3, encounter_ref) WHERE id = $1`,
    [m.id, b.patientRef || null, b.encounterRef || null]
  );
  return (db) => memberDetail(db, cskcb, { id: m.id });
}

async function performService(client, cskcb, b, caller) {
  const { rows } = await client.query(
    `SELECT s.*, m.status, m.id AS mid FROM ksk_member_service s JOIN ksk_member m ON m.id = s.member_id JOIN ksk_contract c ON c.id = m.contract_id
      WHERE s.id = $1 AND c.cskcb_code = $2 FOR UPDATE OF s`,
    [b.id, cskcb]
  );
  if (!rows[0]) throw new ApiError('Không tìm thấy dịch vụ', 404);
  if (rows[0].status === 'da_duyet') throw new ApiError('Hồ sơ đã duyệt', 409);
  const done = b.performed !== false;
  await client.query(
    `UPDATE ksk_member_service SET performed = $2, performed_at = CASE WHEN $2 THEN now() ELSE NULL END, performed_by = CASE WHEN $2 THEN $3 ELSE NULL END,
       result_text = COALESCE($4, result_text) WHERE id = $1`,
    [b.id, done, by(caller), b.resultText ?? null]
  );
  await client.query(`UPDATE ksk_member SET status = 'dang_kham', checkin_at = COALESCE(checkin_at, now()) WHERE id = $1 AND status = 'cho_kham'`, [rows[0].mid]);
  return (db) => memberDetail(db, cskcb, { id: rows[0].mid });
}

async function saveResult(client, cskcb, b, caller) {
  const m = await memberOf(client, cskcb, b.memberId, true);
  if (m.status === 'da_duyet') throw new ApiError('Hồ sơ đã duyệt — hủy duyệt trước khi sửa', 409);
  const r = snake(b.result || b);
  if (r.health_class && !['I', 'II', 'III', 'IV', 'V'].includes(r.health_class)) throw new ApiError('Phân loại sức khỏe I–V');
  const v = r.vitals || {};
  if (n(v.height) > 0 && n(v.weight) > 0 && !v.bmi) v.bmi = round2(n(v.weight) / (n(v.height) / 100) ** 2);
  await client.query(
    `INSERT INTO ksk_result (member_id, history, family_history, vitals, specialties, cls_summary, conclusion, health_class, diseases, advice, doctor, updated_by, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now())
     ON CONFLICT (member_id) DO UPDATE SET history = EXCLUDED.history, family_history = EXCLUDED.family_history, vitals = EXCLUDED.vitals,
       specialties = EXCLUDED.specialties, cls_summary = EXCLUDED.cls_summary, conclusion = EXCLUDED.conclusion, health_class = EXCLUDED.health_class,
       diseases = EXCLUDED.diseases, advice = EXCLUDED.advice, doctor = EXCLUDED.doctor, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [
      m.id, r.history ?? null, r.family_history ?? null, JSON.stringify(v), JSON.stringify(r.specialties || {}), r.cls_summary ?? null,
      r.conclusion ?? null, r.health_class || null, r.diseases ?? null, r.advice ?? null, r.doctor ?? null, by(caller),
    ]
  );
  const st = r.conclusion && r.health_class ? 'da_kham' : 'dang_kham';
  await client.query(`UPDATE ksk_member SET status = $2, checkin_at = COALESCE(checkin_at, now()) WHERE id = $1`, [m.id, st]);
  return (db) => memberDetail(db, cskcb, { id: m.id });
}

async function approveResult(client, cskcb, b, caller) {
  const m = await memberOf(client, cskcb, b.memberId, true);
  if (b.undo) {
    if (m.status !== 'da_duyet') throw new ApiError('Hồ sơ chưa duyệt', 409);
    const r = (await client.query('SELECT approved_by FROM ksk_result WHERE member_id = $1', [m.id])).rows[0];
    if (!caller.isSystemWide && r?.approved_by && r.approved_by !== by(caller)) throw new ApiError('Chỉ người duyệt hoặc quản trị được hủy duyệt', 403);
    await client.query('UPDATE ksk_result SET approved_by = NULL, approved_at = NULL WHERE member_id = $1', [m.id]);
    await client.query(`UPDATE ksk_member SET status = 'da_kham' WHERE id = $1`, [m.id]);
    return (db) => memberDetail(db, cskcb, { id: m.id });
  }
  const r = (await client.query('SELECT * FROM ksk_result WHERE member_id = $1', [m.id])).rows[0];
  if (!r?.conclusion || !r?.health_class) throw new ApiError('Chưa nhập kết luận và phân loại sức khỏe', 409);
  const left = (await client.query('SELECT service_name FROM ksk_member_service WHERE member_id = $1 AND NOT performed ORDER BY service_name', [m.id])).rows;
  if (left.length && !b.force) throw new ApiError(`Còn dịch vụ chưa thực hiện: ${left.map((x) => x.service_name).join(', ')}`, 409);
  await client.query('UPDATE ksk_result SET approved_by = $2, approved_at = now() WHERE member_id = $1', [m.id, by(caller)]);
  await client.query(`UPDATE ksk_member SET status = 'da_duyet' WHERE id = $1`, [m.id]);
  return (db) => memberDetail(db, cskcb, { id: m.id });
}

/** Kết quả XN/CLS cũ của cùng người ở các đợt KSK trước (frmKSK_Lab_DiaglogKetQuaXNHistory): theo CCCD hoặc họ tên + ngày sinh. */
async function history(db, cskcb, q) {
  const m = await memberOf(db, cskcb, q.id);
  const { rows } = await db.query(
    `SELECT c.contract_code, c.company_name, m2.checkin_at, s.service_code, s.service_name, s.result_text, s.performed_at, r.health_class, r.conclusion
       FROM ksk_member m2 JOIN ksk_contract c ON c.id = m2.contract_id
       JOIN ksk_member_service s ON s.member_id = m2.id AND s.performed
       LEFT JOIN ksk_result r ON r.member_id = m2.id
      WHERE c.cskcb_code = $1 AND m2.id <> $2
        AND (($3::text IS NOT NULL AND m2.id_number = $3) OR (lower(m2.full_name) = lower($4) AND m2.birth_date = $5))
      ORDER BY s.performed_at DESC NULLS LAST LIMIT 500`,
    [cskcb, m.id, m.id_number || null, m.full_name, m.birth_date]
  );
  return rows;
}

// ---------------- Báo cáo ----------------
/** Bảng kê chi phí phát sinh chi tiết CLS (frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay) */
async function bangKe(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT c.contract_code, c.contract_number, c.company_name, m.staff_code, m.full_name, m.gender, extract(year FROM m.birth_date)::int AS birth_year,
            m.id_number, m.package_code, m.checkin_at, m.services_approved_at, m.status, s.service_code, s.service_name, s.group_name,
            s.qty::float AS qty, s.price::float AS price, (s.qty * s.price)::float AS amount, s.payer, s.source, s.performed, s.performed_at, s.performed_by,
            s.ordered_by
       FROM ksk_member_service s JOIN ksk_member m ON m.id = s.member_id JOIN ksk_contract c ON c.id = m.contract_id
      WHERE c.cskcb_code = $1 AND ($2 = '' OR c.id::text = $2)
        AND ($3::date IS NULL OR COALESCE(s.performed_at, m.checkin_at, m.created_at) >= $3::date)
        AND ($4::date IS NULL OR COALESCE(s.performed_at, m.checkin_at, m.created_at) < $4::date + 1)
        AND ($5 = '' OR ($5 = 'done' AND s.performed) OR ($5 = 'todo' AND NOT s.performed))
        AND ($6 = '' OR s.source = $6)
      ORDER BY c.company_name, m.full_name, s.group_name NULLS LAST, s.service_name`,
    [cskcb, q.contractId || '', day(q.from), day(q.to), q.performed || '', q.source || '']
  );
  const sum = (f) => round2(rows.filter(f).reduce((a, r) => a + r.amount, 0));
  return {
    rows,
    totals: {
      all: sum(() => true),
      company: sum((r) => r.payer === 'cty'),
      patient: sum((r) => r.payer === 'bn'),
      performed: sum((r) => r.performed),
      members: new Set(rows.map((r) => `${r.contract_code}/${r.staff_code}`)).size,
    },
  };
}

/** DS nhân viên chưa duyệt hồ sơ khám (frmKSK_BC_DSNhanVienChuaDuyetHSKham) + tổng quát / tiền sử bệnh. */
async function members(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT m.id, m.staff_code, m.full_name, m.gender, m.birth_date, m.id_number, m.department, m.position, m.package_code, m.status, m.checkin_at,
            m.services_approved_at, c.id AS contract_id, c.contract_code, c.company_name, r.history, r.vitals, r.conclusion, r.health_class,
            r.approved_at, r.approved_by,
            (SELECT count(*) FROM ksk_member_service s WHERE s.member_id = m.id AND NOT s.performed)::int AS todo,
            (SELECT count(*) FROM ksk_member_service s WHERE s.member_id = m.id AND s.source = 'them')::int AS extra
       FROM ksk_member m JOIN ksk_contract c ON c.id = m.contract_id LEFT JOIN ksk_result r ON r.member_id = m.id
      WHERE c.cskcb_code = $1 AND ($2 = '' OR c.id::text = $2)
        AND ($3::date IS NULL OR COALESCE(m.checkin_at, m.created_at) >= $3::date) AND ($4::date IS NULL OR COALESCE(m.checkin_at, m.created_at) < $4::date + 1)
        AND ($5 = '' OR ($5 = 'chua_duyet' AND m.status <> 'da_duyet' AND m.status <> 'cho_kham') OR ($5 = 'da_duyet' AND m.status = 'da_duyet')
             OR ($5 = 'tien_su' AND m.status <> 'cho_kham') OR ($5 = 'them' AND EXISTS (SELECT 1 FROM ksk_member_service s WHERE s.member_id = m.id AND s.source = 'them')))
        AND ($6 = '' OR m.full_name ILIKE '%' || $6 || '%' OR m.staff_code ILIKE '%' || $6 || '%')
      ORDER BY c.company_name, m.full_name LIMIT 2000`,
    [cskcb, q.contractId || '', day(q.from), day(q.to), q.kind || '', q.q || '']
  );
  return rows;
}

/** Theo dõi công nợ khách hàng (frmKSK_BC_TheoDoiCongNoKH) */
async function congNo(db, cskcb, q) {
  const list = await listContracts(db, cskcb, { ...q, locked: q.locked || '0' });
  const out = [];
  for (const c of list) {
    const t = await contractTotals(db, c.id);
    const value = n(c.contract_value) || t.company_total;
    out.push({ id: c.id, contract_code: c.contract_code, contract_number: c.contract_number, company_name: c.company_name, sign_date: c.sign_date,
      value, company_total: t.company_total, company_performed: t.company_performed, patient_total: t.patient_total, paid: t.paid, remaining: round2(value - t.paid) });
  }
  return out;
}

export const handleKsk = makeRouter('/ksk/', {
  get: {
    '/ksk/goi': listPackages,
    '/ksk/dm': listDm,
    '/ksk/hop-dong': listContracts,
    '/ksk/hop-dong/get': getContract,
    '/ksk/nhan-vien/get': memberDetail,
    '/ksk/nhan-vien/lich-su': history,
    '/ksk/nhan-vien': members,
    '/ksk/bang-ke': bangKe,
    '/ksk/cong-no': congNo,
  },
  post: { '/ksk/dm/save': saveDm },
  tx: {
    '/ksk/goi/save': savePackage,
    '/ksk/hop-dong/save': saveContract,
    '/ksk/hop-dong/khoa': setLock,
    '/ksk/hop-dong/thanh-toan': addPayment,
    '/ksk/hop-dong/thanh-toan/xoa': deletePayment,
    '/ksk/nhan-vien/save': saveMembers,
    '/ksk/nhan-vien/xoa': deleteMembers,
    '/ksk/nhan-vien/dich-vu': approveServices,
    '/ksk/nhan-vien/tiep-nhan': checkin,
    '/ksk/dich-vu/thuc-hien': performService,
    '/ksk/ket-qua/save': saveResult,
    '/ksk/ket-qua/duyet': approveResult,
  },
});
