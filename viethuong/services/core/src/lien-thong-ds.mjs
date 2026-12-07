/**
 * Đợt 9f — danh sách chứng từ liên thông Dược QG / Đơn thuốc QG kèm trạng thái gửi (đọc sync_queue, mới nhất theo mã):
 *   GET /ltqg/phieu?loai=nhap|xuat|ban-le&from&to[&tt=chua-gui|da-gui|loi]
 *        nhap   phiếu nhập NCC đã ghi sổ (frmDuocQG_LTDuocQG_PhieuNhap)
 *        xuat   phiếu xuất trả NCC / hủy / hao phí / nội bộ đã ghi sổ (frmDuocQG_LTDuocQG_PhieuXuat)
 *        ban-le hóa đơn bán lẻ — chứng từ xuất kho ref RetailSale (frmDuocQG_LTDuocQG_ToaThuocBanLe)
 *        don-thuoc  phiếu cấp phát theo đơn khám bệnh (ref MedicationRequest/*; frmDuocQG_LTDuocQG_DonThuocPK)
 *      mỗi phiếu kèm dòng thuốc (mã, tên, lô, hạn dùng, SL, đơn giá) để HIS dựng payload gửi.
 *   GET /ltqg/trang-thai?channel=don-thuoc-qg|duoc-qg&refIds=a,b — trạng thái gửi mới nhất theo mã chứng từ
 *        (đơn thuốc khám bệnh — danh sách toa lấy ở Medplum).
 * Chỉ đọc; việc gửi vẫn qua /sync/enqueue (gửi thật chỉ khi bật cổng — mặc định chạy thử).
 */
import { ApiError, makeRouter, round2 } from './route-util.mjs';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const kyOf = (q) => {
  if (!DAY.test(q.from || '') || !DAY.test(q.to || '')) throw new ApiError('Chọn kỳ từ ngày / đến ngày');
  if (q.from > q.to) throw new ApiError('Từ ngày sau đến ngày');
  return [q.from, q.to];
};
const XUAT_TYPES = ['HOAN_TRA_NCC', 'XUAT_HUY', 'XUAT_HAO_PHI', 'XUAT_NOI_BO'];
const CHANNELS = ['don-thuoc-qg', 'duoc-qg'];

async function latest(db, cskcb, channel, refIds) {
  if (!refIds.length) return new Map();
  const { rows } = await db.query(
    `SELECT DISTINCT ON (ref_id) id, ref_id, status, remote_id, message, attempts, updated_at
       FROM sync_queue WHERE cskcb_code = $1 AND channel = $2 AND ref_id = ANY($3)
      ORDER BY ref_id, created_at DESC, id DESC`,
    [cskcb, channel, refIds]
  );
  return new Map(rows.map((r) => [r.ref_id, r]));
}
const ttOf = (s) => (!s ? 'chua-gui' : s.status === 'acked' || s.status === 'sent' ? 'da-gui' : s.status === 'error' ? 'loi' : 'chua-gui');

async function phieu(db, cskcb, q) {
  const [from, to] = kyOf(q);
  const loai = q.loai;
  let docs;
  if (loai === 'nhap' || loai === 'xuat') {
    const types = loai === 'nhap' ? ['NHAP_NCC'] : XUAT_TYPES;
    const { rows } = await db.query(
      `SELECT v.id, v.doc_number AS so_phieu, v.voucher_type AS loai_phieu, v.doc_date::text AS ngay, v.warehouse_code AS kho,
              v.supplier_code AS ma_ncc, v.supplier_name AS ncc, v.invoice_no AS so_hd, v.reason AS ly_do,
              coalesce(json_agg(json_build_object('ma', l.medication_code, 'ten', l.medication_name, 'dvt', l.unit, 'lo', l.lot_number,
                         'han_dung', l.expiry_date, 'sl', l.qty::float8, 'don_gia', (CASE WHEN v.voucher_type = 'NHAP_NCC' THEN l.unit_cost ELSE coalesce(nullif(l.sell_price, 0), l.unit_cost) END)::float8)
                       ORDER BY l.line_no) FILTER (WHERE l.id IS NOT NULL), '[]') AS lines
         FROM stock_voucher v LEFT JOIN stock_voucher_line l ON l.voucher_id = v.id
        WHERE v.cskcb_code = $1 AND v.voucher_type = ANY($2) AND v.status = 'ghi_so' AND v.doc_date BETWEEN $3 AND $4
        GROUP BY v.id ORDER BY v.doc_date, v.doc_number`,
      [cskcb, types, from, to]
    );
    docs = rows;
  } else if (loai === 'ban-le' || loai === 'don-thuoc') {
    const { rows } = await db.query(
      `SELECT m.doc_number AS so_phieu, '${loai === 'ban-le' ? 'BAN_LE' : 'CAP_PHAT_TOA'}' AS loai_phieu, array_agg(DISTINCT m.ref_fhir) AS refs, min(m.at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS ngay, min(m.warehouse_code) AS kho,
              json_agg(json_build_object('ma', m.medication_code, 'ten', coalesce(d.name, l.medication_name, m.medication_code), 'dvt', coalesce(d.unit, l.unit),
                       'lo', m.lot_number, 'han_dung', l.expiry_date, 'sl', m.qty_out::float8, 'don_gia', coalesce(nullif(l.sell_price, 0), d.sell_price, 0)::float8)
                       ORDER BY m.medication_code, m.lot_number) AS lines
         FROM stock_movement m
         LEFT JOIN inventory_lot l ON l.cskcb_code = m.cskcb_code AND l.warehouse_code = m.warehouse_code AND l.medication_code = m.medication_code AND l.lot_number = m.lot_number
         LEFT JOIN dm_thuoc d ON d.cskcb_code = m.cskcb_code AND d.code = m.medication_code
        WHERE m.cskcb_code = $1 AND ${loai === 'ban-le' ? `m.ref_fhir = 'RetailSale'` : `m.ref_fhir LIKE 'MedicationRequest/%'`} AND m.qty_out > 0 AND m.doc_number IS NOT NULL
          AND m.at >= ($2::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AND m.at < (($3::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
        GROUP BY m.doc_number ORDER BY min(m.at)`,
      [cskcb, from, to]
    );
    docs = rows;
  } else throw new ApiError('Loại chứng từ: nhap / xuat / ban-le / don-thuoc');
  const st = await latest(db, cskcb, 'duoc-qg', docs.map((d) => d.so_phieu).filter(Boolean));
  let out = docs.map((d) => {
    const s = st.get(d.so_phieu);
    const lines = (d.lines || []).map((l) => ({ ...l, han_dung: l.han_dung ? String(l.han_dung).slice(0, 10) : null, thanh_tien: round2((l.sl || 0) * (l.don_gia || 0)) }));
    return { ...d, lines, so_dong: lines.length, tong: round2(lines.reduce((a, l) => a + l.thanh_tien, 0)), trang_thai: ttOf(s), sync: s || null };
  });
  if (q.tt) {
    if (!['chua-gui', 'da-gui', 'loi'].includes(q.tt)) throw new ApiError('Trạng thái lọc không hợp lệ');
    out = out.filter((d) => d.trang_thai === q.tt);
  }
  const dem = { chua_gui: 0, da_gui: 0, loi: 0 };
  for (const d of out) dem[d.trang_thai.replace('-', '_')]++;
  return { from, to, loai, rows: out, dem };
}

async function trangThai(db, cskcb, q) {
  if (!CHANNELS.includes(q.channel)) throw new ApiError('Kênh liên thông không hợp lệ');
  const ids = String(q.refIds || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (ids.length > 2000) throw new ApiError('Tối đa 2000 mã mỗi lần');
  const m = await latest(db, cskcb, q.channel, ids);
  return { rows: ids.map((id) => ({ ref_id: id, trang_thai: ttOf(m.get(id)), sync: m.get(id) || null })) };
}

export const handleLienThongDs = makeRouter('/ltqg/', {
  get: { '/ltqg/phieu': phieu, '/ltqg/trang-thai': trangThai },
});
