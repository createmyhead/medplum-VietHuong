/**
 * Đợt 9j (CSDL core HIS mới, giới hạn theo cơ sở):
 *  /gift/  danh sách khách hàng nhận GiftCode (frmHis_DSUuDai_NhanGiftCode) + xác nhận cấp phát (frmHis_ViewXacNhan_NhanGiftCode)
 *    GET  /gift/ds?[dot][&daPhat=0|1][&q]
 *    POST /gift/save {rows:[{id?, dot, maBn, patientRef, hoTen, ngaySinh, cmnd, theBhyt, diaChi, sdt, soLuong, ghiChu}]}  (thêm / sửa / nhập Excel)
 *    POST /gift/phat {id, maCode?}   POST /gift/huy-phat {id, lyDo}   POST /gift/xoa {id}
 *  /kskbc/ thống kê chỉ định dịch vụ KSK — sổ KSK (frmKBSo_KSK_ThongKe_DVKSK)
 *    GET  /kskbc/thong-ke-dv?from&to[&contractId][&nguon=goi|them]
 */
import { ApiError, by, makeRouter, n, round2 } from './route-util.mjs';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max = 300) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const validDay = (v) => DAY.test(v || '') && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

async function giftDs(db, cskcb, q) {
  const p = [cskcb];
  let w = '';
  if (q.dot != null && q.dot !== '') {
    p.push(str(q.dot, 60));
    w += ` AND dot = $${p.length}`;
  }
  if (q.daPhat === '1' || q.daPhat === '0') w += ` AND da_phat = ${q.daPhat === '1'}`;
  if (q.q) {
    p.push(str(q.q, 100));
    w += ` AND (ho_ten ILIKE '%' || $${p.length} || '%' OR ma_bn = $${p.length} OR cmnd = $${p.length} OR the_bhyt ILIKE $${p.length} || '%' OR sdt = $${p.length})`;
  }
  const { rows } = await db.query(`SELECT *, ngay_sinh::text AS ngay_sinh FROM uu_dai_gift WHERE cskcb_code = $1${w} ORDER BY da_phat, ho_ten LIMIT 10000`, p);
  const dots = (await db.query(`SELECT dot, count(*)::int AS n, count(*) FILTER (WHERE da_phat)::int AS da_phat FROM uu_dai_gift WHERE cskcb_code = $1 GROUP BY dot ORDER BY dot`, [cskcb])).rows;
  return { rows, dots };
}

async function giftSave(client, cskcb, b, caller) {
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (!rows.length) throw new ApiError('Không có khách hàng');
  if (rows.length > 5000) throw new ApiError('Tối đa 5000 dòng mỗi lần');
  const ids = [];
  for (const [i, r] of rows.entries()) {
    const k = rows.length > 1 ? `Dòng ${i + 1}: ` : '';
    const hoTen = str(r.hoTen, 200);
    if (!hoTen) throw new ApiError(`${k}nhập họ tên`);
    const ns = str(r.ngaySinh, 10) || null;
    if (ns && !validDay(ns)) throw new ApiError(`${k}ngày sinh không hợp lệ`);
    const cmnd = str(r.cmnd, 20).replace(/\s/g, '') || null;
    if (cmnd && !/^\d{9}$|^\d{12}$/.test(cmnd)) throw new ApiError(`${k}CMND / CCCD 9 hoặc 12 số`);
    const the = str(r.theBhyt, 20).toUpperCase() || null;
    if (the && !/^[A-Z]{2}\d{13}$/.test(the)) throw new ApiError(`${k}số thẻ BHYT 15 ký tự`);
    const sl = r.soLuong == null || r.soLuong === '' ? 1 : Math.round(n(r.soLuong));
    if (!(sl >= 1 && sl <= 100)) throw new ApiError(`${k}số lượng GiftCode 1–100`);
    const vals = [str(r.dot, 60), str(r.maBn, 40) || null, str(r.patientRef, 80) || null, hoTen, ns, cmnd, the, str(r.diaChi, 300) || null, str(r.sdt, 20) || null, sl, str(r.ghiChu, 500) || null];
    if (r.id) {
      const cur = (await client.query(`SELECT da_phat FROM uu_dai_gift WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [r.id, cskcb])).rows[0];
      if (!cur) throw new ApiError('Không tìm thấy khách hàng', 404);
      if (cur.da_phat) throw new ApiError(`${hoTen}: đã phát GiftCode — hủy phát trước khi sửa`, 409);
      await client.query(
        `UPDATE uu_dai_gift SET dot=$3, ma_bn=$4, patient_ref=$5, ho_ten=$6, ngay_sinh=$7, cmnd=$8, the_bhyt=$9, dia_chi=$10, sdt=$11, so_luong=$12, ghi_chu=$13 WHERE id=$1 AND cskcb_code=$2`,
        [r.id, cskcb, ...vals]
      );
      ids.push(r.id);
    } else {
      const ins = await client.query(
        `INSERT INTO uu_dai_gift (cskcb_code, dot, ma_bn, patient_ref, ho_ten, ngay_sinh, cmnd, the_bhyt, dia_chi, sdt, so_luong, ghi_chu, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
        [cskcb, ...vals, by(caller)]
      );
      ids.push(ins.rows[0].id);
    }
  }
  return { ids };
}

async function lockGift(client, cskcb, id) {
  const g = (await client.query(`SELECT * FROM uu_dai_gift WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [id, cskcb])).rows[0];
  if (!g) throw new ApiError('Không tìm thấy khách hàng', 404);
  return g;
}

async function giftPhat(client, cskcb, b, caller) {
  const g = await lockGift(client, cskcb, b.id);
  if (g.da_phat) throw new ApiError(`${g.ho_ten} đã nhận GiftCode lúc ${new Date(g.ngay_phat).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`, 409);
  await client.query(`UPDATE uu_dai_gift SET da_phat = TRUE, ngay_phat = now(), user_phat = $2, ma_code = $3 WHERE id = $1`, [g.id, by(caller), str(b.maCode, 100) || null]);
  return { ok: true };
}

async function giftHuyPhat(client, cskcb, b) {
  const lyDo = str(b.lyDo, 300);
  if (!lyDo) throw new ApiError('Nhập lý do hủy phát');
  const g = await lockGift(client, cskcb, b.id);
  if (!g.da_phat) throw new ApiError('Chưa phát GiftCode', 409);
  await client.query(`UPDATE uu_dai_gift SET da_phat = FALSE, ngay_phat = NULL, user_phat = NULL, ma_code = NULL, ghi_chu = concat_ws(' · ', ghi_chu, $2::text) WHERE id = $1`, [g.id, `Hủy phát: ${lyDo}`]);
  return { ok: true };
}

async function giftXoa(client, cskcb, b) {
  const g = await lockGift(client, cskcb, b.id);
  if (g.da_phat) throw new ApiError('Đã phát GiftCode — không xóa', 409);
  await client.query(`DELETE FROM uu_dai_gift WHERE id = $1`, [g.id]);
  return { ok: true };
}

async function thongKeDvKsk(db, cskcb, q) {
  if (!validDay(q.from) || !validDay(q.to)) throw new ApiError('Chọn từ ngày / đến ngày');
  if (q.from > q.to) throw new ApiError('Từ ngày sau đến ngày');
  const p = [cskcb, q.from, q.to];
  let w = '';
  if (q.contractId) {
    p.push(q.contractId);
    w += ` AND c.id = $${p.length}`;
  }
  if (q.nguon) {
    if (!['goi', 'them'].includes(q.nguon)) throw new ApiError('Nguồn chỉ định không hợp lệ');
    p.push(q.nguon);
    w += ` AND s.source = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT s.service_code AS ma, max(s.service_name) AS ten, max(s.group_name) AS nhom,
            count(*)::int AS so_cd, count(*) FILTER (WHERE s.performed)::int AS da_th,
            count(*) FILTER (WHERE s.source = 'them')::int AS cd_them,
            COALESCE(sum(s.price * s.qty), 0)::float AS thanh_tien,
            COALESCE(sum(s.price * s.qty) FILTER (WHERE s.payer = 'cty'), 0)::float AS cty_tra,
            COALESCE(sum(s.price * s.qty) FILTER (WHERE s.payer = 'bn'), 0)::float AS bn_tra,
            count(DISTINCT c.id)::int AS so_hd
       FROM ksk_member_service s JOIN ksk_member m ON m.id = s.member_id JOIN ksk_contract c ON c.id = m.contract_id
      WHERE c.cskcb_code = $1 AND (COALESCE(m.checkin_at, s.created_at) AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2 AND $3${w}
      GROUP BY s.service_code
      ORDER BY max(s.group_name) NULLS LAST, max(s.service_name)`,
    p
  );
  const nv = (
    await db.query(
      `SELECT count(DISTINCT m.id)::int AS n FROM ksk_member m JOIN ksk_contract c ON c.id = m.contract_id JOIN ksk_member_service s ON s.member_id = m.id
        WHERE c.cskcb_code = $1 AND (COALESCE(m.checkin_at, s.created_at) AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2 AND $3${w}`,
      p
    )
  ).rows[0].n;
  const tong = rows.reduce((a, r) => ({ so_cd: a.so_cd + r.so_cd, da_th: a.da_th + r.da_th, thanh_tien: round2(a.thanh_tien + r.thanh_tien), cty_tra: round2(a.cty_tra + r.cty_tra), bn_tra: round2(a.bn_tra + r.bn_tra) }), { so_cd: 0, da_th: 0, thanh_tien: 0, cty_tra: 0, bn_tra: 0 });
  return { from: q.from, to: q.to, so_nv: nv, tong, rows };
}

export const handleGift = makeRouter('/gift/', {
  get: { '/gift/ds': giftDs },
  tx: { '/gift/save': giftSave, '/gift/phat': giftPhat, '/gift/huy-phat': giftHuyPhat, '/gift/xoa': giftXoa },
});
export const handleKskBc = makeRouter('/kskbc/', { get: { '/kskbc/thong-ke-dv': thongKeDvKsk } });
