/** Kiểm thử đợt 3 — Danh mục Dược (thuốc-VTYT, kho, toa mẫu, DHST mặc định) trên PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Danh mục');
const core = await startCore();
const { api } = core;
const TP = '75440';
const DQ = '75298';
try {
  // --- Thuốc & VTYT ---
  const b0 = await api('tp', 'POST', '/dm/thuoc/save', { cskcbCode: TP, item: { code: 'PARA500', name: '' } });
  t('Thuốc: bắt buộc tên', b0.status === 400 && /tên/.test(b0.body.error), b0.body);
  const b1 = await api('tp', 'POST', '/dm/thuoc/save', { cskcbCode: TP, item: { code: 'PARA500', name: 'Paracetamol', vatPct: 120 } });
  t('Thuốc: VAT > 100% bị chặn', b1.status === 400, b1.body);
  const s1 = await api('tp', 'POST', '/dm/thuoc/save', {
    cskcbCode: TP,
    item: { code: 'PARA500', name: 'Paracetamol 500mg', activeIngredient: 'Paracetamol', content: '500mg', unit: 'Viên', unitCost: 300, sellPrice: 500, bhytPrice: 450, vatPct: 5, isBhyt: true },
  });
  t('Thêm thuốc mới', s1.status === 200 && s1.body.created === true, s1.body);
  const dup = await api('tp', 'POST', '/dm/thuoc/save', { cskcbCode: TP, item: { code: 'PARA500', name: 'Trùng' } });
  t('Mã thuốc trùng → 409', dup.status === 409 && /đã tồn tại/.test(dup.body.error), dup.body);
  const up = await api('tp', 'POST', '/dm/thuoc/save', { cskcbCode: TP, item: { id: s1.body.id, code: 'PARA500', name: 'Paracetamol 500mg (sửa)', activeIngredient: 'Paracetamol', content: '500mg', unit: 'Viên', sellPrice: 600 } });
  const g1 = await api('tp', 'GET', `/dm/thuoc?cskcbCode=${TP}&q=para`);
  t('Sửa thuốc, tìm theo tên', up.status === 200 && g1.body.length === 1 && g1.body[0].name.endsWith('(sửa)') && Number(g1.body[0].sell_price) === 600, g1.body);
  const rc = await api('tp', 'POST', '/dm/thuoc/save', { cskcbCode: TP, item: { id: s1.body.id, code: 'PARA-X', name: 'Đổi mã' } });
  t('Không cho đổi mã thuốc đã khai báo', rc.status === 400, rc.body);

  const imp = await api('tp', 'POST', '/dm/thuoc/import', {
    cskcbCode: TP,
    rows: [
      { __row: 2, code: 'AMOX500', name: 'Amoxicillin 500mg', unit: 'Viên', sellPrice: '1200', kind: 'thuoc' },
      { __row: 3, code: 'BOM5ML', name: 'Bơm tiêm 5ml', unit: 'Cái', kind: 'vtyt', sellPrice: 2000 },
      { __row: 4, code: '', name: 'Thiếu mã' },
      { __row: 5, code: 'X1', name: 'Giá âm', sellPrice: -5 },
      { __row: 6, code: 'AMOX500', name: 'Lặp trong file' },
      { __row: 7, code: 'PARA500', name: 'Paracetamol 500mg (Excel)' },
    ],
  });
  t('Nhập Excel: 2 thêm, 1 cập nhật, 3 dòng lỗi có số dòng', imp.status === 200 && imp.body.created === 2 && imp.body.updated === 1 && imp.body.errorCount === 3 && imp.body.errors.some((e) => e.startsWith('Dòng 4')), imp.body);
  const skip = await api('tp', 'POST', '/dm/thuoc/import', { cskcbCode: TP, mode: 'skip', source: 'winsoft', rows: [{ code: 'AMOX500', name: 'Không ghi đè' }, { code: 'CEF1G', name: 'Cefotaxim 1g' }] });
  const amox = (await api('tp', 'GET', `/dm/thuoc?cskcbCode=${TP}&q=amox`)).body[0];
  t('Nhập WinSoft chế độ bỏ qua: không ghi đè mã đã có', skip.body.created === 1 && skip.body.skipped === 1 && amox.name === 'Amoxicillin 500mg', skip.body);
  const vt = await api('tp', 'GET', `/dm/thuoc?cskcbCode=${TP}&kind=vtyt`);
  t('Lọc theo loại VTYT', vt.body.length === 1 && vt.body[0].code === 'BOM5ML', vt.body);

  const hide = await api('tp', 'POST', '/dm/thuoc/an', { cskcbCode: TP, ids: [amox.id], hidden: true });
  const using = await api('tp', 'GET', `/dm/thuoc?cskcbCode=${TP}`);
  const notUsing = await api('tp', 'GET', `/dm/thuoc?cskcbCode=${TP}&hidden=1`);
  t('Ẩn → chuyển sang "DM không dùng"', hide.body.updated === 1 && !using.body.some((x) => x.code === 'AMOX500') && notUsing.body.some((x) => x.code === 'AMOX500'), notUsing.body);

  // --- Kho ---
  const k0 = await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { code: 'KC', name: '' } });
  t('Kho: bắt buộc mã + tên', k0.status === 400, k0.body);
  const k1 = await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { code: 'KC', name: 'Kho chính', groupCode: '1', isDuTru: true } });
  const k2 = await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { code: 'KL', name: 'Kho lẻ' } });
  t('Thêm danh mục kho thành công!', k1.status === 200 && /thành công/.test(k1.body.message) && k2.status === 200, k1.body);
  const kdup = await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { code: 'KC', name: 'x' } });
  t('Mã kho trùng → 409', kdup.status === 409, kdup.body);
  const kup = await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { id: k1.body.id, code: 'KC', name: 'Kho chính (sửa)', locked: true } });
  t('Cập nhật danh mục kho thành công!', kup.status === 200 && /Cập nhật/.test(kup.body.message), kup.body);

  // Phiếu nhập dùng kho KC và thuốc PARA500 → không xóa được
  const v = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP,
    voucherType: 'NHAP_NCC',
    header: { warehouseCode: 'KC', supplierName: 'NCC A' },
    lines: [{ medicationCode: 'PARA500', medicationName: 'Paracetamol', unit: 'Viên', lotNumber: 'L1', expiryDate: '2028-01-01', qty: 100, unitCost: 300 }],
  });
  t('(chuẩn bị) lập phiếu nhập kho KC', v.status === 200, v.body);
  const kdel = await api('tp', 'POST', '/dm/kho/xoa', { cskcbCode: TP, id: k1.body.id });
  t('Kho đã sử dụng không cho phép xóa !', kdel.status === 409 && /không cho phép xóa/.test(kdel.body.error), kdel.body);
  const kdel2 = await api('tp', 'POST', '/dm/kho/xoa', { cskcbCode: TP, id: k2.body.id });
  t('Xóa kho chưa dùng', kdel2.status === 200, kdel2.body);
  const pdel = await api('tp', 'POST', '/dm/thuoc/xoa', { cskcbCode: TP, id: s1.body.id });
  t('Thuốc đã phát sinh nhập/xuất → không xóa, gợi ý Ẩn', pdel.status === 409 && /Ẩn/.test(pdel.body.error), pdel.body);
  const bom = vt.body[0];
  const bdel = await api('tp', 'POST', '/dm/thuoc/xoa', { cskcbCode: TP, id: bom.id });
  t('Xóa thuốc-vtyt chưa dùng', bdel.status === 200 && bdel.body.deleted === 1, bdel.body);

  // --- Toa mẫu ---
  const tm0 = await api('tp', 'POST', '/dm/toa-mau/save', { cskcbCode: TP, toa: { name: '', lines: [] } });
  t('Toa mẫu: "Nhập tên toa thuốc mẫu!"', tm0.status === 400 && /Nhập tên toa/.test(tm0.body.error), tm0.body);
  const tm1 = await api('tp', 'POST', '/dm/toa-mau/save', { cskcbCode: TP, toa: { name: 'Viêm họng', lines: [] } });
  t('Toa mẫu: "Nhập chi tiết thuốc cho toa mẫu!"', tm1.status === 400 && /chi tiết thuốc/.test(tm1.body.error), tm1.body);
  const tm2 = await api('tp', 'POST', '/dm/toa-mau/save', { cskcbCode: TP, toa: { name: 'Viêm họng', lines: [{ medCode: 'PARA500' }, { medCode: 'PARA500' }] } });
  t('Toa mẫu: "Thuốc đã được kê trong toa thuốc!"', tm2.status === 400 && /đã được kê/.test(tm2.body.error), tm2.body);
  const tm = await api('tp', 'POST', '/dm/toa-mau/save', {
    cskcbCode: TP,
    toa: { name: 'Viêm họng cấp', lines: [{ medCode: 'PARA500', sang: 1, chieu: 1, days: 5, usage: 'Uống sau ăn' }, { medCode: 'AMOX500', sang: 1, trua: 1, chieu: 1, days: 5 }] },
  });
  const tmg = await api('tp', 'GET', `/dm/toa-mau/get?cskcbCode=${TP}&id=${tm.body.id}`);
  t('Lưu toa mẫu: tự cấp mã TM0001, SL = liều/ngày × số ngày, lấy tên/ĐVT từ DM thuốc', tm.status === 200 && tm.body.code === 'TM0001' && Number(tmg.body.lines[0].qty) === 10 && Number(tmg.body.lines[1].qty) === 15 && tmg.body.lines[0].unit === 'Viên' && /Paracetamol/.test(tmg.body.lines[0].med_name), tmg.body.lines);
  const tmu = await api('tp', 'POST', '/dm/toa-mau/save', { cskcbCode: TP, toa: { id: tm.body.id, name: 'Viêm họng cấp (sửa)', lines: [{ medCode: 'PARA500', qty: 6 }] } });
  const tml = await api('tp', 'GET', `/dm/toa-mau?cskcbCode=${TP}`);
  t('Sửa toa mẫu: thay chi tiết', tmu.status === 200 && tml.body[0].line_count === 1 && tml.body[0].name.endsWith('(sửa)'), tml.body);
  const tmd = await api('tp', 'POST', '/dm/toa-mau/xoa', { cskcbCode: TP, id: tm.body.id });
  t('Xóa toa mẫu', tmd.status === 200, tmd.body);

  // --- DHST mặc định (theo người dùng) ---
  const d0 = await api('tp', 'POST', '/dm/pref/save', { cskcbCode: TP, key: 'dhst-mac-dinh', value: { mach: 80, nhietDo: 60 } });
  t('DHST: nhiệt độ ngoài khoảng bị chặn', d0.status === 400, d0.body);
  await api('tp', 'POST', '/dm/pref/save', { cskcbCode: TP, key: 'dhst-mac-dinh', value: { mach: 80, nhietDo: 37, haTren: 120, haDuoi: 80, nhipTho: 18, canNang: 55, chieuCao: 160 } });
  const d1 = await api('tp', 'GET', `/dm/pref?cskcbCode=${TP}&key=dhst-mac-dinh`);
  const d2 = await api('admin', 'GET', `/dm/pref?cskcbCode=${TP}&key=dhst-mac-dinh`);
  t('DHST mặc định lưu theo từng người dùng', d1.body?.value?.haTren === 120 && d2.body?.value === null, { d1: d1.body, d2: d2.body });
  const d3 = await api('tp', 'GET', `/dm/pref?cskcbCode=${TP}&key=bat-ky`);
  t('Khóa thiết lập lạ bị chặn', d3.status === 400, d3.body);

  // --- Phạm vi cơ sở ---
  const x1 = await api('dq', 'GET', `/dm/thuoc?cskcbCode=${TP}`);
  const x2 = await api('dq', 'GET', `/dm/thuoc?cskcbCode=${DQ}`);
  const x3 = await api('dq', 'POST', '/dm/thuoc/xoa', { cskcbCode: DQ, id: s1.body.id });
  t('Cơ sở khác: không xem/xóa được danh mục của cơ sở khác', x1.status === 403 && x2.status === 200 && x2.body.length === 0 && x3.status === 404, { x1: x1.status, x3: x3.status });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
