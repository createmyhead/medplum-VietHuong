/**
 * Đợt 9k — giấy chuyển cơ sở KCB và giấy nghỉ việc hưởng BHXH (/gcn/*), CSDL core, giới hạn theo cơ sở:
 *   GET  /gcn/ds?loai&from&to[&q][&huy=1]     GET /gcn/get?id
 *   POST /gcn/save {loai, id?, encounterRef, patientRef, hoTen, ngay, data}
 *        chuyen-tuyen: data.noiDen (mã CSKCB 5 số), lyDo du-dieu-kien | theo-yeu-cau, chanDoan, ngayGio chuyển
 *        nghi-bhxh:    data.tuNgay ≤ denNgay (ngoại trú ≤ 30 ngày / lần), chanDoan, ppDieuTri; trẻ < 7 tuổi ghi tên cha / mẹ;
 *                      số sổ BHXH 10 số; không trùng khoảng nghỉ của cùng người bệnh
 *   POST /gcn/in {id}        tăng lần in        POST /gcn/huy {id, lyDo}        POST /gcn/gui {id, ketQua}  (ghi kết quả gửi cổng chạy thử)
 */
import { ApiError, by, makeRouter } from './route-util.mjs';

const LOAI = ['chuyen-tuyen', 'nghi-bhxh'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ENC_RE = /^Encounter\/[A-Za-z0-9.-]{1,64}$/;
const validDay = (v) => DAY.test(v || '') && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
const str = (v, max = 500) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const days = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
const COLS = `g.id, g.cskcb_code, g.loai, g.so, g.encounter_ref, g.patient_ref, g.ho_ten, g.ngay::text AS ngay, g.tu_ngay::text AS tu_ngay, g.den_ngay::text AS den_ngay, g.so_ngay, g.data, g.status, g.ly_do_huy, g.lan_in, g.in_luc, g.in_boi, g.gui_cong, g.created_by, g.created_at, g.updated_by, g.updated_at`;
const todayVn = async (db) => (await db.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;

/** Chuẩn hóa + kiểm tra dữ liệu giấy; trả {data, tu, den, soNgay}. */
export function kiemTraGiay(loai, d, today) {
  const data = {};
  for (const [k, v] of Object.entries(d || {})) if (v != null && v !== '') data[k] = typeof v === 'string' ? str(v, 2000) : v;
  if (!str(data.chanDoan)) throw new ApiError('Nhập chẩn đoán');
  if (loai === 'chuyen-tuyen') {
    if (!/^\d{5}$/.test(String(data.noiDen || ''))) throw new ApiError('Chọn cơ sở KCB chuyển đến (mã 5 số)');
    if (!['du-dieu-kien', 'theo-yeu-cau'].includes(data.lyDo)) throw new ApiError('Chọn lý do chuyển: đủ điều kiện / theo yêu cầu người bệnh');
    if (data.lyDo === 'du-dieu-kien' && !['phu-hop', 'khong-phu-hop'].includes(data.dieuKien || 'phu-hop')) throw new ApiError('Điều kiện chuyển không hợp lệ');
    if (!data.ngayGio || Number.isNaN(Date.parse(data.ngayGio))) throw new ApiError('Nhập ngày, giờ chuyển');
    if (String(data.ngayGio).slice(0, 10) > today) throw new ApiError('Ngày chuyển sau hôm nay');
    return { data, tu: null, den: null, soNgay: null };
  }
  const tu = str(data.tuNgay, 10);
  const den = str(data.denNgay, 10);
  if (!validDay(tu) || !validDay(den)) throw new ApiError('Nhập nghỉ từ ngày / đến ngày');
  if (tu > den) throw new ApiError('Từ ngày sau đến ngày');
  const soNgay = days(tu, den) + 1;
  if (soNgay > 30) throw new ApiError('Ngoại trú: tối đa 30 ngày mỗi lần cấp');
  if (days(today, tu) > 7 || days(tu, today) > 30) throw new ApiError('Ngày bắt đầu nghỉ phải trong khoảng 30 ngày trước đến 7 ngày sau hôm nay');
  if (!str(data.ppDieuTri)) throw new ApiError('Nhập phương pháp điều trị');
  if (data.soBhxh && !/^\d{10}$/.test(String(data.soBhxh))) throw new ApiError('Số sổ BHXH gồm 10 số');
  if (data.ngaySinh && validDay(data.ngaySinh) && days(data.ngaySinh, tu) < 7 * 365.25 && !str(data.tenCha) && !str(data.tenMe)) throw new ApiError('Trẻ dưới 7 tuổi: ghi họ tên cha hoặc mẹ');
  return { data: { ...data, soNgay }, tu, den, soNgay };
}

async function ds(db, cskcb, q) {
  if (!LOAI.includes(q.loai)) throw new ApiError('Loại giấy không hợp lệ');
  if (!validDay(q.from) || !validDay(q.to)) throw new ApiError('Chọn từ ngày / đến ngày');
  const p = [cskcb, q.loai, q.from, q.to];
  let w = q.huy === '1' ? '' : ` AND g.status = 'hieu-luc'`;
  if (q.q) {
    p.push(str(q.q, 100));
    w += ` AND (g.ho_ten ILIKE '%' || $${p.length} || '%' OR g.so = $${p.length} OR g.encounter_ref = $${p.length})`;
  }
  return { rows: (await db.query(`SELECT ${COLS} FROM giay_cn g WHERE g.cskcb_code = $1 AND g.loai = $2 AND g.ngay BETWEEN $3 AND $4${w} ORDER BY g.ngay DESC, g.so DESC LIMIT 5000`, p)).rows };
}

async function get(db, cskcb, q) {
  const r = (await db.query(`SELECT ${COLS} FROM giay_cn g WHERE g.id = $1 AND g.cskcb_code = $2`, [q.id, cskcb])).rows[0];
  if (!r) throw new ApiError('Không tìm thấy giấy', 404);
  return r;
}

async function save(client, cskcb, b, caller) {
  if (!LOAI.includes(b.loai)) throw new ApiError('Loại giấy không hợp lệ');
  const enc = str(b.encounterRef, 80);
  if (!ENC_RE.test(enc)) throw new ApiError('Chọn lượt khám (HIS mới)');
  const hoTen = str(b.hoTen, 200);
  if (!hoTen) throw new ApiError('Thiếu họ tên người bệnh');
  const today = await todayVn(client);
  const ngay = str(b.ngay, 10) || today;
  if (!validDay(ngay) || ngay > today) throw new ApiError('Ngày cấp không hợp lệ');
  const { data, tu, den, soNgay } = kiemTraGiay(b.loai, b.data, today);
  const pat = str(b.patientRef, 80) || null;
  if (b.loai === 'nghi-bhxh' && pat) {
    const trung = await client.query(
      `SELECT so FROM giay_cn WHERE cskcb_code = $1 AND loai = 'nghi-bhxh' AND status = 'hieu-luc' AND patient_ref = $2 AND id IS DISTINCT FROM $3::uuid AND tu_ngay <= $5 AND den_ngay >= $4 LIMIT 1`,
      [cskcb, pat, b.id || null, tu, den]
    );
    if (trung.rowCount) throw new ApiError(`Trùng khoảng nghỉ với giấy số ${trung.rows[0].so}`, 409);
  }
  if (b.id) {
    const cur = (await client.query(`SELECT status, lan_in FROM giay_cn WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [b.id, cskcb])).rows[0];
    if (!cur) throw new ApiError('Không tìm thấy giấy', 404);
    if (cur.status === 'huy') throw new ApiError('Giấy đã hủy', 409);
    await client.query(
      `UPDATE giay_cn SET ho_ten=$3, ngay=$4, tu_ngay=$5, den_ngay=$6, so_ngay=$7, data=$8, patient_ref=$9, updated_by=$10, updated_at=now() WHERE id=$1 AND cskcb_code=$2`,
      [b.id, cskcb, hoTen, ngay, tu, den, soNgay, JSON.stringify(data), pat, by(caller)]
    );
    return (pool) => get(pool, cskcb, { id: b.id });
  }
  const year = Number(ngay.slice(0, 4));
  const type = b.loai === 'chuyen-tuyen' ? 'GIAY_CHUYEN_TUYEN' : 'GIAY_NGHI_BHXH';
  await client.query(`INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value) VALUES ($1,$2,$3,0) ON CONFLICT DO NOTHING`, [cskcb, type, year]);
  const v = Number((await client.query(`UPDATE doc_sequence SET last_value = last_value + 1 WHERE cskcb_code=$1 AND doc_type=$2 AND year_num=$3 RETURNING last_value`, [cskcb, type, year])).rows[0].last_value);
  const so = `${String(v).padStart(b.loai === 'chuyen-tuyen' ? 4 : 6, '0')}/${year}/${b.loai === 'chuyen-tuyen' ? 'GCT' : 'NBH'}`;
  try {
    const id = (
      await client.query(
        `INSERT INTO giay_cn (cskcb_code, loai, so, encounter_ref, patient_ref, ho_ten, ngay, tu_ngay, den_ngay, so_ngay, data, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
        [cskcb, b.loai, so, enc, pat, hoTen, ngay, tu, den, soNgay, JSON.stringify(data), by(caller)]
      )
    ).rows[0].id;
    return (pool) => get(pool, cskcb, { id });
  } catch (e) {
    if (e.code === '23505' && /giay_cn_enc/.test(e.constraint || '')) throw new ApiError('Lượt khám đã có giấy này — mở giấy cũ để sửa hoặc hủy trước', 409);
    throw e;
  }
}

async function lock(client, cskcb, id) {
  const r = (await client.query(`SELECT * FROM giay_cn WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [id, cskcb])).rows[0];
  if (!r) throw new ApiError('Không tìm thấy giấy', 404);
  return r;
}
async function inGiay(client, cskcb, b, caller) {
  const r = await lock(client, cskcb, b.id);
  if (r.status === 'huy') throw new ApiError('Giấy đã hủy — không in', 409);
  await client.query(`UPDATE giay_cn SET lan_in = lan_in + 1, in_luc = now(), in_boi = $2 WHERE id = $1`, [r.id, by(caller)]);
  return (pool) => get(pool, cskcb, { id: r.id });
}
async function huy(client, cskcb, b, caller) {
  const lyDo = str(b.lyDo, 300);
  if (!lyDo) throw new ApiError('Nhập lý do hủy');
  const r = await lock(client, cskcb, b.id);
  if (r.status === 'huy') throw new ApiError('Giấy đã hủy', 409);
  await client.query(`UPDATE giay_cn SET status = 'huy', ly_do_huy = $2, updated_by = $3, updated_at = now() WHERE id = $1`, [r.id, lyDo, by(caller)]);
  return { ok: true };
}
async function gui(client, cskcb, b) {
  const r = await lock(client, cskcb, b.id);
  if (r.status === 'huy') throw new ApiError('Giấy đã hủy', 409);
  await client.query(`UPDATE giay_cn SET gui_cong = $2 WHERE id = $1`, [r.id, str(b.ketQua, 200) || null]);
  return { ok: true };
}

export const handleGiayCn = makeRouter('/gcn/', {
  get: { '/gcn/ds': ds, '/gcn/get': get },
  tx: { '/gcn/save': save, '/gcn/in': inGiay, '/gcn/huy': huy, '/gcn/gui': gui },
});
