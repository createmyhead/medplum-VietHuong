/** Kiểm thử đợt 9j — GiftCode ưu đãi (/gift), thống kê DV KSK (/kskbc), DM công ty KSK + mã chỉ số CLS (/dmc) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('GiftCode / KSK 9j');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
try {
  // GiftCode
  const s = await api('tp', 'POST', '/gift/save', {
    cskcbCode: TP,
    rows: [
      { dot: 'T12', maBn: 'BN01', hoTen: 'Nguyễn A', ngaySinh: '1980-01-01', cmnd: '079080000001', theBhyt: 'dn4797912345678', soLuong: 2 },
      { dot: 'T12', hoTen: 'Trần B', cmnd: '123456789' },
      { dot: 'T12', hoTen: 'Lê C' },
    ],
  });
  t('Nhập 3 khách hàng nhận GiftCode', s.status === 200 && s.body.ids.length === 3, s.body);
  const bad = await Promise.all([
    api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ hoTen: '' }] }),
    api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ hoTen: 'X', cmnd: '12345' }] }),
    api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ hoTen: 'X', theBhyt: 'DN123' }] }),
    api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ hoTen: 'X', soLuong: 0 }] }),
    api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ hoTen: 'X', ngaySinh: '1990-02-30' }] }),
  ]);
  t('Thiếu tên / CMND sai / thẻ sai / SL 0 / ngày sinh sai → 400', bad.every((x) => x.status === 400), bad.map((x) => x.body));
  const dup = await api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ dot: 'T12', maBn: 'BN01', hoTen: 'Trùng' }] });
  const dup2 = await api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ dot: 'T01', maBn: 'BN01', hoTen: 'Đợt khác' }] });
  t('Trùng mã BN trong đợt → 409; khác đợt được', dup.status === 409 && dup2.status === 200, dup.body);
  const ds = await api('tp', 'GET', `/gift/ds?cskcbCode=${TP}&dot=T12&daPhat=0`);
  t('DS chưa nhận theo đợt; thẻ BHYT viết hoa', ds.body.rows.length === 3 && ds.body.rows.find((r) => r.ma_bn === 'BN01').the_bhyt === 'DN4797912345678' && ds.body.dots.length === 2, ds.body);
  const a = ds.body.rows.find((r) => r.ma_bn === 'BN01');
  const p1 = await api('tp', 'POST', '/gift/phat', { cskcbCode: TP, id: a.id, maCode: 'GC-001' });
  const p2 = await api('tp', 'POST', '/gift/phat', { cskcbCode: TP, id: a.id });
  const sua = await api('tp', 'POST', '/gift/save', { cskcbCode: TP, rows: [{ id: a.id, dot: 'T12', hoTen: 'Sửa' }] });
  const xoa = await api('tp', 'POST', '/gift/xoa', { cskcbCode: TP, id: a.id });
  t('Cấp phát một lần; đã phát không sửa / xóa', p1.status === 200 && p2.status === 409 && sua.status === 409 && xoa.status === 409, [p2.body, sua.body]);
  const tim = await api('tp', 'GET', `/gift/ds?cskcbCode=${TP}&q=079080000001`);
  t('Tra theo CMND: đã phát, user, mã code', tim.body.rows.length === 1 && tim.body.rows[0].da_phat && tim.body.rows[0].ma_code === 'GC-001' && !!tim.body.rows[0].user_phat, tim.body.rows);
  const hNo = await api('tp', 'POST', '/gift/huy-phat', { cskcbCode: TP, id: a.id });
  const h = await api('tp', 'POST', '/gift/huy-phat', { cskcbCode: TP, id: a.id, lyDo: 'Phát nhầm' });
  const sau = await api('tp', 'GET', `/gift/ds?cskcbCode=${TP}&q=BN01&dot=T12`);
  t('Hủy phát cần lý do; về chưa phát, ghi chú lý do', hNo.status === 400 && h.status === 200 && !sau.body.rows[0].da_phat && /Phát nhầm/.test(sau.body.rows[0].ghi_chu), sau.body.rows);
  const c = ds.body.rows.find((r) => r.ho_ten === 'Lê C');
  const x = await api('tp', 'POST', '/gift/xoa', { cskcbCode: TP, id: c.id });
  t('Xóa khách chưa phát', x.status === 200);
  const dq = await Promise.all([api('dq', 'GET', `/gift/ds?cskcbCode=${DQ}`), api('dq', 'POST', '/gift/phat', { cskcbCode: DQ, id: a.id }), api('dq', 'GET', `/gift/ds?cskcbCode=${TP}`)]);
  t('Đồng Quang không thấy / phát GiftCode Tân Phú', dq[0].body.rows.length === 0 && dq[1].status === 404 && dq[2].status === 403, dq.map((r) => r.status));

  // Thống kê DV KSK
  await api('tp', 'POST', '/ksk/goi/save', { cskcbCode: TP, code: 'G1', name: 'Gói', items: [{ serviceCode: 'KHAM', serviceName: 'Khám tổng quát', groupName: 'Khám', price: 100000 }, { serviceCode: 'CTM', serviceName: 'Công thức máu', groupName: 'XN', price: 80000 }] });
  const hd = await api('tp', 'POST', '/ksk/hop-dong/save', { cskcbCode: TP, contract: { companyName: 'Cty ABC', startDate: today, endDate: today } });
  const mem = await api('tp', 'POST', '/ksk/nhan-vien/save', { cskcbCode: TP, contractId: hd.body.id, members: [{ staffCode: 'N1', fullName: 'A', gender: 'nam', birthDate: '1990-01-01', packageCode: 'G1' }, { staffCode: 'N2', fullName: 'B', gender: 'nu', birthDate: '1991-01-01', packageCode: 'G1' }] });
  const [A] = mem.body.members;
  const det = await api('tp', 'GET', `/ksk/nhan-vien/get?cskcbCode=${TP}&id=${A.id}`);
  const svc = det.body.services.map((s2) => ({ serviceCode: s2.service_code, serviceName: s2.service_name, groupName: s2.group_name, price: s2.price, source: s2.source, payer: s2.payer }));
  const ap = await api('tp', 'POST', '/ksk/nhan-vien/dich-vu', { cskcbCode: TP, memberId: A.id, services: [...svc, { serviceCode: 'SA', serviceName: 'Siêu âm', groupName: 'CĐHA', price: 150000, source: 'them' }] });
  const ctm = ap.body.services.find((s2) => s2.service_code === 'CTM');
  await api('tp', 'POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: TP, id: ctm.id, performed: true, resultText: 'BT' });
  const tk = await api('tp', 'GET', `/kskbc/thong-ke-dv?cskcbCode=${TP}&from=${today}&to=${today}`);
  const r = (m) => tk.body.rows.find((x2) => x2.ma === m);
  t('Thống kê DV KSK: số chỉ định, đã thực hiện, CĐ thêm, Cty / NV trả', tk.status === 200 && tk.body.so_nv === 2 && r('KHAM').so_cd === 2 && r('CTM').da_th === 1 && r('SA').cd_them === 1 && r('SA').bn_tra === 150000 && tk.body.tong.thanh_tien === 510000 && tk.body.tong.cty_tra === 360000, tk.body);
  const them = await api('tp', 'GET', `/kskbc/thong-ke-dv?cskcbCode=${TP}&from=${today}&to=${today}&nguon=them&contractId=${hd.body.id}`);
  const tkBad = await api('tp', 'GET', `/kskbc/thong-ke-dv?cskcbCode=${TP}&from=${today}`);
  const tkDq = await api('dq', 'GET', `/kskbc/thong-ke-dv?cskcbCode=${DQ}&from=${today}&to=${today}`);
  t('Lọc CĐ thêm theo HĐ; thiếu kỳ → 400; Đồng Quang rỗng', them.body.rows.length === 1 && them.body.so_nv === 1 && tkBad.status === 400 && tkDq.body.rows.length === 0, them.body);

  // DM công ty KSK + mã chỉ số CLS
  const save = (loai, row) => api('tp', 'POST', '/dmc/save', { cskcbCode: TP, loai, row, isNew: true });
  const k1 = await save('ksk-cong-ty', { ma: 'ABC', ten: 'Cty ABC', mst: '0301234567', email: 'hr@abc.vn' });
  const k2 = await save('ksk-cong-ty', { ma: 'X', ten: 'X', mst: '12345' });
  const k3 = await save('ksk-cong-ty', { ma: 'Y', ten: 'Y', email: 'abc' });
  const m1 = await save('cls-ma-chi-so', { dvkt: '22.0120.1369', ten: 'Glucose', ma_xn: '22.0120.1369', ma_chi_so: 'GLU' });
  const m2 = await save('cls-ma-chi-so', { dvkt: 'X', ten: 'X', ma_xn: 'X', ma_chi_so: 'A B' });
  t('DM công ty KSK (MST, email) + mã chỉ số CLS 7603', k1.status === 200 && k2.status === 400 && k3.status === 400 && m1.status === 200 && m2.status === 400, [k2.body, k3.body, m2.body]);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
