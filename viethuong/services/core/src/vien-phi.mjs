/**
 * Luồng 1 — Viện phí như WinSoft:
 *  - Phiếu thu / tạm ứng / hoàn ứng (POST /cash/receipt trong server.mjs dùng các hàm ở đây để kiểm tra số dư tạm ứng).
 *  - Hủy phiếu thu (frmLyDoHuyPhieuThu): bắt buộc lý do; chỉ người lập hoặc quản trị; phiếu khác ngày chỉ quản trị;
 *    phiếu đã xuất hóa đơn phải hủy hóa đơn trước; hủy tạm ứng không được làm âm số dư. Lưu người/giờ hủy + nhật ký.
 *  - Hóa đơn (frmNoInvoice): gom phiếu thu, cấp số theo mẫu số/ký hiệu, hủy hóa đơn có lý do.
 *  - Quyển sổ (VP_QuyenSo), khai báo ghi chú cảnh báo DVKT (frmVP_KhaiBaoGhiChuDVKT), sổ thu tổng hợp.
 * Chỉ ghi CSDL core HIS mới.
 */

export class VpError extends Error {
  constructor(msg, status = 400) {
    super(msg);
    this.status = status;
  }
}

const n = (v) => (v == null || v === '' ? 0 : Number(v));
const day = (v) => (v ? String(v).slice(0, 10) : null);
const round2 = (v) => Math.round(Number(v) * 100) / 100;

/** Số dư tạm ứng của lượt khám: TU − hoàn ứng (không tính hoàn tiền DV) − phần TU đã trừ vào phiếu thu. */
export async function advanceState(db, cskcb, encounterId) {
  const { rows } = await db.query(
    `SELECT
       COALESCE(SUM(CASE WHEN book_type='tam_ung' AND direction='I' THEN amount ELSE 0 END),0) AS advances,
       COALESCE(SUM(CASE WHEN book_type='hoan' AND direction='O' AND COALESCE(refund_kind,'tam_ung')='tam_ung' THEN amount ELSE 0 END),0) AS refunds,
       COALESCE(SUM(CASE WHEN book_type='hoan' AND direction='O' AND refund_kind='dich_vu' THEN amount ELSE 0 END),0) AS service_refunds,
       COALESCE(SUM(CASE WHEN book_type='thu' AND direction='I' THEN amount ELSE 0 END),0) AS paid,
       COALESCE(SUM(advance_used),0) AS used
     FROM cash_ledger
     WHERE cskcb_code = $1 AND encounter_id::text = $2 AND status = 'posted'`,
    [cskcb, encounterId]
  );
  const r = rows[0];
  const advances = Number(r.advances);
  const refunds = Number(r.refunds);
  const used = Number(r.used);
  return {
    advances,
    refunds,
    used,
    paid: Number(r.paid),
    serviceRefunds: Number(r.service_refunds),
    balance: round2(advances - refunds - used),
  };
}

/** Khóa theo lượt khám để 2 thu ngân không trừ tạm ứng cùng lúc. */
export async function lockEncounter(client, cskcb, encounterId) {
  if (encounterId) await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`${cskcb}:${encounterId}`]);
}

export async function audit(client, row) {
  await client.query(
    `INSERT INTO cash_audit (cskcb_code, ref_table, ref_id, doc_number, action, reason, by_user, data)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [row.cskcb, row.table, row.id, row.doc || null, row.action, row.reason || null, row.by || null, row.data ? JSON.stringify(row.data) : null]
  );
}

const RECEIPT_COLS = `id, doc_number, receipt_symbol, book_type, direction, amount, advance_used, discount_amount, method, status,
  patient_display, patient_ref, encounter_id, lines, note, promotion_code, promotion_name, refund_kind, posted_at, created_by, cancelled_at, cancelled_by, cancel_reason,
  (SELECT i.invoice_symbol || '-' || i.invoice_no FROM vp_invoice_receipt ir JOIN vp_invoice i ON i.id = ir.invoice_id
    WHERE ir.ledger_id = cash_ledger.id AND i.status = 'issued' LIMIT 1) AS invoice`;

export async function listReceipts(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT ${RECEIPT_COLS} FROM cash_ledger
      WHERE cskcb_code = $1
        AND posted_at >= COALESCE($2::date, CURRENT_DATE) AND posted_at < COALESCE($3::date, CURRENT_DATE) + 1
        AND ($4::text IS NULL OR book_type = ANY(string_to_array($4, ',')))
        AND ($5::text IS NULL OR status = $5)
        AND ($6::text IS NULL OR doc_number ILIKE '%' || $6 || '%' OR patient_display ILIKE '%' || $6 || '%')
        AND ($7::text IS NULL OR encounter_id::text = $7)
      ORDER BY posted_at DESC LIMIT 1000`,
    [cskcb, day(q.from), day(q.to), q.bookType || null, q.status || null, q.q || null, q.encounterId || null]
  );
  return rows;
}

export async function getReceipt(db, cskcb, id) {
  const { rows } = await db.query(`SELECT ${RECEIPT_COLS} FROM cash_ledger WHERE id = $1 AND cskcb_code = $2`, [id, cskcb]);
  if (!rows[0]) throw new VpError('Không tìm thấy phiếu thu', 404);
  const log = await db.query('SELECT action, reason, by_user, at FROM cash_audit WHERE ref_id = $1 ORDER BY at', [id]);
  return { ...rows[0], audit: log.rows };
}

/** Hủy phiếu thu (WinSoft btnHuy → frmLyDoHuyPhieuThu → DelBanksAccount). */
export async function cancelReceipt(client, cskcb, body, caller) {
  const reason = String(body.reason || '').trim();
  if (!reason) throw new VpError('Vui lòng nhập lý do hủy phiếu thu.');
  const by = caller.profileRef || caller.email || null;
  const { rows } = await client.query('SELECT * FROM cash_ledger WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [body.id, cskcb]);
  const r = rows[0];
  if (!r) throw new VpError('Không tìm thấy phiếu thu', 404);
  if (r.status !== 'posted') throw new VpError('Phiếu thu đã hủy trước đó', 409);
  const admin = !!caller.isSystemWide;
  const sameDay = (await client.query('SELECT $1::timestamptz::date = CURRENT_DATE AS same', [r.posted_at])).rows[0].same;
  if (!admin && !sameDay) throw new VpError('Phiếu thu khác ngày: tài khoản chưa được phân quyền hoàn trả. Liên hệ quản trị.', 403);
  if (!admin && r.created_by && by && r.created_by !== by) throw new VpError('Chỉ người lập phiếu hoặc quản trị được hủy phiếu thu.', 403);
  const inv = await client.query(
    `SELECT i.invoice_symbol, i.invoice_no FROM vp_invoice_receipt ir JOIN vp_invoice i ON i.id = ir.invoice_id
      WHERE ir.ledger_id = $1 AND i.status = 'issued'`,
    [r.id]
  );
  if (inv.rows[0]) throw new VpError(`Phiếu đã xuất hóa đơn ${inv.rows[0].invoice_symbol}-${inv.rows[0].invoice_no} — hủy hóa đơn trước.`, 409);
  if (r.encounter_id) {
    await lockEncounter(client, cskcb, r.encounter_id);
    if (r.book_type === 'tam_ung') {
      const st = await advanceState(client, cskcb, r.encounter_id);
      if (st.balance - Number(r.amount) < -0.001)
        throw new VpError(`Tạm ứng đã dùng/hoàn ${round2(Number(r.amount) - st.balance)}đ — hủy phiếu thu/hoàn ứng liên quan trước.`, 409);
    }
  }
  await client.query(
    `UPDATE cash_ledger SET status = 'cancelled', cancelled_at = now(), cancelled_by = $2, cancel_reason = $3 WHERE id = $1`,
    [r.id, by, reason]
  );
  await audit(client, { cskcb, table: 'cash_ledger', id: r.id, doc: r.doc_number, action: 'huy', reason, by, data: { amount: r.amount, advanceUsed: r.advance_used } });
  return r.id;
}

// ---------------- Quyển sổ ----------------
export async function listBooks(db, cskcb) {
  const { rows } = await db.query(
    `SELECT id, symbol, name, book_type, from_no, to_no, current_no, active, users FROM receipt_book WHERE cskcb_code = $1 ORDER BY book_type, symbol`,
    [cskcb]
  );
  return rows;
}

export async function saveBook(db, cskcb, b) {
  const symbol = String(b.symbol || '').trim().toUpperCase();
  const type = b.bookType || b.book_type || 'thu';
  if (!symbol) throw new VpError('Nhập ký hiệu quyển sổ');
  if (!['thu', 'tam_ung', 'hoan'].includes(type)) throw new VpError('Loại quyển sổ không hợp lệ');
  const from = Math.max(1, n(b.fromNo ?? b.from_no ?? 1));
  const to = n(b.toNo ?? b.to_no ?? 999999);
  if (to < from) throw new VpError('Số cuối phải ≥ số đầu');
  if (b.id) {
    const cur = (await db.query('SELECT current_no FROM receipt_book WHERE id = $1 AND cskcb_code = $2', [b.id, cskcb])).rows[0];
    if (!cur) throw new VpError('Không tìm thấy quyển sổ', 404);
    if (to < Number(cur.current_no)) throw new VpError(`Số cuối nhỏ hơn số đã dùng (${cur.current_no})`);
    await db.query(`UPDATE receipt_book SET name=$3, to_no=$4, active=$5, users=$6 WHERE id=$1 AND cskcb_code=$2`, [
      b.id, cskcb, b.name || null, to, b.active !== false, b.users || null,
    ]);
    return b.id;
  }
  const r = await db.query(
    `INSERT INTO receipt_book (cskcb_code, symbol, name, book_type, from_no, to_no, current_no, active, users)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (cskcb_code, symbol, book_type) DO NOTHING RETURNING id`,
    [cskcb, symbol, b.name || null, type, from, to, from - 1, b.active !== false, b.users || null]
  );
  if (!r.rows[0]) throw new VpError(`Quyển sổ ${symbol} (${type}) đã có`, 409);
  return r.rows[0].id;
}

// ---------------- Hóa đơn ----------------
export async function issueInvoice(client, cskcb, b, by) {
  const ids = [...new Set(b.receiptIds || [])];
  if (!ids.length) throw new VpError('Chọn phiếu thu cần xuất hóa đơn');
  const symbol = String(b.invoiceSymbol || '').trim().toUpperCase();
  const form = String(b.invoiceForm || '1').trim();
  if (!symbol) throw new VpError('Nhập ký hiệu hóa đơn');
  if (!String(b.customerName || b.companyName || '').trim()) throw new VpError('Nhập họ tên khách hàng hoặc đơn vị');
  const { rows } = await client.query(
    `SELECT id, amount, direction, status, book_type, encounter_id, patient_display FROM cash_ledger WHERE cskcb_code = $1 AND id = ANY($2::uuid[]) FOR UPDATE`,
    [cskcb, ids]
  );
  if (rows.length !== ids.length) throw new VpError('Có phiếu thu không thuộc cơ sở hoặc không tồn tại', 404);
  for (const r of rows) {
    if (r.status !== 'posted') throw new VpError('Không xuất hóa đơn cho phiếu đã hủy', 409);
    if (r.direction !== 'I' || r.book_type !== 'thu') throw new VpError('Chỉ xuất hóa đơn cho phiếu thu tiền (không phải tạm ứng/hoàn)', 409);
  }
  const used = await client.query(
    `SELECT ir.ledger_id FROM vp_invoice_receipt ir JOIN vp_invoice i ON i.id = ir.invoice_id WHERE i.status = 'issued' AND ir.ledger_id = ANY($1::uuid[])`,
    [ids]
  );
  if (used.rows.length) throw new VpError('Có phiếu thu đã xuất hóa đơn', 409);
  let no = String(b.invoiceNo || '').trim();
  if (!no) {
    const year = new Date().getFullYear();
    const key = `HD_${form}_${symbol}`.slice(0, 64);
    await client.query(`INSERT INTO doc_sequence (cskcb_code, doc_type, year_num, last_value) VALUES ($1,$2,$3,0) ON CONFLICT DO NOTHING`, [cskcb, key, year]);
    const seq = (await client.query(`UPDATE doc_sequence SET last_value = last_value + 1 WHERE cskcb_code=$1 AND doc_type=$2 AND year_num=$3 RETURNING last_value`, [cskcb, key, year])).rows[0].last_value;
    no = String(seq).padStart(7, '0');
  }
  const amount = round2(rows.reduce((a, r) => a + Number(r.amount), 0));
  const vatPct = n(b.vatPct);
  const vat = round2((amount * vatPct) / 100);
  const enc = rows[0].encounter_id;
  const ins = await client.query(
    `INSERT INTO vp_invoice (cskcb_code, invoice_form, invoice_symbol, invoice_no, invoice_date, customer_name, company_name, tax_code, address, phone, email,
        method, vat_pct, amount, vat_amount, total, encounter_id, patient_display, created_by)
     VALUES ($1,$2,$3,$4,COALESCE($5::date, CURRENT_DATE),$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     ON CONFLICT (cskcb_code, invoice_form, invoice_symbol, invoice_no) DO NOTHING RETURNING id`,
    [
      cskcb, form, symbol, no, day(b.invoiceDate), b.customerName || null, b.companyName || null, b.taxCode || null, b.address || null, b.phone || null,
      b.email || null, b.method || 'TM/CK', vatPct, amount, vat, round2(amount + vat), enc || null, rows[0].patient_display || null, by,
    ]
  );
  if (!ins.rows[0]) throw new VpError(`Số hóa đơn ${symbol}-${no} đã dùng`, 409);
  const id = ins.rows[0].id;
  for (const r of rows) await client.query('INSERT INTO vp_invoice_receipt (invoice_id, ledger_id) VALUES ($1,$2)', [id, r.id]);
  await audit(client, { cskcb, table: 'vp_invoice', id, doc: `${symbol}-${no}`, action: 'xuat', by, data: { receipts: ids, amount } });
  return id;
}

export async function cancelInvoice(client, cskcb, b, caller) {
  const reason = String(b.reason || '').trim();
  if (!reason) throw new VpError('Vui lòng nhập lý do hủy hóa đơn.');
  const by = caller.profileRef || caller.email || null;
  const { rows } = await client.query('SELECT * FROM vp_invoice WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [b.id, cskcb]);
  if (!rows[0]) throw new VpError('Không tìm thấy hóa đơn', 404);
  if (rows[0].status !== 'issued') throw new VpError('Hóa đơn đã hủy', 409);
  if (!caller.isSystemWide && rows[0].created_by && by && rows[0].created_by !== by) throw new VpError('Chỉ người xuất hoặc quản trị được hủy hóa đơn', 403);
  await client.query(`UPDATE vp_invoice SET status='cancelled', cancelled_by=$2, cancelled_at=now(), cancel_reason=$3 WHERE id=$1`, [b.id, by, reason]);
  await audit(client, { cskcb, table: 'vp_invoice', id: b.id, doc: `${rows[0].invoice_symbol}-${rows[0].invoice_no}`, action: 'huy', reason, by });
  return b.id;
}

export async function getInvoice(db, cskcb, id) {
  const { rows } = await db.query('SELECT * FROM vp_invoice WHERE id = $1 AND cskcb_code = $2', [id, cskcb]);
  if (!rows[0]) throw new VpError('Không tìm thấy hóa đơn', 404);
  const rc = await db.query(
    `SELECT l.id, l.doc_number, l.amount, l.lines, l.posted_at, l.status FROM vp_invoice_receipt ir JOIN cash_ledger l ON l.id = ir.ledger_id WHERE ir.invoice_id = $1 ORDER BY l.posted_at`,
    [id]
  );
  return { ...rows[0], receipts: rc.rows };
}

export async function listInvoices(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT i.*, (SELECT string_agg(l.doc_number, ', ') FROM vp_invoice_receipt ir JOIN cash_ledger l ON l.id = ir.ledger_id WHERE ir.invoice_id = i.id) AS receipts
       FROM vp_invoice i
      WHERE i.cskcb_code = $1 AND i.invoice_date BETWEEN COALESCE($2::date, CURRENT_DATE - 30) AND COALESCE($3::date, CURRENT_DATE)
        AND ($4::text IS NULL OR i.status = $4)
      ORDER BY i.created_at DESC LIMIT 1000`,
    [cskcb, day(q.from), day(q.to), q.status || null]
  );
  return rows;
}

// ---------------- Sổ thu tổng hợp (theo ngày, người thu, loại sổ) ----------------
export async function soThu(db, cskcb, q) {
  const { rows } = await db.query(
    `SELECT posted_at::date AS ngay, COALESCE(created_by, '') AS nguoi_thu, book_type, direction,
            count(*) FILTER (WHERE status='posted')::int AS so_phieu,
            COALESCE(sum(amount) FILTER (WHERE status='posted'),0)::float AS tien,
            COALESCE(sum(advance_used) FILTER (WHERE status='posted'),0)::float AS tru_tam_ung,
            count(*) FILTER (WHERE status='cancelled')::int AS so_huy,
            COALESCE(sum(amount) FILTER (WHERE status='cancelled'),0)::float AS tien_huy
       FROM cash_ledger
      WHERE cskcb_code = $1 AND posted_at >= COALESCE($2::date, CURRENT_DATE) AND posted_at < COALESCE($3::date, CURRENT_DATE) + 1
      GROUP BY 1,2,3,4 ORDER BY 1,2,3`,
    [cskcb, day(q.from), day(q.to)]
  );
  const thu = rows.filter((r) => r.direction === 'I').reduce((a, r) => a + r.tien, 0);
  const chi = rows.filter((r) => r.direction === 'O').reduce((a, r) => a + r.tien, 0);
  return { rows, thu: round2(thu), chi: round2(chi), conLai: round2(thu - chi) };
}

/** Router /vp/* — trả true nếu đã xử lý. */
export async function handleVienPhi({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller }) {
  if (!pathName.startsWith('/vp/')) return false;
  const by = caller.profileRef || caller.email || null;
  try {
    if (req.method === 'GET') {
      const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed' }), true;
      const q = Object.fromEntries(url.searchParams);
      if (pathName === '/vp/phieu-thu') return reply(200, await listReceipts(pool, cskcb, q)), true;
      if (pathName === '/vp/phieu-thu/get') return reply(200, await getReceipt(pool, cskcb, q.id)), true;
      if (pathName === '/vp/tam-ung') {
        if (!q.encounterId) throw new VpError('encounterId required');
        return reply(200, await advanceState(pool, cskcb, q.encounterId)), true;
      }
      if (pathName === '/vp/quyen-so') return reply(200, await listBooks(pool, cskcb)), true;
      if (pathName === '/vp/hoa-don') return reply(200, await listInvoices(pool, cskcb, q)), true;
      if (pathName === '/vp/hoa-don/get') return reply(200, await getInvoice(pool, cskcb, q.id)), true;
      if (pathName === '/vp/so-thu') return reply(200, await soThu(pool, cskcb, q)), true;
      if (pathName === '/vp/ghi-chu-dvkt') {
        const { rows } = await pool.query('SELECT * FROM vp_dvkt_note WHERE cskcb_code = $1 ORDER BY service_code', [cskcb]);
        return reply(200, rows), true;
      }
      return false;
    }
    if (req.method !== 'POST') return false;
    const body = await readJson(req);
    const cskcb = cskcbOrForbid(body.cskcbCode);
    if (!cskcb) return reply(403, { error: 'cskcbCode not allowed' }), true;
    if (pathName === '/vp/quyen-so/save') return reply(200, { id: await saveBook(pool, cskcb, body) }), true;
    if (pathName === '/vp/ghi-chu-dvkt/save') {
      if (!body.serviceCode) throw new VpError('Chọn DVKT');
      await pool.query(
        `INSERT INTO vp_dvkt_note (cskcb_code, service_code, service_name, category_name, note, warning, updated_by, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,now())
         ON CONFLICT (cskcb_code, service_code) DO UPDATE SET service_name = COALESCE(EXCLUDED.service_name, vp_dvkt_note.service_name),
           category_name = COALESCE(EXCLUDED.category_name, vp_dvkt_note.category_name), note = EXCLUDED.note, warning = EXCLUDED.warning,
           updated_by = EXCLUDED.updated_by, updated_at = now()`,
        [cskcb, body.serviceCode, body.serviceName || null, body.categoryName || null, body.note || '', body.warning !== false, by]
      );
      return reply(200, { ok: true }), true;
    }
    if (pathName === '/vp/ghi-chu-dvkt/xoa') {
      await pool.query('DELETE FROM vp_dvkt_note WHERE cskcb_code = $1 AND service_code = $2', [cskcb, body.serviceCode]);
      return reply(200, { ok: true }), true;
    }
    const tx = {
      '/vp/phieu-thu/huy': async (c) => ({ kind: 'r', id: await cancelReceipt(c, cskcb, body, caller) }),
      '/vp/hoa-don/save': async (c) => ({ kind: 'i', id: await issueInvoice(c, cskcb, body, by) }),
      '/vp/hoa-don/huy': async (c) => ({ kind: 'i', id: await cancelInvoice(c, cskcb, body, caller) }),
    }[pathName];
    if (!tx) return false;
    const client = await pool.connect();
    let out;
    try {
      await client.query('BEGIN');
      out = await tx(client);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
    return reply(200, out.kind === 'r' ? await getReceipt(pool, cskcb, out.id) : await getInvoice(pool, cskcb, out.id)), true;
  } catch (err) {
    if (err instanceof VpError) return reply(err.status, { error: err.message }), true;
    if (err?.code === '22P02') return reply(400, { error: 'Mã không hợp lệ' }), true;
    throw err;
  }
}
