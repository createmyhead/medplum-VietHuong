/** Kiểm thử đợt 9b — tủ trực (/tt/*) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Tủ trực');
const core = await startCore();
const { api } = core;
const TP = '75440';
const DQ = '75298';
const d = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const rec = (m, lot, exp, qty, price, wh = 'tutruc') =>
  api('tp', 'POST', '/stock/receive', { cskcbCode: TP, warehouseCode: wh, medicationCode: m, medicationName: `Tên ${m}`, lotNumber: lot, expiryDate: exp, qty, sellPrice: price });
const ton = async (m, wh = 'tutruc') => (await api('tp', 'GET', `/stock?cskcbCode=${TP}&warehouseCode=${wh}`)).body.filter((r) => r.medication_code === m).reduce((a, r) => a + Number(r.qty_on_hand), 0);
const xuat = (b, who = 'tp', c = TP) => api(who, 'POST', '/tt/xuat', { cskcbCode: c, kho: 'tutruc', ...b });
try {
  await rec('PARA', 'L1', '2027-01-01', 5, 1000);
  await rec('PARA', 'L2', '2026-12-31', 5, 1200);
  await rec('BOMTIEM', 'B1', null, 50, 2000);
  await rec('PARA', 'K1', '2027-06-01', 100, 1000, 'le');
  const cs = await api('tp', 'POST', '/tt/co-so/save', { cskcbCode: TP, kho: 'tutruc', rows: [{ ma: 'PARA', ten: 'Paracetamol', dvt: 'viên', co_so: 20 }, { ma: 'ADRE', ten: 'Adrenalin', co_so: 5 }] });
  const l = await api('tp', 'GET', `/tt/co-so?cskcbCode=${TP}&kho=tutruc`);
  const f = (m) => l.body.rows.find((r) => r.ma === m);
  t('Cơ số: tồn, cần bù; thuốc có tồn chưa khai báo vẫn hiện', cs.status === 200 && f('PARA').ton === 10 && f('PARA').can_bu === 10 && f('ADRE').can_bu === 5 && f('BOMTIEM').co_khai_bao === false && f('BOMTIEM').ton === 50, l.body.rows);
  const dup = await api('tp', 'POST', '/tt/co-so/save', { cskcbCode: TP, kho: 'tutruc', rows: [{ ma: 'A', co_so: 1 }, { ma: 'A', co_so: 2 }] });
  t('Trùng mã cơ số → 400', dup.status === 400, dup.body);
  const x = await xuat({ nguon: 'kham', encounterRef: 'Encounter/e1', patientRef: 'Patient/p1', patientDisplay: 'Nguyễn A', lines: [{ ma: 'PARA', sl: 7 }, { ma: 'BOMTIEM', sl: 2, loai: 'vtth' }] });
  const pl = x.body.lines?.find((r) => r.ma === 'PARA');
  t('Xuất FEFO: L2 (hết hạn trước) 5 + L1 2; tiền theo giá lô', x.status === 200 && pl.allocs[0].lot === 'L2' && pl.allocs[0].sl === 5 && pl.allocs[1].lot === 'L1' && pl.allocs[1].sl === 2 && pl.tien === 8000 && x.body.tong === 12000 && /^TT\d\d-0+1$/.test(x.body.so_phieu), x.body);
  t('Tồn tủ giảm, kho lẻ không đổi', (await ton('PARA')) === 3 && (await ton('BOMTIEM')) === 48 && (await ton('PARA', 'le')) === 100);
  const thieu = await xuat({ encounterRef: 'Encounter/e2', lines: [{ ma: 'BOMTIEM', sl: 1 }, { ma: 'PARA', sl: 4 }] });
  t('Không đủ tồn → 409, không trừ dòng khác', thieu.status === 409 && (await ton('BOMTIEM')) === 48, thieu.body);
  const bad = await Promise.all([
    xuat({ lines: [{ ma: 'PARA', sl: 1 }] }),
    xuat({ encounterRef: 'PatientReceive/1', lines: [{ ma: 'PARA', sl: 1 }] }),
    xuat({ encounterRef: 'Encounter/e3', lines: [] }),
    xuat({ encounterRef: 'Encounter/e3', lines: [{ ma: 'PARA', sl: 1 }, { ma: 'PARA', sl: 1 }] }),
  ]);
  t('Thiếu BN / lượt WinSoft / phiếu rỗng / trùng dòng → 400', bad.every((r) => r.status === 400), bad.map((r) => r.body));
  const x2 = await xuat({ nguon: 'cls', encounterRef: 'Encounter/e2', lines: [{ ma: 'BOMTIEM', sl: 3, loai: 'vtth' }] });
  const bk = await api('tp', 'GET', `/tt/bang-ke?cskcbCode=${TP}&from=${d}&to=${d}`);
  const bt = bk.body.rows.find((r) => r.ma === 'BOMTIEM');
  t('Bảng kê theo thuốc: SL, thành tiền, số phiếu, số BN', bt.so_luong === 5 && bt.thanh_tien === 10000 && bt.so_phieu === 2 && bt.so_bn === 2, bk.body.rows);
  const ds = await api('tp', 'GET', `/tt/xuat?cskcbCode=${TP}&encounterRef=Encounter/e1`);
  const dsNgay = await api('tp', 'GET', `/tt/xuat?cskcbCode=${TP}&from=${d}&to=${d}&nguon=cls`);
  t('Danh sách theo lượt khám / theo ngày + nguồn', ds.body.rows.length === 1 && dsNgay.body.rows.length === 1 && dsNgay.body.rows[0].id === x2.body.id, { ds: ds.body, dsNgay: dsNgay.body });
  const huyNo = await api('tp', 'POST', '/tt/huy', { cskcbCode: TP, id: x.body.id });
  const huy = await api('tp', 'POST', '/tt/huy', { cskcbCode: TP, id: x.body.id, lyDo: 'Chỉ định nhầm' });
  const huy2 = await api('tp', 'POST', '/tt/huy', { cskcbCode: TP, id: x.body.id, lyDo: 'lại' });
  const huyBad = await api('tp', 'POST', '/tt/huy', { cskcbCode: TP, id: 'xyz', lyDo: 'x' });
  t('Hủy: cần lý do; trả đúng lô; hủy 2 lần 409; id sai 404', huyNo.status === 400 && huy.status === 200 && huy2.status === 409 && huyBad.status === 404 && (await ton('PARA')) === 10 && (await ton('BOMTIEM')) === 47, { huy: huy.body, huy2: huy2.body });
  const bk2 = await api('tp', 'GET', `/tt/bang-ke?cskcbCode=${TP}&from=${d}&to=${d}`);
  t('Bảng kê bỏ phiếu đã hủy', !bk2.body.rows.some((r) => r.ma === 'PARA') && bk2.body.rows.find((r) => r.ma === 'BOMTIEM').so_luong === 3, bk2.body.rows);
  const dq = await api('dq', 'GET', `/tt/co-so?cskcbCode=${TP}&kho=tutruc`);
  const dqHuy = await api('dq', 'POST', '/tt/huy', { cskcbCode: DQ, id: x2.body.id, lyDo: 'x' });
  const dqXuat = await xuat({ encounterRef: 'Encounter/e9', lines: [{ ma: 'BOMTIEM', sl: 1 }] }, 'dq', DQ);
  t('Cơ sở khác: không xem (403), không hủy phiếu TP (404), không xuất tủ TP (409)', dq.status === 403 && dqHuy.status === 404 && dqXuat.status === 409 && (await ton('BOMTIEM')) === 47, { dq: dq.status, dqHuy: dqHuy.body, dqXuat: dqXuat.body });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
