import http from 'node:http';
import { URL } from 'node:url';
import pg from 'pg';

const port = Number(process.env.PORT || 4100);
const databaseUrl = process.env.DATABASE_URL || 'postgres://viethuong:viethuong@localhost:5433/viethuong_core';

const pool = new pg.Pool({ connectionString: databaseUrl, max: 5 });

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

function sendJson(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      return sendJson(res, 204, {});
    }

    const url = new URL(req.url || '/', `http://localhost:${port}`);
    const pathName = url.pathname;

    if (req.method === 'GET' && pathName === '/health') {
      return sendJson(res, 200, { ok: true, service: 'viethuong-core', phase: '7' });
    }

    if (req.method === 'GET' && pathName === '/sites') {
      const { rows } = await pool.query(
        'SELECT cskcb_code, name, fhir_org_id FROM site ORDER BY cskcb_code'
      );
      return sendJson(res, 200, rows);
    }

    if (req.method === 'POST' && pathName === '/doc-numbers') {
      const body = await readJson(req);
      if (!body.cskcbCode || !body.docType) {
        return sendJson(res, 400, { error: 'cskcbCode and docType required' });
      }
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const docNumber = await nextDocNumber(client, body.cskcbCode, body.docType);
        await client.query('COMMIT');
        return sendJson(res, 201, { docNumber });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    // --- GĐ3: Kho ---
    if (req.method === 'GET' && pathName === '/warehouses') {
      const cskcb = url.searchParams.get('cskcbCode');
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT id, code, name, wh_type FROM warehouse WHERE cskcb_code = $1 ORDER BY code`,
        [cskcb]
      );
      return sendJson(res, 200, rows);
    }

    if (req.method === 'GET' && pathName === '/stock') {
      const cskcb = url.searchParams.get('cskcbCode');
      const wh = url.searchParams.get('warehouseCode') || 'le';
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT medication_code, medication_name, lot_number, expiry_date,
                qty_on_hand, unit_cost, sell_price, warehouse_code
         FROM inventory_lot
         WHERE cskcb_code = $1 AND warehouse_code = $2 AND qty_on_hand > 0
         ORDER BY medication_code, expiry_date NULLS LAST`,
        [cskcb, wh]
      );
      return sendJson(res, 200, rows);
    }

    /** Nhập kho NCC (tăng tồn + ledger). */
    if (req.method === 'POST' && pathName === '/stock/receive') {
      const body = await readJson(req);
      const {
        cskcbCode,
        warehouseCode = 'le',
        medicationCode,
        medicationName,
        lotNumber,
        expiryDate,
        qty,
        unitCost = 0,
        sellPrice = 0,
      } = body;
      if (!cskcbCode || !medicationCode || !lotNumber || !(qty > 0)) {
        return sendJson(res, 400, { error: 'cskcbCode, medicationCode, lotNumber, qty>0 required' });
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
        return sendJson(res, 201, { docNumber, medicationCode, lotNumber, qty });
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
        cskcbCode,
        warehouseCode = 'le',
        medicationCode,
        qty,
        refFhir,
      } = body;
      if (!cskcbCode || !medicationCode || !(qty > 0)) {
        return sendJson(res, 400, { error: 'cskcbCode, medicationCode, qty>0 required' });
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
          return sendJson(res, 409, {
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
        await client.query('COMMIT');
        return sendJson(res, 201, { docNumber, medicationCode, allocations });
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
        cskcbCode,
        warehouseCode = 'le',
        medicationCode,
        lotNumber,
        qtyOnHand,
        reason = 'KIEM_KE',
      } = body;
      if (!cskcbCode || !medicationCode || !lotNumber || qtyOnHand == null || qtyOnHand < 0) {
        return sendJson(res, 400, { error: 'cskcbCode, medicationCode, lotNumber, qtyOnHand>=0 required' });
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
          return sendJson(res, 404, { error: 'Không thấy lô' });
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
        return sendJson(res, 201, { docNumber, prev, next, reason });
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    }

    /** Báo cáo NXT (nhập/xuất/tồn theo movement). */
    if (req.method === 'GET' && pathName === '/stock/nxt') {
      const cskcb = url.searchParams.get('cskcbCode');
      const from = url.searchParams.get('from') || new Date().toISOString().slice(0, 10);
      const to = url.searchParams.get('to') || from;
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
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
      return sendJson(res, 200, { from, to, lines: rows, summary: Object.values(summary) });
    }

    // --- GĐ3: Viện phí / phiếu thu / tạm ứng / hoàn ---
    if (req.method === 'POST' && pathName === '/cash/receipt') {
      const body = await readJson(req);
      const {
        cskcbCode,
        amount,
        encounterId,
        invoiceId,
        method = 'tien-mat',
        patientDisplay,
        symbol,
        bookType = 'thu',
      } = body;
      if (!cskcbCode || !(amount > 0)) {
        return sendJson(res, 400, { error: 'cskcbCode and amount>0 required' });
      }
      const sym = symbol || (bookType === 'tam_ung' ? 'TU' : bookType === 'hoan' ? 'HT' : 'PT');
      const direction = bookType === 'hoan' ? 'O' : 'I';
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const { rows: books } = await client.query(
          `SELECT id, symbol, current_no, to_no, book_type
           FROM receipt_book
           WHERE cskcb_code = $1 AND symbol = $2 AND book_type = $3 AND active
           FOR UPDATE`,
          [cskcbCode, sym, bookType]
        );
        if (!books.length) {
          await client.query('ROLLBACK');
          return sendJson(res, 400, { error: `Chưa có quyển sổ ${sym}/${bookType}` });
        }
        const book = books[0];
        const next = Number(book.current_no) + 1;
        if (next > Number(book.to_no)) {
          await client.query('ROLLBACK');
          return sendJson(res, 409, { error: 'Quyển sổ đã hết số' });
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
        await client.query(
          `INSERT INTO cash_ledger
             (cskcb_code, doc_number, direction, amount, currency, encounter_id, invoice_id,
              receipt_symbol, method, status, patient_display, book_type)
           VALUES ($1,$2,$3,$4,'VND',$5,$6,$7,$8,'posted',$9,$10)`,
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
          ]
        );
        await client.query('COMMIT');
        return sendJson(res, 201, {
          receiptNo,
          docNumber,
          amount,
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
      const cskcb = url.searchParams.get('cskcbCode');
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT doc_number, amount, method, patient_display, posted_at, status, direction, book_type
         FROM cash_ledger
         WHERE cskcb_code = $1 AND posted_at::date = CURRENT_DATE
         ORDER BY posted_at DESC
         LIMIT 100`,
        [cskcb]
      );
      return sendJson(res, 200, rows);
    }

    /** Số dư tạm ứng theo Encounter (TU vào − HT ra). */
    if (req.method === 'GET' && pathName === '/cash/advance-balance') {
      const cskcb = url.searchParams.get('cskcbCode');
      const encounterId = url.searchParams.get('encounterId');
      if (!cskcb || !encounterId) {
        return sendJson(res, 400, { error: 'cskcbCode and encounterId required' });
      }
      const { rows } = await pool.query(
        `SELECT
           COALESCE(SUM(CASE WHEN book_type='tam_ung' AND direction='I' THEN amount ELSE 0 END),0) AS advances,
           COALESCE(SUM(CASE WHEN book_type='hoan' AND direction='O' THEN amount ELSE 0 END),0) AS refunds,
           COALESCE(SUM(CASE WHEN book_type='thu' AND direction='I' THEN amount ELSE 0 END),0) AS paid
         FROM cash_ledger
         WHERE cskcb_code = $1 AND encounter_id::text = $2 AND status = 'posted'`,
        [cskcb, encounterId]
      );
      const advances = Number(rows[0].advances);
      const refunds = Number(rows[0].refunds);
      const paid = Number(rows[0].paid);
      return sendJson(res, 200, {
        advances,
        refunds,
        paid,
        balance: advances - refunds,
      });
    }

    // --- GĐ5: sync_queue liên thông QG ---
    if (req.method === 'GET' && pathName === '/sync/queue') {
      const cskcb = url.searchParams.get('cskcbCode');
      const status = url.searchParams.get('status');
      const channel = url.searchParams.get('channel');
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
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
      return sendJson(res, 200, rows);
    }

    if (req.method === 'POST' && pathName === '/sync/enqueue') {
      const body = await readJson(req);
      if (!body.cskcbCode || !body.channel) {
        return sendJson(res, 400, { error: 'cskcbCode and channel required' });
      }
      const { rows } = await pool.query(
        `INSERT INTO sync_queue (cskcb_code, channel, ref_type, ref_id, payload_json, status, remote_id, message, attempts)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9)
         RETURNING id, channel, status, remote_id, message, created_at`,
        [
          body.cskcbCode,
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
      return sendJson(res, 201, rows[0]);
    }

    if (req.method === 'POST' && pathName === '/sync/update') {
      const body = await readJson(req);
      if (!body.id) return sendJson(res, 400, { error: 'id required' });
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
      if (!rows[0]) return sendJson(res, 404, { error: 'not found' });
      return sendJson(res, 200, rows[0]);
    }

    if (req.method === 'GET' && pathName === '/sync/stats') {
      const cskcb = url.searchParams.get('cskcbCode');
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
      const { rows } = await pool.query(
        `SELECT channel, status, COUNT(*)::int AS n
         FROM sync_queue WHERE cskcb_code = $1
         GROUP BY channel, status
         ORDER BY channel, status`,
        [cskcb]
      );
      return sendJson(res, 200, { cskcbCode: cskcb, rows });
    }

    if (req.method === 'GET' && pathName === '/sync/item') {
      const id = url.searchParams.get('id');
      if (!id) return sendJson(res, 400, { error: 'id required' });
      const { rows } = await pool.query(
        `SELECT id, cskcb_code, channel, ref_type, ref_id, status, remote_id, message, attempts,
                created_at, updated_at, payload_json
         FROM sync_queue WHERE id = $1`,
        [id]
      );
      if (!rows[0]) return sendJson(res, 404, { error: 'not found' });
      return sendJson(res, 200, rows[0]);
    }

    // —— Map Dược QG ——
    if (req.method === 'GET' && pathName === '/duoc-qg/map') {
      const { rows } = await pool.query(
        `SELECT medication_code, ma_duoc_qg, ten_thuoc, updated_at
         FROM duoc_qg_map ORDER BY medication_code`
      );
      return sendJson(res, 200, rows);
    }

    if (req.method === 'POST' && pathName === '/duoc-qg/map') {
      const body = await readJson(req);
      if (!body.medicationCode || !body.maDuocQg) {
        return sendJson(res, 400, { error: 'medicationCode and maDuocQg required' });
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
      return sendJson(res, 200, rows[0]);
    }

    // --- GĐ7: báo cáo ---
    if (req.method === 'GET' && pathName === '/reports/revenue') {
      const cskcb = url.searchParams.get('cskcbCode');
      const day = url.searchParams.get('day') || new Date().toISOString().slice(0, 10);
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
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
      return sendJson(res, 200, { cskcbCode: cskcb, day, lines: rows, thu, chi, net: thu - chi });
    }

    if (req.method === 'GET' && pathName === '/reports/expiry') {
      const cskcb = url.searchParams.get('cskcbCode');
      const withinDays = Number(url.searchParams.get('withinDays') || 180);
      if (!cskcb) return sendJson(res, 400, { error: 'cskcbCode required' });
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
      return sendJson(res, 200, { cskcbCode: cskcb, withinDays, rows });
    }

    sendJson(res, 404, { error: 'not found' });
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message || 'internal error' });
  }
});

server.listen(port, () => {
  console.log(`viethuong-core listening on :${port} (GĐ5 sync_queue)`);
});