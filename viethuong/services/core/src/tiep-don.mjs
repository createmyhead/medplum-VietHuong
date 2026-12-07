/**
 * Đợt 7 — tiếp đón (/td/*), ghi CSDL core, giới hạn theo cơ sở:
 *   /td/giu-the*      frmHis_TraTheBHYT_CMND — nhận giữ thẻ BHYT / CCCD theo lượt khám, trả thẻ, danh sách đang giữ
 *   /td/thong-tuyen*  frmHis_KiemTraThongTuyenBHYT — lưu và xem lại kết quả tra cứu thông tuyến (cổng BHXH gọi qua legacy-gateway)
 */
import { ApiError, by, day, makeRouter } from './route-util.mjs';

const ENC_RE = /^Encounter\/[A-Za-z0-9.-]{1,64}$/;
const THE_RE = /^[A-Z]{2}\d{13}$|^\d{10}$/;
const LOAI = ['bhyt', 'cccd', 'khac'];
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const vnDay = (col) => `(${col} AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`;

function range(q) {
  const to = day(q.to) || new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const from = day(q.from) || to;
  if (from > to) throw new ApiError('Từ ngày phải trước đến ngày');
  return { from, to };
}

async function listGiuThe(db, cskcb, q) {
  const p = [cskcb];
  let w = '';
  if (q.trang_thai === 'dang-giu') w += ' AND tra_at IS NULL';
  else if (q.trang_thai === 'da-tra') w += ' AND tra_at IS NOT NULL';
  if (q.trang_thai !== 'dang-giu') {
    const { from, to } = range(q);
    p.push(from, to);
    w += ` AND ${vnDay('nhan_at')} BETWEEN $2 AND $3`;
  }
  if (q.encounter) {
    p.push(q.encounter);
    w += ` AND encounter_ref = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT id::int, encounter_ref, patient_ref, patient_name, loai, so_the, note, nhan_at, nhan_by, tra_at, tra_by
       FROM the_giu WHERE cskcb_code = $1${w} ORDER BY nhan_at DESC LIMIT 2000`,
    p
  );
  return { rows, dang_giu: rows.filter((r) => !r.tra_at).length };
}

async function nhanThe(client, cskcb, b, caller) {
  const encounterRef = str(b.encounterRef, 80);
  if (!ENC_RE.test(encounterRef)) throw new ApiError('Chỉ giữ thẻ cho lượt khám trên HIS mới');
  const loai = LOAI.includes(b.loai) ? b.loai : null;
  if (!loai) throw new ApiError('Loại giấy tờ: bhyt / cccd / khac');
  const soThe = str(b.soThe, 30).toUpperCase();
  if (loai === 'bhyt' && !THE_RE.test(soThe)) throw new ApiError('Mã thẻ BHYT phải 15 ký tự (VD DN4797512345678) hoặc mã BHXH 10 số');
  if (loai === 'cccd' && !/^\d{12}$/.test(soThe)) throw new ApiError('Số CCCD phải 12 chữ số');
  const old = (await client.query(`SELECT id, tra_at FROM the_giu WHERE cskcb_code = $1 AND encounter_ref = $2 AND loai = $3 FOR UPDATE`, [cskcb, encounterRef, loai])).rows[0];
  if (old && !old.tra_at) throw new ApiError('Đang giữ giấy tờ này của lượt khám — trả trước khi nhận lại', 409);
  const vals = [cskcb, encounterRef, str(b.patientRef, 80) || null, str(b.patientName, 120) || null, loai, soThe || null, str(b.note, 300) || null, by(caller)];
  const r = old
    ? await client.query(
        `UPDATE the_giu SET patient_ref = $3, patient_name = $4, so_the = $6, note = $7, nhan_at = now(), nhan_by = $8, tra_at = NULL, tra_by = NULL
          WHERE cskcb_code = $1 AND encounter_ref = $2 AND loai = $5 RETURNING id::int`,
        vals
      )
    : await client.query(
        `INSERT INTO the_giu (cskcb_code, encounter_ref, patient_ref, patient_name, loai, so_the, note, nhan_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id::int`,
        vals
      );
  return { id: r.rows[0].id };
}

async function traThe(client, cskcb, b, caller) {
  const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).map(Number).filter((x) => Number.isInteger(x) && x > 0);
  if (!ids.length) throw new ApiError('Chọn thẻ cần trả');
  const { rows } = await client.query(`SELECT id::int, tra_at FROM the_giu WHERE cskcb_code = $1 AND id = ANY($2) FOR UPDATE`, [cskcb, ids]);
  if (rows.length !== ids.length) throw new ApiError('Không tìm thấy thẻ (hoặc của cơ sở khác)', 404);
  const done = rows.filter((r) => r.tra_at);
  if (done.length) throw new ApiError(`Đã trả trước đó: ${done.length} thẻ`, 409);
  await client.query(`UPDATE the_giu SET tra_at = now(), tra_by = $3 WHERE cskcb_code = $1 AND id = ANY($2)`, [cskcb, ids, by(caller)]);
  return { tra: ids.length };
}

async function luuTraCuu(client, cskcb, b, caller) {
  const maThe = str(b.maThe, 20).toUpperCase();
  if (!THE_RE.test(maThe)) throw new ApiError('Mã thẻ BHYT phải 15 ký tự hoặc mã BHXH 10 số');
  const kq = b.ketQua && typeof b.ketQua === 'object' ? b.ketQua : null;
  const { rows } = await client.query(
    `INSERT INTO bhyt_tra_cuu (cskcb_code, ma_the, ho_ten, ngay_sinh, patient_ref, ma_ket_qua, thong_diep, dry_run, ket_qua, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id::int`,
    [cskcb, maThe, str(b.hoTen, 120) || null, str(b.ngaySinh, 10) || null, str(b.patientRef, 80) || null, str(b.maKetQua, 10) || null, str(b.thongDiep, 500) || null, !!b.dryRun, kq ? JSON.stringify(kq) : null, by(caller)]
  );
  return { id: rows[0].id };
}

async function listTraCuu(db, cskcb, q) {
  const p = [cskcb];
  let w = '';
  if (q.ma_the) {
    p.push(str(q.ma_the, 20).toUpperCase());
    w += ` AND ma_the = $${p.length}`;
  } else {
    const { from, to } = range(q);
    p.push(from, to);
    w += ` AND ${vnDay('created_at')} BETWEEN $2 AND $3`;
  }
  const { rows } = await db.query(
    `SELECT id::int, ma_the, ho_ten, ngay_sinh, patient_ref, ma_ket_qua, thong_diep, dry_run, ket_qua, created_by, created_at
       FROM bhyt_tra_cuu WHERE cskcb_code = $1${w} ORDER BY created_at DESC LIMIT 1000`,
    p
  );
  return { rows };
}

export const handleTiepDon = makeRouter('/td/', {
  get: { '/td/giu-the': listGiuThe, '/td/thong-tuyen': listTraCuu },
  tx: { '/td/giu-the/nhan': nhanThe, '/td/giu-the/tra': traThe, '/td/thong-tuyen/luu': luuTraCuu },
});
