/** Kiểm thử đợt 7 — tiếp đón: giữ / trả thẻ BHYT-CCCD, nhật ký tra cứu thông tuyến (/td/*) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Tiếp đón');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const nhan = (who, cskcb, b) => api(who, 'POST', '/td/giu-the/nhan', { cskcbCode: cskcb, ...b });
try {
  const n1 = await nhan('tp', TP, { encounterRef: 'Encounter/e1', patientRef: 'Patient/p1', patientName: 'Nguyễn Văn A', loai: 'bhyt', soThe: 'dn4797512345678' });
  const n2 = await nhan('tp', TP, { encounterRef: 'Encounter/e1', patientRef: 'Patient/p1', patientName: 'Nguyễn Văn A', loai: 'cccd', soThe: '079123456789' });
  t('Nhận giữ thẻ BHYT + CCCD của 1 lượt khám', n1.status === 200 && n2.status === 200, { n1: n1.body, n2: n2.body });
  const dup = await nhan('tp', TP, { encounterRef: 'Encounter/e1', loai: 'bhyt', soThe: 'DN4797512345678' });
  t('Đang giữ thẻ BHYT của lượt khám → 409', dup.status === 409, dup.body);
  const badThe = await nhan('tp', TP, { encounterRef: 'Encounter/e2', loai: 'bhyt', soThe: 'DN47975' });
  const badCccd = await nhan('tp', TP, { encounterRef: 'Encounter/e2', loai: 'cccd', soThe: '12345' });
  const badEnc = await nhan('tp', TP, { encounterRef: 'PatientReceive/123', loai: 'khac' });
  t('Sai mã thẻ / CCCD / lượt khám WinSoft → 400', badThe.status === 400 && badCccd.status === 400 && badEnc.status === 400, [badThe.body, badCccd.body, badEnc.body]);
  const l1 = await api('tp', 'GET', `/td/giu-the?cskcbCode=${TP}&trang_thai=dang-giu`);
  t('Danh sách đang giữ: 2 thẻ, mã thẻ viết hoa', l1.body.dang_giu === 2 && l1.body.rows.some((r) => r.so_the === 'DN4797512345678'), l1.body);
  const tra = await api('tp', 'POST', '/td/giu-the/tra', { cskcbCode: TP, ids: [n1.body.id, n2.body.id] });
  const tra2 = await api('tp', 'POST', '/td/giu-the/tra', { cskcbCode: TP, id: n1.body.id });
  t('Trả 2 thẻ; trả lại lần nữa → 409', tra.status === 200 && tra.body.tra === 2 && tra2.status === 409, { tra: tra.body, tra2: tra2.body });
  const l2 = await api('tp', 'GET', `/td/giu-the?cskcbCode=${TP}&trang_thai=da-tra&from=${today}&to=${today}`);
  t('Danh sách đã trả trong ngày', l2.body.rows.length === 2 && l2.body.rows.every((r) => r.tra_by === 'Practitioner/tp'), l2.body.rows);
  const again = await nhan('tp', TP, { encounterRef: 'Encounter/e1', loai: 'bhyt', soThe: 'DN4797512345678', note: 'nhận lại' });
  t('Nhận lại sau khi đã trả', again.status === 200 && again.body.id === n1.body.id, again.body);
  const dqTra = await api('dq', 'POST', '/td/giu-the/tra', { cskcbCode: DQ, id: n1.body.id });
  const dqList = await api('dq', 'GET', `/td/giu-the?cskcbCode=${TP}&trang_thai=dang-giu`);
  t('Cơ sở khác không trả / không xem thẻ Tân Phú', dqTra.status === 404 && dqList.status === 403, { dqTra: dqTra.status, dqList: dqList.status });

  // Tra cứu thông tuyến
  const s1 = await api('tp', 'POST', '/td/thong-tuyen/luu', { cskcbCode: TP, maThe: 'DN4797512345678', hoTen: 'Nguyễn Văn A', ngaySinh: '01/02/1980', maKetQua: '000', thongDiep: 'Thông tin thẻ chính xác', ketQua: { maDKBD: '75440', gtTheDen: '31/12/2026' } });
  const s2 = await api('tp', 'POST', '/td/thong-tuyen/luu', { cskcbCode: TP, maThe: 'DN4797512345678', hoTen: 'Nguyễn Văn A', ngaySinh: '01/02/1980', dryRun: true, thongDiep: 'Chế độ thử' });
  const sBad = await api('tp', 'POST', '/td/thong-tuyen/luu', { cskcbCode: TP, maThe: 'ABC' });
  t('Lưu kết quả tra cứu (thật + thử); mã thẻ sai → 400', s1.status === 200 && s2.status === 200 && sBad.status === 400, { s1: s1.body, sBad: sBad.body });
  const h = await api('tp', 'GET', `/td/thong-tuyen?cskcbCode=${TP}&ma_the=dn4797512345678`);
  t('Lịch sử tra cứu theo mã thẻ (mới nhất trước, giữ JSON kết quả)', h.body.rows.length === 2 && h.body.rows[0].dry_run === true && h.body.rows[1].ket_qua.maDKBD === '75440', h.body.rows);
  const hd = await api('tp', 'GET', `/td/thong-tuyen?cskcbCode=${TP}&from=${today}&to=${today}`);
  const hdq = await api('dq', 'GET', `/td/thong-tuyen?cskcbCode=${DQ}&from=${today}&to=${today}`);
  t('Lịch sử theo ngày; cơ sở khác không thấy', hd.body.rows.length === 2 && hdq.body.rows.length === 0, { hd: hd.body.rows.length, hdq: hdq.body.rows.length });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
