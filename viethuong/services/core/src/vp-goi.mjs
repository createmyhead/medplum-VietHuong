/**
 * Đợt 8f — gói dịch vụ viện phí (/vpg/*), frmVP_DMGoi, ghi CSDL core, giới hạn theo cơ sở:
 *   GET  /vpg/goi           danh sách gói (+ chi tiết, tổng, giá áp dụng); all=1 kèm gói ẩn ("DS Ẩn")
 *   POST /vpg/goi/save      thêm / sửa gói và thay toàn bộ chi tiết
 *   POST /vpg/goi/an        ẩn / hiện gói (không xóa cứng để giữ lịch sử chỉ định)
 *   POST /vpg/goi/xoa       xóa gói chưa dùng (chưa có lượt áp dụng ghi nhận)
 *   POST /vpg/goi/ap-dung   ghi nhận một lần áp dụng gói cho lượt khám (thống kê doanh thu gói)
 */
import { ApiError, by, makeRouter, round2 } from './route-util.mjs';

const NHOM = ['kham', 'xn', 'cdha', 'thu-thuat', 'khac'];
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const num = (v) => {
  const x = Number(v);
  return Number.isFinite(x) ? x : NaN;
};

async function listGoi(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT g.id::int, g.ma, g.ten, g.gia_goi::float, g.la_ksk, g.an, g.ghi_chu, g.updated_at, g.updated_by,
            COALESCE((SELECT json_agg(json_build_object('stt', c.stt, 'ma_dv', c.ma_dv, 'ten_dv', c.ten_dv, 'nhom', c.nhom, 'so_luong', c.so_luong::float, 'don_gia', c.don_gia::float) ORDER BY c.stt)
                        FROM vp_goi_ct c WHERE c.goi_id = g.id), '[]') AS items,
            (SELECT COALESCE(sum(c.so_luong * c.don_gia), 0) FROM vp_goi_ct c WHERE c.goi_id = g.id)::float AS tong
       FROM vp_goi g WHERE g.cskcb_code = $1 AND ($2 = '1' OR NOT g.an) ORDER BY g.ma`,
    [cskcb, q.all || '']
  );
  for (const r of rows) {
    r.gia_ap_dung = r.gia_goi ?? r.tong;
    r.chiet_khau = round2(r.tong - r.gia_ap_dung);
  }
  return { rows };
}

async function saveGoi(client, cskcb, b, caller) {
  const ma = str(b.ma, 40).toUpperCase();
  const ten = str(b.ten, 300);
  if (!ma || !ten) throw new ApiError('Nhập mã gói và tên gói');
  if (!/^[A-Z0-9._-]+$/.test(ma)) throw new ApiError('Mã gói chỉ gồm chữ, số, . _ -');
  const gia = b.giaGoi == null || b.giaGoi === '' ? null : num(b.giaGoi);
  if (gia !== null && !(gia >= 0)) throw new ApiError('Giá gói không hợp lệ');
  const items = Array.isArray(b.items) ? b.items : [];
  if (!items.length) throw new ApiError('Gói phải có ít nhất một dịch vụ');
  const seen = new Set();
  const clean = [];
  for (const it of items) {
    const ma_dv = str(it.maDv ?? it.ma_dv, 60);
    if (!ma_dv) throw new ApiError('Thiếu mã dịch vụ trong gói');
    if (seen.has(ma_dv)) throw new ApiError(`Trùng dịch vụ ${ma_dv} trong gói`);
    seen.add(ma_dv);
    const sl = it.soLuong ?? it.so_luong ?? 1;
    const dg = it.donGia ?? it.don_gia ?? 0;
    if (!(num(sl) > 0) || !(num(dg) >= 0)) throw new ApiError(`Số lượng / đơn giá của ${ma_dv} không hợp lệ`);
    const nhom = NHOM.includes(it.nhom) ? it.nhom : 'khac';
    clean.push({ ma_dv, ten_dv: str(it.tenDv ?? it.ten_dv, 300) || ma_dv, nhom, so_luong: num(sl), don_gia: num(dg) });
  }
  let id;
  if (b.id) {
    const r = await client.query(
      `UPDATE vp_goi SET ma = $3, ten = $4, gia_goi = $5, la_ksk = $6, an = $7, ghi_chu = $8, updated_at = now(), updated_by = $9
        WHERE id = $1 AND cskcb_code = $2 RETURNING id::int`,
      [Number(b.id), cskcb, ma, ten, gia, !!b.laKsk, !!b.an, str(b.ghiChu, 500) || null, by(caller)]
    ).catch((e) => {
      if (e.code === '23505') throw new ApiError(`Mã gói ${ma} đã có`, 409);
      throw e;
    });
    if (!r.rows[0]) throw new ApiError('Không thấy gói', 404);
    id = r.rows[0].id;
  } else {
    const r = await client.query(
      `INSERT INTO vp_goi (cskcb_code, ma, ten, gia_goi, la_ksk, an, ghi_chu, updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id::int`,
      [cskcb, ma, ten, gia, !!b.laKsk, !!b.an, str(b.ghiChu, 500) || null, by(caller)]
    ).catch((e) => {
      if (e.code === '23505') throw new ApiError(`Mã gói ${ma} đã có`, 409);
      throw e;
    });
    id = r.rows[0].id;
  }
  await client.query('DELETE FROM vp_goi_ct WHERE goi_id = $1', [id]);
  let i = 0;
  for (const c of clean)
    await client.query(`INSERT INTO vp_goi_ct (goi_id, stt, ma_dv, ten_dv, nhom, so_luong, don_gia) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [id, ++i, c.ma_dv, c.ten_dv, c.nhom, c.so_luong, c.don_gia]);
  return { id };
}

async function anGoi(client, cskcb, b, caller) {
  const r = await client.query(`UPDATE vp_goi SET an = $3, updated_at = now(), updated_by = $4 WHERE id = $1 AND cskcb_code = $2`, [Number(b.id), cskcb, !!b.an, by(caller)]);
  if (!r.rowCount) throw new ApiError('Không thấy gói', 404);
  return { ok: true };
}

async function xoaGoi(client, cskcb, b) {
  const g = (await client.query('SELECT id FROM vp_goi WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [Number(b.id), cskcb])).rows[0];
  if (!g) throw new ApiError('Không thấy gói', 404);
  const used = (await client.query('SELECT count(*)::int AS n FROM vp_goi_ap_dung WHERE goi_id = $1', [g.id])).rows[0].n;
  if (used) throw new ApiError(`Gói đã áp dụng ${used} lượt — chỉ được ẩn`, 409);
  await client.query('DELETE FROM vp_goi WHERE id = $1', [g.id]);
  return { ok: true };
}

async function apDung(client, cskcb, b, caller) {
  const enc = str(b.encounterRef, 80);
  if (!/^Encounter\/[A-Za-z0-9.-]{1,64}$/.test(enc)) throw new ApiError('Lượt khám không hợp lệ');
  const g = (await client.query('SELECT id, an FROM vp_goi WHERE id = $1 AND cskcb_code = $2', [Number(b.id), cskcb])).rows[0];
  if (!g) throw new ApiError('Không thấy gói', 404);
  if (g.an) throw new ApiError('Gói đang ẩn', 409);
  const r = await client.query(
    `INSERT INTO vp_goi_ap_dung (goi_id, cskcb_code, encounter_ref, so_dv, tong, created_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id::int`,
    [g.id, cskcb, enc, Math.max(0, Math.trunc(Number(b.soDv) || 0)), Math.max(0, Number(b.tong) || 0), by(caller)]
  );
  return { id: r.rows[0].id };
}

async function thongKe(db, cskcb, q) {
  const p = [cskcb];
  let w = '';
  if (q.from && q.to) {
    p.push(q.from, q.to);
    w = ` AND (a.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2 AND $3`;
  }
  const { rows } = await db.query(
    `SELECT g.ma, g.ten, count(a.id)::int AS so_luot, COALESCE(sum(a.tong),0)::float AS doanh_thu
       FROM vp_goi g JOIN vp_goi_ap_dung a ON a.goi_id = g.id WHERE g.cskcb_code = $1${w} GROUP BY g.ma, g.ten ORDER BY doanh_thu DESC`,
    p
  );
  return { rows };
}

export const handleVpGoi = makeRouter('/vpg/', {
  get: { '/vpg/goi': listGoi, '/vpg/goi/thong-ke': thongKe },
  tx: { '/vpg/goi/save': saveGoi, '/vpg/goi/an': anGoi, '/vpg/goi/xoa': xoaGoi, '/vpg/goi/ap-dung': apDung },
});
