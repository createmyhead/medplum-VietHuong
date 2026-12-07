/** Kiểm thử đợt 9f — danh sách liên thông Dược QG / Đơn thuốc QG (/ltqg/*) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Liên thông Dược QG / Đơn thuốc QG');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const get = (who, path) => api(who, 'GET', path);
try {
  await api('tp', 'POST', '/dm/thuoc/import', { cskcbCode: TP, rows: [{ code: 'A1', name: 'Amoxicillin 500mg', unit: 'Viên', unitCost: 1000, sellPrice: 1500 }, { code: 'B2', name: 'Paracetamol 500mg', unit: 'Viên', unitCost: 400, sellPrice: 600 }] });
  await api('tp', 'POST', '/dm/kho/save', { cskcbCode: TP, kho: { code: 'le', name: 'Kho lẻ' } });
  const v = await api('tp', 'POST', '/duoc/phieu/save', {
    cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le', supplierName: 'NCC Minh' },
    lines: [
      { medicationCode: 'A1', medicationName: 'Amoxicillin 500mg', unit: 'Viên', lotNumber: 'LA', expiryDate: '2029-01-01', qty: 100, unitCost: 1000, sellPrice: 1500 },
      { medicationCode: 'B2', medicationName: 'Paracetamol 500mg', unit: 'Viên', lotNumber: 'LB', expiryDate: '2029-06-01', qty: 50, unitCost: 400, sellPrice: 600 },
    ],
  });
  const p1 = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: v.body.id, action: 'ghi-so' });
  const luu = await api('tp', 'POST', '/duoc/phieu/save', { cskcbCode: TP, voucherType: 'NHAP_NCC', header: { warehouseCode: 'le' }, lines: [{ medicationCode: 'A1', lotNumber: 'LX', qty: 1, unitCost: 1 }] });
  const h = await api('tp', 'POST', '/duoc/phieu/save', { cskcbCode: TP, voucherType: 'XUAT_HUY', header: { warehouseCode: 'le', reason: 'Hư hỏng' }, lines: [{ medicationCode: 'A1', lotNumber: 'LA', qty: 3 }] });
  const p2 = await api('tp', 'POST', '/duoc/phieu/action', { cskcbCode: TP, id: h.body.id, action: 'ghi-so' });
  t('(chuẩn bị) nhập NCC ghi sổ, 1 phiếu nhập đang lập, xuất hủy ghi sổ', p1.status === 200 && luu.status < 300 && p2.status === 200, { p1: p1.body, p2: p2.body });
  const bl1 = await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, medicationCode: 'B2', qty: 2, refFhir: 'RetailSale' });
  const bl2 = await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, medicationCode: 'A1', qty: 5, refFhir: 'RetailSale' });
  await api('tp', 'POST', '/stock/issue', { cskcbCode: TP, medicationCode: 'A1', qty: 1, refFhir: 'MedicationRequest/x' });
  t('(chuẩn bị) 2 hóa đơn bán lẻ + 1 cấp toa', bl1.status === 201 && bl2.status === 201, bl1.body);

  const n = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap&from=${today}&to=${today}`);
  const r = n.body.rows?.[0];
  t('Phiếu nhập: chỉ phiếu đã ghi sổ, 2 dòng có lô / hạn / giá nhập, tổng 120.000, chưa gửi', n.status === 200 && n.body.rows.length === 1 && r.so_dong === 2 && r.lines[0].lo === 'LA' && r.lines[0].han_dung === '2029-01-01' && r.tong === 120000 && r.trang_thai === 'chua-gui' && r.ncc === 'NCC Minh', n.body);
  const x = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=xuat&from=${today}&to=${today}`);
  t('Phiếu xuất: xuất hủy 3 A1', x.body.rows.length === 1 && x.body.rows[0].loai_phieu === 'XUAT_HUY' && x.body.rows[0].lines[0].sl === 3, x.body);
  const b = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=ban-le&from=${today}&to=${today}`);
  t('Bán lẻ: 2 hóa đơn (không lẫn cấp toa), giá bán lô; B2 2 × 600', b.body.rows.length === 2 && b.body.rows.some((d) => d.tong === 1200 && d.lines[0].ma === 'B2') && b.body.rows.some((d) => d.tong === 7500), b.body.rows);
  const dt = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=don-thuoc&from=${today}&to=${today}`);
  t('Đơn thuốc khám bệnh (cấp phát theo toa): 1 phiếu, ref toa', dt.body.rows.length === 1 && dt.body.rows[0].refs[0] === 'MedicationRequest/x' && dt.body.rows[0].loai_phieu === 'CAP_PHAT_TOA', dt.body.rows);

  const so = r.so_phieu;
  await api('tp', 'POST', '/sync/enqueue', { cskcbCode: TP, channel: 'duoc-qg', refType: 'StockDoc', refId: so, status: 'error', message: 'Thiếu mã DQG' });
  const e1 = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap&from=${today}&to=${today}`);
  await api('tp', 'POST', '/sync/enqueue', { cskcbCode: TP, channel: 'duoc-qg', refType: 'StockDoc', refId: so, status: 'acked', remoteId: 'DQG-1' });
  const e2 = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap&from=${today}&to=${today}`);
  t('Trạng thái theo lần gửi mới nhất: lỗi → đã gửi (mã DQG)', e1.body.rows[0].trang_thai === 'loi' && e1.body.rows[0].sync.message === 'Thiếu mã DQG' && e2.body.rows[0].trang_thai === 'da-gui' && e2.body.rows[0].sync.remote_id === 'DQG-1' && e2.body.dem.da_gui === 1, { e1: e1.body.rows[0].sync, e2: e2.body });
  const loc = await get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=ban-le&from=${today}&to=${today}&tt=da-gui`);
  t('Lọc trạng thái đã gửi: bán lẻ chưa gửi → rỗng', loc.body.rows.length === 0 && loc.body.dem.da_gui === 0, loc.body);

  await api('tp', 'POST', '/sync/enqueue', { cskcbCode: TP, channel: 'don-thuoc-qg', refType: 'Encounter', refId: 'enc-1', status: 'acked', remoteId: 'DT-9' });
  const s = await get('tp', `/ltqg/trang-thai?cskcbCode=${TP}&channel=don-thuoc-qg&refIds=enc-1,enc-2`);
  t('Trạng thái đơn thuốc theo lượt khám: enc-1 đã gửi, enc-2 chưa gửi', s.body.rows.length === 2 && s.body.rows[0].trang_thai === 'da-gui' && s.body.rows[0].sync.remote_id === 'DT-9' && s.body.rows[1].trang_thai === 'chua-gui', s.body);

  const bad = await Promise.all([
    get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=abc&from=${today}&to=${today}`),
    get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap`),
    get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap&from=${today}&to=2000-01-01`),
    get('tp', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap&from=${today}&to=${today}&tt=xyz`),
    get('tp', `/ltqg/trang-thai?cskcbCode=${TP}&channel=skbmte&refIds=a`),
  ]);
  t('Loại sai / thiếu kỳ / kỳ ngược / lọc sai / kênh sai → 400', bad.every((x2) => x2.status === 400), bad.map((x2) => x2.body));
  const dq = await get('dq', `/ltqg/phieu?cskcbCode=${DQ}&loai=nhap&from=${today}&to=${today}`);
  const dqTp = await get('dq', `/ltqg/phieu?cskcbCode=${TP}&loai=nhap&from=${today}&to=${today}`);
  const dqSt = await get('dq', `/ltqg/trang-thai?cskcbCode=${TP}&channel=don-thuoc-qg&refIds=enc-1`);
  t('Giới hạn cơ sở: Đồng Quang không thấy phiếu / trạng thái Tân Phú', dq.status === 200 && dq.body.rows.length === 0 && dqTp.status === 403 && dqSt.status === 403, { dq: dq.body, dqTp: dqTp.status });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
