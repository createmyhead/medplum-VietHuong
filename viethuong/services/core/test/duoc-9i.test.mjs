/** Kiểm thử đợt 9i — lô / hạn dùng, cập nhật phiếu nhập, kê toa bán lẻ, sai sót thuốc — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Dược 9i');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const yday = (await pool.query(`SELECT ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 1)::text AS d`)).rows[0].d;
const ton = async (m, lot, wh = 'le') => Number((await pool.query(`SELECT COALESCE(sum(qty_on_hand),0) AS q FROM inventory_lot WHERE cskcb_code=$1 AND warehouse_code=$2 AND medication_code=$3 AND ($4::text IS NULL OR lot_number=$4)`, [TP, wh, m, lot ?? null])).rows[0].q);
try {
  const v = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le', supplierName: 'NCC A', invoiceNo: 'HD1' },
    lines: [
      { medicationCode: 'AMO', medicationName: 'Amoxicillin 500mg', lotNumber: 'A1', expiryDate: '2028-01-01', qty: 100, unitCost: 1000, sellPrice: 1500 },
      { medicationCode: 'AMO', medicationName: 'Amoxicillin 500mg', lotNumber: 'A2', expiryDate: '2027-06-01', qty: 20, unitCost: 1000, sellPrice: 1400 },
      { medicationCode: 'CAM', medicationName: 'Cam thảo', lotNumber: 'C1', expiryDate: '2028-01-01', qty: 1000, unitCost: 50, sellPrice: 100 },
      { medicationCode: 'HET', medicationName: 'Thuốc hết hạn', lotNumber: 'H1', expiryDate: '2027-01-01', qty: 10, unitCost: 10, sellPrice: 20 },
    ],
  });
  const post = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v.body.id, action: 'ghi-so' });
  await pool.query(`UPDATE inventory_lot SET expiry_date = $2 WHERE cskcb_code = $1 AND lot_number = 'H1'`, [TP, yday]);
  t('(chuẩn bị) phiếu nhập ghi sổ', post.status === 200, post.body);

  // Lô / hạn dùng
  const lh = await api('tp', 'GET', `/dkb/lo-han?cskcbCode=${TP}&q=AMO`);
  t('DS lô theo thuốc + phiếu nhập gốc', lh.status === 200 && lh.body.length === 2 && lh.body.every((r) => r.nhap?.invoice_no === 'HD1') && lh.body[0].lot_number === 'A2', lh.body);
  const can = await api('tp', 'GET', `/dkb/lo-han?cskcbCode=${TP}&canHan=30`);
  t('Lọc cận hạn 30 ngày: lô đã hết hạn H1', can.body.length === 1 && can.body[0].lot_number === 'H1', can.body);
  const s1 = await api('tp', 'POST', '/dkb/lo-han/save', { cskcbCode: TP, lyDo: 'Sai nhãn', rows: [{ medicationCode: 'AMO', lotNumber: 'A2', lotNew: 'A2X', expiryNew: '2027-09-30', mfgNew: '2025-01-01' }] });
  const a2x = (await pool.query(`SELECT expiry_date::text AS e, mfg_date::text AS m, qty_on_hand::float AS q FROM inventory_lot WHERE cskcb_code=$1 AND lot_number='A2X'`, [TP])).rows[0];
  const mv = (await pool.query(`SELECT count(*)::int AS c FROM stock_movement WHERE cskcb_code=$1 AND lot_number='A2'`, [TP])).rows[0].c;
  const vl = (await pool.query(`SELECT expiry_date::text AS e FROM stock_voucher_line WHERE voucher_id=$1 AND lot_number='A2X'`, [v.body.id])).rows[0];
  t('Đổi số lô + hạn dùng: tồn, thẻ kho, dòng phiếu nhập cùng đổi', s1.status === 200 && a2x.e === '2027-09-30' && a2x.m === '2025-01-01' && a2x.q === 20 && mv === 0 && vl?.e === '2027-09-30', { s1: s1.body, a2x, mv, vl });
  const s2 = await api('tp', 'POST', '/dkb/lo-han/save', { cskcbCode: TP, rows: [{ medicationCode: 'AMO', lotNumber: 'A2X', lotNew: 'A1', expiryNew: '2028-01-01' }] });
  t('Đổi sang lô đã có → gộp tồn', s2.status === 200 && (await ton('AMO', 'A1')) === 120 && (await ton('AMO', 'A2X')) === 0, s2.body);
  const bad = await Promise.all([
    api('tp', 'POST', '/dkb/lo-han/save', { cskcbCode: TP, rows: [{ medicationCode: 'AMO', lotNumber: 'A1', expiryNew: '2028-02-30' }] }),
    api('tp', 'POST', '/dkb/lo-han/save', { cskcbCode: TP, rows: [{ medicationCode: 'AMO', lotNumber: 'A1', expiryNew: '2028-01-01', mfgNew: '2028-05-01' }] }),
    api('tp', 'POST', '/dkb/lo-han/save', { cskcbCode: TP, rows: [{ medicationCode: 'AMO', lotNumber: 'ZZ', expiryNew: '2028-01-01' }] }),
    api('tp', 'GET', `/dkb/lo-han?cskcbCode=${TP}`),
  ]);
  t('Hạn sai / NSX sau hạn / lô không có / không điều kiện lọc → lỗi', bad[0].status === 400 && bad[1].status === 400 && bad[2].status === 404 && bad[3].status === 400, bad.map((x) => x.body));
  const log = await api('tp', 'GET', `/dkb/lo-han/nhat-ky?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Nhật ký đổi lô / hạn', log.body.length === 2 && log.body[1].lot_old === 'A2' && log.body[1].ly_do === 'Sai nhãn', log.body);

  // Cập nhật phiếu nhập đã ghi sổ
  const g = await api('tp', 'GET', `/duoc/phieu/get?cskcbCode=${TP}&id=${v.body.id}`);
  const camLine = g.body.lines.find((l) => l.medication_code === 'CAM');
  const noLy = await api('tp', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: TP, id: v.body.id, header: { invoiceNo: 'HD2' } });
  const up = await api('tp', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: TP, id: v.body.id, lyDo: 'Sai hóa đơn', header: { invoiceNo: 'HD2', invoiceSymbol: 'AA/26E' }, lines: [{ id: camLine.id, unitCost: 60, vatPct: 5, sellPrice: 120, regNo: 'VD-1' }] });
  const lot = (await pool.query(`SELECT unit_cost::float AS c, sell_price::float AS s, reg_no FROM inventory_lot WHERE cskcb_code=$1 AND lot_number='C1'`, [TP])).rows[0];
  const g2 = await api('tp', 'GET', `/duoc/phieu/get?cskcbCode=${TP}&id=${v.body.id}`);
  t('Sửa phiếu đã ghi sổ: bắt buộc lý do; HĐ + giá dòng + giá vốn lô (có VAT) cập nhật', noLy.status === 400 && up.status === 200 && g2.body.invoice_no === 'HD2' && lot.c === 63 && lot.s === 120 && lot.reg_no === 'VD-1', { up: up.body, lot });
  const nk = await api('tp', 'GET', `/dkb/phieu-nhap/nhat-ky?cskcbCode=${TP}&id=${v.body.id}`);
  t('Nhật ký sửa phiếu: trước / sau', nk.body.length === 1 && nk.body[0].truoc.invoiceNo === 'HD1' && nk.body[0].sau.dong_3.unit_cost === 60, nk.body);
  const same = await api('tp', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: TP, id: v.body.id, lyDo: 'x', header: { invoiceNo: 'HD2' } });
  const badVat = await api('tp', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: TP, id: v.body.id, lyDo: 'x', lines: [{ id: camLine.id, vatPct: 150 }] });
  const nhap2 = await api('tp', 'POST', '/duoc/phieu/save', { cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le' }, lines: [{ medicationCode: 'X', lotNumber: 'X1', expiryDate: '2029-01-01', qty: 1 }] });
  const chuaGs = await api('tp', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: TP, id: nhap2.body.id, lyDo: 'x', header: { invoiceNo: 'Z' } });
  t('Không đổi gì / VAT > 100 / phiếu chưa ghi sổ → lỗi', same.status === 400 && badVat.status === 400 && chuaGs.status === 409, [same.body, badVat.body, chuaGs.body]);

  // Kê toa bán lẻ
  const tan = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { loai: 'tan-duoc', warehouseCode: 'le', hoTen: 'Trần B', namSinh: 1990, gioi: 'nam', sdt: '0901 234 567', bacSi: 'BS C', chanDoan: 'Viêm họng' }, lines: [{ medicationCode: 'AMO', qty: 10, cachDung: 'Ngày 2 lần' }] });
  t('Toa tân dược: số phiếu, FEFO, tiền theo giá lô', tan.status === 200 && /^BL\d{8}$/.test(tan.body.so_phieu) && tan.body.lines[0].thanh_tien === 15000 && tan.body.tong_tien === 15000 && tan.body.sdt === '0901234567' && (await ton('AMO')) === 110, tan.body);
  const dy = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { loai: 'dong-y', soThang: 7, cachSac: 'Sắc 3 chén còn 1', hoTen: '' }, lines: [{ medicationCode: 'CAM', luongThang: 12, donGia: 0.5 }] });
  t('Toa đông y: SL = lượng / thang × số thang, đơn giá nhập tay, khách lẻ', dy.status === 200 && dy.body.lines[0].qty === 84 && dy.body.tong_tien === 42 && dy.body.ho_ten === 'Khách lẻ' && (await ton('CAM')) === 916, dy.body);
  const het = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { hoTen: 'A' }, lines: [{ medicationCode: 'HET', qty: 1 }] });
  const thieu = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { hoTen: 'A' }, lines: [{ medicationCode: 'CAM', qty: 1 }, { medicationCode: 'AMO', qty: 999 }] });
  const trung = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { hoTen: 'A' }, lines: [{ medicationCode: 'CAM', qty: 1 }, { medicationCode: 'CAM', qty: 1 }] });
  const ns = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { hoTen: 'A', namSinh: 1800 }, lines: [{ medicationCode: 'CAM', qty: 1 }] });
  const dy0 = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { loai: 'dong-y', soThang: 0 }, lines: [{ medicationCode: 'CAM', luongThang: 1 }] });
  t('Lô hết hạn không bán / thiếu tồn → 409 không trừ dòng khác / trùng thuốc / năm sinh / số thang → 400', het.status === 409 && thieu.status === 409 && (await ton('CAM')) === 916 && trung.status === 400 && ns.status === 400 && dy0.status === 400, [het.body, thieu.body, trung.body]);
  const cn = await api('tp', 'POST', '/blt/cap-nhat', { cskcbCode: TP, id: tan.body.id, toa: { diaChi: 'Q.1', chanDoan: 'Viêm họng cấp', soHd: '0001' } });
  const thu = await api('tp', 'POST', '/blt/cap-nhat', { cskcbCode: TP, id: tan.body.id, receiptNo: 'PT-1' });
  const thu2 = await api('tp', 'POST', '/blt/cap-nhat', { cskcbCode: TP, id: tan.body.id, receiptNo: 'PT-2' });
  t('Cập nhật thông tin toa (giữ thuốc) + gắn phiếu thu một lần', cn.status === 200 && cn.body.chan_doan === 'Viêm họng cấp' && cn.body.ho_ten === 'Trần B' && cn.body.lines.length === 1 && thu.body.receipt_no === 'PT-1' && thu2.status === 409, [cn.body, thu2.body]);
  const ds = await api('tp', 'GET', `/blt/ds?cskcbCode=${TP}&from=${today}&to=${today}`);
  const chua = await api('tp', 'GET', `/blt/ds?cskcbCode=${TP}&from=${today}&to=${today}&chuaThu=1`);
  t('DS toa + lọc chưa thu', ds.body.length === 2 && chua.body.length === 1 && chua.body[0].id === dy.body.id, { ds: ds.body.length, chua: chua.body.length });
  const huyThu = await api('tp', 'POST', '/blt/huy', { cskcbCode: TP, id: tan.body.id, lyDo: 'Khách trả' });
  const huyNo = await api('tp', 'POST', '/blt/huy', { cskcbCode: TP, id: dy.body.id });
  const huy = await api('tp', 'POST', '/blt/huy', { cskcbCode: TP, id: dy.body.id, lyDo: 'Khách đổi ý' });
  t('Hủy toa: đã thu → 409, thiếu lý do → 400, hợp lệ → trả tồn đúng lô', huyThu.status === 409 && huyNo.status === 400 && huy.status === 200 && (await ton('CAM', 'C1')) === 1000, [huyThu.body, huy.body]);
  const capHuy = await api('tp', 'POST', '/blt/cap-nhat', { cskcbCode: TP, id: dy.body.id, toa: { ghiChu: 'x' } });
  t('Toa đã hủy không sửa được', capHuy.status === 409, capHuy.body);

  // Sai sót thuốc
  const rp = (x = {}) => ({ ngayBaoCao: today, thoiGian: `${today}T08:30`, khoa: 'Khoa khám bệnh', moTa: 'Kê nhầm liều', hinhThuc: 'ke-don', mucDo: 'B', ...x });
  const s = await api('tp', 'POST', '/sst/save', { cskcbCode: TP, reports: [rp(), rp({ mucDo: 'C' }), rp({ khoa: 'Nhà thuốc', hinhThuc: 'cap-phat', mucDo: 'E' }), rp({ mucDo: 'a' })] });
  t('Lưu 4 báo cáo sai sót (nhập nhiều dòng)', s.status === 200 && s.body.ids.length === 4, s.body);
  const sb = await Promise.all([
    api('tp', 'POST', '/sst/save', { cskcbCode: TP, report: rp({ mucDo: 'K' }) }),
    api('tp', 'POST', '/sst/save', { cskcbCode: TP, report: rp({ hinhThuc: 'x' }) }),
    api('tp', 'POST', '/sst/save', { cskcbCode: TP, report: rp({ moTa: '' }) }),
    api('tp', 'POST', '/sst/save', { cskcbCode: TP, report: rp({ ngayBaoCao: '2999-01-01' }) }),
    api('tp', 'POST', '/sst/save', { cskcbCode: TP, report: rp({ ngayBaoCao: yday }) }),
  ]);
  t('Mức độ / hình thức / mô tả / ngày tương lai / xảy ra sau ngày BC → 400', sb.every((x) => x.status === 400), sb.map((x) => x.body));
  const tk = await api('tp', 'GET', `/sst/tong-ket?cskcbCode=${TP}&from=${today}&to=${today}&tongLuotKham=400`);
  const nb = tk.body.by_nhom?.find((x) => x.key === 'B');
  t('Tổng kết: tỷ lệ / lượt khám, theo khoa, hình thức, nhóm mức độ, kết luận', tk.body.total === 4 && tk.body.ty_le === 1 && tk.body.by_khoa[0].count === 3 && tk.body.by_hinh_thuc[0].key === 'ke-don' && nb.count === 2 && nb.pct === 50 && tk.body.ket_luan.length === 4 && /Nhóm B/.test(tk.body.ket_luan[3]), tk.body);
  const lst = await api('tp', 'GET', `/sst/ds?cskcbCode=${TP}&from=${today}&to=${today}&mucDo=E`);
  const sua = await api('tp', 'POST', '/sst/save', { cskcbCode: TP, report: { ...rp({ mucDo: 'I', giaiPhap: 'Tập huấn' }), id: lst.body[0].id } });
  const xoa = await api('tp', 'POST', '/sst/xoa', { cskcbCode: TP, id: s.body.ids[3] });
  const lst2 = await api('tp', 'GET', `/sst/ds?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Lọc mức độ; sửa; xóa', lst.body.length === 1 && /^SST\d{6}$/.test(lst.body[0].ma_so) && sua.status === 200 && xoa.status === 200 && lst2.body.length === 3 && lst2.body.some((r) => r.muc_do === 'I' && r.giai_phap === 'Tập huấn'), lst2.body);

  // Giới hạn cơ sở
  const dq = await Promise.all([
    api('dq', 'GET', `/blt/get?cskcbCode=${DQ}&id=${tan.body.id}`),
    api('dq', 'GET', `/sst/ds?cskcbCode=${TP}&from=${today}&to=${today}`),
    api('dq', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: DQ, id: v.body.id, lyDo: 'x', header: { invoiceNo: 'Q' } }),
    api('dq', 'POST', '/sst/xoa', { cskcbCode: DQ, id: s.body.ids[0] }),
  ]);
  t('Đồng Quang không xem / sửa dữ liệu Tân Phú', dq[0].status === 404 && dq[1].status === 403 && dq[2].status === 404 && dq[3].status === 404, dq.map((x) => x.status));

  // Kỳ kho đã chốt
  const toa3 = await api('tp', 'POST', '/blt/save', { cskcbCode: TP, toa: { hoTen: 'C' }, lines: [{ medicationCode: 'CAM', qty: 2 }] });
  const chot = await api('tp', 'POST', '/dls/chot/save', { cskcbCode: TP, warehouseCode: 'le', periodEnd: today });
  const h3 = await api('tp', 'POST', '/blt/huy', { cskcbCode: TP, id: toa3.body.id, lyDo: 'x' });
  const pn = await api('tp', 'POST', '/dkb/phieu-nhap/cap-nhat', { cskcbCode: TP, id: v.body.id, lyDo: 'x', header: { invoiceNo: 'HD3' } });
  t('Kỳ kho đã chốt: không hủy toa / sửa phiếu nhập', chot.status === 200 && h3.status === 409 && pn.status === 409, [chot.body, h3.body, pn.body]);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
