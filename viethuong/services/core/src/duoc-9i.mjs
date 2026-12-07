/**
 * Đợt 9i — Dược (chỉ ghi CSDL core HIS mới, giới hạn theo cơ sở):
 *  /dkb/  cập nhật lô / hạn dùng (frmDuoc_ShipmentDateEnd) + cập nhật phiếu nhập đã ghi sổ (frmUpdateInventory)
 *    GET  /dkb/lo-han?q[&canHan=ngày]                     lô theo thuốc (gộp các kho), phiếu nhập gần nhất
 *    POST /dkb/lo-han/save {rows:[{medicationCode, lotNumber, lotNew, expiryNew, mfgNew}], lyDo}
 *    POST /dkb/phieu-nhap/cap-nhat {id, header, lines:[{id, unitCost, vatPct, discountPct, sellPrice, bhytPrice, regNo}], lyDo}
 *    GET  /dkb/phieu-nhap/nhat-ky?id
 *  /blt/  kê toa bán lẻ tân dược / đông y (frmDuoc_XuatBanLe_KeToa*, frmDuoc_CapNhatToaThuocBanLe)
 *    POST /blt/save {toa, lines}   xuất FEFO (bỏ lô hết hạn) trong cùng giao dịch, đông y: SL = lượng / thang × số thang
 *    POST /blt/cap-nhat {id, toa?, receiptNo?}   sửa thông tin toa (không đổi thuốc) / gắn phiếu thu
 *    POST /blt/huy {id, lyDo}      trả tồn đúng lô; chặn khi đã thu tiền hoặc kỳ kho đã chốt
 *    GET  /blt/ds?from&to[&q][&chuaThu=1]   GET /blt/get?id
 *  /sst/  báo cáo sai sót liên quan đến thuốc (frmPhanTichSST, rptTongKetSST)
 *    GET /sst/ds?from&to[&khoa][&hinhThuc][&mucDo]   POST /sst/save {report | reports[]}   POST /sst/xoa {id}
 *    GET /sst/tong-ket?from&to&tongLuotKham
 */
import { closedThrough } from './duoc-ls.mjs';
import { landedCost } from './duoc-phieu.mjs';
import { ApiError, by, makeRouter, n, round2 } from './route-util.mjs';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const str = (v, max = 300) => {
  const s = v == null ? '' : String(v).trim();
  return s.length > max ? s.slice(0, max) : s;
};
const validDay = (v) => DAY.test(v || '') && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
const todayVn = async (db) => (await db.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
function range(q) {
  if (!validDay(q.from) || !validDay(q.to)) throw new ApiError('Chọn từ ngày / đến ngày');
  if (q.from > q.to) throw new ApiError('Từ ngày sau đến ngày');
  return { from: q.from, to: q.to };
}
async function seq(client, cskcb, type) {
  const year = new Date().getFullYear();
  await client.query(`INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value) VALUES ($1,$2,$3,0) ON CONFLICT DO NOTHING`, [cskcb, type, year]);
  const v = (await client.query(`UPDATE doc_sequence SET last_value = last_value + 1 WHERE cskcb_code=$1 AND doc_type=$2 AND year_num=$3 RETURNING last_value`, [cskcb, type, year])).rows[0].last_value;
  return { year, v: Number(v) };
}

// ---------------- Lô / hạn dùng ----------------
async function loHan(db, cskcb, q) {
  const kw = str(q.q, 100);
  const canHan = q.canHan ? Math.max(0, Math.min(3650, Math.round(n(q.canHan)))) : null;
  if (!kw && canHan == null) throw new ApiError('Nhập mã / tên thuốc / số lô hoặc chọn số ngày cận hạn');
  const { rows } = await db.query(
    `SELECT l.medication_code, max(l.medication_name) AS medication_name, max(l.unit) AS unit, max(l.reg_no) AS reg_no, l.lot_number,
            min(l.expiry_date)::text AS expiry_date, min(l.mfg_date)::text AS mfg_date, sum(l.qty_on_hand)::float AS qty,
            array_agg(DISTINCT l.warehouse_code ORDER BY l.warehouse_code) AS khos,
            (SELECT json_build_object('doc_number', v.doc_number, 'doc_date', v.doc_date::text, 'invoice_no', v.invoice_no, 'supplier', v.supplier_name)
               FROM stock_voucher_line sl JOIN stock_voucher v ON v.id = sl.voucher_id
              WHERE v.cskcb_code = l.cskcb_code AND v.voucher_type = 'NHAP_NCC' AND v.status = 'ghi_so'
                AND sl.medication_code = l.medication_code AND sl.lot_number = l.lot_number
              ORDER BY v.doc_date DESC LIMIT 1) AS nhap
       FROM inventory_lot l
      WHERE l.cskcb_code = $1
        AND ($2 = '' OR l.medication_code = $2 OR l.medication_name ILIKE '%' || $2 || '%' OR l.lot_number ILIKE $2 || '%')
        AND ($3::int IS NULL OR (l.qty_on_hand > 0 AND l.expiry_date <= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + $3::int))
      GROUP BY l.cskcb_code, l.medication_code, l.lot_number
      ORDER BY max(l.medication_name), min(l.expiry_date) NULLS LAST
      LIMIT 2000`,
    [cskcb, kw, canHan]
  );
  return rows;
}

async function loHanSave(client, cskcb, b, caller) {
  const rows = Array.isArray(b.rows) ? b.rows : [];
  if (!rows.length) throw new ApiError('Chọn lô cần cập nhật');
  if (rows.length > 500) throw new ApiError('Tối đa 500 lô mỗi lần');
  const lyDo = str(b.lyDo, 500);
  let soKho = 0;
  for (const [i, r] of rows.entries()) {
    const k = `Dòng ${i + 1}`;
    const med = str(r.medicationCode, 64);
    const lot = str(r.lotNumber, 64);
    const lotNew = str(r.lotNew, 64) || lot;
    const exp = str(r.expiryNew, 10);
    const mfg = str(r.mfgNew, 10) || null;
    if (!med || !lot) throw new ApiError(`${k}: thiếu mã thuốc / số lô`);
    if (!validDay(exp)) throw new ApiError(`${k}: hạn dùng không hợp lệ`);
    if (mfg && !validDay(mfg)) throw new ApiError(`${k}: ngày sản xuất không hợp lệ`);
    if (mfg && mfg >= exp) throw new ApiError(`${k}: ngày sản xuất phải trước hạn dùng`);
    const cur = (
      await client.query(
        `SELECT id, warehouse_code, qty_on_hand, expiry_date::text AS exp, medication_name FROM inventory_lot
          WHERE cskcb_code = $1 AND medication_code = $2 AND lot_number = $3 ORDER BY warehouse_code FOR UPDATE`,
        [cskcb, med, lot]
      )
    ).rows;
    if (!cur.length) throw new ApiError(`${k}: không tìm thấy lô ${lot} của thuốc ${med}`, 404);
    if (lotNew !== lot) {
      for (const c of cur) {
        const t = await client.query(`SELECT id FROM inventory_lot WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4 FOR UPDATE`, [cskcb, c.warehouse_code, med, lotNew]);
        if (t.rowCount) {
          await client.query(`UPDATE inventory_lot SET qty_on_hand = qty_on_hand + $2 WHERE id = $1`, [t.rows[0].id, c.qty_on_hand]);
          await client.query(`DELETE FROM inventory_lot WHERE id = $1`, [c.id]);
        } else await client.query(`UPDATE inventory_lot SET lot_number = $2 WHERE id = $1`, [c.id, lotNew]);
      }
      await client.query(`UPDATE stock_movement SET lot_number = $4 WHERE cskcb_code = $1 AND medication_code = $2 AND lot_number = $3`, [cskcb, med, lot, lotNew]);
      await client.query(
        `UPDATE stock_voucher_line sl SET lot_number = $4 FROM stock_voucher v
          WHERE v.id = sl.voucher_id AND v.cskcb_code = $1 AND sl.medication_code = $2 AND sl.lot_number = $3`,
        [cskcb, med, lot, lotNew]
      );
    }
    await client.query(`UPDATE inventory_lot SET expiry_date = $4, mfg_date = COALESCE($5, mfg_date) WHERE cskcb_code = $1 AND medication_code = $2 AND lot_number = $3`, [cskcb, med, lotNew, exp, mfg]);
    await client.query(
      `UPDATE stock_voucher_line sl SET expiry_date = $4, mfg_date = COALESCE($5, sl.mfg_date) FROM stock_voucher v
        WHERE v.id = sl.voucher_id AND v.cskcb_code = $1 AND sl.medication_code = $2 AND sl.lot_number = $3`,
      [cskcb, med, lotNew, exp, mfg]
    );
    await client.query(
      `INSERT INTO duoc_lo_han_log (cskcb_code, medication_code, medication_name, lot_old, lot_new, exp_old, exp_new, mfg_new, so_kho, ly_do, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [cskcb, med, cur[0].medication_name, lot, lotNew, cur[0].exp, exp, mfg, cur.length, lyDo || null, by(caller)]
    );
    soKho += cur.length;
  }
  return { so_lo: rows.length, so_kho: soKho };
}

async function loHanLog(db, cskcb, q) {
  const { from, to } = range(q);
  return (
    await db.query(
      `SELECT id::int, medication_code, medication_name, lot_old, lot_new, exp_old::text, exp_new::text, mfg_new::text, so_kho, ly_do, created_by, created_at
         FROM duoc_lo_han_log WHERE cskcb_code = $1 AND (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2 AND $3 ORDER BY id DESC LIMIT 2000`,
      [cskcb, from, to]
    )
  ).rows;
}

// ---------------- Cập nhật phiếu nhập đã ghi sổ ----------------
const HDR = { invoiceNo: 'invoice_no', invoiceSymbol: 'invoice_symbol', invoiceForm: 'invoice_form', invoiceDate: 'invoice_date', supplierCode: 'supplier_code', supplierName: 'supplier_name', shipper: 'shipper', note: 'note' };
const LN = { unitCost: 'unit_cost', vatPct: 'vat_pct', discountPct: 'discount_pct', sellPrice: 'sell_price', bhytPrice: 'bhyt_price', regNo: 'reg_no' };

async function capNhatPhieuNhap(client, cskcb, b, caller) {
  const lyDo = str(b.lyDo, 500);
  if (!lyDo) throw new ApiError('Nhập lý do cập nhật phiếu đã ghi sổ');
  const v = (await client.query(`SELECT *, doc_date::text AS d, invoice_date::text AS inv_d FROM stock_voucher WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [b.id, cskcb])).rows[0];
  if (!v) throw new ApiError('Không tìm thấy phiếu', 404);
  if (v.voucher_type !== 'NHAP_NCC') throw new ApiError('Chỉ cập nhật phiếu nhập nhà cung cấp');
  if (v.status !== 'ghi_so') throw new ApiError('Phiếu chưa ghi sổ — sửa trực tiếp trên phiếu nhập', 409);
  const chot = await closedThrough(client, cskcb, v.warehouse_code);
  if (chot && v.d <= chot) throw new ApiError(`Kho ${v.warehouse_code} đã chốt số liệu đến ${chot.split('-').reverse().join('/')} — không sửa phiếu trong kỳ đã chốt`, 409);
  const truoc = {};
  const sau = {};
  const h = b.header || {};
  const set = [];
  const p = [v.id];
  for (const [k, col] of Object.entries(HDR)) {
    if (!(k in h)) continue;
    let val = str(h[k], 200) || null;
    if (k === 'invoiceDate' && val) {
      if (!validDay(val)) throw new ApiError('Ngày hóa đơn không hợp lệ');
      if (val > v.d) throw new ApiError('Ngày hóa đơn sau ngày nhập');
    }
    const old = k === 'invoiceDate' ? v.inv_d : v[col];
    if ((old ?? null) === val) continue;
    truoc[k] = old ?? null;
    sau[k] = val;
    p.push(val);
    set.push(`${col} = $${p.length}`);
  }
  if (set.length) await client.query(`UPDATE stock_voucher SET ${set.join(', ')}, updated_at = now() WHERE id = $1`, p);
  const lines = Array.isArray(b.lines) ? b.lines : [];
  for (const l of lines) {
    const cur = (await client.query(`SELECT * FROM stock_voucher_line WHERE id = $1 AND voucher_id = $2 FOR UPDATE`, [l.id, v.id])).rows[0];
    if (!cur) throw new ApiError('Dòng không thuộc phiếu', 404);
    const upd = {};
    for (const [k, col] of Object.entries(LN)) {
      if (!(k in l)) continue;
      if (k === 'regNo') {
        const val = str(l.regNo, 64) || null;
        if (val !== (cur.reg_no ?? null)) upd[col] = val;
        continue;
      }
      const val = Number(l[k]);
      if (!Number.isFinite(val) || val < 0) throw new ApiError(`Dòng ${cur.line_no}: giá trị không hợp lệ`);
      if ((k === 'vatPct' || k === 'discountPct') && val > 100) throw new ApiError(`Dòng ${cur.line_no}: % VAT / chiết khấu 0–100`);
      if (val !== n(cur[col])) upd[col] = val;
    }
    if (!Object.keys(upd).length) continue;
    truoc[`dong_${cur.line_no}`] = Object.fromEntries(Object.keys(upd).map((c) => [c, cur[c] == null ? null : c === 'reg_no' ? cur[c] : n(cur[c])]));
    sau[`dong_${cur.line_no}`] = upd;
    const cols = Object.keys(upd);
    await client.query(`UPDATE stock_voucher_line SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} WHERE id = $1`, [cur.id, ...cols.map((c) => upd[c])]);
    const nl = { ...cur, ...upd };
    await client.query(
      `UPDATE inventory_lot SET unit_cost = $4, sell_price = $5, bhyt_price = $6, reg_no = COALESCE($7, reg_no)
        WHERE cskcb_code = $1 AND medication_code = $2 AND lot_number = $3`,
      [cskcb, cur.medication_code, cur.lot_number, landedCost(nl), n(nl.sell_price), n(nl.bhyt_price), nl.reg_no]
    );
  }
  if (!Object.keys(sau).length) throw new ApiError('Không có thay đổi');
  await client.query(`INSERT INTO stock_voucher_edit_log (cskcb_code, voucher_id, truoc, sau, ly_do, created_by) VALUES ($1,$2,$3,$4,$5,$6)`, [cskcb, v.id, JSON.stringify(truoc), JSON.stringify(sau), lyDo, by(caller)]);
  return { ok: true, doi: Object.keys(sau).length };
}

async function nhatKyPhieuNhap(db, cskcb, q) {
  return (await db.query(`SELECT id::int, truoc, sau, ly_do, created_by, created_at FROM stock_voucher_edit_log WHERE cskcb_code = $1 AND voucher_id = $2 ORDER BY id DESC`, [cskcb, q.id])).rows;
}

// ---------------- Kê toa bán lẻ ----------------
const TOA_HDR = { hoTen: 'ho_ten', namSinh: 'nam_sinh', gioi: 'gioi', diaChi: 'dia_chi', sdt: 'sdt', bacSi: 'bac_si', chanDoan: 'chan_doan', ghiChu: 'ghi_chu', soHd: 'so_hd', soHieu: 'so_hieu', cachSac: 'cach_sac' };
function toaHeader(t, partial) {
  const o = {};
  const year = new Date().getFullYear();
  for (const [k, col] of Object.entries(TOA_HDR)) {
    if (partial && !(k in t)) continue;
    if (k === 'namSinh') {
      const y = t.namSinh == null || t.namSinh === '' ? null : Math.round(Number(t.namSinh));
      if (y != null && (!Number.isFinite(y) || y < 1900 || y > year)) throw new ApiError('Năm sinh không hợp lệ');
      o[col] = y;
    } else if (k === 'gioi') {
      const g = str(t.gioi, 4) || null;
      if (g && !['nam', 'nu'].includes(g)) throw new ApiError('Giới tính không hợp lệ');
      o[col] = g;
    } else if (k === 'sdt') {
      const s = str(t.sdt, 20).replace(/[\s.-]/g, '') || null;
      if (s && !/^\+?\d{8,15}$/.test(s)) throw new ApiError('Số điện thoại không hợp lệ');
      o[col] = s;
    } else o[col] = str(t[k], k === 'ghiChu' || k === 'chanDoan' ? 1000 : 300) || null;
  }
  if ('ho_ten' in o && !o.ho_ten) o.ho_ten = 'Khách lẻ';
  return o;
}

async function toaGet(db, cskcb, q) {
  const t = (await db.query(`SELECT * FROM ban_le_toa WHERE id = $1 AND cskcb_code = $2`, [q.id, cskcb])).rows[0];
  if (!t) throw new ApiError('Không tìm thấy toa', 404);
  const lines = (await db.query(`SELECT * FROM ban_le_toa_line WHERE toa_id = $1 ORDER BY line_no`, [t.id])).rows.map((l) => ({ ...l, qty: n(l.qty), luong_thang: l.luong_thang == null ? null : n(l.luong_thang), don_gia: n(l.don_gia), thanh_tien: n(l.thanh_tien) }));
  return { ...t, tong_tien: n(t.tong_tien), lines };
}

async function toaSave(client, cskcb, b, caller) {
  const t = b.toa || {};
  const loai = t.loai === 'dong-y' ? 'dong-y' : 'tan-duoc';
  const soThang = loai === 'dong-y' ? Math.round(n(t.soThang)) : 1;
  if (loai === 'dong-y' && !(soThang >= 1 && soThang <= 200)) throw new ApiError('Số thang 1–200');
  const kho = str(t.warehouseCode, 32) || 'le';
  const hdr = toaHeader(t, false);
  const lines = (Array.isArray(b.lines) ? b.lines : []).filter((l) => str(l.medicationCode));
  if (!lines.length) throw new ApiError('Toa chưa có thuốc');
  if (lines.length > 100) throw new ApiError('Tối đa 100 thuốc mỗi toa');
  const codes = lines.map((l) => str(l.medicationCode, 64));
  const dup = codes.find((c, i) => codes.indexOf(c) !== i);
  if (dup) throw new ApiError(`Thuốc ${dup} nhập trùng — gộp số lượng vào một dòng`);
  const today = await todayVn(client);
  const { year, v } = await seq(client, cskcb, 'TOA_BAN_LE');
  const soPhieu = `BL${String(year).slice(2)}${String(v).padStart(6, '0')}`;
  const id = (
    await client.query(
      `INSERT INTO ban_le_toa (cskcb_code, so_phieu, loai, so_thang, warehouse_code, ${Object.values(TOA_HDR).join(', ')}, created_by)
       VALUES ($1,$2,$3,$4,$5,${Object.values(TOA_HDR).map((_, i) => `$${i + 6}`).join(',')},$${Object.keys(TOA_HDR).length + 6}) RETURNING id`,
      [cskcb, soPhieu, loai, soThang, kho, ...Object.values(TOA_HDR).map((c) => hdr[c] ?? null), by(caller)]
    )
  ).rows[0].id;
  let tong = 0;
  for (const [i, l] of lines.entries()) {
    const med = codes[i];
    const luong = loai === 'dong-y' ? n(l.luongThang) : null;
    const qty = loai === 'dong-y' ? Math.round(luong * soThang * 10000) / 10000 : n(l.qty);
    if (loai === 'dong-y' && !(luong > 0)) throw new ApiError(`Dòng ${i + 1}: nhập lượng mỗi thang`);
    if (!(qty > 0)) throw new ApiError(`Dòng ${i + 1}: số lượng phải > 0`);
    const lots = (
      await client.query(
        `SELECT id, lot_number, expiry_date::text AS exp, qty_on_hand, sell_price, medication_name, unit FROM inventory_lot
          WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND qty_on_hand > 0 AND (expiry_date IS NULL OR expiry_date >= $4::date)
          ORDER BY expiry_date NULLS LAST, created_at FOR UPDATE`,
        [cskcb, kho, med, today]
      )
    ).rows;
    let remain = qty;
    let tienLo = 0;
    const alloc = [];
    for (const lot of lots) {
      if (remain <= 0) break;
      const take = Math.min(n(lot.qty_on_hand), remain);
      await client.query(`UPDATE inventory_lot SET qty_on_hand = qty_on_hand - $2 WHERE id = $1`, [lot.id, take]);
      await client.query(
        `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, ref_fhir) VALUES ($1,$2,$3,$4,0,$5,'BAN_LE_TOA',$6,$7)`,
        [cskcb, kho, med, lot.lot_number, take, soPhieu, `BanLeToa/${id}`]
      );
      alloc.push({ lot: lot.lot_number, exp: lot.exp, qty: take, gia: n(lot.sell_price) });
      tienLo += take * n(lot.sell_price);
      remain = Math.round((remain - take) * 10000) / 10000;
    }
    const name = str(l.name, 300) || lots[0]?.medication_name || med;
    if (remain > 0) throw new ApiError(`${name}: không đủ tồn còn hạn tại kho ${kho} (thiếu ${remain})`, 409);
    const donGia = l.donGia != null && l.donGia !== '' ? n(l.donGia) : round2(tienLo / qty);
    if (!(donGia >= 0)) throw new ApiError(`Dòng ${i + 1}: đơn giá không hợp lệ`);
    const tt = l.donGia != null && l.donGia !== '' ? round2(donGia * qty) : round2(tienLo);
    tong += tt;
    await client.query(
      `INSERT INTO ban_le_toa_line (toa_id, line_no, medication_code, medication_name, unit, luong_thang, qty, don_gia, thanh_tien, cach_dung, allocations)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [id, i + 1, med, name, str(l.unit, 30) || lots[0]?.unit || null, luong, qty, donGia, tt, str(l.cachDung, 500) || null, JSON.stringify(alloc)]
    );
  }
  await client.query(`UPDATE ban_le_toa SET tong_tien = $2 WHERE id = $1`, [id, round2(tong)]);
  return (pool) => toaGet(pool, cskcb, { id });
}

async function toaCapNhat(client, cskcb, b, caller) {
  const cur = (await client.query(`SELECT * FROM ban_le_toa WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [b.id, cskcb])).rows[0];
  if (!cur) throw new ApiError('Không tìm thấy toa', 404);
  if (cur.status === 'huy') throw new ApiError('Toa đã hủy', 409);
  const o = b.toa ? toaHeader(b.toa, true) : {};
  if (b.receiptNo != null) {
    const r = str(b.receiptNo, 60);
    if (!r) throw new ApiError('Thiếu số phiếu thu');
    if (cur.receipt_no && cur.receipt_no !== r) throw new ApiError(`Toa đã thu tiền (phiếu ${cur.receipt_no})`, 409);
    o.receipt_no = r;
  }
  const cols = Object.keys(o);
  if (!cols.length) throw new ApiError('Không có thay đổi');
  await client.query(`UPDATE ban_le_toa SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')}, updated_by = $${cols.length + 2}, updated_at = now() WHERE id = $1`, [cur.id, ...cols.map((c) => o[c]), by(caller)]);
  return (pool) => toaGet(pool, cskcb, { id: cur.id });
}

async function toaHuy(client, cskcb, b, caller) {
  const lyDo = str(b.lyDo, 500);
  if (!lyDo) throw new ApiError('Nhập lý do hủy toa');
  const cur = (await client.query(`SELECT *, (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d FROM ban_le_toa WHERE id = $1 AND cskcb_code = $2 FOR UPDATE`, [b.id, cskcb])).rows[0];
  if (!cur) throw new ApiError('Không tìm thấy toa', 404);
  if (cur.status === 'huy') throw new ApiError('Toa đã hủy', 409);
  if (cur.receipt_no) throw new ApiError(`Toa đã thu tiền (phiếu ${cur.receipt_no}) — hủy / hoàn phiếu thu trước`, 409);
  const chot = await closedThrough(client, cskcb, cur.warehouse_code);
  if (chot && cur.d <= chot) throw new ApiError(`Kho ${cur.warehouse_code} đã chốt số liệu đến ${chot.split('-').reverse().join('/')} — không hủy toa trong kỳ đã chốt`, 409);
  const lines = (await client.query(`SELECT * FROM ban_le_toa_line WHERE toa_id = $1`, [cur.id])).rows;
  for (const l of lines)
    for (const a of l.allocations || []) {
      await client.query(
        `INSERT INTO inventory_lot (cskcb_code, warehouse_code, medication_code, medication_name, lot_number, expiry_date, qty_on_hand, sell_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (cskcb_code, warehouse_code, medication_code, lot_number) DO UPDATE SET qty_on_hand = inventory_lot.qty_on_hand + EXCLUDED.qty_on_hand`,
        [cskcb, cur.warehouse_code, l.medication_code, l.medication_name, a.lot, a.exp || null, a.qty, a.gia || 0]
      );
      await client.query(
        `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, ref_fhir) VALUES ($1,$2,$3,$4,$5,0,'HUY_BAN_LE_TOA',$6,$7)`,
        [cskcb, cur.warehouse_code, l.medication_code, a.lot, a.qty, cur.so_phieu, `BanLeToa/${cur.id}`]
      );
    }
  await client.query(`UPDATE ban_le_toa SET status = 'huy', ly_do_huy = $2, updated_by = $3, updated_at = now() WHERE id = $1`, [cur.id, lyDo, by(caller)]);
  return { ok: true };
}

async function toaDs(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.q) {
    p.push(str(q.q, 100));
    w += ` AND (t.so_phieu ILIKE '%' || $${p.length} || '%' OR t.ho_ten ILIKE '%' || $${p.length} || '%' OR t.sdt LIKE $${p.length} || '%')`;
  }
  if (q.chuaThu === '1') w += ` AND t.receipt_no IS NULL AND t.status = 'da-ban'`;
  return (
    await db.query(
      `SELECT t.*, t.tong_tien::float AS tong_tien, (SELECT count(*)::int FROM ban_le_toa_line l WHERE l.toa_id = t.id) AS so_thuoc
         FROM ban_le_toa t WHERE t.cskcb_code = $1 AND (t.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date BETWEEN $2 AND $3${w}
        ORDER BY t.created_at DESC LIMIT 3000`,
      p
    )
  ).rows;
}

// ---------------- Sai sót thuốc ----------------
export const HINH_THUC = { 'ke-don': 'Kê đơn', 'sao-chep': 'Sao chép y lệnh', 'cap-phat': 'Cấp phát', 'pha-che': 'Chuẩn bị / pha chế', 'su-dung': 'Sử dụng (thực hiện thuốc)', 'theo-doi': 'Theo dõi', khac: 'Khác' };
export const NHOM_MD = (m) => (m === 'A' ? 'A' : 'BCD'.includes(m) ? 'B' : 'EFGH'.includes(m) ? 'C' : 'D');
export const NHOM_LABEL = { A: 'Nhóm A — có khả năng gây sai sót (mức A)', B: 'Nhóm B — sai sót, chưa gây tổn hại (B–D)', C: 'Nhóm C — sai sót gây tổn hại (E–H)', D: 'Nhóm D — sai sót gây tử vong (I)' };
const SST_COLS = { ngayBaoCao: 'ngay_bao_cao', thoiGian: 'thoi_gian', khoa: 'khoa', diaDiem: 'dia_diem', benhNhan: 'benh_nhan', thuoc: 'thuoc', moTa: 'mo_ta', hinhThuc: 'hinh_thuc', mucDo: 'muc_do', hauQua: 'hau_qua', cachXuTri: 'cach_xu_tri', giaiPhap: 'giai_phap', trachNhiem: 'trach_nhiem', danhGiaLai: 'danh_gia_lai', nguoiBaoCao: 'nguoi_bao_cao', capBaoCao: 'cap_bao_cao', ghiChu: 'ghi_chu' };

function sstRow(a, today, k) {
  const o = {};
  for (const [key, col] of Object.entries(SST_COLS)) o[col] = str(a[key], key === 'moTa' || key === 'giaiPhap' || key === 'cachXuTri' ? 2000 : 300) || null;
  if (!validDay(o.ngay_bao_cao)) throw new ApiError(`${k}nhập ngày báo cáo`);
  if (o.ngay_bao_cao > today) throw new ApiError(`${k}ngày báo cáo sau hôm nay`);
  if (o.thoi_gian) {
    o.thoi_gian = o.thoi_gian.replace(' ', 'T').slice(0, 16);
    if (!validDay(o.thoi_gian.slice(0, 10))) throw new ApiError(`${k}thời gian xảy ra không hợp lệ`);
    if (o.thoi_gian.slice(0, 10) > o.ngay_bao_cao) throw new ApiError(`${k}thời gian xảy ra sau ngày báo cáo`);
  }
  if (!o.khoa) throw new ApiError(`${k}nhập khoa / phòng`);
  if (!o.mo_ta) throw new ApiError(`${k}nhập mô tả sự cố`);
  if (!HINH_THUC[o.hinh_thuc]) throw new ApiError(`${k}chọn hình thức sai sót`);
  o.muc_do = (o.muc_do || '').toUpperCase();
  if (!/^[A-I]$/.test(o.muc_do)) throw new ApiError(`${k}mức độ A–I`);
  o.cap_bao_cao = o.cap_bao_cao === 'bat-buoc' ? 'bat-buoc' : 'tu-nguyen';
  return o;
}

async function sstSave(client, cskcb, b, caller) {
  const list = Array.isArray(b.reports) ? b.reports : b.report ? [b.report] : [];
  if (!list.length) throw new ApiError('Không có báo cáo');
  if (list.length > 1000) throw new ApiError('Tối đa 1000 báo cáo mỗi lần');
  const today = await todayVn(client);
  const ids = [];
  for (const [i, a] of list.entries()) {
    const o = sstRow(a, today, list.length > 1 ? `Dòng ${i + 1}: ` : '');
    const cols = Object.keys(o);
    if (a.id) {
      const r = await client.query(`UPDATE sst_report SET ${cols.map((c, j) => `${c} = $${j + 3}`).join(', ')}, updated_at = now() WHERE id = $1 AND cskcb_code = $2 RETURNING id`, [a.id, cskcb, ...cols.map((c) => o[c])]);
      if (!r.rowCount) throw new ApiError('Không tìm thấy báo cáo', 404);
      ids.push(r.rows[0].id);
    } else {
      const { year, v } = await seq(client, cskcb, 'SST');
      const ma = str(a.maSo, 40) || `SST${String(year).slice(2)}${String(v).padStart(4, '0')}`;
      const r = await client.query(
        `INSERT INTO sst_report (cskcb_code, ma_so, ${cols.join(', ')}, created_by) VALUES ($1,$2,${cols.map((_, j) => `$${j + 3}`).join(',')},$${cols.length + 3}) RETURNING id`,
        [cskcb, ma, ...cols.map((c) => o[c]), by(caller)]
      );
      ids.push(r.rows[0].id);
    }
  }
  return { ids };
}

async function sstXoa(client, cskcb, b) {
  const r = await client.query(`DELETE FROM sst_report WHERE id = $1 AND cskcb_code = $2`, [b.id, cskcb]);
  if (!r.rowCount) throw new ApiError('Không tìm thấy báo cáo', 404);
  return { ok: true };
}

async function sstDs(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.khoa) {
    p.push(str(q.khoa));
    w += ` AND khoa = $${p.length}`;
  }
  if (q.hinhThuc) {
    if (!HINH_THUC[q.hinhThuc]) throw new ApiError('Hình thức không hợp lệ');
    p.push(q.hinhThuc);
    w += ` AND hinh_thuc = $${p.length}`;
  }
  if (q.mucDo) {
    if (!/^[A-I]$/.test(q.mucDo)) throw new ApiError('Mức độ không hợp lệ');
    p.push(q.mucDo);
    w += ` AND muc_do = $${p.length}`;
  }
  return (await db.query(`SELECT id, ma_so, ngay_bao_cao::text AS ngay_bao_cao, to_char(thoi_gian, 'YYYY-MM-DD"T"HH24:MI') AS thoi_gian, khoa, dia_diem, benh_nhan, thuoc, mo_ta, hinh_thuc, muc_do, hau_qua, cach_xu_tri, giai_phap, trach_nhiem, danh_gia_lai, nguoi_bao_cao, cap_bao_cao, ghi_chu, created_by, created_at FROM sst_report s WHERE cskcb_code = $1 AND s.ngay_bao_cao BETWEEN $2 AND $3${w} ORDER BY s.ngay_bao_cao DESC, s.ma_so DESC LIMIT 5000`, p)).rows;
}

export function tongKetSst(rows, tongLuotKham) {
  const tot = rows.length;
  const count = (keys, label) => {
    const m = new Map();
    for (const k of keys) m.set(k, (m.get(k) || 0) + 1);
    return [...m.entries()].map(([k, c]) => ({ key: k, group: label ? label(k) : k, count: c, pct: tot ? round2((c / tot) * 100) : 0 })).sort((a, b) => b.count - a.count || String(a.key).localeCompare(String(b.key)));
  };
  const byKhoa = count(rows.map((r) => r.khoa));
  const byHt = count(rows.map((r) => r.hinh_thuc), (k) => HINH_THUC[k] || k);
  const byMd = count(rows.map((r) => r.muc_do)).sort((a, b) => a.key.localeCompare(b.key)).map((x) => ({ ...x, nhom: NHOM_MD(x.key) }));
  const byNhom = count(rows.map((r) => NHOM_MD(r.muc_do)), (k) => NHOM_LABEL[k]).sort((a, b) => a.key.localeCompare(b.key));
  const top = (arr) => arr.reduce((a, b) => (b.count > (a?.count || 0) ? b : a), null);
  const ketLuan = [];
  const tl = tongLuotKham > 0 ? round2((tot / tongLuotKham) * 100) : null;
  ketLuan.push(`Có ${tot} trường hợp sai sót liên quan đến thuốc${tongLuotKham > 0 ? ` trong tổng số ${tongLuotKham} lượt khám chữa bệnh, chiếm tỷ lệ ${tl}%` : ''}.`);
  const k = top(byKhoa);
  if (k) ketLuan.push(`Khoa / phòng ${k.group} có nhiều sai sót nhất: ${k.pct}% (${k.count} trường hợp).`);
  const h = top(byHt);
  if (h) ketLuan.push(`Sai sót trong giai đoạn ${h.group.toLowerCase()} chiếm tỷ lệ cao nhất ${h.pct}% (${h.count} trường hợp).`);
  const g = top(byNhom);
  if (g) ketLuan.push(`Nhóm ${g.key} chiếm tỷ lệ cao nhất ${g.pct}% (${g.count} trường hợp).`);
  return { total: tot, tong_luot_kham: tongLuotKham || 0, ty_le: tl, by_khoa: byKhoa, by_hinh_thuc: byHt, by_muc_do: byMd, by_nhom: byNhom, ket_luan: ketLuan };
}

async function sstTongKet(db, cskcb, q) {
  const { from, to } = range(q);
  const tlk = q.tongLuotKham ? Math.round(n(q.tongLuotKham)) : 0;
  if (!(tlk >= 0)) throw new ApiError('Tổng lượt khám không hợp lệ');
  const rows = (await db.query(`SELECT khoa, hinh_thuc, muc_do FROM sst_report WHERE cskcb_code = $1 AND ngay_bao_cao BETWEEN $2 AND $3`, [cskcb, from, to])).rows;
  return { from, to, ...tongKetSst(rows, tlk) };
}

export const handleDuocKhoBs = makeRouter('/dkb/', {
  get: { '/dkb/lo-han': loHan, '/dkb/lo-han/nhat-ky': loHanLog, '/dkb/phieu-nhap/nhat-ky': nhatKyPhieuNhap },
  tx: { '/dkb/lo-han/save': loHanSave, '/dkb/phieu-nhap/cap-nhat': capNhatPhieuNhap },
});
export const handleBanLeToa = makeRouter('/blt/', {
  get: { '/blt/ds': toaDs, '/blt/get': toaGet },
  tx: { '/blt/save': toaSave, '/blt/cap-nhat': toaCapNhat, '/blt/huy': toaHuy },
});
export const handleSst = makeRouter('/sst/', {
  get: { '/sst/ds': sstDs, '/sst/tong-ket': sstTongKet },
  tx: { '/sst/save': sstSave, '/sst/xoa': sstXoa },
});
