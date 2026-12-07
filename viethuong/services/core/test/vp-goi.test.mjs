/** Kiểm thử đợt 8f — gói dịch vụ viện phí (/vpg/*, frmVP_DMGoi) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Gói dịch vụ VP');
const core = await startCore();
const { api } = core;
const TP = '75440';
const DQ = '75298';
const save = (who, cskcb, b) => api(who, 'POST', '/vpg/goi/save', { cskcbCode: cskcb, ...b });
const ITEMS = [
  { maDv: 'XN-HUYET-HOC', tenDv: 'Công thức máu', nhom: 'xn', donGia: 150000 },
  { maDv: 'SA-BUNG', tenDv: 'Siêu âm bụng', nhom: 'cdha', donGia: 250000 },
  { maDv: 'cong-kham', tenDv: 'Công khám', nhom: 'kham', soLuong: 1, donGia: 50000 },
];
try {
  const g1 = await save('tp', TP, { ma: 'goi-tq', ten: 'Gói tổng quát', giaGoi: 400000, items: ITEMS });
  const g2 = await save('tp', TP, { ma: 'GOI-XN', ten: 'Gói XN', items: ITEMS.slice(0, 1) });
  t('Thêm 2 gói (mã viết hoa)', g1.status === 200 && g2.status === 200, { g1: g1.body, g2: g2.body });
  const dup = await save('tp', TP, { ma: 'GOI-TQ', ten: 'Trùng', items: ITEMS });
  const empty = await save('tp', TP, { ma: 'GOI-RONG', ten: 'Rỗng', items: [] });
  const dupItem = await save('tp', TP, { ma: 'GOI-D', ten: 'Trùng DV', items: [ITEMS[0], ITEMS[0]] });
  const badPrice = await save('tp', TP, { ma: 'GOI-E', ten: 'Âm', items: [{ maDv: 'X', donGia: -1 }] });
  t('Trùng mã gói → 409; gói rỗng / trùng DV / giá âm → 400', dup.status === 409 && empty.status === 400 && dupItem.status === 400 && badPrice.status === 400, [dup.body, empty.body, dupItem.body, badPrice.body]);
  const l = await api('tp', 'GET', `/vpg/goi?cskcbCode=${TP}`);
  const tq = l.body.rows.find((r) => r.ma === 'GOI-TQ');
  const xn = l.body.rows.find((r) => r.ma === 'GOI-XN');
  t('Danh sách: tổng, giá áp dụng, chiết khấu, chi tiết theo STT', tq.tong === 450000 && tq.gia_ap_dung === 400000 && tq.chiet_khau === 50000 && tq.items.length === 3 && tq.items[1].ma_dv === 'SA-BUNG' && xn.gia_ap_dung === 150000, l.body.rows);
  const sua = await save('tp', TP, { id: tq.id, ma: 'GOI-TQ', ten: 'Gói tổng quát 2', giaGoi: null, items: ITEMS.slice(0, 2) });
  const l2 = await api('tp', 'GET', `/vpg/goi?cskcbCode=${TP}`);
  const tq2 = l2.body.rows.find((r) => r.id === tq.id);
  t('Sửa gói: thay chi tiết, bỏ giá gói → giá = tổng', sua.status === 200 && tq2.ten === 'Gói tổng quát 2' && tq2.items.length === 2 && tq2.gia_ap_dung === 400000 && tq2.chiet_khau === 0, tq2);
  const ap = await api('tp', 'POST', '/vpg/goi/ap-dung', { cskcbCode: TP, id: tq.id, encounterRef: 'Encounter/e1', soDv: 2, tong: 400000 });
  const apBad = await api('tp', 'POST', '/vpg/goi/ap-dung', { cskcbCode: TP, id: tq.id, encounterRef: 'PatientReceive/1' });
  t('Ghi nhận áp dụng gói; lượt khám WinSoft → 400', ap.status === 200 && apBad.status === 400, { ap: ap.body, apBad: apBad.body });
  const xoaUsed = await api('tp', 'POST', '/vpg/goi/xoa', { cskcbCode: TP, id: tq.id });
  const xoaOk = await api('tp', 'POST', '/vpg/goi/xoa', { cskcbCode: TP, id: g2.body.id });
  t('Xóa gói đã dùng → 409; gói chưa dùng xóa được', xoaUsed.status === 409 && xoaOk.status === 200, { xoaUsed: xoaUsed.body });
  const an = await api('tp', 'POST', '/vpg/goi/an', { cskcbCode: TP, id: tq.id, an: true });
  const lAn = await api('tp', 'GET', `/vpg/goi?cskcbCode=${TP}`);
  const lAll = await api('tp', 'GET', `/vpg/goi?cskcbCode=${TP}&all=1`);
  const apAn = await api('tp', 'POST', '/vpg/goi/ap-dung', { cskcbCode: TP, id: tq.id, encounterRef: 'Encounter/e2', soDv: 1, tong: 1 });
  t('Ẩn gói: không hiện mặc định, hiện với DS Ẩn, không áp dụng được', an.status === 200 && lAn.body.rows.length === 0 && lAll.body.rows.length === 1 && apAn.status === 409, { lAn: lAn.body, apAn: apAn.body });
  const tk = await api('tp', 'GET', `/vpg/goi/thong-ke?cskcbCode=${TP}`);
  t('Thống kê doanh thu gói', tk.body.rows.length === 1 && tk.body.rows[0].so_luot === 1 && tk.body.rows[0].doanh_thu === 400000, tk.body);
  const dqL = await api('dq', 'GET', `/vpg/goi?cskcbCode=${TP}`);
  const dqSua = await save('dq', DQ, { id: tq.id, ma: 'GOI-TQ', ten: 'Hack', items: ITEMS });
  const dqOwn = await api('dq', 'GET', `/vpg/goi?cskcbCode=${DQ}&all=1`);
  t('Cơ sở khác: không xem (403), không sửa gói Tân Phú (404), danh sách riêng rỗng', dqL.status === 403 && dqSua.status === 404 && dqOwn.body.rows.length === 0, { dqL: dqL.status, dqSua: dqSua.body });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
