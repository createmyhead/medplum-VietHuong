/**
 * Dược lâm sàng (TT 21/2013/TT-BYT) + chốt số liệu kho — /dls/*:
 *   Phân tích sử dụng thuốc theo số liệu xuất dùng của HIS mới (stock_movement):
 *     ABC (Phụ lục 4), VEN (Phụ lục 3), ma trận ABC/VEN, nhóm điều trị ATC, nhóm N theo ABC,
 *     tỷ lệ thuốc nội/ngoại theo ABC, so sánh ABC giữa hai kỳ T1/T2 (tăng/giảm bậc, Phụ lục 9).
 *   Phân loại VEN cho danh mục thuốc.
 *   Chốt số liệu kho theo kỳ (frmDuoc_ChotSoLieuKhoChiTiet) — khóa ghi sổ phiếu trong kỳ đã chốt.
 *   Báo cáo phản ứng có hại ADR (frmPatientsADR, mẫu BYT) + tổng kết ADR (rptTongKetADR).
 */
import { ApiError, by, day, makeRouter, n, round2 } from './route-util.mjs';

/** Loại chứng từ tính là "sử dụng" (xuất dùng cho người bệnh / khoa phòng); HOAN_THUOC trả lại trừ vào. */
const USE_OUT = ['CAP_PHAT_TOA', 'BAN_LE', 'XUAT_HAO_PHI', 'XUAT_NOI_BO'];
const USE_BACK = ['HOAN_THUOC'];

const DOMESTIC = /^(vn|viet ?nam|việt ?nam|vietnam)$/i;

function range(q) {
  const from = day(q.from);
  const to = day(q.to);
  if (!from || !to) throw new ApiError('Chọn từ ngày – đến ngày');
  if (from > to) throw new ApiError('Từ ngày phải trước đến ngày');
  return { from, to };
}

/** Số liệu sử dụng từng thuốc trong kỳ: SL, giá trị (giá mua có VAT; thiếu thì giá lô / giá bán). */
async function usage(db, cskcb, from, to, warehouse) {
  const p = [cskcb, from, to, USE_OUT, USE_BACK];
  let wh = '';
  if (warehouse) {
    p.push(warehouse);
    wh = ` AND m.warehouse_code = $${p.length}`;
  }
  const { rows } = await db.query(
    `WITH mv AS (
       SELECT m.medication_code AS code,
              sum(CASE WHEN m.doc_type = ANY($4) THEN m.qty_out ELSE 0 END)
            - sum(CASE WHEN m.doc_type = ANY($5) THEN m.qty_in ELSE 0 END) AS qty,
              sum((CASE WHEN m.doc_type = ANY($4) THEN m.qty_out ELSE -m.qty_in END) * coalesce(l.price, 0)) AS lot_value
         FROM stock_movement m
         LEFT JOIN LATERAL (
           SELECT coalesce(nullif(il.unit_cost, 0), il.sell_price) AS price FROM inventory_lot il
            WHERE il.cskcb_code = m.cskcb_code AND il.medication_code = m.medication_code AND il.lot_number = m.lot_number
            LIMIT 1) l ON true
        WHERE m.cskcb_code = $1 AND m.at >= $2::date AND m.at < $3::date + 1
          AND (m.doc_type = ANY($4) OR m.doc_type = ANY($5))${wh}
        GROUP BY m.medication_code)
     SELECT mv.code, coalesce(d.name, mv.code) AS name, d.active_ingredient, d.content, d.unit, d.ven, d.atc_code,
            d.group_code, d.category_code, d.country, d.route_code, d.dosage_form, d.is_generic, d.in_essential_list,
            mv.qty::float8 AS qty,
            CASE WHEN coalesce(d.unit_cost, 0) > 0 THEN mv.qty * d.unit_cost * (1 + d.vat_pct / 100)
                 WHEN mv.lot_value > 0 THEN mv.lot_value
                 ELSE mv.qty * coalesce(d.sell_price, 0) END::float8 AS value
       FROM mv LEFT JOIN dm_thuoc d ON d.cskcb_code = $1 AND d.code = mv.code
      WHERE mv.qty > 0`,
    p
  );
  return rows.map((r) => ({ ...r, value: round2(r.value), domestic: DOMESTIC.test(String(r.country || '').trim()) }));
}

/** Gán hạng ABC: sắp giảm dần theo giá trị, % tích lũy ≤ 75% → A, ≤ 95% → B, còn lại C (Phụ lục 4 TT21). */
function classifyAbc(rows, key = 'value') {
  const total = rows.reduce((a, r) => a + r[key], 0);
  let cum = 0;
  const sorted = [...rows].sort((a, b) => b[key] - a[key] || a.code.localeCompare(b.code));
  for (const r of sorted) {
    const before = cum;
    cum += r[key];
    r.pct = total ? round2((r[key] / total) * 100) : 0;
    r.cum_pct = total ? round2((cum / total) * 100) : 0;
    const startPct = total ? (before / total) * 100 : 0;
    r.abc = startPct < 75 ? 'A' : startPct < 95 ? 'B' : 'C';
  }
  return { rows: sorted, total: round2(total) };
}

function groupSum(rows, keyFn, total) {
  const m = new Map();
  for (const r of rows) {
    const k = keyFn(r);
    const g = m.get(k) || { group: k, items: 0, qty: 0, value: 0 };
    g.items++;
    g.qty += r.qty;
    g.value += r.value;
    m.set(k, g);
  }
  const count = rows.length;
  return [...m.values()].map((g) => ({
    ...g,
    value: round2(g.value),
    item_pct: count ? round2((g.items / count) * 100) : 0,
    value_pct: total ? round2((g.value / total) * 100) : 0,
  }));
}

const ATC_L1 = {
  A: 'Đường tiêu hóa và chuyển hóa', B: 'Máu và cơ quan tạo máu', C: 'Hệ tim mạch', D: 'Da liễu', G: 'Hệ niệu dục và hormon sinh dục',
  H: 'Hormon toàn thân (trừ hormon sinh dục, insulin)', J: 'Kháng khuẩn dùng toàn thân', L: 'Chống ung thư và điều hòa miễn dịch',
  M: 'Hệ cơ – xương', N: 'Hệ thần kinh', P: 'Chống ký sinh trùng, côn trùng', R: 'Hệ hô hấp', S: 'Cơ quan cảm giác', V: 'Khác',
};

async function phanTich(db, cskcb, q) {
  const { from, to } = range(q);
  const type = String(q.type || 'abc');
  const { rows, total } = classifyAbc(await usage(db, cskcb, from, to, q.warehouse));
  const base = { from, to, type, total, item_count: rows.length };
  const order = (list, keys) => list.sort((a, b) => keys.indexOf(a.group) - keys.indexOf(b.group));
  switch (type) {
    case 'abc':
      return { ...base, rows, summary: order(groupSum(rows, (r) => r.abc, total), ['A', 'B', 'C']) };
    case 'ven':
      return { ...base, rows, summary: order(groupSum(rows, (r) => r.ven || 'Chưa phân loại', total), ['V', 'E', 'N', 'Chưa phân loại']), unclassified: rows.filter((r) => !r.ven).length };
    case 'abc-ven': {
      // Nhóm I: AV, AE, AN, BV, CV · Nhóm II: BE, CE, BN · Nhóm III: CN (TT21 PL4)
      const grp = (r) => {
        const k = `${r.abc}${r.ven || '?'}`;
        if (['AV', 'AE', 'AN', 'BV', 'CV'].includes(k)) return 'I';
        if (['BE', 'CE', 'BN'].includes(k)) return 'II';
        if (k === 'CN') return 'III';
        return 'Chưa phân loại VEN';
      };
      const cells = groupSum(rows, (r) => `${r.abc}${r.ven || '?'}`, total);
      return { ...base, rows: rows.map((r) => ({ ...r, matrix: grp(r) })), cells, summary: order(groupSum(rows, grp, total), ['I', 'II', 'III', 'Chưa phân loại VEN']) };
    }
    case 'nhom-n': {
      const nRows = rows.filter((r) => r.ven === 'N');
      const nTotal = nRows.reduce((a, r) => a + r.value, 0);
      return { ...base, rows: nRows, n_total: round2(nTotal), summary: order(groupSum(nRows, (r) => r.abc, total), ['A', 'B', 'C']) };
    }
    case 'atc': {
      const lvl = Math.min(Math.max(Number(q.level) || 1, 1), 5);
      const len = [0, 1, 3, 4, 5, 7][lvl];
      const key = (r) => (r.atc_code ? String(r.atc_code).toUpperCase().slice(0, len) : 'Chưa có mã ATC');
      const summary = groupSum(rows, key, total)
        .map((g) => ({ ...g, name: ATC_L1[g.group?.[0]] || '' }))
        .sort((a, b) => b.value - a.value);
      return { ...base, rows, summary, antibiotic_items: rows.filter((r) => /^J01/i.test(r.atc_code || '')).length };
    }
    case 'noi-ngoai': {
      const summary = ['A', 'B', 'C'].map((c) => {
        const g = rows.filter((r) => r.abc === c);
        const noi = g.filter((r) => r.domestic);
        const vNoi = noi.reduce((a, r) => a + r.value, 0);
        const vAll = g.reduce((a, r) => a + r.value, 0);
        return {
          group: c, items: g.length, noi_items: noi.length, ngoai_items: g.length - noi.length,
          noi_item_pct: g.length ? round2((noi.length / g.length) * 100) : 0,
          noi_value: round2(vNoi), ngoai_value: round2(vAll - vNoi), noi_value_pct: vAll ? round2((vNoi / vAll) * 100) : 0,
        };
      });
      const noiAll = rows.filter((r) => r.domestic);
      const vNoiAll = noiAll.reduce((a, r) => a + r.value, 0);
      return { ...base, rows, summary, noi_item_pct: rows.length ? round2((noiAll.length / rows.length) * 100) : 0, noi_value_pct: total ? round2((vNoiAll / total) * 100) : 0 };
    }
    case 'chung-loai':
      return { ...base, rows, summary: groupSum(rows, (r) => r.group_code || 'Khác', total).sort((a, b) => b.value - a.value) };
    default:
      throw new ApiError('Loại phân tích không hợp lệ');
  }
}

/** So sánh ABC giữa hai kỳ T1 / T2 — giá trị từng hạng và thuốc tăng/giảm bậc (frmPTABCbyValue, frmPhanTich PL9). */
async function soSanh(db, cskcb, q) {
  const t1 = range({ from: q.t1from, to: q.t1to });
  const t2 = range({ from: q.t2from, to: q.t2to });
  const a = classifyAbc(await usage(db, cskcb, t1.from, t1.to, q.warehouse));
  const b = classifyAbc(await usage(db, cskcb, t2.from, t2.to, q.warehouse));
  const m1 = new Map(a.rows.map((r) => [r.code, r]));
  const m2 = new Map(b.rows.map((r) => [r.code, r]));
  const codes = new Set([...m1.keys(), ...m2.keys()]);
  const rank = { A: 1, B: 2, C: 3 };
  const rows = [...codes].map((c) => {
    const x = m1.get(c);
    const y = m2.get(c);
    const move = x && y ? (rank[y.abc] < rank[x.abc] ? 'tang_bac' : rank[y.abc] > rank[x.abc] ? 'giam_bac' : 'giu') : x ? 'chi_t1' : 'chi_t2';
    return { code: c, name: (y || x).name, ven: (y || x).ven, abc_t1: x?.abc ?? null, abc_t2: y?.abc ?? null, value_t1: x?.value ?? 0, value_t2: y?.value ?? 0, move, change: `${x?.abc ?? '-'} -> ${y?.abc ?? '-'}` };
  });
  const by = (key) => ['A', 'B', 'C'].map((c) => {
    const v1 = a.rows.filter((r) => r.abc === c).reduce((s, r) => s + r[key], 0);
    const v2 = b.rows.filter((r) => r.abc === c).reduce((s, r) => s + r[key], 0);
    return { group: c, t1: round2(v1), t2: round2(v2), change_pct: v1 ? round2(((v2 - v1) / v1) * 100) : null };
  });
  const sumMove = (mv) => {
    const g = rows.filter((r) => r.move === mv);
    return { items: g.length, value_t1: round2(g.reduce((s, r) => s + r.value_t1, 0)), value_t2: round2(g.reduce((s, r) => s + r.value_t2, 0)) };
  };
  return {
    t1, t2, total_t1: a.total, total_t2: b.total,
    total_change_pct: a.total ? round2(((b.total - a.total) / a.total) * 100) : null,
    by_value: by('value'),
    by_items: ['A', 'B', 'C'].map((c) => ({ group: c, t1: a.rows.filter((r) => r.abc === c).length, t2: b.rows.filter((r) => r.abc === c).length })),
    tang_bac: sumMove('tang_bac'), giam_bac: sumMove('giam_bac'),
    transitions: ['A -> B', 'A -> C', 'B -> A', 'B -> C', 'C -> A', 'C -> B'].map((t) => ({ change: t, items: rows.filter((r) => r.change === t).length })),
    rows: rows.sort((p, r) => r.value_t2 - p.value_t2),
  };
}

async function saveVen(db, cskcb, body) {
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) throw new ApiError('Chưa có thuốc để phân loại');
  let updated = 0;
  for (const it of items) {
    const v = it.ven == null || it.ven === '' ? null : String(it.ven).toUpperCase();
    if (v && !['V', 'E', 'N'].includes(v)) throw new ApiError(`VEN chỉ nhận V / E / N (${it.code})`);
    const sets = ['ven = $3'];
    const p = [cskcb, it.code, v];
    if (it.isGeneric != null) {
      p.push(!!it.isGeneric);
      sets.push(`is_generic = $${p.length}`);
    }
    if (it.inEssentialList != null) {
      p.push(!!it.inEssentialList);
      sets.push(`in_essential_list = $${p.length}`);
    }
    const r = await db.query(`UPDATE dm_thuoc SET ${sets.join(', ')}, updated_at = now() WHERE cskcb_code = $1 AND code = $2`, p);
    if (!r.rowCount) throw new ApiError(`Không có thuốc ${it.code} trong danh mục`, 404);
    updated++;
  }
  return { updated };
}

// ---------------- Chốt số liệu kho ----------------
/** Kho đã chốt số liệu đến ngày nào (kỳ đang chốt gần nhất). */
export async function closedThrough(db, cskcb, warehouse) {
  const { rows } = await db.query(
    `SELECT max(period_end)::text AS d FROM kho_chot WHERE cskcb_code = $1 AND warehouse_code = $2 AND status = 'chot'`,
    [cskcb, warehouse]
  );
  return rows[0]?.d || null;
}

/** Chặn ghi sổ / hủy ghi sổ chứng từ có ngày thuộc kỳ đã chốt. */
export async function assertOpenPeriod(db, cskcb, warehouses, date, what = 'phiếu') {
  for (const w of warehouses.filter(Boolean)) {
    const d = await closedThrough(db, cskcb, w);
    if (d && date && String(date).slice(0, 10) <= d) {
      throw new ApiError(`Kho ${w} đã chốt số liệu đến ${d.split('-').reverse().join('/')} — không ghi sổ/hủy ${what} ngày ${String(date).slice(0, 10).split('-').reverse().join('/')}`, 409);
    }
  }
}

async function listChot(db, cskcb, q) {
  const p = [cskcb];
  let w = 'cskcb_code = $1';
  if (q.warehouse) {
    p.push(q.warehouse);
    w += ` AND warehouse_code = $${p.length}`;
  }
  return (
    await db.query(
      `SELECT c.*, (SELECT count(*)::int FROM kho_chot_line l WHERE l.chot_id = c.id) AS line_count
         FROM kho_chot c WHERE ${w} ORDER BY period_end DESC, closed_at DESC LIMIT 200`,
      p
    )
  ).rows;
}

async function getChot(db, cskcb, q) {
  const c = await db.query('SELECT * FROM kho_chot WHERE id = $1 AND cskcb_code = $2', [q.id, cskcb]);
  if (!c.rowCount) throw new ApiError('Không tìm thấy kỳ chốt', 404);
  const l = await db.query('SELECT * FROM kho_chot_line WHERE chot_id = $1 ORDER BY medication_name, medication_code, lot_number', [q.id]);
  return { ...c.rows[0], lines: l.rows };
}

async function saveChot(db, cskcb, body, caller) {
  const wh = String(body.warehouseCode || '').trim();
  const end = day(body.periodEnd);
  if (!wh) throw new ApiError('Chọn kho cần chốt số liệu');
  if (!end) throw new ApiError('Chọn ngày chốt số liệu');
  const today = (await db.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
  if (end > today) throw new ApiError('Không chốt số liệu cho ngày trong tương lai');
  await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`chot:${cskcb}:${wh}`]);
  const last = await db.query(
    `SELECT id, period_end::text AS period_end FROM kho_chot WHERE cskcb_code = $1 AND warehouse_code = $2 AND status = 'chot' ORDER BY period_end DESC LIMIT 1`,
    [cskcb, wh]
  );
  const prev = last.rows[0];
  if (prev && end <= prev.period_end) {
    throw new ApiError(`Kho ${wh} đã chốt đến ${prev.period_end.split('-').reverse().join('/')} — chọn ngày chốt sau kỳ trước (hoặc mở lại kỳ trước)`, 409);
  }
  const start = prev ? (await db.query(`SELECT ($1::date + 1)::text AS d`, [prev.period_end])).rows[0].d : null;
  const ins = await db.query(
    `INSERT INTO kho_chot (cskcb_code, warehouse_code, period_start, period_end, note, closed_by) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [cskcb, wh, start, end, body.note || null, by(caller)]
  );
  const id = ins.rows[0].id;
  // Tồn đầu = tồn cuối kỳ chốt trước; nhập/xuất = phát sinh trong (kỳ trước, ngày chốt]; tồn cuối = đầu + nhập − xuất.
  await db.query(
    `INSERT INTO kho_chot_line (chot_id, medication_code, medication_name, unit, lot_number, expiry_date, qty_open, qty_in, qty_out, qty_close, unit_cost, value_close)
     WITH op AS (
       SELECT medication_code, lot_number, qty_close AS q FROM kho_chot_line WHERE chot_id = $5::uuid
     ), mv AS (
       SELECT medication_code, lot_number, sum(qty_in) AS qin, sum(qty_out) AS qout
         FROM stock_movement
        WHERE cskcb_code = $1 AND warehouse_code = $2 AND at < $3::date + 1 AND ($4::date IS NULL OR at >= $4::date)
        GROUP BY medication_code, lot_number
     ), k AS (
       SELECT medication_code, lot_number FROM op UNION SELECT medication_code, lot_number FROM mv
     )
     SELECT $6::uuid, k.medication_code, coalesce(d.name, il.medication_name), coalesce(d.unit, il.unit), k.lot_number, il.expiry_date,
            coalesce(op.q, 0), coalesce(mv.qin, 0), coalesce(mv.qout, 0),
            coalesce(op.q, 0) + coalesce(mv.qin, 0) - coalesce(mv.qout, 0),
            coalesce(nullif(il.unit_cost, 0), d.unit_cost, 0),
            round((coalesce(op.q, 0) + coalesce(mv.qin, 0) - coalesce(mv.qout, 0)) * coalesce(nullif(il.unit_cost, 0), d.unit_cost, 0), 2)
       FROM k
       LEFT JOIN op ON op.medication_code = k.medication_code AND op.lot_number = k.lot_number
       LEFT JOIN mv ON mv.medication_code = k.medication_code AND mv.lot_number = k.lot_number
       LEFT JOIN dm_thuoc d ON d.cskcb_code = $1 AND d.code = k.medication_code
       LEFT JOIN LATERAL (SELECT * FROM inventory_lot x WHERE x.cskcb_code = $1 AND x.warehouse_code = $2
                           AND x.medication_code = k.medication_code AND x.lot_number = k.lot_number LIMIT 1) il ON true
      WHERE coalesce(op.q, 0) <> 0 OR coalesce(mv.qin, 0) <> 0 OR coalesce(mv.qout, 0) <> 0`,
    [cskcb, wh, end, start, prev?.id ?? null, id]
  );
  const neg = await db.query('SELECT medication_code, lot_number, qty_close FROM kho_chot_line WHERE chot_id = $1 AND qty_close < 0 LIMIT 5', [id]);
  if (neg.rowCount) {
    throw new ApiError(`Tồn cuối kỳ âm (${neg.rows.map((r) => `${r.medication_code}/${r.lot_number}: ${Number(r.qty_close)}`).join(', ')}) — kiểm tra chứng từ trước khi chốt`, 409);
  }
  const tot = await db.query('UPDATE kho_chot SET total_value = (SELECT coalesce(sum(value_close), 0) FROM kho_chot_line WHERE chot_id = $1) WHERE id = $1 RETURNING total_value', [id]);
  return { id, period_start: start, period_end: end, total_value: Number(tot.rows[0].total_value) };
}

async function reopenChot(db, cskcb, body, caller) {
  const reason = String(body.reason || '').trim();
  if (!reason) throw new ApiError('Nhập lý do mở lại kỳ chốt');
  const c = await db.query('SELECT * FROM kho_chot WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [body.id, cskcb]);
  if (!c.rowCount) throw new ApiError('Không tìm thấy kỳ chốt', 404);
  const k = c.rows[0];
  if (k.status !== 'chot') throw new ApiError('Kỳ này đã được mở lại', 409);
  const later = await db.query(
    `SELECT 1 FROM kho_chot WHERE cskcb_code = $1 AND warehouse_code = $2 AND status = 'chot' AND period_end > $3 LIMIT 1`,
    [cskcb, k.warehouse_code, k.period_end]
  );
  if (later.rowCount) throw new ApiError('Chỉ mở lại được kỳ chốt gần nhất — mở lại các kỳ sau trước', 409);
  await db.query(`UPDATE kho_chot SET status = 'mo', reopened_by = $2, reopened_at = now(), reopen_reason = $3 WHERE id = $1`, [k.id, by(caller), reason]);
  return { ok: true };
}

// ---------------- ADR ----------------
const SEVERITY = new Set(['tu_vong', 'de_doa', 'nhap_vien', 'tan_tat', 'di_tat', 'khong_nt']);
const OUTCOME = new Set(['tu_vong_adr', 'tu_vong_khac', 'chua_hoi_phuc', 'dang_hoi_phuc', 'hoi_phuc_di_chung', 'hoi_phuc', 'khong_ro']);
const CAUSALITY = new Set(['chac_chan', 'co_kha_nang', 'co_the', 'khong_chac_chan', 'chua_phan_loai', 'khong_the']);

async function listAdr(db, cskcb, q) {
  const p = [cskcb];
  let w = 'cskcb_code = $1';
  if (q.from) {
    p.push(q.from);
    w += ` AND onset_date >= $${p.length}`;
  }
  if (q.to) {
    p.push(q.to);
    w += ` AND onset_date <= $${p.length}`;
  }
  return (await db.query(`SELECT * FROM adr_report WHERE ${w} ORDER BY onset_date DESC, report_code DESC LIMIT 1000`, p)).rows;
}

async function getAdr(db, cskcb, q) {
  const r = await db.query('SELECT * FROM adr_report WHERE id = $1 AND cskcb_code = $2', [q.id, cskcb]);
  if (!r.rowCount) throw new ApiError('Không tìm thấy báo cáo ADR', 404);
  return r.rows[0];
}

async function saveAdr(db, cskcb, body, caller) {
  const a = body.report || {};
  const name = String(a.patientName || '').trim();
  if (!name) throw new ApiError('Nhập họ tên người bệnh');
  const onset = day(a.onsetDate);
  if (!onset) throw new ApiError('Nhập ngày xuất hiện phản ứng');
  if (!String(a.description || '').trim()) throw new ApiError('Nhập mô tả biểu hiện ADR');
  const drugs = (Array.isArray(a.drugs) ? a.drugs : []).filter((d) => String(d.name || '').trim());
  if (!drugs.length) throw new ApiError('Nhập ít nhất một thuốc nghi ngờ gây ADR');
  for (const d of drugs) {
    if (d.startDate && d.endDate && day(d.startDate) > day(d.endDate)) throw new ApiError(`Thuốc ${d.name}: ngày bắt đầu sau ngày kết thúc`);
  }
  const severity = SEVERITY.has(a.severity) ? a.severity : 'khong_nt';
  const outcome = OUTCOME.has(a.outcome) ? a.outcome : 'khong_ro';
  const causality = a.causality ? (CAUSALITY.has(a.causality) ? a.causality : null) : null;
  if (a.causality && !causality) throw new ApiError('Đánh giá mối liên quan không hợp lệ');
  if (outcome === 'tu_vong_adr' && severity !== 'tu_vong') throw new ApiError('Kết quả "Tử vong do ADR" thì mức độ phải là "Tử vong"');
  const birth = day(a.birthDate);
  const age = a.age != null && a.age !== '' ? Math.round(n(a.age)) : birth ? Math.floor((Date.parse(onset) - Date.parse(birth)) / (365.25 * 864e5)) : null;
  if (age != null && (age < 0 || age > 130)) throw new ApiError('Tuổi không hợp lệ');
  const vals = [
    a.reportKind === 'bo_sung' ? 'bo_sung' : 'lan_dau', a.patientRef || null, name, birth, age,
    ['nam', 'nu', 'khac'].includes(a.gender) ? a.gender : null, a.weightKg ? n(a.weightKg) : null, a.occupation || null,
    onset, a.onsetAfter || null, String(a.description).trim(), a.relatedTests || null, a.history || null, a.handling || null,
    severity, outcome, causality, JSON.stringify(drugs), a.reporter || null, a.reporterTitle || null, a.reporterPhone || null,
  ];
  if (a.id) {
    const cur = await db.query('SELECT status FROM adr_report WHERE id = $1 AND cskcb_code = $2 FOR UPDATE', [a.id, cskcb]);
    if (!cur.rowCount) throw new ApiError('Không tìm thấy báo cáo ADR', 404);
    if (cur.rows[0].status === 'da_gui') throw new ApiError('Báo cáo đã gửi — lập báo cáo bổ sung thay vì sửa', 409);
    await db.query(
      `UPDATE adr_report SET report_kind=$3, patient_ref=$4, patient_name=$5, birth_date=$6, age=$7, gender=$8, weight_kg=$9, occupation=$10,
         onset_date=$11, onset_after=$12, description=$13, related_tests=$14, history=$15, handling=$16, severity=$17, outcome=$18,
         causality=$19, drugs=$20, reporter=$21, reporter_title=$22, reporter_phone=$23, updated_at=now()
       WHERE id = $1 AND cskcb_code = $2`,
      [a.id, cskcb, ...vals]
    );
    return { id: a.id };
  }
  await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`adr:${cskcb}`]);
  const y = onset.slice(0, 4);
  const seq = (
    await db.query(`SELECT coalesce(max(split_part(report_code, '-', 3)::int), 0) + 1 AS s FROM adr_report WHERE cskcb_code = $1 AND report_code LIKE $2`, [cskcb, `ADR-${y}-%`])
  ).rows[0].s;
  const code = `ADR-${y}-${String(seq).padStart(4, '0')}`;
  const r = await db.query(
    `INSERT INTO adr_report (cskcb_code, report_code, report_kind, patient_ref, patient_name, birth_date, age, gender, weight_kg, occupation,
       onset_date, onset_after, description, related_tests, history, handling, severity, outcome, causality, drugs, reporter, reporter_title, reporter_phone, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24) RETURNING id`,
    [cskcb, code, ...vals, by(caller)]
  );
  return { id: r.rows[0].id, report_code: code };
}

async function deleteAdr(db, cskcb, body) {
  const r = await db.query(`DELETE FROM adr_report WHERE id = $1 AND cskcb_code = $2 AND status = 'nhap' RETURNING id`, [body.id, cskcb]);
  if (!r.rowCount) throw new ApiError('Không xóa được (không tìm thấy hoặc báo cáo đã gửi)', 409);
  return { deleted: 1 };
}

async function sendAdr(db, cskcb, body, caller) {
  const r = await db.query(
    `UPDATE adr_report SET status = 'da_gui', sent_by = $3, sent_at = now() WHERE id = $1 AND cskcb_code = $2 AND status = 'nhap' RETURNING id`,
    [body.id, cskcb, by(caller)]
  );
  if (!r.rowCount) throw new ApiError('Báo cáo không ở trạng thái nháp', 409);
  return { ok: true };
}

/** Tổng kết ADR (rptTongKetADR): theo tháng, tuổi, giới, đường dùng, nhóm ATC, thuốc nghi ngờ nhiều nhất. */
async function tongKetAdr(db, cskcb, q) {
  const { from, to } = range(q);
  const rows = (await db.query('SELECT *, onset_date::text AS onset_text FROM adr_report WHERE cskcb_code = $1 AND onset_date BETWEEN $2 AND $3', [cskcb, from, to])).rows;
  const atcOf = new Map(
    (await db.query('SELECT code, lower(name) AS lname, atc_code FROM dm_thuoc WHERE cskcb_code = $1 AND atc_code IS NOT NULL', [cskcb])).rows.flatMap((r) => [[r.code, r.atc_code], [`name:${r.lname}`, r.atc_code]])
  );
  const count = (arr) => {
    const m = new Map();
    for (const k of arr) m.set(k, (m.get(k) || 0) + 1);
    const tot = arr.length;
    return [...m.entries()].map(([k, c]) => ({ group: k, count: c, pct: tot ? round2((c / tot) * 100) : 0 })).sort((a, b) => b.count - a.count);
  };
  const month = (s) => `${s.slice(5, 7)}/${s.slice(0, 4)}`;
  const ageGroup = (a) => (a == null ? 'Không rõ' : a < 1 ? '< 1 tuổi' : a < 18 ? '1 – < 18 tuổi' : a <= 60 ? '18 – 60 tuổi' : '> 60 tuổi');
  const drugs = rows.flatMap((r) => r.drugs || []);
  return {
    from, to, total: rows.length,
    by_month: count(rows.map((r) => month(r.onset_text))).sort((a, b) => a.group.split('/').reverse().join().localeCompare(b.group.split('/').reverse().join())),
    by_age: count(rows.map((r) => ageGroup(r.age))),
    by_gender: count(rows.map((r) => ({ nam: 'Nam', nu: 'Nữ' })[r.gender] || 'Không rõ')),
    by_route: count(drugs.map((d) => String(d.route || 'Không rõ').trim() || 'Không rõ')),
    by_atc: count(drugs.map((d) => {
      const atc = String(d.atc || atcOf.get(d.code) || atcOf.get(`name:${String(d.name || '').trim().toLowerCase()}`) || '').toUpperCase();
      return atc ? `${atc[0]} — ${ATC_L1[atc[0]] || ''}` : 'Chưa có mã ATC';
    })),
    by_severity: count(rows.map((r) => r.severity)),
    top_drugs: count(drugs.map((d) => String(d.name).trim())).slice(0, 10),
  };
}

// ---------------- Thống kê ----------------
/** Thống kê sổ nhập hàng (frmDuoc_ThongKeSoNhapHang): phiếu nhập NCC đã ghi sổ trong kỳ, theo NCC / thuốc. */
async function nhapHang(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.supplier) {
    p.push(`%${String(q.supplier).toLowerCase()}%`);
    w += ` AND lower(coalesce(v.supplier_name, v.supplier_code, '')) LIKE $${p.length}`;
  }
  if (q.warehouse) {
    p.push(q.warehouse);
    w += ` AND v.warehouse_code = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT v.doc_number, v.doc_date::text AS doc_date, v.invoice_no, v.invoice_date::text AS invoice_date, v.warehouse_code,
            coalesce(v.supplier_name, v.supplier_code) AS supplier, l.medication_code, coalesce(l.medication_name, d.name) AS medication_name,
            l.unit, l.lot_number, l.expiry_date::text AS expiry_date, l.qty::float8 AS qty, l.unit_cost::float8 AS unit_cost, l.vat_pct::float8 AS vat_pct,
            round(l.qty * l.unit_cost * (1 - l.discount_pct / 100) * (1 + l.vat_pct / 100), 2)::float8 AS amount
       FROM stock_voucher v JOIN stock_voucher_line l ON l.voucher_id = v.id
       LEFT JOIN dm_thuoc d ON d.cskcb_code = v.cskcb_code AND d.code = l.medication_code
      WHERE v.cskcb_code = $1 AND v.voucher_type = 'NHAP_NCC' AND v.status = 'ghi_so' AND v.doc_date BETWEEN $2 AND $3${w}
      ORDER BY v.doc_date, v.doc_number, l.line_no`,
    p
  );
  const total = round2(rows.reduce((a, r) => a + r.amount, 0));
  const bySupplier = new Map();
  for (const r of rows) bySupplier.set(r.supplier || '(không rõ)', round2((bySupplier.get(r.supplier || '(không rõ)') || 0) + r.amount));
  return { from, to, total, rows, by_supplier: [...bySupplier.entries()].map(([supplier, amount]) => ({ supplier, amount })).sort((a, b) => b.amount - a.amount) };
}

/** Xuất vật tư tiêu hao từ tủ trực (frmLab_DS_XuatVTTH_TuTruc): phiếu xuất hao phí đã ghi sổ, theo khoa / vật tư. */
async function xuatVtth(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.department) {
    p.push(q.department);
    w += ` AND v.department_code = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT v.doc_number, v.doc_date::text AS doc_date, v.warehouse_code, v.department_code, v.reason,
            l.medication_code, coalesce(l.medication_name, d.name) AS medication_name, coalesce(d.kind, 'vtyt') AS kind, l.unit, l.qty::float8 AS qty,
            round(l.qty * coalesce(nullif(d.unit_cost, 0), l.unit_cost), 2)::float8 AS amount
       FROM stock_voucher v JOIN stock_voucher_line l ON l.voucher_id = v.id
       LEFT JOIN dm_thuoc d ON d.cskcb_code = v.cskcb_code AND d.code = l.medication_code
      WHERE v.cskcb_code = $1 AND v.voucher_type = 'XUAT_HAO_PHI' AND v.status = 'ghi_so' AND v.doc_date BETWEEN $2 AND $3${w}
        AND coalesce(d.kind, 'vtyt') IN ('vtyt', 'hoa_chat')
      ORDER BY v.doc_date, v.doc_number`,
    p
  );
  return { from, to, total: round2(rows.reduce((a, r) => a + r.amount, 0)), rows };
}

export const handleDuocLs = makeRouter('/dls/', {
  get: {
    '/dls/phan-tich': phanTich,
    '/dls/so-sanh': soSanh,
    '/dls/chot': listChot,
    '/dls/chot/get': getChot,
    '/dls/adr': listAdr,
    '/dls/adr/get': getAdr,
    '/dls/adr/tong-ket': tongKetAdr,
    '/dls/nhap-hang': nhapHang,
    '/dls/xuat-vtth': xuatVtth,
  },
  tx: {
    '/dls/ven/save': saveVen,
    '/dls/chot/save': saveChot,
    '/dls/chot/mo': reopenChot,
    '/dls/adr/save': saveAdr,
    '/dls/adr/xoa': deleteAdr,
    '/dls/adr/gui': sendAdr,
  },
});
