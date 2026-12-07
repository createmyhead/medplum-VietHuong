/**
 * Đợt 6 — báo cáo dược trên dữ liệu HIS mới (/bc/*), chỉ đọc CSDL core, giới hạn theo cơ sở:
 *   /bc/ton-kha-dung      frmDuoc_XemTonTreo        tồn cuối, tồn treo (đang giữ cho toa chưa cấp phát), tồn khả dụng
 *   /bc/ton-toi-thieu     frmBaoCao_TonToiThieu     tồn so với hạn mức tồn tối thiểu của danh mục thuốc
 *   /bc/lai-suat          frmDuoc_BaoCaoLaiSuat     tiền bán – tiền mua theo lô đã xuất (cấp phát toa / bán lẻ, trừ hoàn)
 *   /bc/nxt-tong-hop      frmBaoCao_NXT_TH_DuyetBV01 nhập – xuất – tồn tổng hợp theo kho (lọc kho duyệt BV01), SL + giá trị
 *   /bc/toa-khong-cap-phat frmDuoc_ThongKeToaDuyetKhongCapPhat  toa đã duyệt (giữ kho) nhưng bị hủy / còn treo chưa cấp phát
 * Đợt 8:
 *   /bc/nxt-chi-tiet      frmBaoCao_NXT_CT          nhập – xuất – tồn chi tiết theo kho / thuốc / lô (hạn dùng)
 *   /bc/han-dung          frm_Baocao_DateEnd        lô còn tồn sắp hết hạn / đã hết hạn
 *   /bc/xuat-thuoc        frmDuoc_BangKeChiTietThuoc (loai=toa, từng dòng xuất cho toa), frmDuoc_BangKeThuocXB / frmTKeBanThuoc
 *                         (loai=ban-le, tổng theo thuốc), frmDuoc_BCThuocKhangSinh (loai=khang-sinh, ATC J01* / nhóm kháng sinh)
 *   /bc/phieu-kho         frmTHBangKeNhapXuatThuoc  bảng kê dòng phiếu kho đã ghi sổ theo loại phiếu; frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong
 *                         (loai=XUAT_HAO_PHI, gom theo khoa phòng)
 */
import { ApiError, day, makeRouter, round2 } from './route-util.mjs';

const SALE_OUT = ['CAP_PHAT_TOA', 'BAN_LE'];
const SALE_BACK = ['HOAN_THUOC'];

function range(q) {
  const from = day(q.from);
  const to = day(q.to);
  if (!from || !to) throw new ApiError('Chọn từ ngày – đến ngày');
  if (from > to) throw new ApiError('Từ ngày phải trước đến ngày');
  return { from, to };
}

const like = (v) => `%${String(v).trim().toLowerCase()}%`;

/** Tồn theo kho + thuốc (inventory_lot) kèm tồn treo (stock_reserve held). */
async function tonTheoKho(db, cskcb, q) {
  const p = [cskcb];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND t.warehouse_code = $${p.length}`;
  }
  if (q.q) {
    p.push(like(q.q));
    w += ` AND (lower(t.medication_code) LIKE $${p.length} OR lower(coalesce(d.name, t.name, '')) LIKE $${p.length} OR lower(coalesce(d.active_ingredient, '')) LIKE $${p.length})`;
  }
  const { rows } = await db.query(
    `WITH ton AS (
       SELECT warehouse_code, medication_code, max(medication_name) AS name, max(unit) AS unit, sum(qty_on_hand) AS ton
         FROM inventory_lot WHERE cskcb_code = $1 GROUP BY warehouse_code, medication_code),
     treo AS (
       SELECT warehouse_code, medication_code, sum(qty) AS treo, count(DISTINCT ref_fhir) AS so_toa
         FROM stock_reserve WHERE cskcb_code = $1 AND status = 'held' GROUP BY warehouse_code, medication_code),
     t AS (
       SELECT coalesce(ton.warehouse_code, treo.warehouse_code) AS warehouse_code,
              coalesce(ton.medication_code, treo.medication_code) AS medication_code,
              ton.name, ton.unit, coalesce(ton.ton, 0) AS ton, coalesce(treo.treo, 0) AS treo, coalesce(treo.so_toa, 0) AS so_toa
         FROM ton FULL JOIN treo ON treo.warehouse_code = ton.warehouse_code AND treo.medication_code = ton.medication_code)
     SELECT t.warehouse_code, coalesce(k.name, wh.name, t.warehouse_code) AS warehouse_name,
            t.medication_code, coalesce(d.name, t.name, t.medication_code) AS name, coalesce(d.unit, t.unit) AS unit,
            d.active_ingredient, d.content, d.route_code, d.group_code, d.category_code, d.kind,
            coalesce(d.min_qty, 0)::float8 AS min_qty,
            t.ton::float8 AS ton, t.treo::float8 AS treo, (t.ton - t.treo)::float8 AS kha_dung, t.so_toa::int AS so_toa
       FROM t
       LEFT JOIN dm_thuoc d ON d.cskcb_code = $1 AND d.code = t.medication_code
       LEFT JOIN dm_kho k ON k.cskcb_code = $1 AND k.code = t.warehouse_code
       LEFT JOIN warehouse wh ON wh.cskcb_code = $1 AND wh.code = t.warehouse_code
      WHERE true${w}
      ORDER BY 2, 4`,
    p
  );
  return rows;
}

async function tonKhaDung(db, cskcb, q) {
  let rows = await tonTheoKho(db, cskcb, q);
  if (q.chi_treo === '1') rows = rows.filter((r) => r.treo > 0);
  return {
    rows,
    tong: { ton: round2(rows.reduce((a, r) => a + r.ton, 0)), treo: round2(rows.reduce((a, r) => a + r.treo, 0)), am: rows.filter((r) => r.kha_dung < 0).length },
  };
}

async function tonToiThieu(db, cskcb, q) {
  const all = await tonTheoKho(db, cskcb, q);
  // Thuốc có hạn mức nhưng chưa từng nhập kho nào vẫn phải hiện (tồn = 0).
  const p = [cskcb];
  let w = '';
  if (q.q) {
    p.push(like(q.q));
    w = ` AND (lower(code) LIKE $2 OR lower(name) LIKE $2)`;
  }
  const seen = new Set(all.map((r) => r.medication_code));
  const { rows: chua } = await db.query(
    `SELECT code AS medication_code, name, unit, active_ingredient, content, route_code, group_code, category_code, kind, min_qty::float8 AS min_qty
       FROM dm_thuoc WHERE cskcb_code = $1 AND NOT hidden AND min_qty > 0${w}`,
    p
  );
  const extra = q.kho
    ? []
    : chua.filter((d) => !seen.has(d.medication_code)).map((d) => ({ ...d, warehouse_code: '', warehouse_name: '(chưa có tồn)', ton: 0, treo: 0, kha_dung: 0, so_toa: 0 }));
  let rows = [...all, ...extra].filter((r) => r.min_qty > 0).map((r) => ({ ...r, chenh_lech: round2(r.kha_dung - r.min_qty) }));
  if (q.duoi !== '0') rows = rows.filter((r) => r.chenh_lech < 0);
  rows.sort((a, b) => a.chenh_lech - b.chenh_lech || a.name.localeCompare(b.name));
  return { rows, so_duoi: rows.filter((r) => r.chenh_lech < 0).length };
}

/** Lãi suất: mỗi dòng xuất bán theo lô → giá bán lô (thiếu thì giá bán DM) và giá mua lô (thiếu thì giá mua DM). */
async function laiSuat(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to, SALE_OUT, SALE_BACK];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND m.warehouse_code = $${p.length}`;
  }
  const { rows: raw } = await db.query(
    `SELECT to_char(m.at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM') AS thang, m.medication_code,
            coalesce(d.name, l.medication_name, m.medication_code) AS name, coalesce(d.unit, l.unit) AS unit,
            d.group_code, d.category_code,
            sum(CASE WHEN m.doc_type = ANY($4) THEN m.qty_out ELSE -m.qty_in END)::float8 AS qty,
            sum((CASE WHEN m.doc_type = ANY($4) THEN m.qty_out ELSE -m.qty_in END)
                * coalesce(nullif(l.sell_price, 0), d.sell_price, 0))::float8 AS ban,
            sum((CASE WHEN m.doc_type = ANY($4) THEN m.qty_out ELSE -m.qty_in END)
                * coalesce(nullif(l.unit_cost, 0), d.unit_cost * (1 + d.vat_pct / 100), 0))::float8 AS mua,
            bool_or(coalesce(l.unit_cost, 0) = 0 AND coalesce(d.unit_cost, 0) = 0) AS thieu_gia_mua
       FROM stock_movement m
       LEFT JOIN inventory_lot l ON l.cskcb_code = m.cskcb_code AND l.warehouse_code = m.warehouse_code
                                AND l.medication_code = m.medication_code AND l.lot_number = m.lot_number
       LEFT JOIN dm_thuoc d ON d.cskcb_code = m.cskcb_code AND d.code = m.medication_code
      WHERE m.cskcb_code = $1 AND m.at >= ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
        AND m.at < (($3::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
        AND (m.doc_type = ANY($4) OR m.doc_type = ANY($5))${w}
      GROUP BY 1, 2, 3, 4, 5, 6
      ORDER BY 1, 3`,
    p
  );
  const rows = raw
    .filter((r) => r.qty !== 0)
    .map((r) => {
      const ban = round2(r.ban);
      const mua = round2(r.mua);
      return { ...r, ban, mua, lai: round2(ban - mua), ty_le: ban ? round2(((ban - mua) / ban) * 100) : null };
    });
  const theoThang = new Map();
  for (const r of rows) {
    const t = theoThang.get(r.thang) || { thang: r.thang, ban: 0, mua: 0, lai: 0 };
    t.ban = round2(t.ban + r.ban);
    t.mua = round2(t.mua + r.mua);
    t.lai = round2(t.lai + r.lai);
    theoThang.set(r.thang, t);
  }
  const ban = round2(rows.reduce((a, r) => a + r.ban, 0));
  const mua = round2(rows.reduce((a, r) => a + r.mua, 0));
  return { from, to, rows, theo_thang: [...theoThang.values()], tong: { ban, mua, lai: round2(ban - mua), ty_le: ban ? round2(((ban - mua) / ban) * 100) : null } };
}

const NHAP = { NHAP_NCC: 'nhap_ncc', CHUYEN_KHO_IN: 'nhan_ck' };
const XUAT = { CAP_PHAT_TOA: 'xuat_toa', BAN_LE: 'xuat_toa', CHUYEN_KHO_OUT: 'xuat_ck', CHUYEN_KHO: 'xuat_ck' };

/** NXT tổng hợp: đầu kỳ = phát sinh trước kỳ; giá trị theo giá BHYT (BV01) hoặc giá mua. */
async function nxtTongHop(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND m.warehouse_code = $${p.length}`;
  } else if (q.bv01 === '1') {
    w += ` AND m.warehouse_code IN (SELECT code FROM dm_kho WHERE cskcb_code = $1 AND duyet_bv01)`;
  }
  const { rows: mv } = await db.query(
    `SELECT m.warehouse_code, m.medication_code, m.doc_type,
            sum(CASE WHEN m.at < ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') THEN m.qty_in - m.qty_out ELSE 0 END)::float8 AS dau,
            sum(CASE WHEN m.at >= ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') THEN m.qty_in ELSE 0 END)::float8 AS vao,
            sum(CASE WHEN m.at >= ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') THEN m.qty_out ELSE 0 END)::float8 AS ra
       FROM stock_movement m
      WHERE m.cskcb_code = $1 AND m.at < (($3::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')${w}
      GROUP BY 1, 2, 3`,
    p
  );
  const map = new Map();
  for (const r of mv) {
    const k = `${r.warehouse_code}|${r.medication_code}`;
    const o =
      map.get(k) ||
      { warehouse_code: r.warehouse_code, medication_code: r.medication_code, dau_ky: 0, nhap_ncc: 0, nhan_ck: 0, nhap_khac: 0, xuat_toa: 0, xuat_ck: 0, xuat_khac: 0 };
    o.dau_ky += r.dau;
    o[NHAP[r.doc_type] || 'nhap_khac'] += r.vao;
    o[XUAT[r.doc_type] || 'xuat_khac'] += r.ra;
    map.set(k, o);
  }
  const codes = [...new Set([...map.values()].map((o) => o.medication_code))];
  const { rows: dm } = await db.query(
    `SELECT code, name, unit, group_code, category_code, bid_code, bhyt_price::float8 AS bhyt_price,
            (unit_cost * (1 + vat_pct / 100))::float8 AS gia_mua, sell_price::float8 AS sell_price
       FROM dm_thuoc WHERE cskcb_code = $1 AND code = ANY($2)`,
    [cskcb, codes]
  );
  const dmBy = new Map(dm.map((d) => [d.code, d]));
  const { rows: khos } = await db.query(
    `SELECT code, name, duyet_bv01 FROM dm_kho WHERE cskcb_code = $1 UNION ALL
     SELECT code, name, false FROM warehouse WHERE cskcb_code = $1 AND code NOT IN (SELECT code FROM dm_kho WHERE cskcb_code = $1)`,
    [cskcb]
  );
  const khoBy = new Map(khos.map((k) => [k.code, k]));
  const giaTheo = q.gia === 'mua' ? 'mua' : 'bhyt';
  const rows = [...map.values()]
    .map((o) => {
      const d = dmBy.get(o.medication_code) || {};
      const gia = round2(giaTheo === 'mua' ? d.gia_mua || 0 : d.bhyt_price || d.sell_price || 0);
      const nhap = o.nhap_ncc + o.nhan_ck + o.nhap_khac;
      const xuat = o.xuat_toa + o.xuat_ck + o.xuat_khac;
      const cuoi = o.dau_ky + nhap - xuat;
      return {
        ...o,
        warehouse_name: khoBy.get(o.warehouse_code)?.name || o.warehouse_code,
        name: d.name || o.medication_code,
        unit: d.unit || null,
        group_code: d.group_code || null,
        category_code: d.category_code || null,
        bid_code: d.bid_code || null,
        don_gia: gia,
        nhap,
        xuat,
        cuoi_ky: round2(cuoi),
        tt_dau_ky: round2(o.dau_ky * gia),
        tt_nhap: round2(nhap * gia),
        tt_xuat: round2(xuat * gia),
        tt_cuoi_ky: round2(cuoi * gia),
      };
    })
    .filter((r) => r.dau_ky || r.nhap || r.xuat)
    .sort((a, b) => a.warehouse_name.localeCompare(b.warehouse_name) || a.name.localeCompare(b.name));
  const sum = (k) => round2(rows.reduce((a, r) => a + r[k], 0));
  return { from, to, gia: giaTheo, rows, tong: { tt_dau_ky: sum('tt_dau_ky'), tt_nhap: sum('tt_nhap'), tt_xuat: sum('tt_xuat'), tt_cuoi_ky: sum('tt_cuoi_ky') } };
}

/** Toa đã duyệt (đã giữ kho) nhưng không cấp phát: bị hủy (released) hoặc còn treo quá N ngày (held). */
async function toaKhongCapPhat(db, cskcb, q) {
  const { from, to } = range(q);
  const loai = q.loai === 'treo' ? 'treo' : q.loai === 'tat-ca' ? 'tat-ca' : 'huy';
  const p = [cskcb, from, to];
  let w = '';
  if (loai === 'huy') w += ` AND r.status = 'released'`;
  else if (loai === 'treo') w += ` AND r.status = 'held'`;
  else w += ` AND r.status IN ('released', 'held')`;
  if (q.kho) {
    p.push(q.kho);
    w += ` AND r.warehouse_code = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT r.id::text, r.ref_fhir, r.warehouse_code, r.medication_code, coalesce(d.name, r.medication_code) AS name, d.unit,
            r.qty::float8 AS qty, coalesce(nullif(d.sell_price, 0), d.bhyt_price, 0)::float8 AS don_gia,
            round(r.qty * coalesce(nullif(d.sell_price, 0), d.bhyt_price, 0), 2)::float8 AS thanh_tien,
            r.status, r.created_at, r.updated_at, r.release_reason, r.released_by,
            (EXTRACT(EPOCH FROM (now() - r.created_at)) / 86400)::int AS so_ngay
       FROM stock_reserve r
       LEFT JOIN dm_thuoc d ON d.cskcb_code = r.cskcb_code AND d.code = r.medication_code
      WHERE r.cskcb_code = $1 AND r.created_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
        AND r.created_at < (($3::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')${w}
      ORDER BY r.created_at`,
    p
  );
  const toa = new Set(rows.map((r) => r.ref_fhir).filter(Boolean));
  return { from, to, loai, rows, so_toa: toa.size, tong: round2(rows.reduce((a, r) => a + r.thanh_tien, 0)) };
}

const VN_FROM = `($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')`;
const VN_TO = `(($3::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')`;

/** NXT chi tiết theo lô: đầu kỳ, nhập, xuất trong kỳ, cuối kỳ; kèm hạn dùng lô, giá mua lô. */
async function nxtChiTiet(db, cskcb, q) {
  const { from, to } = range(q);
  const p = [cskcb, from, to];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND m.warehouse_code = $${p.length}`;
  }
  if (q.q) {
    p.push(like(q.q));
    w += ` AND (lower(m.medication_code) LIKE $${p.length} OR lower(coalesce(d.name, '')) LIKE $${p.length})`;
  }
  const { rows } = await db.query(
    `SELECT m.warehouse_code, coalesce(k.name, m.warehouse_code) AS warehouse_name, m.medication_code,
            coalesce(d.name, max(l.medication_name), m.medication_code) AS name, coalesce(d.unit, max(l.unit)) AS unit,
            m.lot_number, max(l.expiry_date)::text AS expiry_date, coalesce(max(l.unit_cost), 0)::float8 AS gia_mua,
            sum(CASE WHEN m.at < ${VN_FROM} THEN m.qty_in - m.qty_out ELSE 0 END)::float8 AS dau_ky,
            sum(CASE WHEN m.at >= ${VN_FROM} THEN m.qty_in ELSE 0 END)::float8 AS nhap,
            sum(CASE WHEN m.at >= ${VN_FROM} THEN m.qty_out ELSE 0 END)::float8 AS xuat
       FROM stock_movement m
       LEFT JOIN inventory_lot l ON l.cskcb_code = m.cskcb_code AND l.warehouse_code = m.warehouse_code
                                AND l.medication_code = m.medication_code AND l.lot_number = m.lot_number
       LEFT JOIN dm_thuoc d ON d.cskcb_code = m.cskcb_code AND d.code = m.medication_code
       LEFT JOIN dm_kho k ON k.cskcb_code = m.cskcb_code AND k.code = m.warehouse_code
      WHERE m.cskcb_code = $1 AND m.at < ${VN_TO}${w}
      GROUP BY m.warehouse_code, k.name, m.medication_code, d.name, d.unit, m.lot_number
      ORDER BY 2, 4, 7`,
    p
  );
  const out = rows
    .map((r) => {
      const cuoi = round2(r.dau_ky + r.nhap - r.xuat);
      return { ...r, dau_ky: round2(r.dau_ky), nhap: round2(r.nhap), xuat: round2(r.xuat), cuoi_ky: cuoi, tt_cuoi_ky: round2(cuoi * r.gia_mua) };
    })
    .filter((r) => r.dau_ky || r.nhap || r.xuat || r.cuoi_ky);
  return { from, to, rows: out, tong: { tt_cuoi_ky: round2(out.reduce((a, r) => a + r.tt_cuoi_ky, 0)) } };
}

/** Lô còn tồn, hạn dùng trong N ngày tới (mặc định 90) hoặc đã hết hạn. */
async function hanDung(db, cskcb, q) {
  const soNgay = Math.min(Math.max(parseInt(q.so_ngay ?? '90', 10) || 0, 0), 3650);
  const p = [cskcb, soNgay];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND l.warehouse_code = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT l.warehouse_code, coalesce(k.name, l.warehouse_code) AS warehouse_name, l.medication_code,
            coalesce(d.name, l.medication_name, l.medication_code) AS name, coalesce(d.unit, l.unit) AS unit,
            l.lot_number, l.expiry_date::text AS expiry_date, l.qty_on_hand::float8 AS ton, l.unit_cost::float8 AS gia_mua,
            round(l.qty_on_hand * l.unit_cost, 2)::float8 AS thanh_tien,
            (l.expiry_date - (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)::int AS con_ngay
       FROM inventory_lot l
       LEFT JOIN dm_thuoc d ON d.cskcb_code = l.cskcb_code AND d.code = l.medication_code
       LEFT JOIN dm_kho k ON k.cskcb_code = l.cskcb_code AND k.code = l.warehouse_code
      WHERE l.cskcb_code = $1 AND l.qty_on_hand > 0 AND l.expiry_date IS NOT NULL
        AND l.expiry_date <= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + $2::int${w}
      ORDER BY l.expiry_date, 4`,
    p
  );
  return { so_ngay: soNgay, rows, het_han: rows.filter((r) => r.con_ngay < 0).length, tong: round2(rows.reduce((a, r) => a + r.thanh_tien, 0)) };
}

const KS_WHERE = `(upper(coalesce(d.atc_code, '')) LIKE 'J01%' OR lower(coalesce(d.group_code, '') || ' ' || coalesce(d.category_code, '')) ~ 'kh[aá]ng ?sinh|ksđb|j01')`;

/** Thuốc xuất: toa (chi tiết từng dòng, ref toa), bán lẻ (tổng theo thuốc), kháng sinh (tổng theo thuốc, ATC J01). */
async function xuatThuoc(db, cskcb, q) {
  const { from, to } = range(q);
  const loai = ['toa', 'ban-le', 'khang-sinh'].includes(q.loai) ? q.loai : 'toa';
  const p = [cskcb, from, to];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND m.warehouse_code = $${p.length}`;
  }
  if (loai === 'toa') w += ` AND m.ref_fhir LIKE 'MedicationRequest/%'`;
  else if (loai === 'ban-le') w += ` AND m.ref_fhir = 'RetailSale'`;
  else w += ` AND ${KS_WHERE}`;
  const base = `FROM stock_movement m
       LEFT JOIN inventory_lot l ON l.cskcb_code = m.cskcb_code AND l.warehouse_code = m.warehouse_code
                                AND l.medication_code = m.medication_code AND l.lot_number = m.lot_number
       LEFT JOIN dm_thuoc d ON d.cskcb_code = m.cskcb_code AND d.code = m.medication_code
      WHERE m.cskcb_code = $1 AND m.at >= ${VN_FROM} AND m.at < ${VN_TO}
        AND (m.doc_type = ANY($${p.length + 1}) OR m.doc_type = ANY($${p.length + 2}))${w}`;
  p.push(SALE_OUT, SALE_BACK);
  const sl = `(CASE WHEN m.doc_type = ANY($${p.length - 1}) THEN m.qty_out ELSE -m.qty_in END)`;
  const gia = `coalesce(nullif(l.sell_price, 0), d.sell_price, 0)`;
  if (loai === 'toa') {
    const { rows } = await db.query(
      `SELECT m.at, m.doc_number, m.ref_fhir, m.warehouse_code, m.medication_code, coalesce(d.name, l.medication_name, m.medication_code) AS name,
              coalesce(d.unit, l.unit) AS unit, m.lot_number, ${sl}::float8 AS qty, ${gia}::float8 AS don_gia, round(${sl} * ${gia}, 2)::float8 AS thanh_tien
         ${base} ORDER BY m.at`,
      p
    );
    return { from, to, loai, rows, tong: round2(rows.reduce((a, r) => a + r.thanh_tien, 0)) };
  }
  const { rows } = await db.query(
    `SELECT m.medication_code, coalesce(d.name, max(l.medication_name), m.medication_code) AS name, coalesce(d.unit, max(l.unit)) AS unit,
            d.atc_code, d.active_ingredient, sum(${sl})::float8 AS qty, round(sum(${sl} * ${gia}), 2)::float8 AS thanh_tien,
            count(DISTINCT m.ref_fhir) FILTER (WHERE m.ref_fhir LIKE 'MedicationRequest/%')::int AS so_toa
       ${base}
      GROUP BY m.medication_code, d.name, d.unit, d.atc_code, d.active_ingredient
      ORDER BY thanh_tien DESC`,
    p
  );
  const out = rows.filter((r) => r.qty !== 0);
  return { from, to, loai, rows: out, tong: round2(out.reduce((a, r) => a + r.thanh_tien, 0)) };
}

const VOUCHER_TYPES = ['NHAP_NCC', 'HOAN_TRA_NCC', 'CHUYEN_KHO', 'HOAN_TRA_KHO', 'XUAT_HAO_PHI', 'XUAT_NOI_BO', 'XUAT_HUY', 'KIEM_KE'];

/** Bảng kê dòng phiếu kho đã ghi sổ theo loại phiếu; XUAT_HAO_PHI kèm tổng theo khoa phòng. */
async function phieuKho(db, cskcb, q) {
  const { from, to } = range(q);
  const loai = VOUCHER_TYPES.includes(q.loai) ? q.loai : 'NHAP_NCC';
  const p = [cskcb, from, to, loai];
  let w = '';
  if (q.kho) {
    p.push(q.kho);
    w += ` AND v.warehouse_code = $${p.length}`;
  }
  if (q.khoa) {
    p.push(q.khoa);
    w += ` AND v.department_code = $${p.length}`;
  }
  const { rows } = await db.query(
    `SELECT v.doc_number, v.doc_date::text AS doc_date, v.warehouse_code, v.to_warehouse, v.department_code,
            coalesce(v.supplier_name, v.supplier_code) AS supplier, v.invoice_no, v.reason,
            l.medication_code, coalesce(l.medication_name, d.name, l.medication_code) AS name, coalesce(l.unit, d.unit) AS unit,
            l.lot_number, l.expiry_date::text AS expiry_date, l.qty::float8 AS qty,
            coalesce(nullif(l.unit_cost, 0), d.unit_cost, 0)::float8 AS don_gia,
            round(l.qty * coalesce(nullif(l.unit_cost, 0), d.unit_cost, 0) * (1 - l.discount_pct / 100) * (1 + l.vat_pct / 100), 2)::float8 AS thanh_tien
       FROM stock_voucher v JOIN stock_voucher_line l ON l.voucher_id = v.id
       LEFT JOIN dm_thuoc d ON d.cskcb_code = v.cskcb_code AND d.code = l.medication_code
      WHERE v.cskcb_code = $1 AND v.status = 'ghi_so' AND v.doc_date BETWEEN $2 AND $3 AND v.voucher_type = $4${w}
      ORDER BY v.doc_date, v.doc_number, l.line_no`,
    p
  );
  const khoa = new Map();
  for (const r of rows) {
    const k = r.department_code || '(không rõ khoa)';
    const o = khoa.get(k) || { department_code: k, so_dong: 0, thanh_tien: 0 };
    o.so_dong++;
    o.thanh_tien = round2(o.thanh_tien + r.thanh_tien);
    khoa.set(k, o);
  }
  return { from, to, loai, rows, theo_khoa: [...khoa.values()].sort((a, b) => b.thanh_tien - a.thanh_tien), tong: round2(rows.reduce((a, r) => a + r.thanh_tien, 0)) };
}

export const handleBaoCao = makeRouter('/bc/', {
  get: {
    '/bc/ton-kha-dung': tonKhaDung,
    '/bc/ton-toi-thieu': tonToiThieu,
    '/bc/lai-suat': laiSuat,
    '/bc/nxt-tong-hop': nxtTongHop,
    '/bc/toa-khong-cap-phat': toaKhongCapPhat,
    '/bc/nxt-chi-tiet': nxtChiTiet,
    '/bc/han-dung': hanDung,
    '/bc/xuat-thuoc': xuatThuoc,
    '/bc/phieu-kho': phieuKho,
  },
});
