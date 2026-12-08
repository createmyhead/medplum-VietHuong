import http from 'node:http';
import { URL } from 'node:url';
import pg from 'pg';
import { corsHeaders, resolveCaller, resolveCskcb } from './auth.mjs';
import { handleDuoc } from './duoc-phieu.mjs';
import { advanceState, audit, handleVienPhi, lockEncounter } from './vien-phi.mjs';
import { handleKsk } from './ksk.mjs';
import { handleDanhMuc } from './danh-muc.mjs';
import { handleDuocLs } from './duoc-ls.mjs';
import { handleBhytGd } from './bhyt-gd.mjs';
import { handleHeThong } from './he-thong.mjs';
import { handleDmChung } from './dm-chung.mjs';
import { handleBaoCao } from './bao-cao.mjs';
import { handleTiepDon } from './tiep-don.mjs';
import { handleVpGoi } from './vp-goi.mjs';
import { handleKskXn } from './ksk-xn.mjs';
import { handleChietKhau } from './chiet-khau.mjs';
import { handleTuTruc } from './tu-truc.mjs';
import { handleLienThongDs } from './lien-thong-ds.mjs';
import { handleLichLamViec } from './lich-lam-viec.mjs';
import { handleBv01 } from './bv01.mjs';
import { handleBanLeToa, handleDuocKhoBs, handleSst } from './duoc-9i.mjs';
import { handleGift, handleKskBc } from './gift-ksk.mjs';
import { handleGiayCn } from './giay-cn.mjs';

const port = Number(process.env.PORT || 4100);
const databaseUrl = process.env.DATABASE_URL || 'postgres://viethuong:viethuong@localhost:5433/viethuong_core';
/** Dev-only: skip Bearer when MEDPLUM unreachable. Never set in production. */
const AUTH_OPTIONAL = process.env.CORE_AUTH_OPTIONAL === '1';

// Giờ Việt Nam cho CURRENT_DATE / ::date (ngày chứng từ, sổ thu theo ngày, hủy phiếu khác ngày)
const pool = new pg.Pool({ connectionString: databaseUrl, max: 5, options: `-c timezone=${process.env.CORE_TZ || 'Asia/Ho_Chi_Minh'}` });

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function nextDocNumber(client, cskcbCode, docType) {
  const year = new Date().getFullYear();
  await client.query(
    `INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value)
     VALUES ($1, $2, $3, 0)
     ON CONFLICT DO NOTHING`,
    [cskcbCode, docType, year]
  );
  const { rows } = await client.query(
    `UPDATE doc_sequence
     SET last_value = last_value + 1
     WHERE cskcb_code = $1 AND doc_type = $2 AND year_num = $3
     RETURNING last_value`,
    [cskcbCode, docType, year]
  );
  const n = String(rows[0].last_value).padStart(6, '0');
  return `${docType}-${cskcbCode}-${year}-${n}`;
}

function sendJson(req, res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    ...corsHeaders(req),
  });
  res.end(status === 204 ? '' : JSON.stringify(body ?? {}));
}

const server = http.createServer(async (req, res) => {
  const reply = (status, body) => sendJson(req, res, status, body);
  try {
    if (req.method === 'OPTIONS') {
      return reply(204, {});
    }

    const url = new URL(req.url || '/', `http://localhost:${port}`);
    const pathName = url.pathname;

    if (req.method === 'GET' && pathName === '/health') {
      return reply(200, { ok: true, service: 'viethuong-core', phase: '7', auth: !AUTH_OPTIONAL });
    }

    let caller = await resolveCaller(req, pool);
    if (!caller && AUTH_OPTIONAL) {
      caller = { isSystemWide: true, organizationIds: [], cskcbCodes: [] };
    }
    if (!caller) {
      return reply(401, { error: 'Authorization Bearer (Medplum access token) required' });
    }

    function cskcbOrForbid(requested) {
      return resolveCskcb(caller, requested);
    }

    // Đợt 3 — Dược: phiếu kho (lập → gửi → ghi sổ → hủy ghi sổ), thẻ kho
    if (await handleDuoc({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    // Luồng 1 — Viện phí: hủy phiếu thu (lý do bắt buộc), hóa đơn, quyển sổ, ghi chú DVKT, sổ thu
    if (await handleVienPhi({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    // Luồng 2 — KSK: gói, hợp đồng, nhân viên, kết quả, bảng kê, công nợ
    if (await handleKsk({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleDanhMuc({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleDuocLs({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleBhytGd({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleHeThong({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleDmChung({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleBaoCao({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleTiepDon({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleVpGoi({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleKskXn({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleChietKhau({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleTuTruc({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleLienThongDs({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleLichLamViec({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleBv01({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleDuocKhoBs({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleBanLeToa({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleSst({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleGift({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleKskBc({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;
    if (await handleGiayCn({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller })) return;

    if (req.method === 'GET' && pathName === '/sites') {
      if (caller.isSystemWide) {
        const { rows } = await pool.query(
          'SELECT cskcb_code, name, fhir_org_id FROM site ORDER BY cskcb_code'
        );
        return reply(200, rows);
      }
      const { rows } = await pool.query(
        'SELECT cskcb_code, name, fhir_org_id FROM site WHERE cskcb_code = ANY($1::text[]) ORDER BY cskcb_code',
        [caller.cskcbCodes]
      );
      return reply(200, rows);
    }

    if (req.method === 'POST' && pathName === '/doc-numbers') {
      const body = await readJson(req);
      const cskcbCode = resolveCskcb(caller, body.cskcbCode);
      if (!cskcbCode || !body.docType) {
        return reply(400, { error: 'docType required; cskcbCode must match membership site' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const docNumber = await nextDocNumber(client, cskcbCode, body.docType);
        await client.query('COMMIT');
        return reply(201, { docNumber, cskcbCode, createdBy: caller.profileRef || caller.email });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    // --- GĐ3: Kho ---
    if (req.method === 'GET' && pathName === '/warehouses') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      if (!cskcb) return reply(403, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT id, code, name, wh_type FROM warehouse WHERE cskcb_code = $1 ORDER BY code`,
        [cskcb]
      );
      return reply( 200, rows);
    }

    if (req.method === 'GET' && pathName === '/stock') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      const wh = url.searchParams.get('warehouseCode') || 'le';
      const itemCode = url.searchParams.get('itemCode') || url.searchParams.get('medicationCode') || '';
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed for membership' });
      // WinSoft procView_SoLuongTonKho: ItemCode, ItemName, DateEnd, TotalQuantityEnd, Shipment, UnitPrice, SalesPrice
      const { rows } = await pool.query(
        `SELECT medication_code AS "ItemCode", medication_name AS "ItemName",
                lot_number AS "Shipment", expiry_date AS "DateEnd",
                qty_on_hand AS "TotalQuantityEnd",
                unit_cost AS "UnitPrice", sell_price AS "SalesPrice",
                medication_code, medication_name, lot_number, expiry_date,
                qty_on_hand, unit_cost, sell_price, warehouse_code
         FROM inventory_lot
         WHERE cskcb_code = $1 AND warehouse_code = $2 AND qty_on_hand > 0
           AND ($3 = '' OR medication_code = $3)
         ORDER BY medication_name NULLS LAST, expiry_date NULLS LAST`,
        [cskcb, wh, itemCode]
      );
      return reply( 200, rows);
    }

    /** Nhập kho NCC (tăng tồn + ledger). */
    if (req.method === 'POST' && pathName === '/stock/receive') {
      const body = await readJson(req);
      const {
        warehouseCode = 'le',
        medicationCode,
        medicationName,
        lotNumber,
        expiryDate,
        qty,
        unitCost = 0,
        sellPrice = 0,
      } = body;
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      if (!cskcbCode || !medicationCode || !lotNumber || !(qty > 0)) {
        return reply(403, { error: 'cskcb allowed + medicationCode, lotNumber, qty>0 required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const docNumber = await nextDocNumber(client, cskcbCode, 'PHIEU_NHAP');
        await client.query(
          `INSERT INTO inventory_lot
             (cskcb_code, warehouse_code, medication_code, medication_name, lot_number,
              expiry_date, qty_on_hand, unit_cost, sell_price)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT (cskcb_code, warehouse_code, medication_code, lot_number)
           DO UPDATE SET
             qty_on_hand = inventory_lot.qty_on_hand + EXCLUDED.qty_on_hand,
             medication_name = COALESCE(EXCLUDED.medication_name, inventory_lot.medication_name),
             unit_cost = EXCLUDED.unit_cost,
             sell_price = EXCLUDED.sell_price,
             expiry_date = COALESCE(EXCLUDED.expiry_date, inventory_lot.expiry_date)`,
          [
            cskcbCode,
            warehouseCode,
            medicationCode,
            medicationName || medicationCode,
            lotNumber,
            expiryDate || null,
            qty,
            unitCost,
            sellPrice,
          ]
        );
        await client.query(
          `INSERT INTO stock_movement
             (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number)
           VALUES ($1,$2,$3,$4,$5,0,'NHAP_NCC',$6)`,
          [cskcbCode, warehouseCode, medicationCode, lotNumber, qty, docNumber]
        );
        await client.query('COMMIT');
        return reply( 201, { docNumber, medicationCode, lotNumber, qty });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    /**
     * Cấp phát FEFO — trừ tồn atomíc (FOR UPDATE).
     * Body: { cskcbCode, warehouseCode?, medicationCode, qty, refFhir? }
     */
    if (req.method === 'POST' && pathName === '/stock/issue') {
      const body = await readJson(req);
      const {
        warehouseCode = 'le',
        medicationCode,
        qty,
        refFhir,
      } = body;
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      if (!cskcbCode || !medicationCode || !(qty > 0)) {
        return reply(403, { error: 'cskcb allowed + medicationCode, qty>0 required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows: lots } = await client.query(
          `SELECT id, lot_number, expiry_date, qty_on_hand, sell_price
           FROM inventory_lot
           WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND qty_on_hand > 0
           ORDER BY expiry_date NULLS LAST, created_at
           FOR UPDATE`,
          [cskcbCode, warehouseCode, medicationCode]
        );
        let remain = Number(qty);
        const allocations = [];
        for (const lot of lots) {
          if (remain <= 0) break;
          const take = Math.min(Number(lot.qty_on_hand), remain);
          await client.query(
            `UPDATE inventory_lot SET qty_on_hand = qty_on_hand - $1 WHERE id = $2`,
            [take, lot.id]
          );
          allocations.push({
            lotNumber: lot.lot_number,
            expiryDate: lot.expiry_date,
            qty: take,
            sellPrice: Number(lot.sell_price),
          });
          remain -= take;
        }
        if (remain > 0) {
          await client.query('ROLLBACK');
          return reply( 409, {
            error: `Không đủ tồn FEFO (thiếu ${remain})`,
            medicationCode,
            requested: qty,
          });
        }
        const docNumber = await nextDocNumber(client, cskcbCode, 'CAP_PHAT_TOA');
        for (const a of allocations) {
          await client.query(
            `INSERT INTO stock_movement
               (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, ref_fhir)
             VALUES ($1,$2,$3,$4,0,$5,'CAP_PHAT_TOA',$6,$7)`,
            [cskcbCode, warehouseCode, medicationCode, a.lotNumber, a.qty, docNumber, refFhir || null]
          );
        }
        if (refFhir) {
          // Toa đã cấp phát: phần giữ kho của toa này chuyển sang "consumed" (không tính là toa không cấp phát).
          await client.query(
            `UPDATE stock_reserve SET status='consumed', updated_at=now()
              WHERE cskcb_code=$1 AND medication_code=$2 AND ref_fhir=$3 AND status IN ('held','released')`,
            [cskcbCode, medicationCode, refFhir]
          );
        }
        await client.query('COMMIT');
        return reply( 201, { docNumber, medicationCode, allocations });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    /** Kiểm kê / điều chỉnh tồn (WinSoft Duoc_DieuChinhSoLuongKho). */
    if (req.method === 'POST' && pathName === '/stock/adjust') {
      const body = await readJson(req);
      const {
        warehouseCode = 'le',
        medicationCode,
        lotNumber,
        qtyOnHand,
        reason = 'KIEM_KE',
      } = body;
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      if (!cskcbCode || !medicationCode || !lotNumber || qtyOnHand == null || qtyOnHand < 0) {
        return reply(403, { error: 'cskcb allowed + medicationCode, lotNumber, qtyOnHand>=0 required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows } = await client.query(
          `SELECT id, qty_on_hand FROM inventory_lot
           WHERE cskcb_code=$1 AND warehouse_code=$2 AND medication_code=$3 AND lot_number=$4
           FOR UPDATE`,
          [cskcbCode, warehouseCode, medicationCode, lotNumber]
        );
        if (!rows.length) {
          await client.query('ROLLBACK');
          return reply( 404, { error: 'Không thấy lô' });
        }
        const prev = Number(rows[0].qty_on_hand);
        const next = Number(qtyOnHand);
        const delta = next - prev;
        await client.query(`UPDATE inventory_lot SET qty_on_hand = $1 WHERE id = $2`, [
          next,
          rows[0].id,
        ]);
        const docNumber = await nextDocNumber(client, cskcbCode, 'KIEM_KE');
        await client.query(
          `INSERT INTO stock_movement
             (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number)
           VALUES ($1,$2,$3,$4,$5,$6,'KIEM_KE',$7)`,
          [
            cskcbCode,
            warehouseCode,
            medicationCode,
            lotNumber,
            delta > 0 ? delta : 0,
            delta < 0 ? -delta : 0,
            docNumber,
          ]
        );
        await client.query('COMMIT');
        return reply( 201, { docNumber, prev, next, reason });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    /**
     * Hoàn trả NCC (WinSoft Duoc_HoanTraNCC) — giảm tồn lô, ghi HOAN_NCC.
     * Body: { cskcbCode, warehouseCode?, medicationCode, lotNumber, qty, nccName? }
     */
    if (req.method === 'POST' && pathName === '/stock/return-ncc') {
      const body = await readJson(req);
      const {
        warehouseCode = 'le',
        medicationCode,
        lotNumber,
        qty,
        nccName = '',
      } = body;
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      if (!cskcbCode || !medicationCode || !lotNumber || !(qty > 0)) {
        return reply(403, { error: 'cskcb + medicationCode + lotNumber + qty>0 required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows } = await client.query(
          `SELECT id, qty_on_hand FROM inventory_lot
           WHERE cskcb_code=$1 AND warehouse_code=$2 AND medication_code=$3 AND lot_number=$4
           FOR UPDATE`,
          [cskcbCode, warehouseCode, medicationCode, lotNumber]
        );
        if (!rows.length) {
          await client.query('ROLLBACK');
          return reply(404, { error: 'Không thấy lô' });
        }
        const prev = Number(rows[0].qty_on_hand);
        if (qty > prev) {
          await client.query('ROLLBACK');
          return reply(400, { error: `Tồn ${prev} < SL hoàn ${qty}` });
        }
        const next = prev - Number(qty);
        await client.query(`UPDATE inventory_lot SET qty_on_hand = $1 WHERE id = $2`, [
          next,
          rows[0].id,
        ]);
        const docNumber = await nextDocNumber(client, cskcbCode, 'HOAN_NCC');
        await client.query(
          `INSERT INTO stock_movement
             (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number)
           VALUES ($1,$2,$3,$4,0,$5,'HOAN_NCC',$6)`,
          [cskcbCode, warehouseCode, medicationCode, lotNumber, qty, docNumber]
        );
        await client.query('COMMIT');
        return reply(201, { docNumber, prev, next, nccName: nccName || undefined });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    /**
     * Chuyển kho FEFO (WinSoft Duoc_XuatChuyenKho / ChuyenKho / HoanTraKho).
     * Body: { cskcbCode, fromWarehouse, toWarehouse, medicationCode, qty }
     */
    if (req.method === 'POST' && pathName === '/stock/transfer') {
      const body = await readJson(req);
      const {
        fromWarehouse = 'chan',
        toWarehouse = 'le',
        medicationCode,
        qty,
      } = body;
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      if (
        !cskcbCode ||
        !medicationCode ||
        !(qty > 0) ||
        !fromWarehouse ||
        !toWarehouse ||
        fromWarehouse === toWarehouse
      ) {
        return reply(403, {
          error: 'cskcb + medicationCode + qty>0 + from≠to warehouse required',
        });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows: lots } = await client.query(
          `SELECT id, lot_number, expiry_date, qty_on_hand, medication_name, unit_cost, sell_price
           FROM inventory_lot
           WHERE cskcb_code = $1 AND warehouse_code = $2 AND medication_code = $3 AND qty_on_hand > 0
           ORDER BY expiry_date NULLS LAST, created_at
           FOR UPDATE`,
          [cskcbCode, fromWarehouse, medicationCode]
        );
        let remain = Number(qty);
        const allocations = [];
        for (const lot of lots) {
          if (remain <= 0) break;
          const take = Math.min(Number(lot.qty_on_hand), remain);
          await client.query(
            `UPDATE inventory_lot SET qty_on_hand = qty_on_hand - $1 WHERE id = $2`,
            [take, lot.id]
          );
          await client.query(
            `INSERT INTO inventory_lot
               (cskcb_code, warehouse_code, medication_code, medication_name, lot_number,
                expiry_date, qty_on_hand, unit_cost, sell_price)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             ON CONFLICT (cskcb_code, warehouse_code, medication_code, lot_number)
             DO UPDATE SET
               qty_on_hand = inventory_lot.qty_on_hand + EXCLUDED.qty_on_hand,
               medication_name = COALESCE(EXCLUDED.medication_name, inventory_lot.medication_name)`,
            [
              cskcbCode,
              toWarehouse,
              medicationCode,
              lot.medication_name || medicationCode,
              lot.lot_number,
              lot.expiry_date || null,
              take,
              Number(lot.unit_cost) || 0,
              Number(lot.sell_price) || 0,
            ]
          );
          allocations.push({
            lotNumber: lot.lot_number,
            expiryDate: lot.expiry_date,
            qty: take,
          });
          remain -= take;
        }
        if (remain > 0) {
          await client.query('ROLLBACK');
          return reply(409, {
            error: `Không đủ tồn kho nguồn (thiếu ${remain})`,
            medicationCode,
            fromWarehouse,
          });
        }
        const docNumber = await nextDocNumber(client, cskcbCode, 'CHUYEN_KHO');
        for (const a of allocations) {
          await client.query(
            `INSERT INTO stock_movement
               (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number)
             VALUES ($1,$2,$3,$4,0,$5,'CHUYEN_KHO_OUT',$6)`,
            [cskcbCode, fromWarehouse, medicationCode, a.lotNumber, a.qty, docNumber]
          );
          await client.query(
            `INSERT INTO stock_movement
               (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number)
             VALUES ($1,$2,$3,$4,$5,0,'CHUYEN_KHO_IN',$6)`,
            [cskcbCode, toWarehouse, medicationCode, a.lotNumber, a.qty, docNumber]
          );
        }
        await client.query('COMMIT');
        return reply(201, {
          docNumber,
          medicationCode,
          fromWarehouse,
          toWarehouse,
          allocations,
        });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    /** Báo cáo NXT (nhập/xuất/tồn theo movement). */
    if (req.method === 'GET' && pathName === '/stock/nxt') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      const from = url.searchParams.get('from') || new Date().toISOString().slice(0, 10);
      const to = url.searchParams.get('to') || from;
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed for membership' });
      const { rows } = await pool.query(
        `SELECT medication_code, lot_number, doc_type, doc_number,
                qty_in, qty_out, at, warehouse_code
         FROM stock_movement
         WHERE cskcb_code = $1 AND at::date >= $2::date AND at::date <= $3::date
         ORDER BY at DESC
         LIMIT 500`,
        [cskcb, from, to]
      );
      const summary = {};
      for (const r of rows) {
        const k = r.medication_code;
        if (!summary[k]) summary[k] = { medicationCode: k, qtyIn: 0, qtyOut: 0 };
        summary[k].qtyIn += Number(r.qty_in);
        summary[k].qtyOut += Number(r.qty_out);
      }
      return reply( 200, { from, to, lines: rows, summary: Object.values(summary) });
    }

    // --- GĐ3: Viện phí / phiếu thu / tạm ứng / hoàn ---
    if (req.method === 'POST' && pathName === '/cash/receipt') {
      const body = await readJson(req);
      const {
        encounterId,
        invoiceId,
        method = 'tien-mat',
        patientDisplay,
        symbol,
        bookType = 'thu',
      } = body;
      const amount = Number(body.amount) || 0;
      const advanceUsed = Math.max(0, Number(body.advanceUsed) || 0);
      const refundKind = bookType === 'hoan' ? (body.refundKind === 'dich_vu' ? 'dich_vu' : 'tam_ung') : null;
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      if (!cskcbCode || !(amount > 0 || (bookType === 'thu' && advanceUsed > 0)) || amount < 0) {
        return reply(403, { error: 'cskcb allowed and amount>0 required' });
      }
      if (!['thu', 'tam_ung', 'hoan'].includes(bookType)) return reply(400, { error: 'bookType không hợp lệ' });
      if ((advanceUsed > 0 || (bookType === 'hoan' && refundKind === 'tam_ung')) && !encounterId) {
        return reply(400, { error: 'Trừ/hoàn tạm ứng cần encounterId' });
      }
      const sym = symbol || (bookType === 'tam_ung' ? 'TU' : bookType === 'hoan' ? 'HT' : 'PT');
      const direction = bookType === 'hoan' ? 'O' : 'I';
      const by = caller.profileRef || caller.email || null;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        if (encounterId && (advanceUsed > 0 || bookType === 'hoan')) {
          await lockEncounter(client, cskcbCode, encounterId);
          const st = await advanceState(client, cskcbCode, encounterId);
          const need = advanceUsed + (bookType === 'hoan' && refundKind === 'tam_ung' ? amount : 0);
          if (need - st.balance > 0.001) {
            await client.query('ROLLBACK');
            return reply(409, { error: `Số dư tạm ứng chỉ còn ${st.balance.toLocaleString('vi-VN')}đ` });
          }
        }
        const { rows: books } = await client.query(
          `SELECT id, symbol, current_no, to_no, book_type
           FROM receipt_book
           WHERE cskcb_code = $1 AND symbol = $2 AND book_type = $3 AND active
           FOR UPDATE`,
          [cskcbCode, sym, bookType]
        );
        if (!books.length) {
          await client.query('ROLLBACK');
          return reply( 400, { error: `Chưa có quyển sổ ${sym}/${bookType}` });
        }
        const book = books[0];
        const next = Number(book.current_no) + 1;
        if (next > Number(book.to_no)) {
          await client.query('ROLLBACK');
          return reply( 409, { error: 'Quyển sổ đã hết số' });
        }
        await client.query(`UPDATE receipt_book SET current_no = $1 WHERE id = $2`, [
          next,
          book.id,
        ]);
        const receiptNo = `${book.symbol}-${String(next).padStart(6, '0')}`;
        const docNumber = await nextDocNumber(
          client,
          cskcbCode,
          bookType === 'tam_ung' ? 'TAM_UNG' : bookType === 'hoan' ? 'HOAN_UNG' : 'HOA_DON'
        );
        const ins = await client.query(
          `INSERT INTO cash_ledger
             (cskcb_code, doc_number, direction, amount, currency, encounter_id, invoice_id,
              receipt_symbol, method, status, patient_display, book_type,
              created_by, lines, advance_used, discount_amount, refund_kind, patient_ref, note, promotion_code, promotion_name)
           VALUES ($1,$2,$3,$4,'VND',$5,$6,$7,$8,'posted',$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
           RETURNING id`,
          [
            cskcbCode,
            receiptNo,
            direction,
            amount,
            encounterId || null,
            invoiceId || null,
            book.symbol,
            method,
            patientDisplay || null,
            bookType,
            by,
            Array.isArray(body.lines) ? JSON.stringify(body.lines) : null,
            advanceUsed,
            Math.max(0, Number(body.discountAmount) || 0),
            refundKind,
            body.patientRef || null,
            body.note || null,
            body.promotionCode ? String(body.promotionCode).trim().slice(0, 40) : null,
            body.promotionName ? String(body.promotionName).trim().slice(0, 300) : null,
          ]
        );
        await audit(client, { cskcb: cskcbCode, table: 'cash_ledger', id: ins.rows[0].id, doc: receiptNo, action: 'lap', by, data: { amount, advanceUsed, bookType } });
        await client.query('COMMIT');
        return reply( 201, {
          id: ins.rows[0].id,
          receiptNo,
          docNumber,
          amount,
          advanceUsed,
          method,
          symbol: book.symbol,
          bookType,
          direction,
        });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    if (req.method === 'GET' && pathName === '/cash/today') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      if (!cskcb) return reply(403, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT id, doc_number, amount, advance_used, method, patient_display, posted_at, status, direction, book_type,
                encounter_id, cancel_reason, cancelled_at, cancelled_by, created_by
         FROM cash_ledger
         WHERE cskcb_code = $1 AND posted_at::date = CURRENT_DATE
         ORDER BY posted_at DESC
         LIMIT 100`,
        [cskcb]
      );
      return reply( 200, rows);
    }

    /** Số dư tạm ứng theo Encounter (TU vào − HT ra). */
    if (req.method === 'GET' && pathName === '/cash/advance-balance') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      const encounterId = url.searchParams.get('encounterId');
      if (!cskcb || !encounterId) {
        return reply(403, { error: 'cskcbCode/encounterId required or not allowed' });
      }
      const st = await advanceState(pool, cskcb, encounterId);
      return reply(200, st);
    }

    // --- GĐ5: sync_queue liên thông QG ---
    if (req.method === 'GET' && pathName === '/sync/queue') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      const status = url.searchParams.get('status');
      const channel = url.searchParams.get('channel');
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed for membership' });
      const params = [cskcb];
      let sql = `SELECT id, channel, ref_type, ref_id, status, remote_id, message, attempts, created_at, updated_at, payload_json
         FROM sync_queue WHERE cskcb_code = $1`;
      if (status) {
        params.push(status);
        sql += ` AND status = $${params.length}`;
      }
      if (channel) {
        params.push(channel);
        sql += ` AND channel = $${params.length}`;
      }
      sql += ' ORDER BY created_at DESC LIMIT 100';
      const { rows } = await pool.query(sql, params);
      return reply( 200, rows);
    }

    if (req.method === 'POST' && pathName === '/sync/enqueue') {
      const body = await readJson(req);
      const enqueueCskcb = cskcbOrForbid(body.cskcbCode);
      if (!enqueueCskcb || !body.channel) {
        return reply(403, { error: 'cskcb allowed and channel required' });
      }
      const { rows } = await pool.query(
        `INSERT INTO sync_queue (cskcb_code, channel, ref_type, ref_id, payload_json, status, remote_id, message, attempts)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9)
         RETURNING id, channel, status, remote_id, message, created_at`,
        [
          enqueueCskcb,
          body.channel,
          body.refType || null,
          body.refId || null,
          JSON.stringify(body.payload || {}),
          body.status || 'pending',
          body.remoteId || null,
          body.message || null,
          body.attempts ?? 0,
        ]
      );
      return reply( 201, rows[0]);
    }

    if (req.method === 'POST' && pathName === '/sync/update') {
      const body = await readJson(req);
      if (!body.id) return reply( 400, { error: 'id required' });
      const { rows } = await pool.query(
        `UPDATE sync_queue
         SET status = COALESCE($2, status),
             remote_id = COALESCE($3, remote_id),
             message = COALESCE($4, message),
             attempts = COALESCE($5, attempts),
             payload_json = COALESCE($6::jsonb, payload_json),
             updated_at = now()
         WHERE id = $1
         RETURNING id, channel, status, remote_id, message, attempts, updated_at, payload_json`,
        [
          body.id,
          body.status || null,
          body.remoteId || null,
          body.message || null,
          body.attempts ?? null,
          body.payload != null ? JSON.stringify(body.payload) : null,
        ]
      );
      if (!rows[0]) return reply( 404, { error: 'not found' });
      return reply( 200, rows[0]);
    }

    if (req.method === 'GET' && pathName === '/sync/stats') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      if (!cskcb) return reply(403, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT channel, status, COUNT(*)::int AS n
         FROM sync_queue WHERE cskcb_code = $1
         GROUP BY channel, status
         ORDER BY channel, status`,
        [cskcb]
      );
      return reply( 200, { cskcbCode: cskcb, rows });
    }

    if (req.method === 'GET' && pathName === '/sync/item') {
      const id = url.searchParams.get('id');
      if (!id) return reply( 400, { error: 'id required' });
      const { rows } = await pool.query(
        `SELECT id, cskcb_code, channel, ref_type, ref_id, status, remote_id, message, attempts,
                created_at, updated_at, payload_json
         FROM sync_queue WHERE id = $1`,
        [id]
      );
      if (!rows[0]) return reply( 404, { error: 'not found' });
      return reply( 200, rows[0]);
    }

    // —— Map Dược QG ——
    if (req.method === 'GET' && pathName === '/duoc-qg/map') {
      const { rows } = await pool.query(
        `SELECT medication_code, ma_duoc_qg, ten_thuoc, updated_at
         FROM duoc_qg_map ORDER BY medication_code`
      );
      return reply( 200, rows);
    }

    if (req.method === 'POST' && pathName === '/duoc-qg/map') {
      const body = await readJson(req);
      if (!body.medicationCode || !body.maDuocQg) {
        return reply( 400, { error: 'medicationCode and maDuocQg required' });
      }
      const { rows } = await pool.query(
        `INSERT INTO duoc_qg_map (medication_code, ma_duoc_qg, ten_thuoc)
         VALUES ($1,$2,$3)
         ON CONFLICT (medication_code) DO UPDATE
           SET ma_duoc_qg = EXCLUDED.ma_duoc_qg,
               ten_thuoc = COALESCE(EXCLUDED.ten_thuoc, duoc_qg_map.ten_thuoc),
               updated_at = now()
         RETURNING medication_code, ma_duoc_qg, ten_thuoc, updated_at`,
        [String(body.medicationCode).toUpperCase(), body.maDuocQg, body.tenThuoc || null]
      );
      return reply( 200, rows[0]);
    }

    // --- GĐ7: báo cáo ---
    if (req.method === 'GET' && pathName === '/reports/revenue') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      const day = url.searchParams.get('day') || new Date().toISOString().slice(0, 10);
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed for membership' });
      const { rows } = await pool.query(
        `SELECT book_type, direction, COUNT(*)::int AS n, COALESCE(SUM(amount),0)::float AS total
         FROM cash_ledger
         WHERE cskcb_code = $1 AND status = 'posted' AND posted_at::date = $2::date
         GROUP BY book_type, direction
         ORDER BY book_type, direction`,
        [cskcb, day]
      );
      const thu = rows
        .filter((r) => r.direction === 'I')
        .reduce((s, r) => s + Number(r.total), 0);
      const chi = rows
        .filter((r) => r.direction === 'O')
        .reduce((s, r) => s + Number(r.total), 0);
      return reply( 200, { cskcbCode: cskcb, day, lines: rows, thu, chi, net: thu - chi });
    }

    if (req.method === 'GET' && pathName === '/reports/expiry') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      const withinDays = Number(url.searchParams.get('withinDays') || 180);
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed for membership' });
      const { rows } = await pool.query(
        `SELECT medication_code, medication_name, lot_number, expiry_date, qty_on_hand,
                (expiry_date - CURRENT_DATE) AS days_to_expiry, warehouse_code
         FROM inventory_lot
         WHERE cskcb_code = $1 AND qty_on_hand > 0 AND expiry_date IS NOT NULL
           AND expiry_date <= CURRENT_DATE + ($2::int)
         ORDER BY expiry_date ASC
         LIMIT 200`,
        [cskcb, withinDays]
      );
      return reply( 200, { cskcbCode: cskcb, withinDays, rows });
    }

    // --- KCB DV: reserve / release / return ---
    if (req.method === 'POST' && pathName === '/stock/reserve') {
      const body = await readJson(req);
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      const warehouseCode = body.warehouseCode || 'le';
      const { medicationCode, qty, refFhir } = body;
      if (!cskcbCode || !medicationCode || !(qty > 0)) {
        return reply(403, { error: 'cskcb + medicationCode + qty>0 required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows: lots } = await client.query(
          `SELECT COALESCE(SUM(qty_on_hand),0)::float AS on_hand FROM inventory_lot
           WHERE cskcb_code=$1 AND warehouse_code=$2 AND medication_code=$3`,
          [cskcbCode, warehouseCode, medicationCode]
        );
        const { rows: held } = await client.query(
          `SELECT COALESCE(SUM(qty),0)::float AS held FROM stock_reserve
           WHERE cskcb_code=$1 AND warehouse_code=$2 AND medication_code=$3 AND status='held'`,
          [cskcbCode, warehouseCode, medicationCode]
        );
        const available = Number(lots[0].on_hand) - Number(held[0].held);
        if (available < Number(qty)) {
          await client.query('ROLLBACK');
          return reply(409, { error: `Không đủ tồn để giữ (còn ${available})`, medicationCode });
        }
        const docNumber = await nextDocNumber(client, cskcbCode, 'GIU_KHO');
        await client.query(
          `INSERT INTO stock_reserve (cskcb_code, warehouse_code, medication_code, qty, ref_fhir, status)
           VALUES ($1,$2,$3,$4,$5,'held')`,
          [cskcbCode, warehouseCode, medicationCode, qty, refFhir || null]
        );
        await client.query('COMMIT');
        return reply(201, { docNumber, reserved: Number(qty) });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    if (req.method === 'POST' && pathName === '/stock/release-reserve') {
      const body = await readJson(req);
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      const warehouseCode = body.warehouseCode || 'le';
      if (!cskcbCode || !body.medicationCode) {
        return reply(403, { error: 'cskcb + medicationCode required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        let remain = Number(body.qty || 0);
        const { rows } = await client.query(
          `SELECT id, qty FROM stock_reserve
           WHERE cskcb_code=$1 AND warehouse_code=$2 AND medication_code=$3 AND status='held'
             AND ($4::text IS NULL OR ref_fhir = $4)
           ORDER BY created_at FOR UPDATE`,
          [cskcbCode, warehouseCode, body.medicationCode, body.refFhir || null]
        );
        for (const row of rows) {
          if (remain <= 0 && body.qty) break;
          await client.query(
            `UPDATE stock_reserve SET status='released', updated_at=now(), release_reason=$2, released_by=$3 WHERE id=$1`,
            [row.id, body.reason ? String(body.reason).slice(0, 300) : null, caller?.profileRef || caller?.email || null]
          );
          remain -= Number(row.qty);
        }
        const docNumber = await nextDocNumber(client, cskcbCode, 'HUY_GIU');
        await client.query('COMMIT');
        return reply(201, { docNumber });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    if (req.method === 'POST' && pathName === '/stock/return') {
      const body = await readJson(req);
      const cskcbCode = cskcbOrForbid(body.cskcbCode);
      const warehouseCode = body.warehouseCode || 'le';
      const { medicationCode, lotNumber, qty, refFhir, reason } = body;
      if (!cskcbCode || !medicationCode || !lotNumber || !(qty > 0)) {
        return reply(403, { error: 'cskcb + medicationCode + lotNumber + qty>0 required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO inventory_lot
             (cskcb_code, warehouse_code, medication_code, medication_name, lot_number, qty_on_hand, unit_cost, sell_price)
           VALUES ($1,$2,$3,$3,$4,$5,0,0)
           ON CONFLICT (cskcb_code, warehouse_code, medication_code, lot_number)
           DO UPDATE SET qty_on_hand = inventory_lot.qty_on_hand + EXCLUDED.qty_on_hand`,
          [cskcbCode, warehouseCode, medicationCode, lotNumber, qty]
        );
        const docNumber = await nextDocNumber(client, cskcbCode, 'HOAN_THUOC');
        await client.query(
          `INSERT INTO stock_movement
             (cskcb_code, warehouse_code, medication_code, lot_number, qty_in, qty_out, doc_type, doc_number, ref_fhir)
           VALUES ($1,$2,$3,$4,$5,0,'HOAN_THUOC',$6,$7)`,
          [cskcbCode, warehouseCode, medicationCode, lotNumber, qty, docNumber, refFhir || reason || null]
        );
        await client.query('COMMIT');
        return reply(201, { docNumber });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    reply( 404, { error: 'not found' });
  } catch (err) {
    console.error(err);
    reply( 500, { error: err.message || 'internal error' });
  }
});

server.listen(port, () => {
  console.log(`viethuong-core listening on :${port} (GĐ5 sync_queue)`);
});