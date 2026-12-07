/** Kiểm thử đợt 8g — xét nghiệm KSK (/kskxn/*): lấy mẫu, kết quả theo chỉ số, sổ XN, tổng hợp KQ CLS bệnh lý — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('XN KSK');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
try {
  await api('tp', 'POST', '/ksk/goi/save', {
    cskcbCode: TP, code: 'G1', name: 'Gói cơ bản',
    items: [
      { serviceCode: 'KHAM-KSK', serviceName: 'Khám tổng quát', groupName: 'Khám', price: 100000 },
      { serviceCode: 'XN-CTM', serviceName: 'Công thức máu', groupName: 'Xét nghiệm', price: 80000 },
      { serviceCode: 'GLU', serviceName: 'Glucose máu', groupName: 'Xét nghiệm', price: 30000 },
      { serviceCode: 'XQ-PHOI', serviceName: 'X-quang phổi', groupName: 'CĐHA', price: 120000 },
    ],
  });
  const c = await api('tp', 'POST', '/ksk/hop-dong/save', { cskcbCode: TP, contract: { companyName: 'Cty ABC', signDate: today, startDate: today, endDate: today } });
  const C = c.body.id;
  const mem = await api('tp', 'POST', '/ksk/nhan-vien/save', {
    cskcbCode: TP, contractId: C,
    members: [
      { staffCode: 'NV01', fullName: 'Trần A', gender: 'Nam', birthDate: '1990-01-01', packageCode: 'G1' },
      { staffCode: 'NV02', fullName: 'Lê B', gender: 'Nữ', birthDate: '1992-02-02', packageCode: 'G1' },
    ],
  });
  const [A, B] = mem.body.members;
  const ds = await api('tp', 'GET', `/kskxn/ds?cskcbCode=${TP}&contract_id=${C}&from=${today}&to=${today}`);
  t('DS XN: chỉ dịch vụ XN (2 NV × 2 XN)', ds.status === 200 && ds.body.rows.length === 4 && ds.body.rows.every((r) => ['XN-CTM', 'GLU'].includes(r.service_code)), ds.body);
  const aIds = ds.body.rows.filter((r) => r.member_id === A.id).map((r) => r.id);
  const bIds = ds.body.rows.filter((r) => r.member_id === B.id).map((r) => r.id);
  const kq0 = await api('tp', 'POST', '/kskxn/ket-qua', { cskcbCode: TP, id: aIds[0], values: [{ code: 'WBC', value: '5' }] });
  t('Chưa lấy mẫu → không nhập KQ (409)', kq0.status === 409, kq0.body);
  const lm = await api('tp', 'POST', '/kskxn/lay-mau', { cskcbCode: TP, ids: [...aIds, ...bIds] });
  const ds2 = await api('tp', 'GET', `/kskxn/ds?cskcbCode=${TP}&contract_id=${C}&from=${today}&to=${today}&trang_thai=da-lay`);
  const noA = new Set(ds2.body.rows.filter((r) => r.member_id === A.id).map((r) => r.sample_no));
  const noB = new Set(ds2.body.rows.filter((r) => r.member_id === B.id).map((r) => r.sample_no));
  t('Lấy mẫu: mỗi NV 1 ID mẫu, khác nhau; NV chuyển "đang khám"', lm.body.lay === 4 && noA.size === 1 && noB.size === 1 && [...noA][0] !== [...noB][0] && ds2.body.rows.every((r) => r.member_status === 'dang_kham'), { lm: lm.body, rows: ds2.body.rows });
  const lm2 = await api('tp', 'POST', '/kskxn/lay-mau', { cskcbCode: TP, ids: aIds });
  t('Lấy lại mẫu đã lấy → bỏ qua', lm2.body.lay === 0 && lm2.body.bo_qua === 2, lm2.body);
  const ctmA = ds2.body.rows.find((r) => r.member_id === A.id && r.service_code === 'XN-CTM').id;
  const gluA = ds2.body.rows.find((r) => r.member_id === A.id && r.service_code === 'GLU').id;
  const ctmB = ds2.body.rows.find((r) => r.member_id === B.id && r.service_code === 'XN-CTM').id;
  const kq1 = await api('tp', 'POST', '/kskxn/ket-qua', { cskcbCode: TP, id: ctmA, values: [
    { code: 'WBC', name: 'Bạch cầu', value: '12,5', unit: '10^9/L', refLow: 4, refHigh: 10 },
    { code: 'HGB', name: 'Huyết sắc tố', value: '100', unit: 'g/L', refLow: 120, refHigh: 160 },
    { code: 'PLT', name: 'Tiểu cầu', value: '250', refLow: 150, refHigh: 400 },
  ] });
  const kq2 = await api('tp', 'POST', '/kskxn/ket-qua', { cskcbCode: TP, id: gluA, values: [{ code: 'GLU', name: 'Glucose', value: '5.1', unit: 'mmol/L', refLow: 3.9, refHigh: 6.4 }] });
  const kq3 = await api('tp', 'POST', '/kskxn/ket-qua', { cskcbCode: TP, id: ctmB, values: [{ code: 'WBC', name: 'Bạch cầu', value: '7', refLow: 4, refHigh: 10 }] });
  const kqEmpty = await api('tp', 'POST', '/kskxn/ket-qua', { cskcbCode: TP, id: ctmB, values: [{ code: 'WBC', value: '' }] });
  t('Kết quả: cờ tăng/giảm, tóm tắt tự sinh; không chỉ số → 400', kq1.body.bat_thuong === 2 && /Bạch cầu 12,5.*tăng.*Huyết sắc tố 100.*giảm/.test(kq1.body.result_text) && kq2.body.bat_thuong === 0 && kq3.status === 200 && kqEmpty.status === 400, { kq1: kq1.body, kq2: kq2.body, kqEmpty: kqEmpty.body });
  const det = await api('tp', 'GET', `/ksk/nhan-vien/get?cskcbCode=${TP}&id=${A.id}`);
  const s = det.body.services.find((x) => x.service_code === 'XN-CTM');
  t('Dịch vụ XN có KQ → đã thực hiện, KQ hiện ở hồ sơ KSK', s.performed === true && /Bất thường/.test(s.result_text), s);
  const huy = await api('tp', 'POST', '/kskxn/lay-mau', { cskcbCode: TP, ids: [ctmA], undo: true });
  t('Hủy lấy mẫu khi đã có KQ → 409', huy.status === 409, huy.body);
  const glB = ds2.body.rows.find((r) => r.member_id === B.id && r.service_code === 'GLU').id;
  const huy2 = await api('tp', 'POST', '/kskxn/lay-mau', { cskcbCode: TP, ids: [glB], undo: true });
  t('Hủy lấy mẫu khi chưa có KQ', huy2.status === 200 && huy2.body.huy === 1, huy2.body);
  // X-quang bệnh lý (kết quả mô tả) cho NV B
  const svB = (await api('tp', 'GET', `/ksk/nhan-vien/get?cskcbCode=${TP}&id=${B.id}`)).body.services;
  await api('tp', 'POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: TP, id: svB.find((x) => x.service_code === 'XQ-PHOI').id, performed: true, resultText: 'Hình ảnh viêm phế quản' });
  const svA = det.body.services;
  await api('tp', 'POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: TP, id: svA.find((x) => x.service_code === 'XQ-PHOI').id, performed: true, resultText: 'Chưa phát hiện bất thường' });
  const so = await api('tp', 'GET', `/kskxn/so?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Sổ XN KSK: 3 XN có KQ, kèm chỉ số', so.body.rows.length === 3 && so.body.rows.some((r) => r.lab_values?.length === 3), so.body.rows.length);
  const th = await api('tp', 'GET', `/kskxn/tong-hop?cskcbCode=${TP}&contract_id=${C}&from=${today}&to=${today}`);
  const wbc = th.body.tong.find((x) => x.ma === 'WBC');
  const xq = th.body.tong.find((x) => x.ma === 'XQ-PHOI');
  t('Tổng hợp KQ CLS bệnh lý: WBC 2 làm / 1 tăng; X-quang 2 làm / 1 bệnh lý; 2 NV bất thường', wbc.so_lam === 2 && wbc.tang === 1 && xq.so_lam === 2 && xq.bat_thuong === 1 && th.body.so_nv_bat_thuong === 2 && th.body.chi_tiet.length === 3 && !th.body.tong.some((x) => x.ma === 'KHAM-KSK'), th.body);
  await api('tp', 'POST', '/ksk/ket-qua/save', { cskcbCode: TP, memberId: A.id, result: { conclusion: 'Đủ SK', healthClass: 'II' } });
  for (const x of svA.filter((x) => !x.performed && !['XN-CTM', 'GLU', 'XQ-PHOI'].includes(x.service_code))) await api('tp', 'POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: TP, id: x.id, performed: true });
  const ap = await api('tp', 'POST', '/ksk/ket-qua/duyet', { cskcbCode: TP, memberId: A.id });
  const kqLocked = await api('tp', 'POST', '/kskxn/ket-qua', { cskcbCode: TP, id: gluA, values: [{ code: 'GLU', value: '9' }] });
  t('Hồ sơ đã duyệt → không sửa KQ XN (409)', ap.status === 200 && kqLocked.status === 409, { ap: ap.body, kqLocked: kqLocked.body });
  const dqDs = await api('dq', 'GET', `/kskxn/ds?cskcbCode=${TP}`);
  const dqKq = await api('dq', 'POST', '/kskxn/ket-qua', { cskcbCode: DQ, id: ctmB, values: [{ code: 'WBC', value: '1' }] });
  const dqLm = await api('dq', 'POST', '/kskxn/lay-mau', { cskcbCode: DQ, ids: [glB] });
  t('Cơ sở khác: không xem (403), không sửa / lấy mẫu (404)', dqDs.status === 403 && dqKq.status === 404 && dqLm.status === 404, { dqDs: dqDs.status, dqKq: dqKq.status, dqLm: dqLm.status });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
