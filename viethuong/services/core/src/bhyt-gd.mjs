/**
 * BHYT giám định (đợt 4b) — /bhyt/*:
 *   - Trạng thái gửi hồ sơ GĐ theo MA_LK + nhật ký xuất / ký số / gửi cổng (p_ReportBHYT_Upd_SendFile_MA_LK,
 *     lưới "Kết quả upload File" của frmBHYT_UploadHSGDBHYT). Chỉ hồ sơ lượt khám HIS mới (Encounter Medplum).
 *   - Bảng check-in QĐ 4750/3176 (frmBHYT_QD130_DanhSach_CheckIn: p_130_checkin, p_130_checkin_update_Receive).
 *   - Nhập file XML để xem / đối chiếu (frmHis_ImportFileXML).
 * Ký số & gọi cổng BHXH vẫn ở legacy-gateway; core chỉ lưu kết quả.
 */
import crypto from 'node:crypto';
import { ApiError, by, day, makeRouter, n, round2 } from './route-util.mjs';

const ENC_RE = /^Encounter\/[A-Za-z0-9.-]{1,64}$/;
const LOG_ACTIONS = ['xuat', 'ky-so', 'xuat-hssk', 'gui-thu', 'gui-cong', 'danh-dau'];
const CHECKIN_ACTIONS = ['checkin-xuat', 'checkin-thu', 'checkin'];
const MAX_HS = 5000;

const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};

function range(q, def = 31) {
  const to = day(q.to) || new Date().toISOString().slice(0, 10);
  const from = day(q.from) || new Date(Date.parse(to) - def * 86400000).toISOString().slice(0, 10);
  if (from > to) throw new ApiError('Từ ngày phải trước đến ngày');
  return { from, to };
}

/** Chuẩn hóa danh sách hồ sơ: MA_LK + Encounter HIS mới (bắt buộc). */
function hoSoList(list) {
  if (!Array.isArray(list) || !list.length) throw new ApiError('Chưa chọn hồ sơ');
  if (list.length > MAX_HS) throw new ApiError(`Tối đa ${MAX_HS} hồ sơ mỗi lần`);
  const seen = new Set();
  return list.map((h) => {
    const maLk = str(h?.maLk, 100);
    if (!maLk) throw new ApiError('Hồ sơ thiếu MA_LK');
    if (seen.has(maLk)) throw new ApiError(`MA_LK trùng trong danh sách: ${maLk}`);
    seen.add(maLk);
    const encounterRef = str(h?.encounterRef, 80);
    if (!ENC_RE.test(encounterRef)) throw new ApiError(`Hồ sơ ${maLk} không phải lượt khám trên HIS mới — hồ sơ WinSoft gửi bằng WinSoft`);
    return { maLk, encounterRef, tTongchi: h.tTongchi == null ? null : round2(n(h.tTongchi)), tBhtt: h.tBhtt == null ? null : round2(n(h.tBhtt)) };
  });
}

async function existing(db, cskcb, maLks) {
  const { rows } = await db.query(`SELECT * FROM bhyt_hs_gui WHERE cskcb_code = $1 AND ma_lk = ANY($2::text[])`, [cskcb, maLks]);
  return new Map(rows.map((r) => [r.ma_lk, r]));
}

// ---------------- Trạng thái gửi GĐ ----------------
async function trangThai(db, cskcb, q) {
  const maLks = str(q.maLk, 200000)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const p = [cskcb];
  let w = '';
  if (maLks.length) {
    p.push(maLks);
    w += ` AND ma_lk = ANY($2::text[])`;
  }
  if (q.status) {
    p.push(q.status);
    w += ` AND status = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT ma_lk, encounter_ref, status, so_lan_gui, file_name, ma_giao_dich, t_tongchi::float8 AS t_tongchi, t_bhtt::float8 AS t_bhtt,
            sent_by, sent_at, reopened_by, reopened_at, reopen_reason, updated_at
       FROM bhyt_hs_gui WHERE cskcb_code = $1${w} ORDER BY updated_at DESC LIMIT 5000`,
    p
  );
  return { rows };
}

/** Trước khi gửi: hồ sơ nào đã gửi GĐ (chưa mở lại) thì không gửi lại. */
async function kiemTraGui(db, cskcb, b) {
  const list = hoSoList(b.hoSo);
  const ex = await existing(db, cskcb, list.map((h) => h.maLk));
  const daGui = [];
  const khacLuot = [];
  for (const h of list) {
    const r = ex.get(h.maLk);
    if (!r) continue;
    if (r.encounter_ref !== h.encounterRef) khacLuot.push(h.maLk);
    else if (r.status === 'da_gui') daGui.push(h.maLk);
  }
  return { ok: !daGui.length && !khacLuot.length, da_gui: daGui, khac_luot: khacLuot };
}

async function ghiNhan(client, cskcb, b, caller) {
  const action = str(b.action, 16);
  if (!LOG_ACTIONS.includes(action)) throw new ApiError('Thao tác không hợp lệ');
  const list = hoSoList(b.hoSo);
  const ok = b.ok !== false;
  const final = ok && (action === 'gui-cong' || action === 'danh-dau');
  const user = by(caller);
  const ex = await existing(client, cskcb, list.map((h) => h.maLk));
  for (const h of list) {
    const r = ex.get(h.maLk);
    if (r && r.encounter_ref !== h.encounterRef) throw new ApiError(`MA_LK ${h.maLk} đã dùng cho lượt khám khác (${r.encounter_ref})`, 409);
    if (action === 'danh-dau' && r?.status === 'da_gui') throw new ApiError(`Hồ sơ đã gửi giám định: ${h.maLk}. Mở lại trước khi gửi lại.`, 409);
  }
  const fileName = str(b.fileName, 300) || null;
  const maGd = str(b.maGiaoDich, 100) || null;
  for (const h of list) {
    await client.query(
      `INSERT INTO bhyt_hs_gui (cskcb_code, ma_lk, encounter_ref, t_tongchi, t_bhtt, status, so_lan_gui, file_name, ma_giao_dich, sent_by, sent_at)
       VALUES ($1, $2, $3, $4, $5, CASE WHEN $6 THEN 'da_gui' ELSE 'chua_gui' END, CASE WHEN $6 THEN 1 ELSE 0 END,
               $7, CASE WHEN $6 THEN $8 END, CASE WHEN $6 THEN $9 END, CASE WHEN $6 THEN now() END)
       ON CONFLICT (cskcb_code, ma_lk) DO UPDATE SET
         t_tongchi = coalesce(EXCLUDED.t_tongchi, bhyt_hs_gui.t_tongchi),
         t_bhtt = coalesce(EXCLUDED.t_bhtt, bhyt_hs_gui.t_bhtt),
         status = CASE WHEN $6 THEN 'da_gui' ELSE bhyt_hs_gui.status END,
         so_lan_gui = bhyt_hs_gui.so_lan_gui + CASE WHEN $6 THEN 1 ELSE 0 END,
         file_name = CASE WHEN $6 THEN EXCLUDED.file_name ELSE coalesce(bhyt_hs_gui.file_name, EXCLUDED.file_name) END,
         ma_giao_dich = CASE WHEN $6 THEN $8 ELSE bhyt_hs_gui.ma_giao_dich END,
         sent_by = CASE WHEN $6 THEN $9 ELSE bhyt_hs_gui.sent_by END,
         sent_at = CASE WHEN $6 THEN now() ELSE bhyt_hs_gui.sent_at END,
         updated_at = now()`,
      [cskcb, h.maLk, h.encounterRef, h.tTongchi, h.tBhtt, final, fileName, maGd, user]
    );
  }
  const { rows } = await client.query(
    `INSERT INTO bhyt_gd_log (cskcb_code, action, file_name, ma_lk, so_hs, ok, ma_giao_dich, content, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, created_at`,
    [cskcb, action, fileName, list.map((h) => h.maLk), list.length, ok, maGd, str(b.content, 20000) || null, user]
  );
  return { id: rows[0].id, so_hs: list.length, da_gui: final ? list.length : 0 };
}

async function moLai(client, cskcb, b, caller) {
  const maLk = str(b.maLk, 100);
  const reason = str(b.reason, 500);
  if (!maLk) throw new ApiError('Thiếu MA_LK');
  if (!reason) throw new ApiError('Nhập lý do mở lại hồ sơ');
  const { rows } = await client.query(`SELECT status FROM bhyt_hs_gui WHERE cskcb_code = $1 AND ma_lk = $2 FOR UPDATE`, [cskcb, maLk]);
  if (!rows.length) throw new ApiError('Không tìm thấy hồ sơ', 404);
  if (rows[0].status !== 'da_gui') throw new ApiError('Chỉ mở lại hồ sơ đã gửi giám định');
  const user = by(caller);
  await client.query(
    `UPDATE bhyt_hs_gui SET status = 'mo_lai', reopened_by = $3, reopened_at = now(), reopen_reason = $4, updated_at = now() WHERE cskcb_code = $1 AND ma_lk = $2`,
    [cskcb, maLk, user, reason]
  );
  await client.query(`INSERT INTO bhyt_gd_log (cskcb_code, action, ma_lk, so_hs, content, created_by) VALUES ($1, 'mo-lai', $2, 1, $3, $4)`, [cskcb, [maLk], reason, user]);
  return { ok: true };
}

async function listLog(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.maLk) {
    p.push(str(q.maLk, 100));
    w += ` AND $${p.length} = ANY(ma_lk)`;
  }
  if (q.action) {
    p.push(String(q.action).split(','));
    w += ` AND action = ANY($${p.length}::text[])`;
  }
  const { rows } = await db.query(
    `SELECT id, action, file_name, ma_lk, so_hs, ok, ma_giao_dich, content, created_by, created_at
       FROM bhyt_gd_log
      WHERE cskcb_code = $1 AND (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2::date AND $3::date${w}
      ORDER BY created_at DESC LIMIT 2000`,
    p
  );
  return { from, to, rows };
}

// ---------------- Check-in ----------------
const CHECKIN_FIELDS = [
  'MA_LK', 'STT', 'MA_BN', 'HO_TEN', 'SO_CCCD', 'NGAY_SINH', 'GIOI_TINH', 'MA_THE_BHYT', 'MA_DKBD', 'GT_THE_TU', 'GT_THE_DEN',
  'MA_DOITUONG_KCB', 'NGAY_VAO', 'NGAY_VAO_NOI_TRU', 'LY_DO_VNT', 'MA_LY_DO_VNT', 'MA_LOAI_KCB', 'MA_CSKCB', 'MA_DICH_VU',
  'TEN_DICH_VU', 'MA_THUOC', 'TEN_THUOC', 'MA_VAT_TU', 'TEN_VAT_TU', 'NGAY_YL', 'DU_PHONG',
];

async function saveCheckin(client, cskcb, b) {
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (!rows.length) throw new ApiError('Không có hồ sơ check-in');
  if (rows.length > MAX_HS) throw new ApiError(`Tối đa ${MAX_HS} hồ sơ mỗi lần`);
  let saved = 0;
  let kept = 0;
  for (const r of rows) {
    const [h] = hoSoList([r]);
    const src = r.data && typeof r.data === 'object' ? r.data : {};
    const data = {};
    for (const f of CHECKIN_FIELDS) if (src[f] != null && src[f] !== '') data[f] = src[f];
    data.MA_LK = h.maLk;
    if (data.MA_CSKCB && String(data.MA_CSKCB) !== cskcb) throw new ApiError(`Hồ sơ ${h.maLk}: MA_CSKCB ${data.MA_CSKCB} khác cơ sở ${cskcb}`, 403);
    data.MA_CSKCB = cskcb;
    if (!data.HO_TEN) throw new ApiError(`Hồ sơ ${h.maLk} thiếu HO_TEN`);
    if (!data.NGAY_VAO) throw new ApiError(`Hồ sơ ${h.maLk} thiếu NGAY_VAO`);
    const nv = String(data.NGAY_VAO);
    const ngayVao = /^\d{8}/.test(nv) ? `${nv.slice(0, 4)}-${nv.slice(4, 6)}-${nv.slice(6, 8)}` : null;
    const res = await client.query(
      `INSERT INTO bhyt_checkin (cskcb_code, ma_lk, encounter_ref, ngay_vao, data) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (cskcb_code, ma_lk) DO UPDATE SET data = EXCLUDED.data, ngay_vao = EXCLUDED.ngay_vao, status = 'chua_gui', result = NULL, updated_at = now()
         WHERE bhyt_checkin.status <> 'da_gui' AND bhyt_checkin.encounter_ref = EXCLUDED.encounter_ref
       RETURNING ma_lk`,
      [cskcb, h.maLk, h.encounterRef, ngayVao, data]
    );
    if (res.rowCount) saved++;
    else {
      const { rows: e } = await client.query(`SELECT encounter_ref FROM bhyt_checkin WHERE cskcb_code = $1 AND ma_lk = $2`, [cskcb, h.maLk]);
      if (e[0] && e[0].encounter_ref !== h.encounterRef) throw new ApiError(`MA_LK ${h.maLk} đã dùng cho lượt khám khác`, 409);
      kept++;
    }
  }
  return { saved, kept };
}

async function listCheckin(db, cskcb, q) {
  const { from, to } = range(q, 0);
  const p = [cskcb, from, to];
  let w = '';
  if (q.daGui === '1') w += ` AND status = 'da_gui'`;
  else if (q.daGui === '0') w += ` AND status <> 'da_gui'`;
  const { rows } = await db.query(
    `SELECT ma_lk, encounter_ref, ngay_vao::text AS ngay_vao, data, status, result, ma_giao_dich, sent_by, sent_at, updated_at
       FROM bhyt_checkin WHERE cskcb_code = $1 AND ngay_vao BETWEEN $2 AND $3${w} ORDER BY ngay_vao, ma_lk`,
    p
  );
  return { from, to, fields: CHECKIN_FIELDS, rows };
}

async function ketQuaCheckin(client, cskcb, b, caller) {
  const action = str(b.action, 16);
  if (!CHECKIN_ACTIONS.includes(action)) throw new ApiError('Thao tác không hợp lệ');
  const items = Array.isArray(b.items) ? b.items : [];
  if (!items.length) throw new ApiError('Chọn bệnh nhân cần liên thông CheckIn.');
  const user = by(caller);
  let sent = 0;
  let failed = 0;
  for (const it of items) {
    const maLk = str(it.maLk, 100);
    const { rows } = await client.query(`SELECT status FROM bhyt_checkin WHERE cskcb_code = $1 AND ma_lk = $2 FOR UPDATE`, [cskcb, maLk]);
    if (!rows.length) throw new ApiError(`Chưa có dữ liệu check-in của ${maLk}`, 404);
    if (action !== 'checkin') continue;
    if (it.ok) {
      await client.query(
        `UPDATE bhyt_checkin SET status = 'da_gui', result = $3, ma_giao_dich = $4, sent_by = $5, sent_at = now(), updated_at = now() WHERE cskcb_code = $1 AND ma_lk = $2`,
        [cskcb, maLk, str(it.result, 2000) || null, str(it.maGiaoDich, 100) || null, user]
      );
      sent++;
    } else {
      await client.query(`UPDATE bhyt_checkin SET status = CASE WHEN status = 'da_gui' THEN status ELSE 'loi' END, result = $3, updated_at = now() WHERE cskcb_code = $1 AND ma_lk = $2`, [
        cskcb,
        maLk,
        str(it.result, 2000) || 'Lỗi',
      ]);
      failed++;
    }
  }
  await client.query(
    `INSERT INTO bhyt_gd_log (cskcb_code, action, file_name, ma_lk, so_hs, ok, content, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [cskcb, action, str(b.fileName, 300) || null, items.map((i) => str(i.maLk, 100)), items.length, !failed, items.map((i) => `${i.maLk}: ${i.result || (i.ok ? 'OK' : 'Lỗi')}`).join('\n').slice(0, 20000), user]
  );
  return { sent, failed };
}

// ---------------- Nhập file XML ----------------
async function saveImport(client, cskcb, b, caller) {
  const fileName = str(b.fileName, 300);
  if (!fileName) throw new ApiError('Thiếu tên file');
  const loai = str(b.loai, 12) || 'GIAMDINHHS';
  if (!['GIAMDINHHS', 'XML', 'CHECKIN'].includes(loai)) throw new ApiError('Loại file không hợp lệ');
  const maCskcb = str(b.maCskcb, 16) || null;
  if (maCskcb && maCskcb !== cskcb) throw new ApiError(`File XML của cơ sở ${maCskcb}, không lưu vào cơ sở ${cskcb}`, 403);
  const hoSo = Array.isArray(b.hoSo) ? b.hoSo : [];
  if (!hoSo.length) throw new ApiError('File không có hồ sơ');
  if (hoSo.length > MAX_HS) throw new ApiError(`Tối đa ${MAX_HS} hồ sơ mỗi file`);
  const norm = hoSo.map((h, i) => ({
    stt: i + 1,
    maLk: str(h.maLk, 100) || null,
    maBn: str(h.maBn, 50) || null,
    hoTen: str(h.hoTen, 200) || null,
    maThe: str(h.maThe, 100) || null,
    ngayVao: str(h.ngayVao, 16) || null,
    ngayRa: str(h.ngayRa, 16) || null,
    tTongchi: round2(n(h.tTongchi)),
    tBhtt: round2(n(h.tBhtt)),
    tBntt: round2(n(h.tBntt)),
    tables: h.tables && typeof h.tables === 'object' ? h.tables : {},
  }));
  const hash = crypto.createHash('sha256').update(JSON.stringify({ loai, maCskcb, ngayLap: b.ngayLap || null, hoSo: norm })).digest('hex');
  const { rows: dup } = await client.query(`SELECT file_name, created_at FROM bhyt_xml_import WHERE cskcb_code = $1 AND file_hash = $2`, [cskcb, hash]);
  if (dup.length) throw new ApiError(`File đã được nhập trước đó (${dup[0].file_name})`, 409);
  const tong = norm.reduce((a, h) => ({ c: a.c + h.tTongchi, b: a.b + h.tBhtt }), { c: 0, b: 0 });
  const { rows } = await client.query(
    `INSERT INTO bhyt_xml_import (cskcb_code, file_name, file_hash, loai, ma_cskcb, ngay_lap, so_hs, t_tongchi, t_bhtt, note, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
    [cskcb, fileName, hash, loai, maCskcb, str(b.ngayLap, 16) || null, norm.length, round2(tong.c), round2(tong.b), str(b.note, 1000) || null, by(caller)]
  );
  const id = rows[0].id;
  for (const h of norm) {
    await client.query(
      `INSERT INTO bhyt_xml_import_hs (import_id, stt, ma_lk, ma_bn, ho_ten, ma_the, ngay_vao, ngay_ra, t_tongchi, t_bhtt, t_bntt, tables)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [id, h.stt, h.maLk, h.maBn, h.hoTen, h.maThe, h.ngayVao, h.ngayRa, h.tTongchi, h.tBhtt, h.tBntt, h.tables]
    );
  }
  return { id, so_hs: norm.length, t_tongchi: round2(tong.c), t_bhtt: round2(tong.b) };
}

async function listImport(db, cskcb, q) {
  const { from, to } = range(q, 365);
  const { rows } = await db.query(
    `SELECT id, file_name, loai, ma_cskcb, ngay_lap, so_hs, t_tongchi::float8 AS t_tongchi, t_bhtt::float8 AS t_bhtt, note, created_by, created_at
       FROM bhyt_xml_import
      WHERE cskcb_code = $1 AND (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2::date AND $3::date
      ORDER BY created_at DESC`,
    [cskcb, from, to]
  );
  return { from, to, rows };
}

async function getImport(db, cskcb, q) {
  const { rows } = await db.query(`SELECT * FROM bhyt_xml_import WHERE cskcb_code = $1 AND id = $2`, [cskcb, q.id]);
  if (!rows.length) throw new ApiError('Không tìm thấy file đã nhập', 404);
  const { rows: hs } = await db.query(
    `SELECT stt, ma_lk, ma_bn, ho_ten, ma_the, ngay_vao, ngay_ra, t_tongchi::float8 AS t_tongchi, t_bhtt::float8 AS t_bhtt, t_bntt::float8 AS t_bntt, tables
       FROM bhyt_xml_import_hs WHERE import_id = $1 ORDER BY stt`,
    [q.id]
  );
  return { ...rows[0], t_tongchi: Number(rows[0].t_tongchi), t_bhtt: Number(rows[0].t_bhtt), hoSo: hs };
}

/** Đối chiếu file XML đã nhập với hồ sơ HIS mới (trạng thái gửi GĐ, tổng chi). */
async function doiChieu(db, cskcb, q) {
  const { rows: f } = await db.query(`SELECT id FROM bhyt_xml_import WHERE cskcb_code = $1 AND id = $2`, [cskcb, q.id]);
  if (!f.length) throw new ApiError('Không tìm thấy file đã nhập', 404);
  const { rows } = await db.query(
    `SELECT h.stt, h.ma_lk, h.ho_ten, h.ma_the, h.t_tongchi::float8 AS xml_tongchi, h.t_bhtt::float8 AS xml_bhtt,
            g.status AS his_status, g.encounter_ref, g.t_tongchi::float8 AS his_tongchi, g.t_bhtt::float8 AS his_bhtt, g.sent_at
       FROM bhyt_xml_import_hs h
       LEFT JOIN bhyt_hs_gui g ON g.cskcb_code = $1 AND g.ma_lk = h.ma_lk
      WHERE h.import_id = $2 ORDER BY h.stt`,
    [cskcb, q.id]
  );
  const out = rows.map((r) => {
    let ket_qua = 'Khớp';
    if (!r.his_status) ket_qua = 'Không có trên HIS mới';
    else if (r.his_tongchi != null && Math.abs(r.his_tongchi - r.xml_tongchi) > 0.5) ket_qua = 'Lệch tổng chi';
    else if (r.his_bhtt != null && Math.abs(r.his_bhtt - r.xml_bhtt) > 0.5) ket_qua = 'Lệch BHTT';
    return { ...r, ket_qua };
  });
  const count = (k) => out.filter((r) => r.ket_qua === k).length;
  return { rows: out, khop: count('Khớp'), lech: out.length - count('Khớp') - count('Không có trên HIS mới'), khong_co: count('Không có trên HIS mới') };
}

async function deleteImport(client, cskcb, b) {
  const r = await client.query(`DELETE FROM bhyt_xml_import WHERE cskcb_code = $1 AND id = $2`, [cskcb, b.id]);
  if (!r.rowCount) throw new ApiError('Không tìm thấy file đã nhập', 404);
  return { ok: true };
}

export const handleBhytGd = makeRouter('/bhyt/', {
  get: {
    '/bhyt/gd/trang-thai': trangThai,
    '/bhyt/gd/log': listLog,
    '/bhyt/checkin': listCheckin,
    '/bhyt/nhap-xml': listImport,
    '/bhyt/nhap-xml/get': getImport,
    '/bhyt/nhap-xml/doi-chieu': doiChieu,
  },
  post: {
    '/bhyt/gd/kiem-tra': kiemTraGui,
  },
  tx: {
    '/bhyt/gd/ghi-nhan': ghiNhan,
    '/bhyt/gd/mo-lai': moLai,
    '/bhyt/checkin/save': saveCheckin,
    '/bhyt/checkin/ket-qua': ketQuaCheckin,
    '/bhyt/nhap-xml/save': saveImport,
    '/bhyt/nhap-xml/xoa': deleteImport,
  },
});
