/** Kiểm thử đợt 9g — lịch làm việc nhân viên (/llv/*) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Lịch làm việc');
const core = await startCore();
const { api } = core;
const TP = '75440';
const DQ = '75298';
const W1 = '2026-12-07'; // thứ 2
const W1E = '2026-12-13';
const W2 = '2026-12-14';
const W2E = '2026-12-20';
const r = (ngay, ca, nv = 'Practitioner/a', ten = 'BS An', extra = {}) => ({ ngay, ca, nhanVienRef: nv, ten, vaiTro: 'bac-si', phong: 'P.Khám 1', ...extra });
try {
  const s1 = await api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [r(W1, 'sang'), r(W1, 'chieu'), r('2026-12-08', 'ca-ngay'), r(W1, 'sang', 'Practitioner/b', 'ĐD Bình', { vaiTro: 'dieu-duong', gioBd: '06:30', gioKt: '11:00' }), r('2026-12-09', 'toi')] });
  const l1 = await api('tp', 'GET', `/llv/ds?cskcbCode=${TP}&from=${W1}&to=${W1E}`);
  t('Lưu lịch tuần 1: 5 dòng', s1.status === 200 && s1.body.luu === 5 && l1.body.rows.length === 5, s1.body);
  const bad = await Promise.all([
    api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [r(W1, 'sang'), r(W1, 'sang')] }),
    api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [r(W1, 'sang'), r(W1, 'ca-ngay')] }),
    api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [r(W2, 'sang')] }),
    api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [r(W1, 'dem')] }),
    api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [r(W1, 'sang', 'Practitioner/a', 'BS An', { gioBd: '11:00', gioKt: '09:00' })] }),
    api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: '2027-06-01', rows: [] }),
    api('tp', 'GET', `/llv/ds?cskcbCode=${TP}&from=${W1E}&to=${W1}`),
  ]);
  t('Trùng ca / cả ngày chồng sáng / ngoài khoảng / ca sai / giờ ngược / quá 63 ngày / kỳ ngược → 400', bad.every((x) => x.status === 400), bad.map((x) => x.body));
  const l1b = await api('tp', 'GET', `/llv/ds?cskcbCode=${TP}&from=${W1}&to=${W1E}`);
  t('Lưu lỗi không làm mất lịch cũ (giao dịch)', l1b.body.rows.length === 5, l1b.body.rows.length);
  const tr = await api('tp', 'GET', `/llv/truc?cskcbCode=${TP}&ngay=${W1}&gio=08:00`);
  const tr2 = await api('tp', 'GET', `/llv/truc?cskcbCode=${TP}&ngay=${W1}&gio=11:15`);
  const tr3 = await api('tp', 'GET', `/llv/truc?cskcbCode=${TP}&ngay=${W1}&gio=14:00`);
  t('Ai đang làm: 8h cả 2; 11h15 chỉ BS An (ĐD về 11h); 14h BS An ca chiều', tr.body.rows.length === 2 && tr2.body.rows.length === 1 && tr2.body.rows[0].ten === 'BS An' && tr3.body.rows.length === 1 && tr3.body.rows[0].ca === 'chieu', { tr: tr.body, tr2: tr2.body });
  await api('tp', 'POST', '/llv/save', { cskcbCode: TP, from: W2, to: W2E, rows: [r(W2, 'ca-ngay')] });
  const c1 = await api('tp', 'POST', '/llv/copy', { cskcbCode: TP, tuNgay: W1, denNgay: W2, soNgay: 7 });
  const l2 = await api('tp', 'GET', `/llv/ds?cskcbCode=${TP}&from=${W2}&to=${W2E}`);
  t('Chép tuần: bỏ qua ca chồng (thứ 2 đã có cả ngày → bỏ sáng/chiều BS An), chép 3', c1.status === 200 && c1.body.chep === 3 && c1.body.bo_qua === 2 && l2.body.rows.length === 4, { c1: c1.body, l2: l2.body.rows.map((x) => `${x.ngay} ${x.ca} ${x.ten}`) });
  const c2 = await api('tp', 'POST', '/llv/copy', { cskcbCode: TP, tuNgay: W1, denNgay: W2, soNgay: 7, ghiDe: true });
  const l3 = await api('tp', 'GET', `/llv/ds?cskcbCode=${TP}&from=${W2}&to=${W2E}&nhanVien=Practitioner/a`);
  t('Chép ghi đè: tuần 2 giống tuần 1; lọc theo nhân viên', c2.body.xoa === 4 && c2.body.chep === 5 && l3.body.rows.length === 4, { c2: c2.body, l3: l3.body.rows.length });
  const cBad = await Promise.all([
    api('tp', 'POST', '/llv/copy', { cskcbCode: TP, tuNgay: W1, denNgay: '2026-12-10', soNgay: 7 }),
    api('tp', 'POST', '/llv/copy', { cskcbCode: TP, tuNgay: W1, denNgay: W2, soNgay: 0 }),
  ]);
  t('Chép chồng khoảng / số ngày sai → 400', cBad.every((x) => x.status === 400), cBad.map((x) => x.body));
  const dq = await api('dq', 'GET', `/llv/ds?cskcbCode=${DQ}&from=${W1}&to=${W1E}`);
  const dqTp = await api('dq', 'GET', `/llv/ds?cskcbCode=${TP}&from=${W1}&to=${W1E}`);
  const dqSave = await api('dq', 'POST', '/llv/save', { cskcbCode: TP, from: W1, to: W1E, rows: [] });
  t('Giới hạn cơ sở: Đồng Quang không xem / sửa lịch Tân Phú', dq.body.rows.length === 0 && dqTp.status === 403 && dqSave.status === 403, { dqTp: dqTp.status, dqSave: dqSave.status });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
