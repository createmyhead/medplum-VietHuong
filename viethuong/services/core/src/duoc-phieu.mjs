/**
 * Đợt 3 — Dược: phiếu kho như WinSoft (frmDuoc_NhapKho, XuatChuyenKho, HoanTraKhoChan, HoanTraNCC, DuTruKhoCap(+Duyet),
 * XuatHaoPhiKhoaPhong, XuatSuDungNoiBo, DieuChinhSoLuongKho/KiemKe, HoanTra_LapPhieuHT/DuyetPhieuHT).
 * Lập phiếu (lưu) → [gửi duyệt] → ghi sổ (cập nhật tồn theo lô, sổ stock_movement) → hủy ghi sổ (đảo bút toán).
 * Chỉ ghi CSDL core HIS mới.
 */

export const VOUCHER_TYPES = {
  NHAP_NCC: { dir: 'in', label: 'Phiếu nhập kho' },
  HOAN_TRA_NCC: { dir: 'out', label: 'Phiếu hoàn trả nhà cung cấp' },
  CHUYEN_KHO: { dir: 'transfer', label: 'Phiếu xuất chuyển kho' },
  HOAN_TRA_KHO: { dir: 'transfer', label: 'Phiếu hoàn trả kho', approve: true },
  DU_TRU: { dir: 'transfer', label: 'Phiếu dự trù kho cấp', approve: true },
  XUAT_HAO_PHI: { dir: 'out', label: 'Phiếu xuất hao phí khoa phòng' },
  XUAT_NOI_BO: { dir: 'out', label: 'Phiếu xuất sử dụng nội bộ' },
  XUAT_HUY: { dir: 'out', label: 'Phiếu xuất hủy' },
  KIEM_KE: { dir: 'count', label: 'Biên bản kiểm kê / điều chỉnh tồn' },
};

import { closedThrough } from './duoc-ls.mjs';

/** Chặn ghi sổ / hủy ghi sổ khi ngày chứng từ thuộc kỳ kho đã chốt số liệu (frmDuoc_ChotSoLieuKhoChiTiet). */
async function assertKyMo(client, cskcb, v, usePosted) {
  // So sánh ngày dạng text trong CSDL (múi giờ phiên) — tránh lệch ngày khi đổi Date của JS.
  const { rows } = await client.query(
    `SELECT CASE WHEN $2 AND posted_at IS NOT NULL THEN greatest(doc_date, posted_at::date) ELSE doc_date END::text AS d FROM stock_voucher WHERE id = $1`,
    [v.id, !!usePosted]
  );
  const dt = rows[0].d;
  for (const w of [v.warehouse_code, v.to_warehouse].filter(Boolean)) {
    const d = await closedThrough(client, cskcb, w);
    if (d && dt <= d) {
      const dmy = (s) => s.split('-').reverse().join('/');
      throw new VoucherError(`Kho ${w} đã chốt số liệu đến ${dmy(d)} — không ghi sổ / hủy ghi sổ phiếu ngày ${dmy(dt)}`, 409);
    }
  }
}

export class VoucherError extends Error {
  constructor(msg, status = 400) {
    super(msg);
    this.status = status;
  }
}

const n = (v) => (v == null || v === '' ? 0 : Number(v));
const d = (v) => {
  if (!v) return null;
  if (v instanceof Date) {
    const p = (x) => String(x).padStart(2, '0');
    return `${v.getFullYear()}-${p(v.getMonth() + 1)}-${p(v.getDate())}`;
  }
  return String(v).slice(0, 10);
};
const round = (v, k = 4) => Math.round(Number(v) * 10 ** k) / 10 ** k;

/** Giá vốn 1 đơn vị sau chiết khấu và VAT (WinSoft: giá mua có VAT, CK trước thuế). */
export function landedCost(line) {
  return round(n(line.unit_cost) * (1 - n(line.discount_pct) / 100) * (1 + n(line.vat_pct) / 100), 4);
}

export function voucherTotals(lines) {
  let truoc = 0;
  let ck = 0;
  let vat = 0;
  for (const l of lines) {
    const tt = n(l.qty) * n(l.unit_cost);
    const c = (tt * n(l.discount_pct)) / 100;
    truoc += tt;
    ck += c;
    vat += ((tt - c) * n(l.vat_pct)) / 100;
  }
  return { truocThue: round(truoc, 2), chietKhau: round(ck, 2), thue: round(vat, 2), sauThue: round(truoc - ck + vat, 2) };
}

async function addLot(client, cskcb, wh, line, qty, prices) {
  const { rows } = await client.query(
    `INSERT INTO inventory_lot
       (cskcb_code, warehouse_code, medication_code, medication_name, lot_number, expiry_date, mfg_date, unit, reg_no,
        supplier_code, qty_on_hand, unit_cost, sell_price, bhyt_price)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
     ON CONFLICT (cskcb_code, warehouse_code, medication_code, lot_number) DO UPDATE SET
       qty_on_hand = inventory_lot.qty_on_hand + EXCLUDED.qty_on_hand,
       medication_name = COALESCE(EXCLUDED.medication_name, inventory_lot.medication_name),
       expiry_date = COALESCE(EXCLUDED.expiry_date, inventory_lot.expiry_date),
       mfg_date = COALESCE(EXCLUDED.mfg_date, inventory_lot.mfg_date),
       unit = COALESCE(EXCLUDED.unit, inventory_lot.unit),
       reg_no = COALESCE(EXCLUDED.reg_no, inventory_lot.reg_no),
       supplier_code = COALESCE(EXCLUDED.supplier_code, inventory_lot.supplier_code),
       unit_cost = CASE WHEN EXCLUDED.unit_cost > 0 THEN EXCLUDED.unit_cost ELSE inventory_lot.unit_cost END,
       sell_price = CASE WHEN EXCLUDED.sell_price > 0 THEN EXCLUDED.sell_price ELSE inventory_lot.sell_price END,
       bhyt_price = CASE WHEN EXCLUDED.bhyt_price > 0 THEN EXCLUDED.bhyt_price ELSE inventory_lot.bhyt_price END
     RETURNING qty_on_hand`,
    [
      cskcb, wh, line.medication_code, line.medication_name || null, line.lot_number, d(line.expiry_date), d(line.mfg_date),
      line.unit || null, line.reg_no || null, prices.supplier || null, qty, prices.cost || 0, prices.sell || 0, prices.bhyt || 0,
    ]
  );
  return Number(rows[0].qty_on_hand);
}

/** Trừ tồn: theo lô đã ghi, hoặc FEFO (hạn gần nhất trước). Trả về các lô đã trừ. */
async function takeLots(client, cskcb, wh, line) {
  const need = n(line.qty);
  const lots = (
    await client.query(
      `SELECT lot_number, expiry_date, mfg_date, unit, reg_no, supplier_code, qty_on_hand, unit_cost, sell_price, bhyt_price, medication_name
         FROM inventory_lot
        WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND qty_on_hand > 0
          AND ($4::text IS NULL OR lot_number = $4)
        ORDER BY expiry_date NULLS LAST, lot_number
        FOR UPDATE`,
      [cskcb, wh, line.medication_code, line.lot_number || null]
    )
  ).rows;
  const have = lots.reduce((a, l) => a + Number(l.qty_on_hand), 0);
  if (have + 1e-9 < need) {
    throw new VoucherError(
      `Không đủ tồn: ${line.medication_name || line.medication_code}${line.lot_number ? ` lô ${line.lot_number}` : ''} tại kho ${wh} — cần ${need}, còn ${round(have)}`,
      409
    );
  }
  const out = [];
  let left = need;
  for (const l of lots) {
    if (left <= 1e-9) break;
    const q = Math.min(left, Number(l.qty_on_hand));
    await client.query(
      `UPDATE inventory_lot SET qty_on_hand = qty_on_hand - $5
        WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4`,
      [cskcb, wh, line.medication_code, l.lot_number, q]
    );
    out.push({
      lot: l.lot_number, expiry: d(l.expiry_date), mfg: d(l.mfg_date), unit: l.unit, regNo: l.reg_no, supplier: l.supplier_code,
      qty: round(q), cost: Number(l.unit_cost), sell: Number(l.sell_price), bhyt: Number(l.bhyt_price), name: l.medication_name,
    });
    left = round(left - q);
  }
  return out;
}

async function move(client, v, wh, line, lot, qin, qout, docType) {
  await client.query(
    `INSERT INTO stock_movement (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, voucher_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [v.cskcb_code, wh, line.medication_code, lot, qin, qout, docType, v.doc_number, v.id]
  );
}

async function lockVoucher(client, cskcb, id) {
  const { rows } = await client.query('SELECT * FROM stock_voucher WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [id, cskcb]);
  if (!rows[0]) throw new VoucherError('Không tìm thấy phiếu', 404);
  return rows[0];
}

async function linesOf(client, id) {
  return (await client.query('SELECT * FROM stock_voucher_line WHERE voucher_id = $1 ORDER BY line_no', [id])).rows;
}

/** Ghi sổ phiếu: cập nhật tồn theo lô. */
export async function postVoucher(client, cskcb, id, by) {
  const v = await lockVoucher(client, cskcb, id);
  const t = VOUCHER_TYPES[v.voucher_type];
  if (!['luu', 'gui'].includes(v.status)) throw new VoucherError(`Phiếu đang ở trạng thái "${v.status}" — không ghi sổ được`, 409);
  await assertKyMo(client, cskcb, v, false);
  if (t.approve && v.status !== 'gui') throw new VoucherError('Phiếu cần "Gửi duyệt" trước khi duyệt/ghi sổ', 409);
  if (t.dir === 'transfer' && (!v.to_warehouse || v.to_warehouse === v.warehouse_code)) throw new VoucherError('Chọn kho nhận khác kho xuất');
  const lines = await linesOf(client, id);
  if (!lines.length) throw new VoucherError('Phiếu chưa có dòng thuốc');
  for (const l of lines) {
    if (!(n(l.qty) > 0) && t.dir !== 'count') continue;
    let alloc;
    if (t.dir === 'in') {
      if (!l.lot_number) throw new VoucherError(`Dòng ${l.line_no}: nhập số lô`);
      if (!l.expiry_date) throw new VoucherError(`Dòng ${l.line_no}: nhập hạn dùng`);
      await addLot(client, cskcb, v.warehouse_code, l, n(l.qty), { cost: landedCost(l), sell: n(l.sell_price), bhyt: n(l.bhyt_price), supplier: v.supplier_code });
      await move(client, v, v.warehouse_code, l, l.lot_number, n(l.qty), 0, v.voucher_type);
      alloc = [{ lot: l.lot_number, qty: n(l.qty) }];
    } else if (t.dir === 'out' || t.dir === 'transfer') {
      alloc = await takeLots(client, cskcb, v.warehouse_code, l);
      for (const a of alloc) {
        await move(client, v, v.warehouse_code, l, a.lot, 0, a.qty, v.voucher_type);
        if (t.dir === 'transfer') {
          await addLot(client, cskcb, v.to_warehouse, { ...l, lot_number: a.lot, expiry_date: a.expiry, mfg_date: a.mfg, unit: a.unit || l.unit, reg_no: a.regNo, medication_name: l.medication_name || a.name }, a.qty, { cost: a.cost, sell: a.sell, bhyt: a.bhyt, supplier: a.supplier });
          await move(client, v, v.to_warehouse, l, a.lot, a.qty, 0, v.voucher_type);
        }
      }
    } else {
      if (!l.lot_number) throw new VoucherError(`Dòng ${l.line_no}: kiểm kê phải ghi số lô`);
      const cur = (
        await client.query(
          `SELECT qty_on_hand FROM inventory_lot WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4 FOR UPDATE`,
          [cskcb, v.warehouse_code, l.medication_code, l.lot_number]
        )
      ).rows[0];
      const prev = cur ? Number(cur.qty_on_hand) : 0;
      const delta = round(n(l.qty) - prev);
      if (delta > 0) await addLot(client, cskcb, v.warehouse_code, l, delta, { cost: n(l.unit_cost), sell: n(l.sell_price), bhyt: n(l.bhyt_price) });
      else if (delta < 0)
        await client.query(
          `UPDATE inventory_lot SET qty_on_hand = $5 WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4`,
          [cskcb, v.warehouse_code, l.medication_code, l.lot_number, n(l.qty)]
        );
      if (delta) await move(client, v, v.warehouse_code, l, l.lot_number, Math.max(delta, 0), Math.max(-delta, 0), 'KIEM_KE');
      alloc = [{ lot: l.lot_number, prev, qty: n(l.qty), delta }];
    }
    await client.query('UPDATE stock_voucher_line SET allocations = $2 WHERE id = $1', [l.id, JSON.stringify(alloc)]);
  }
  await client.query(`UPDATE stock_voucher SET status = 'ghi_so', posted_by = $2, posted_at = now(), updated_at = now() WHERE id = $1`, [id, by]);
}

async function reduceExact(client, cskcb, wh, code, lot, qty, label) {
  const r = await client.query(
    `UPDATE inventory_lot SET qty_on_hand = qty_on_hand - $5
      WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4 AND qty_on_hand >= $5
      RETURNING qty_on_hand`,
    [cskcb, wh, code, lot, qty]
  );
  if (!r.rowCount) throw new VoucherError(`Không hủy ghi sổ được: ${label} lô ${lot} tại kho ${wh} đã xuất dùng, tồn không đủ để đảo`, 409);
}

/** Hủy ghi sổ: đảo đúng các lô đã ghi (kiểm tra tồn không âm). Phiếu về trạng thái "lưu" để sửa. */
export async function unpostVoucher(client, cskcb, id, by, reason) {
  const v = await lockVoucher(client, cskcb, id);
  const t = VOUCHER_TYPES[v.voucher_type];
  if (v.status !== 'ghi_so') throw new VoucherError('Phiếu chưa ghi sổ', 409);
  await assertKyMo(client, cskcb, v, true);
  const lines = await linesOf(client, id);
  const doc = `HUY_${v.voucher_type}`.slice(0, 32);
  for (const l of lines) {
    const alloc = l.allocations || [];
    const label = l.medication_name || l.medication_code;
    for (const a of alloc) {
      if (t.dir === 'in') {
        await reduceExact(client, cskcb, v.warehouse_code, l.medication_code, a.lot, a.qty, label);
        await move(client, v, v.warehouse_code, l, a.lot, 0, a.qty, doc);
      } else if (t.dir === 'out' || t.dir === 'transfer') {
        if (t.dir === 'transfer') {
          await reduceExact(client, cskcb, v.to_warehouse, l.medication_code, a.lot, a.qty, label);
          await move(client, v, v.to_warehouse, l, a.lot, 0, a.qty, doc);
        }
        await client.query(
          `UPDATE inventory_lot SET qty_on_hand = qty_on_hand + $5 WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4`,
          [cskcb, v.warehouse_code, l.medication_code, a.lot, a.qty]
        );
        await move(client, v, v.warehouse_code, l, a.lot, a.qty, 0, doc);
      } else if (a.delta) {
        if (a.delta > 0) await reduceExact(client, cskcb, v.warehouse_code, l.medication_code, a.lot, a.delta, label);
        else
          await client.query(
            `UPDATE inventory_lot SET qty_on_hand = qty_on_hand + $5 WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND lot_number = $4`,
            [cskcb, v.warehouse_code, l.medication_code, a.lot, -a.delta]
          );
        await move(client, v, v.warehouse_code, l, a.lot, Math.max(-a.delta, 0), Math.max(a.delta, 0), doc);
      }
    }
    await client.query('UPDATE stock_voucher_line SET allocations = NULL WHERE id = $1', [l.id]);
  }
  await client.query(
    `UPDATE stock_voucher SET status = $3, posted_by = NULL, posted_at = NULL, cancel_reason = $2, updated_at = now() WHERE id = $1`,
    [id, `Hủy ghi sổ (${by || ''}): ${reason || ''}`.trim(), t.approve ? 'gui' : 'luu']
  );
}

const HEADER = [
  'warehouse_code', 'to_warehouse', 'department_code', 'supplier_code', 'supplier_name', 'invoice_no', 'invoice_symbol',
  'invoice_form', 'invoice_date', 'doc_date', 'shipper', 'reason', 'source', 'note', 'vat_pct', 'discount_amount',
];
const CAST = { invoice_date: '::date', vat_pct: '::numeric', discount_amount: '::numeric' };
const LINE = [
  'medication_code', 'medication_name', 'unit', 'lot_number', 'expiry_date', 'mfg_date', 'reg_no', 'qty_request', 'qty',
  'unit_cost', 'vat_pct', 'discount_pct', 'sell_price', 'bhyt_price', 'note',
];

function camelToSnake(o) {
  const r = {};
  for (const [k, v] of Object.entries(o || {})) r[k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)] = v;
  return r;
}

/** Lưu phiếu (tạo mới hoặc sửa khi còn "lưu"/"gửi"). */
export async function saveVoucher(client, cskcb, body, by) {
  const type = String(body.voucherType || body.type || '');
  if (!VOUCHER_TYPES[type]) throw new VoucherError('Loại phiếu không hợp lệ');
  const h = camelToSnake(body.header || body);
  if (!h.warehouse_code) throw new VoucherError('Chọn kho');
  const lines = (body.lines || []).map(camelToSnake).filter((l) => l.medication_code && (n(l.qty) > 0 || type === 'KIEM_KE' || type === 'DU_TRU'));
  for (const l of lines) if (n(l.qty) < 0) throw new VoucherError('Số lượng không được âm');
  const dateVals = new Set(['invoice_date', 'doc_date']);
  const val = (k) => (dateVals.has(k) ? d(h[k]) : ['vat_pct', 'discount_amount'].includes(k) ? n(h[k]) : h[k] ?? null);
  let id = body.id;
  if (id) {
    const v = await lockVoucher(client, cskcb, id);
    if (v.voucher_type !== type) throw new VoucherError('Không đổi loại phiếu');
    if (!['luu', 'gui'].includes(v.status)) throw new VoucherError('Phiếu đã ghi sổ/hủy — hủy ghi sổ trước khi sửa', 409);
    await client.query(
      `UPDATE stock_voucher SET ${HEADER.map((k, i) => (k === 'doc_date' ? `doc_date = COALESCE($${i + 2}::date, doc_date)` : `${k} = $${i + 2}${CAST[k] || ''}`)).join(', ')}, updated_at = now() WHERE id = $1`,
      [id, ...HEADER.map(val)]
    );
    await client.query('DELETE FROM stock_voucher_line WHERE voucher_id = $1', [id]);
  } else {
    const year = new Date().getFullYear();
    await client.query(`INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value) VALUES ($1,$2,$3,0) ON CONFLICT DO NOTHING`, [cskcb, type, year]);
    const seq = (await client.query(`UPDATE doc_sequence SET last_value = last_value + 1 WHERE cskcb_code=$1 AND doc_type=$2 AND year_num=$3 RETURNING last_value`, [cskcb, type, year])).rows[0].last_value;
    const docNumber = `${type}-${cskcb}-${year}-${String(seq).padStart(6, '0')}`;
    const r = await client.query(
      `INSERT INTO stock_voucher (cskcb_code, voucher_type, doc_number, created_by, ${HEADER.join(', ')})
       VALUES ($1,$2,$3,$4,${HEADER.map((k, i) => (k === 'doc_date' ? `COALESCE($${i + 5}::date, CURRENT_DATE)` : `$${i + 5}${CAST[k] || ''}`)).join(',')}) RETURNING id`,
      [cskcb, type, docNumber, by, ...HEADER.map(val)]
    );
    id = r.rows[0].id;
  }
  let no = 0;
  for (const l of lines) {
    no += 1;
    await client.query(
      `INSERT INTO stock_voucher_line (voucher_id, line_no, ${LINE.join(', ')}) VALUES ($1,$2,${LINE.map((_, i) => `$${i + 3}`).join(',')})`,
      [
        id, no,
        ...LINE.map((k) =>
          ['expiry_date', 'mfg_date'].includes(k) ? d(l[k]) : ['qty', 'unit_cost', 'vat_pct', 'discount_pct', 'sell_price', 'bhyt_price'].includes(k) ? n(l[k]) : k === 'qty_request' ? (l[k] == null || l[k] === '' ? null : n(l[k])) : l[k] ?? null
        ),
      ]
    );
  }
  return id;
}

export async function getVoucher(db, cskcb, id) {
  const { rows } = await db.query('SELECT * FROM stock_voucher WHERE id = $1 AND cskcb_code = $2', [id, cskcb]);
  if (!rows[0]) throw new VoucherError('Không tìm thấy phiếu', 404);
  const lines = await linesOf(db, id);
  return { ...rows[0], lines, totals: voucherTotals(lines) };
}

export async function listVouchers(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT v.*, (SELECT count(*) FROM stock_voucher_line l WHERE l.voucher_id = v.id)::int AS line_count,
            (SELECT round(COALESCE(sum(l.qty * l.unit_cost * (1 - l.discount_pct/100) * (1 + l.vat_pct/100)), 0), 2)
               FROM stock_voucher_line l WHERE l.voucher_id = v.id) AS amount
       FROM stock_voucher v
      WHERE v.cskcb_code = $1 AND ($2::text IS NULL OR v.voucher_type = ANY(string_to_array($2, ',')))
        AND v.doc_date BETWEEN COALESCE($3::date, CURRENT_DATE - 30) AND COALESCE($4::date, CURRENT_DATE)
        AND ($5::text IS NULL OR v.status = $5)
        AND ($6::text IS NULL OR v.warehouse_code = $6 OR v.to_warehouse = $6)
      ORDER BY v.doc_date DESC, v.created_at DESC
      LIMIT 500`,
    [cskcb, q.type || null, d(q.from), d(q.to), q.status || null, q.warehouse || null]
  );
  return rows;
}

/** Thẻ kho: nhập/xuất theo ngày, tồn lũy kế (frmDuoc_TheKhoChiTiet). */
export async function theKho(db, cskcb, q) {
  if (!q.warehouse || !q.medicationCode) throw new VoucherError('Chọn kho và thuốc');
  const from = d(q.from) || new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const to = d(q.to) || new Date().toISOString().slice(0, 10);
  const open = (
    await db.query(
      `SELECT COALESCE(sum(qty_in - qty_out), 0) AS q FROM stock_movement
        WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND at < $4::date`,
      [cskcb, q.warehouse, q.medicationCode, from]
    )
  ).rows[0].q;
  const { rows } = await db.query(
    `SELECT at, doc_type, doc_number, lot_number, qty_in, qty_out FROM stock_movement
      WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND at >= $4::date AND at < ($5::date + 1)
      ORDER BY at, doc_number`,
    [cskcb, q.warehouse, q.medicationCode, from, to]
  );
  let bal = Number(open);
  return {
    from, to, opening: bal,
    rows: rows.map((r) => {
      bal = round(bal + Number(r.qty_in) - Number(r.qty_out));
      return { ...r, balance: bal };
    }),
    closing: bal,
  };
}

/** Router: trả true nếu đã xử lý. */
export async function handleDuoc({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller }) {
  if (!pathName.startsWith('/duoc/')) return false;
  const by = caller.profileRef || caller.email || null;
  try {
    if (req.method === 'GET') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed' }), true;
      const q = Object.fromEntries(url.searchParams);
      if (pathName === '/duoc/phieu') return reply(200, await listVouchers(pool, cskcb, q)), true;
      if (pathName === '/duoc/phieu/get') return reply(200, await getVoucher(pool, cskcb, q.id)), true;
      if (pathName === '/duoc/the-kho') return reply(200, await theKho(pool, cskcb, q)), true;
      if (pathName === '/duoc/lots') {
        const { rows } = await pool.query(
          `SELECT medication_code, medication_name, lot_number, expiry_date, mfg_date, unit, reg_no, qty_on_hand, unit_cost, sell_price, bhyt_price
             FROM inventory_lot WHERE cskcb_code = $1 AND warehouse_code = $2 AND ($3 = '' OR medication_code = $3
               OR medication_name ILIKE '%' || $3 || '%') AND (qty_on_hand > 0 OR $4 = '1')
            ORDER BY medication_name, expiry_date NULLS LAST LIMIT 500`,
          [cskcb, q.warehouse || 'le', q.q || '', q.all || '']
        );
        return reply(200, rows), true;
      }
      if (pathName === '/duoc/kho') {
        const { rows } = await pool.query(
          `SELECT DISTINCT warehouse_code AS code FROM inventory_lot WHERE cskcb_code = $1
           UNION SELECT code FROM warehouse WHERE cskcb_code = $1 ORDER BY 1`,
          [cskcb]
        );
        return reply(200, rows), true;
      }
      return false;
    }
    if (req.method !== 'POST') return false;
    const body = await readJson(req);
    const cskcb = cskcbOrForbid(body.cskcbCode);
    if (!cskcb) return reply(403, { error: 'cskcbCode not allowed' }), true;
    if (pathName !== '/duoc/phieu/save' && pathName !== '/duoc/phieu/action') return false;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      let id = body.id;
      if (pathName === '/duoc/phieu/save') id = await saveVoucher(client, cskcb, body, by);
      else {
        const a = body.action;
        if (a === 'ghi-so') await postVoucher(client, cskcb, id, by);
        else if (a === 'huy-ghi-so') await unpostVoucher(client, cskcb, id, by, body.reason);
        else if (a === 'gui') {
          const v = await lockVoucher(client, cskcb, id);
          if (v.status !== 'luu') throw new VoucherError('Chỉ gửi được phiếu đang lưu', 409);
          await client.query(`UPDATE stock_voucher SET status='gui', sent_by=$2, sent_at=now(), updated_at=now() WHERE id=$1`, [id, by]);
        } else if (a === 'huy') {
          const v = await lockVoucher(client, cskcb, id);
          if (!['luu', 'gui'].includes(v.status)) throw new VoucherError('Phiếu đã ghi sổ — hủy ghi sổ trước', 409);
          await client.query(`UPDATE stock_voucher SET status='huy', cancel_reason=$2, updated_at=now() WHERE id=$1`, [id, body.reason || null]);
        } else throw new VoucherError('Thao tác không hợp lệ');
      }
      await client.query('COMMIT');
      return reply(200, await getVoucher(pool, cskcb, id)), true;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    if (err instanceof VoucherError) return reply(err.status, { error: err.message }), true;
    throw err;
  }
}
