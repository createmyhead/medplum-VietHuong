/**
 * Đợt 8i — xác nhận chiết khấu (/ck/*), ghi CSDL core, giới hạn theo cơ sở:
 *   GET  /ck/ds        các dòng đã xác nhận trong kỳ (loai, from, to) — màn hình đánh dấu dòng đã chốt
 *   GET  /ck/tong-hop  tổng tiền CK đã xác nhận theo người (in bảng kê chi chiết khấu)
 *   POST /ck/xac-nhan  chốt danh sách dòng (số tiền CK = thành tiền × % tại thời điểm chốt); dòng đã chốt bỏ qua
 *   POST /ck/huy       bỏ chốt (bắt buộc lý do, lưu vết ck_xac_nhan_huy)
 * Dòng dịch vụ và % do HIS tính từ ChargeItem + khai báo /dmc/ck-ty-le; core kiểm tra lại số tiền.
 */
import { ApiError, by, makeRouter, round2 } from './route-util.mjs';

const LOAI = ['thuc-hien', 'chi-dinh', 'gioi-thieu', 'gui-mau'];
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const loaiOf = (v) => {
  if (!LOAI.includes(v)) throw new ApiError('Loại chiết khấu không hợp lệ');
  return v;
};
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const kyOf = (q) => {
  if (!DAY.test(q.from || '') || !DAY.test(q.to || '')) throw new ApiError('Chọn kỳ từ ngày / đến ngày');
  return [q.from, q.to];
};

async function ds(db, cskcb, q) {
  const [from, to] = kyOf(q);
  const { rows } = await db.query(
    `SELECT line_key, nguoi, encounter_ref, patient, ngay::text, ma_dv, ten_dv, thanh_tien::float, pct::float, tien_ck::float, created_at, created_by
       FROM ck_xac_nhan WHERE cskcb_code = $1 AND loai = $2 AND ngay BETWEEN $3 AND $4 ORDER BY ngay, nguoi`,
    [cskcb, loaiOf(q.loai), from, to]
  );
  return { rows };
}

async function tongHop(db, cskcb, q) {
  const [from, to] = kyOf(q);
  const { rows } = await db.query(
    `SELECT nguoi, count(*)::int AS so_dong, count(DISTINCT encounter_ref)::int AS so_luot, sum(thanh_tien)::float AS thanh_tien, sum(tien_ck)::float AS tien_ck
       FROM ck_xac_nhan WHERE cskcb_code = $1 AND loai = $2 AND ngay BETWEEN $3 AND $4 GROUP BY nguoi ORDER BY tien_ck DESC`,
    [cskcb, loaiOf(q.loai), from, to]
  );
  return { rows };
}

async function xacNhan(client, cskcb, b, caller) {
  const loai = loaiOf(b.loai);
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (!rows.length) throw new ApiError('Chọn dòng cần xác nhận');
  if (rows.length > 5000) throw new ApiError('Tối đa 5000 dòng mỗi lần');
  let them = 0;
  for (const r of rows) {
    const key = str(r.lineKey ?? r.line_key, 80);
    const nguoi = str(r.nguoi, 200);
    if (!key || !nguoi) throw new ApiError('Dòng thiếu mã dòng hoặc người hưởng');
    const tt = Number(r.thanhTien ?? r.thanh_tien);
    const pct = Number(r.pct);
    if (!(tt >= 0) || !(pct >= 0 && pct <= 100)) throw new ApiError(`Dòng ${key}: thành tiền / % không hợp lệ`);
    const ngay = str(r.ngay, 10);
    if (!DAY.test(ngay)) throw new ApiError(`Dòng ${key}: thiếu ngày`);
    const enc = str(r.encounterRef ?? r.encounter_ref, 80) || null;
    if (enc && !/^Encounter\/[A-Za-z0-9.-]{1,64}$/.test(enc)) throw new ApiError(`Dòng ${key}: lượt khám không hợp lệ`);
    const ins = await client.query(
      `INSERT INTO ck_xac_nhan (cskcb_code, loai, line_key, nguoi, encounter_ref, patient, ngay, ma_dv, ten_dv, thanh_tien, pct, tien_ck, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (cskcb_code, loai, line_key) DO NOTHING RETURNING id`,
      [cskcb, loai, key, nguoi, enc, str(r.patient, 200) || null, ngay, str(r.maDv ?? r.ma_dv, 60) || null, str(r.tenDv ?? r.ten_dv, 300) || null, round2(tt), round2(pct), round2((tt * pct) / 100), by(caller)]
    );
    them += ins.rowCount;
  }
  return { them, bo_qua: rows.length - them };
}

async function huy(client, cskcb, b, caller) {
  const loai = loaiOf(b.loai);
  const keys = (Array.isArray(b.lineKeys) ? b.lineKeys : []).map((k) => str(k, 80)).filter(Boolean);
  if (!keys.length) throw new ApiError('Chọn dòng cần bỏ xác nhận');
  const lyDo = str(b.lyDo, 500);
  if (!lyDo) throw new ApiError('Nhập lý do bỏ xác nhận');
  const del = await client.query(`DELETE FROM ck_xac_nhan WHERE cskcb_code = $1 AND loai = $2 AND line_key = ANY($3) RETURNING *`, [cskcb, loai, keys]);
  for (const r of del.rows)
    await client.query(`INSERT INTO ck_xac_nhan_huy (cskcb_code, loai, line_key, data, ly_do, huy_by) VALUES ($1,$2,$3,$4,$5,$6)`, [cskcb, loai, r.line_key, JSON.stringify(r), lyDo, by(caller)]);
  return { huy: del.rowCount };
}

export const handleChietKhau = makeRouter('/ck/', {
  get: { '/ck/ds': ds, '/ck/tong-hop': tongHop },
  tx: { '/ck/xac-nhan': xacNhan, '/ck/huy': huy },
});
