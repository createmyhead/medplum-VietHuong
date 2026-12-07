/**
 * Đợt 9h — nhật ký chỉnh sửa hồ sơ BHYT ở kiểm duyệt BV01 (/bv01/*), ghi CSDL core, giới hạn theo cơ sở:
 *   POST /bv01/nhat-ky  {rows:[{maLk, encounterRef, patient, loai, trangThaiHs, doiTuong, noiDung, truoc, sau, lyDo}]}
 *        loai: sua-cp (sửa dòng chi phí) | them-dv (chỉ định thêm DVKT khi duyệt) | tach-toa (tách thuốc khỏi BHYT)
 *              | ngay-vao-ra (đổi ngày vào / ra, tháng quyết toán) | thuoc-duyet (chốt SL thuốc duyệt BV01)
 *        sửa khi hồ sơ đã lưu / đã gửi BV01 (ready / submitted) bắt buộc lý do
 *   GET  /bv01/nhat-ky?from&to[&loai][&daGui=1][&maLk]  danh sách (đã gửi = trạng thái lúc sửa ready / submitted)
 */
import { ApiError, by, makeRouter } from './route-util.mjs';

const LOAI = ['sua-cp', 'them-dv', 'tach-toa', 'ngay-vao-ra', 'thuoc-duyet'];
const TT = ['draft', 'validation-error', 'ready', 'submitted', 'rejected', 'chua-luu'];
const ENC_RE = /^Encounter\/[A-Za-z0-9.-]{1,64}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
function json(v) {
  if (v == null) return null;
  const s = JSON.stringify(v);
  if (s.length > 20000) throw new ApiError('Dữ liệu trước / sau quá lớn');
  return s;
}

async function ghi(client, cskcb, b, caller) {
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (!rows.length) throw new ApiError('Không có dòng nhật ký');
  if (rows.length > 500) throw new ApiError('Tối đa 500 dòng mỗi lần');
  const ids = [];
  for (const [i, r] of rows.entries()) {
    const n = i + 1;
    const maLk = str(r.maLk, 100);
    const enc = str(r.encounterRef, 80);
    const loai = str(r.loai, 16);
    const tt = str(r.trangThaiHs, 20) || 'chua-luu';
    const noiDung = str(r.noiDung, 1000);
    const lyDo = str(r.lyDo, 500);
    if (!maLk) throw new ApiError(`Dòng ${n}: thiếu MA_LK`);
    if (!ENC_RE.test(enc)) throw new ApiError(`Dòng ${n}: hồ sơ không phải lượt khám HIS mới`);
    if (!LOAI.includes(loai)) throw new ApiError(`Dòng ${n}: loại nhật ký không hợp lệ`);
    if (!TT.includes(tt)) throw new ApiError(`Dòng ${n}: trạng thái hồ sơ không hợp lệ`);
    if (!noiDung) throw new ApiError(`Dòng ${n}: thiếu nội dung`);
    if ((tt === 'ready' || tt === 'submitted') && !lyDo) throw new ApiError(`Hồ sơ ${maLk} đã lưu / gửi BV01 — nhập lý do chỉnh sửa`);
    const { rows: ins } = await client.query(
      `INSERT INTO bv01_nhat_ky (cskcb_code, ma_lk, encounter_ref, patient, loai, trang_thai_hs, doi_tuong, noi_dung, truoc, sau, ly_do, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      [cskcb, maLk, enc, str(r.patient, 200) || null, loai, tt, str(r.doiTuong, 120) || null, noiDung, json(r.truoc), json(r.sau), lyDo || null, by(caller)]
    );
    ids.push(Number(ins[0].id));
  }
  return { ids };
}

async function ds(db, cskcb, q) {
  if (!DAY.test(q.from || '') || !DAY.test(q.to || '')) throw new ApiError('Chọn từ ngày / đến ngày');
  if (q.from > q.to) throw new ApiError('Từ ngày sau đến ngày');
  const p = [cskcb, q.from, q.to];
  let w = '';
  if (q.loai) {
    if (!LOAI.includes(q.loai)) throw new ApiError('Loại nhật ký không hợp lệ');
    p.push(q.loai);
    w += ` AND loai = $${p.length}`;
  }
  if (q.daGui === '1') w += ` AND trang_thai_hs IN ('ready','submitted')`;
  if (q.maLk) {
    p.push(str(q.maLk, 100));
    w += ` AND ma_lk = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT id::int, ma_lk, encounter_ref, patient, loai, trang_thai_hs, doi_tuong, noi_dung, truoc, sau, ly_do, created_by, created_at
       FROM bv01_nhat_ky
      WHERE cskcb_code = $1 AND created_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AND created_at < (($3::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')${w}
      ORDER BY created_at DESC, id DESC LIMIT 5000`,
    p
  );
  return { rows, so_hs: new Set(rows.map((r) => r.ma_lk)).size };
}

export const handleBv01 = makeRouter('/bv01/', {
  get: { '/bv01/nhat-ky': ds },
  tx: { '/bv01/nhat-ky': ghi },
});
