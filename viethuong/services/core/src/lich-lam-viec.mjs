/**
 * Đợt 9g — lịch làm việc nhân viên (frmHis_SchedulesForDoctor), ghi CSDL core, giới hạn theo cơ sở:
 *   GET  /llv/ds?from&to[&nhanVien]     lịch trong khoảng (tối đa 62 ngày)
 *   GET  /llv/truc?ngay&gio             ai đang làm lúc đó (theo ca / giờ) — gợi ý bác sĩ cho lịch hẹn / app
 *   POST /llv/save {from,to,rows}       thay toàn bộ lịch trong khoảng; chặn trùng người cùng ca, "cả ngày" chồng ca sáng/chiều/tối
 *   POST /llv/copy {tuNgay,denNgay,soNgay,ghiDe}  chép lịch khối soNgay ngày (vd tuần trước → tuần này)
 */
import { ApiError, by, makeRouter } from './route-util.mjs';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const CA = ['sang', 'chieu', 'toi', 'ca-ngay'];
const CA_GIO = { sang: ['07:00', '11:30'], chieu: ['13:00', '17:00'], toi: ['17:00', '21:00'], 'ca-ngay': ['07:00', '17:00'] };
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const days = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
const kyOf = (from, to, max = 62) => {
  if (!DAY.test(from || '') || !DAY.test(to || '')) throw new ApiError('Chọn từ ngày / đến ngày');
  if (from > to) throw new ApiError('Từ ngày sau đến ngày');
  if (days(from, to) > max) throw new ApiError(`Tối đa ${max + 1} ngày mỗi lần`);
  return [from, to];
};
const COLS = `id, ngay::text, ca, nhan_vien_ref, ten, vai_tro, phong, gio_bd, gio_kt, ghi_chu, updated_by, updated_at`;

async function ds(db, cskcb, q) {
  const [from, to] = kyOf(q.from, q.to);
  const p = [cskcb, from, to];
  let w = '';
  if (q.nhanVien) {
    p.push(q.nhanVien);
    w = ` AND nhan_vien_ref = $4`;
  }
  const { rows } = await db.query(`SELECT ${COLS} FROM llv_lich WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3${w} ORDER BY ngay, ten, ca`, p);
  return { rows };
}

async function truc(db, cskcb, q) {
  if (!DAY.test(q.ngay || '')) throw new ApiError('Chọn ngày');
  if (q.gio && !HM.test(q.gio)) throw new ApiError('Giờ dạng HH:MM');
  const { rows } = await db.query(`SELECT ${COLS} FROM llv_lich WHERE cskcb_code = $1 AND ngay = $2 ORDER BY ten`, [cskcb, q.ngay]);
  const out = q.gio
    ? rows.filter((r) => {
        const bd = r.gio_bd || CA_GIO[r.ca][0];
        const kt = r.gio_kt || CA_GIO[r.ca][1];
        return q.gio >= bd && q.gio < kt;
      })
    : rows;
  return { rows: out };
}

function checkRows(rows, from, to) {
  const seen = new Map();
  const out = [];
  for (const [i, r] of rows.entries()) {
    const n = i + 1;
    const ngay = str(r.ngay, 10);
    const ca = str(r.ca, 8);
    const nv = str(r.nhanVienRef ?? r.nhan_vien_ref, 120);
    const ten = str(r.ten, 200);
    if (!DAY.test(ngay) || ngay < from || ngay > to) throw new ApiError(`Dòng ${n}: ngày ngoài khoảng đang lưu`);
    if (!CA.includes(ca)) throw new ApiError(`Dòng ${n}: ca không hợp lệ`);
    if (!nv || !ten) throw new ApiError(`Dòng ${n}: thiếu nhân viên`);
    const bd = str(r.gioBd ?? r.gio_bd, 5) || null;
    const kt = str(r.gioKt ?? r.gio_kt, 5) || null;
    if ((bd && !HM.test(bd)) || (kt && !HM.test(kt))) throw new ApiError(`Dòng ${n}: giờ dạng HH:MM`);
    if (bd && kt && bd >= kt) throw new ApiError(`Dòng ${n}: giờ kết thúc phải sau giờ bắt đầu`);
    const k = `${ngay}|${nv}`;
    const cas = seen.get(k) || new Set();
    if (cas.has(ca)) throw new ApiError(`${ten} trùng ca ${ca} ngày ${ngay}`);
    if ((ca === 'ca-ngay' && (cas.has('sang') || cas.has('chieu'))) || ((ca === 'sang' || ca === 'chieu') && cas.has('ca-ngay')))
      throw new ApiError(`${ten} ngày ${ngay}: "cả ngày" chồng ca sáng / chiều`);
    cas.add(ca);
    seen.set(k, cas);
    out.push({ ngay, ca, nv, ten, vaiTro: str(r.vaiTro ?? r.vai_tro, 60) || null, phong: str(r.phong, 120) || null, bd, kt, ghiChu: str(r.ghiChu ?? r.ghi_chu, 500) || null });
  }
  return out;
}

async function save(client, cskcb, b, caller) {
  const [from, to] = kyOf(b.from, b.to);
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (rows.length > 3000) throw new ApiError('Tối đa 3000 dòng');
  const ok = checkRows(rows, from, to);
  const del = await client.query(`DELETE FROM llv_lich WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3`, [cskcb, from, to]);
  for (const r of ok)
    await client.query(
      `INSERT INTO llv_lich (cskcb_code, ngay, ca, nhan_vien_ref, ten, vai_tro, phong, gio_bd, gio_kt, ghi_chu, updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [cskcb, r.ngay, r.ca, r.nv, r.ten, r.vaiTro, r.phong, r.bd, r.kt, r.ghiChu, by(caller)]
    );
  return { xoa: del.rowCount, luu: ok.length };
}

async function copy(client, cskcb, b, caller) {
  const soNgay = Number(b.soNgay ?? 7);
  if (!Number.isInteger(soNgay) || soNgay < 1 || soNgay > 31) throw new ApiError('Số ngày chép 1–31');
  if (!DAY.test(b.tuNgay || '') || !DAY.test(b.denNgay || '')) throw new ApiError('Chọn ngày nguồn / ngày đích');
  const lech = days(b.tuNgay, b.denNgay);
  if (Math.abs(lech) < soNgay) throw new ApiError('Khoảng nguồn và đích chồng nhau');
  const srcTo = new Date(Date.parse(`${b.tuNgay}T00:00:00Z`) + (soNgay - 1) * 86400000).toISOString().slice(0, 10);
  const dstTo = new Date(Date.parse(`${b.denNgay}T00:00:00Z`) + (soNgay - 1) * 86400000).toISOString().slice(0, 10);
  let xoa = 0;
  if (b.ghiDe) xoa = (await client.query(`DELETE FROM llv_lich WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3`, [cskcb, b.denNgay, dstTo])).rowCount;
  const ins = await client.query(
    `INSERT INTO llv_lich (cskcb_code, ngay, ca, nhan_vien_ref, ten, vai_tro, phong, gio_bd, gio_kt, ghi_chu, updated_by)
     SELECT cskcb_code, ngay + $4::int, ca, nhan_vien_ref, ten, vai_tro, phong, gio_bd, gio_kt, ghi_chu, $5
       FROM llv_lich s WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3
        AND NOT EXISTS (SELECT 1 FROM llv_lich d WHERE d.cskcb_code = s.cskcb_code AND d.ngay = s.ngay + $4::int AND d.nhan_vien_ref = s.nhan_vien_ref
                          AND (d.ca = s.ca OR (d.ca = 'ca-ngay' AND s.ca IN ('sang','chieu')) OR (s.ca = 'ca-ngay' AND d.ca IN ('sang','chieu'))))`,
    [cskcb, b.tuNgay, srcTo, lech, by(caller)]
  );
  const src = (await client.query(`SELECT count(*)::int AS n FROM llv_lich WHERE cskcb_code = $1 AND ngay BETWEEN $2 AND $3`, [cskcb, b.tuNgay, srcTo])).rows[0].n;
  return { chep: ins.rowCount, bo_qua: src - ins.rowCount, xoa };
}

export const handleLichLamViec = makeRouter('/llv/', {
  get: { '/llv/ds': ds, '/llv/truc': truc },
  tx: { '/llv/save': save, '/llv/copy': copy },
});
