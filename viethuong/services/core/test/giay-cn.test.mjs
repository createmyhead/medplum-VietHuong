/** Kiểm thử đợt 9k — giấy chuyển tuyến / nghỉ hưởng BHXH (/gcn) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Giấy chuyển tuyến / nghỉ BHXH 9k');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const add = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
try {
  const ct = { noiDen: '79001', lyDo: 'du-dieu-kien', chanDoan: 'Viêm ruột thừa', icd: 'K35', ngayGio: `${today}T09:00` };
  const c1 = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e1', patientRef: 'Patient/p1', hoTen: 'Nguyễn A', data: ct });
  t('Tạo giấy chuyển tuyến: số 0001/yyyy/GCT', c1.status === 200 && c1.body.so === `0001/${today.slice(0, 4)}/GCT` && c1.body.data.icd === 'K35', c1.body);
  const bad = await Promise.all([
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e2', hoTen: 'X', data: { ...ct, noiDen: '123' } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e2', hoTen: 'X', data: { ...ct, lyDo: 'khac' } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e2', hoTen: 'X', data: { ...ct, chanDoan: '' } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e2', hoTen: 'X', data: { ...ct, ngayGio: `${add(today, 2)}T08:00` } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'abc', hoTen: 'X', data: ct }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'xyz', encounterRef: 'Encounter/e2', hoTen: 'X', data: ct }),
  ]);
  t('Mã BV sai / lý do sai / thiếu CĐ / ngày tương lai / lượt sai / loại sai → 400', bad.every((x) => x.status === 400), bad.map((x) => x.body));
  const dup = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e1', hoTen: 'Nguyễn A', data: ct });
  t('Một lượt khám chỉ một giấy chuyển tuyến hiệu lực → 409', dup.status === 409, dup.body);
  const sua = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', id: c1.body.id, encounterRef: 'Encounter/e1', hoTen: 'Nguyễn A', data: { ...ct, huongDieuTri: 'Mổ' } });
  t('Sửa giấy giữ nguyên số', sua.status === 200 && sua.body.so === c1.body.so && sua.body.data.huongDieuTri === 'Mổ', sua.body);
  const in1 = await api('tp', 'POST', '/gcn/in', { cskcbCode: TP, id: c1.body.id });
  const in2 = await api('tp', 'POST', '/gcn/in', { cskcbCode: TP, id: c1.body.id });
  t('In tăng lần in', in2.status === 200 && in2.body.lan_in === 2 && in1.body.lan_in === 1, in2.body);
  const dqGet = await api('dq', 'GET', `/gcn/get?cskcbCode=${DQ}&id=${c1.body.id}`);
  const dqTp = await api('dq', 'GET', `/gcn/get?cskcbCode=${TP}&id=${c1.body.id}`);
  t('Cơ sở khác không thấy giấy', dqGet.status === 404 && dqTp.status === 403, [dqGet.status, dqTp.status]);
  const h0 = await api('tp', 'POST', '/gcn/huy', { cskcbCode: TP, id: c1.body.id, lyDo: '' });
  const h1 = await api('tp', 'POST', '/gcn/huy', { cskcbCode: TP, id: c1.body.id, lyDo: 'Ghi sai' });
  const inH = await api('tp', 'POST', '/gcn/in', { cskcbCode: TP, id: c1.body.id });
  const c2 = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'chuyen-tuyen', encounterRef: 'Encounter/e1', hoTen: 'Nguyễn A', data: ct });
  t('Hủy cần lý do; đã hủy không in; cấp lại số mới', h0.status === 400 && h1.status === 200 && inH.status === 409 && c2.status === 200 && c2.body.so.startsWith('0002/'), [h0.body, inH.body, c2.body]);
  const ds = await api('tp', 'GET', `/gcn/ds?cskcbCode=${TP}&loai=chuyen-tuyen&from=${add(today, -1)}&to=${today}`);
  const dsH = await api('tp', 'GET', `/gcn/ds?cskcbCode=${TP}&loai=chuyen-tuyen&from=${add(today, -1)}&to=${today}&huy=1&q=Nguyễn`);
  t('DS hiệu lực / kèm đã hủy + tìm tên', ds.body.rows.length === 1 && dsH.body.rows.length === 2, [ds.body, dsH.body]);

  // Nghỉ BHXH
  const nb = { chanDoan: 'Cúm', icd: 'J11', ppDieuTri: 'Nội khoa', tuNgay: today, denNgay: add(today, 4), soBhxh: '7912345678' };
  const n1 = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e3', patientRef: 'Patient/p3', hoTen: 'Trần B', data: nb });
  t('Giấy nghỉ BHXH: số NBH, số ngày tính ở máy chủ = 5', n1.status === 200 && n1.body.so_ngay === 5 && n1.body.so.endsWith('/NBH') && n1.body.data.soNgay === 5, n1.body);
  const trung = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e4', patientRef: 'Patient/p3', hoTen: 'Trần B', data: { ...nb, tuNgay: add(today, 3), denNgay: add(today, 6) } });
  const noi = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e4', patientRef: 'Patient/p3', hoTen: 'Trần B', data: { ...nb, tuNgay: add(today, 5), denNgay: add(today, 6) } });
  t('Trùng khoảng nghỉ → 409; nối tiếp được', trung.status === 409 && noi.status === 200, trung.body);
  const nbad = await Promise.all([
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'C', data: { ...nb, tuNgay: add(today, 2), denNgay: today } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'C', data: { ...nb, denNgay: add(today, 30) } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'C', data: { ...nb, soBhxh: '123' } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'C', data: { ...nb, ppDieuTri: '' } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'C', data: { ...nb, ngaySinh: add(today, -400) } }),
    api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'C', data: { ...nb, tuNgay: add(today, -40), denNgay: add(today, -35) } }),
  ]);
  t('Từ > đến / > 30 ngày / sổ BHXH sai / thiếu PP / trẻ < 7 tuổi thiếu cha mẹ / quá cũ → 400', nbad.every((x) => x.status === 400), nbad.map((x) => x.body));
  const tre = await api('tp', 'POST', '/gcn/save', { cskcbCode: TP, loai: 'nghi-bhxh', encounterRef: 'Encounter/e5', hoTen: 'Bé C', data: { ...nb, ngaySinh: add(today, -400), tenMe: 'Lê D' } });
  t('Trẻ < 7 tuổi có tên mẹ → được', tre.status === 200, tre.body);
  const gui = await api('tp', 'POST', '/gcn/gui', { cskcbCode: TP, id: n1.body.id, ketQua: 'dry-run' });
  const g = await api('tp', 'GET', `/gcn/get?cskcbCode=${TP}&id=${n1.body.id}`);
  t('Ghi kết quả gửi cổng (chạy thử)', gui.status === 200 && g.body.gui_cong === 'dry-run', g.body);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
