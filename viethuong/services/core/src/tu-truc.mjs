/**
 * Đợt 9b — tủ trực (/tt/*), ghi CSDL core, giới hạn theo cơ sở:
 *   GET  /tt/co-so       cơ số tủ trực + tồn hiện tại + số cần bù (frmCoSoTuTruc)
 *   POST /tt/co-so/save  lưu cơ số (thay toàn bộ cơ số của 1 tủ)
 *   POST /tt/xuat        xuất thuốc / VTTH / hóa chất tủ trực cho người bệnh (FEFO theo lô, sổ kho XUAT_TU_TRUC)
 *   POST /tt/huy         hủy phiếu xuất: trả lại đúng lô đã xuất, lưu vết lý do (chặn khi kỳ kho đã chốt)
 *   GET  /tt/xuat        danh sách phiếu (theo ngày / lượt khám / tủ)
 *   GET  /tt/bang-ke     bảng kê thuốc xuất tủ trực theo thuốc (frmDuoc_BangKeThuocTuTruc)
 */
import { closedThrough } from './duoc-ls.mjs';
import { ApiError, by, makeRouter, round2 } from './route-util.mjs';

const NGUON = ['kham', 'cls', 'xn'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max = 200) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const khoOf = (v) => {
  const k = str(v || 'tutruc', 32);
  if (!/^[A-Za-z0-9._-]+$/.test(k)) throw new ApiError('Mã tủ không hợp lệ');
  return k;
};
const ky = (q) => {
  if (!DAY.test(q.from || '') || !DAY.test(q.to || '')) throw new ApiError('Chọn kỳ từ ngày / đến ngày');
  return [q.from, q.to];
};
const vnDay = `(created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`;

async function soPhieu(client, cskcb) {
  const year = new Date().getFullYear();
  await client.query(`INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value) VALUES ($1,'XUAT_TU_TRUC',$2,0) ON CONFLICT DO NOTHING`, [cskcb, year]);
  const { rows } = await client.query(`UPDATE doc_sequence SET last_value = last_value + 1 WHERE cskcb_code = $1 AND doc_type = 'XUAT_TU_TRUC' AND year_num = $2 RETURNING last_value`, [cskcb, year]);
  return `TT${String(year).slice(2)}-${String(rows[0].last_value).padStart(6, '0')}`;
}

async function coSo(db, cskcb, q) {
  const kho = khoOf(q.kho);
  const { rows } = await db.query(
    `WITH ton AS (SELECT medication_code AS ma, max(medication_name) AS ten, sum(qty_on_hand)::float AS ton
                    FROM inventory_lot WHERE cskcb_code = $1 AND warehouse_code = $2 GROUP BY medication_code)
     SELECT COALESCE(c.ma, t.ma) AS ma, COALESCE(c.ten, t.ten, COALESCE(c.ma, t.ma)) AS ten, c.dvt, COALESCE(c.co_so, 0)::float AS co_so,
            COALESCE(t.ton, 0)::float AS ton, GREATEST(COALESCE(c.co_so, 0) - COALESCE(t.ton, 0), 0)::float AS can_bu, c.ma IS NOT NULL AS co_khai_bao
       FROM (SELECT * FROM tt_co_so WHERE cskcb_code = $1 AND kho = $2) c FULL JOIN ton t ON t.ma = c.ma
      ORDER BY 2`,
    [cskcb, kho]
  );
  return { kho, rows };
}

async function saveCoSo(client, cskcb, b, caller) {
  const kho = khoOf(b.kho);
  const rows = Array.isArray(b.rows) ? b.rows : [];
  const seen = new Set();
  for (const r of rows) {
    const ma = str(r.ma, 60);
    if (!ma) throw new ApiError('Thiếu mã thuốc / vật tư');
    if (seen.has(ma)) throw new ApiError(`Trùng mã ${ma}`);
    seen.add(ma);
    if (!(Number(r.co_so ?? r.coSo) >= 0)) throw new ApiError(`Cơ số của ${ma} không hợp lệ`);
  }
  await client.query('DELETE FROM tt_co_so WHERE cskcb_code = $1 AND kho = $2', [cskcb, kho]);
  for (const r of rows)
    await client.query(`INSERT INTO tt_co_so (cskcb_code, kho, ma, ten, dvt, co_so, updated_by) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [
      cskcb, kho, str(r.ma, 60), str(r.ten, 300) || null, str(r.dvt, 30) || null, Number(r.co_so ?? r.coSo), by(caller),
    ]);
  return { so_dong: rows.length };
}

async function xuat(client, cskcb, b, caller) {
  const kho = khoOf(b.kho);
  const nguon = NGUON.includes(b.nguon) ? b.nguon : 'kham';
  const enc = str(b.encounterRef, 80) || null;
  if (enc && !/^Encounter\/[A-Za-z0-9.-]{1,64}$/.test(enc)) throw new ApiError('Lượt khám không hợp lệ');
  const pat = str(b.patientRef, 80) || null;
  if (pat && !/^Patient\/[A-Za-z0-9.-]{1,64}$/.test(pat)) throw new ApiError('Người bệnh không hợp lệ');
  if (!enc && !pat) throw new ApiError('Chọn người bệnh / lượt khám');
  const items = Array.isArray(b.lines) ? b.lines : [];
  if (!items.length) throw new ApiError('Phiếu chưa có thuốc / vật tư');
  const today = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const chot = await closedThrough(client, cskcb, kho);
  if (chot && today <= chot) throw new ApiError(`Tủ ${kho} đã chốt số liệu đến ${chot}`, 409);
  const so = await soPhieu(client, cskcb);
  const out = [];
  let tong = 0;
  const seen = new Set();
  for (const it of items) {
    const ma = str(it.ma, 60);
    const sl = Number(it.sl);
    if (!ma || !(sl > 0)) throw new ApiError('Dòng thiếu mã hoặc số lượng');
    if (seen.has(ma)) throw new ApiError(`Trùng ${ma} trong phiếu — gộp số lượng`);
    seen.add(ma);
    const { rows: lots } = await client.query(
      `SELECT id, lot_number, expiry_date::text, qty_on_hand::float AS q, sell_price::float AS gia, medication_name
         FROM inventory_lot WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND qty_on_hand > 0
        ORDER BY expiry_date NULLS LAST, created_at FOR UPDATE`,
      [cskcb, kho, ma]
    );
    let remain = sl;
    const allocs = [];
    for (const l of lots) {
      if (remain <= 0) break;
      const take = Math.min(l.q, remain);
      await client.query('UPDATE inventory_lot SET qty_on_hand = qty_on_hand - $1 WHERE id = $2', [take, l.id]);
      await client.query(
        `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, ref_fhir)
         VALUES ($1,$2,$3,$4,0,$5,'XUAT_TU_TRUC',$6,$7)`,
        [cskcb, kho, ma, l.lot_number, take, so, enc || pat]
      );
      allocs.push({ lot: l.lot_number, han: l.expiry_date, sl: take, gia: l.gia });
      remain -= take;
    }
    if (remain > 0) throw new ApiError(`${ma}: tủ ${kho} không đủ tồn (thiếu ${remain})`, 409);
    const tien = round2(allocs.reduce((a, x) => a + x.sl * x.gia, 0));
    tong += tien;
    out.push({ ma, ten: str(it.ten, 300) || lots[0]?.medication_name || ma, dvt: str(it.dvt, 30) || null, loai: ['thuoc', 'vtth', 'hoa-chat'].includes(it.loai) ? it.loai : 'thuoc', sl, tien, allocs });
  }
  const r = await client.query(
    `INSERT INTO tt_xuat (cskcb_code, so_phieu, kho, nguon, encounter_ref, patient_ref, patient_display, lines, tong, ghi_chu, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
    [cskcb, so, kho, nguon, enc, pat, str(b.patientDisplay, 200) || null, JSON.stringify(out), round2(tong), str(b.ghiChu, 500) || null, by(caller)]
  );
  return { id: r.rows[0].id, so_phieu: so, tong: round2(tong), lines: out };
}

async function huy(client, cskcb, b, caller) {
  const lyDo = str(b.lyDo, 500);
  if (!lyDo) throw new ApiError('Nhập lý do hủy phiếu');
  if (!/^[0-9a-f-]{36}$/i.test(String(b.id || ''))) throw new ApiError('Không thấy phiếu', 404);
  const { rows } = await client.query('SELECT * FROM tt_xuat WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [b.id, cskcb]);
  const p = rows[0];
  if (!p) throw new ApiError('Không thấy phiếu', 404);
  if (p.status === 'huy') throw new ApiError('Phiếu đã hủy', 409);
  const chot = await closedThrough(client, cskcb, p.kho);
  const ngay = new Date(new Date(p.created_at).getTime() + 7 * 3600000).toISOString().slice(0, 10);
  if (chot && ngay <= chot) throw new ApiError(`Tủ ${p.kho} đã chốt số liệu đến ${chot} — không hủy phiếu ngày ${ngay}`, 409);
  for (const l of p.lines)
    for (const a of l.allocs) {
      const u = await client.query('UPDATE inventory_lot SET qty_on_hand = qty_on_hand + $1 WHERE cskcb_code = $2 AND warehouse_code = $3 AND medication_code = $4 AND lot_number = $5', [a.sl, cskcb, p.kho, l.ma, a.lot]);
      if (!u.rowCount) throw new ApiError(`Không còn lô ${a.lot} của ${l.ma} trong tủ`, 409);
      await client.query(
        `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, ref_fhir)
         VALUES ($1,$2,$3,$4,$5,0,'HUY_XUAT_TU_TRUC',$6,$7)`,
        [cskcb, p.kho, l.ma, a.lot, a.sl, p.so_phieu, p.encounter_ref || p.patient_ref]
      );
    }
  await client.query(`UPDATE tt_xuat SET status = 'huy', huy_at = now(), huy_by = $2, ly_do_huy = $3 WHERE id = $1`, [p.id, by(caller), lyDo]);
  return { ok: true, so_phieu: p.so_phieu };
}

async function dsXuat(db, cskcb, q) {
  const p = [cskcb];
  const w = [];
  if (q.encounterRef) {
    p.push(q.encounterRef);
    w.push(`encounter_ref = $${p.length}`);
  } else {
    const [from, to] = ky(q);
    p.push(from, to);
    w.push(`${vnDay} BETWEEN $${p.length - 1} AND $${p.length}`);
  }
  if (q.kho) {
    p.push(khoOf(q.kho));
    w.push(`kho = $${p.length}`);
  }
  if (q.nguon) {
    p.push(q.nguon);
    w.push(`nguon = $${p.length}`);
  }
  const { rows } = await db.query(
    `SELECT id, so_phieu, kho, nguon, encounter_ref, patient_ref, patient_display, lines, tong::float, ghi_chu, status, created_at, created_by, huy_at, huy_by, ly_do_huy
       FROM tt_xuat WHERE cskcb_code = $1 AND ${w.join(' AND ')} ORDER BY created_at DESC LIMIT 2000`,
    p
  );
  return { rows };
}

async function bangKe(db, cskcb, q) {
  const [from, to] = ky(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.kho) {
    p.push(khoOf(q.kho));
    w = ` AND x.kho = $4`;
  }
  const { rows } = await db.query(
    `SELECT l->>'ma' AS ma, max(l->>'ten') AS ten, max(l->>'dvt') AS dvt, max(l->>'loai') AS loai, sum((l->>'sl')::numeric)::float AS so_luong,
            sum((l->>'tien')::numeric)::float AS thanh_tien, count(DISTINCT x.id)::int AS so_phieu, count(DISTINCT COALESCE(x.encounter_ref, x.patient_ref))::int AS so_bn
       FROM tt_xuat x CROSS JOIN LATERAL jsonb_array_elements(x.lines) l
      WHERE x.cskcb_code = $1 AND x.status = 'xuat' AND (x.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2 AND $3${w}
      GROUP BY l->>'ma' ORDER BY 2`,
    p
  );
  return { rows };
}

export const handleTuTruc = makeRouter('/tt/', {
  get: { '/tt/co-so': coSo, '/tt/xuat': dsXuat, '/tt/bang-ke': bangKe },
  tx: { '/tt/co-so/save': saveCoSo, '/tt/xuat': xuat, '/tt/huy': huy },
});
