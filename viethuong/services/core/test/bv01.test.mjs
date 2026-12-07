/** Kiểm thử đợt 9h — nhật ký chỉnh sửa BV01 (/bv01/*) + danh mục BHYT (/dmc) — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('BV01 nhật ký / DM BHYT');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const row = (extra = {}) => ({ maLk: 'LK1', encounterRef: 'Encounter/e1', patient: 'Nguyễn A', loai: 'sua-cp', trangThaiHs: 'draft', doiTuong: 'ChargeItem/c1', noiDung: 'Sửa SL 2 → 1', truoc: { sl: 2 }, sau: { sl: 1 }, ...extra });
const ds = (who, cskcb, q = '') => api(who, 'GET', `/bv01/nhat-ky?cskcbCode=${cskcb}&from=${today}&to=${today}${q}`);
try {
  const g1 = await api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row(), row({ loai: 'them-dv', doiTuong: 'ChargeItem/c9', noiDung: 'Thêm DVKT Điện tim' })] });
  t('Ghi 2 dòng nhật ký (hồ sơ chưa lưu BV01 — không cần lý do)', g1.status === 200 && g1.body.ids.length === 2, g1.body);
  const noLy = await api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ trangThaiHs: 'submitted' })] });
  const coLy = await api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ maLk: 'LK2', encounterRef: 'Encounter/e2', trangThaiHs: 'submitted', loai: 'tach-toa', noiDung: 'Tách Amoxicillin khỏi BHYT', lyDo: 'Ngoài danh mục' })] });
  t('Hồ sơ đã gửi BV01: bắt buộc lý do', noLy.status === 400 && /lý do/.test(noLy.body.error) && coLy.status === 200, noLy.body);
  const all = await ds('tp', TP);
  const gui = await ds('tp', TP, '&daGui=1');
  const them = await ds('tp', TP, '&loai=them-dv');
  const lk = await ds('tp', TP, '&maLk=LK1');
  t('Lọc: tất cả 3 (2 hồ sơ), đã gửi 1, thêm DV 1, theo MA_LK 2', all.body.rows.length === 3 && all.body.so_hs === 2 && gui.body.rows.length === 1 && gui.body.rows[0].ly_do === 'Ngoài danh mục' && them.body.rows.length === 1 && lk.body.rows.length === 2, { all: all.body.rows.length, gui: gui.body });
  t('Lưu trước / sau dạng JSON', all.body.rows.find((r) => r.loai === 'sua-cp').truoc.sl === 2, all.body.rows[0]);
  const bad = await Promise.all([
    api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ encounterRef: 'PatientReceive/9' })] }),
    api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ loai: 'xoa' })] }),
    api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ noiDung: '' })] }),
    api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ maLk: '' })] }),
    api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [] }),
    api('tp', 'GET', `/bv01/nhat-ky?cskcbCode=${TP}`),
    api('tp', 'GET', `/bv01/nhat-ky?cskcbCode=${TP}&from=${today}&to=${today}&loai=abc`),
  ]);
  t('Hồ sơ WinSoft / loại sai / thiếu nội dung / thiếu MA_LK / rỗng / thiếu kỳ / lọc sai → 400', bad.every((x) => x.status === 400), bad.map((x) => x.body));
  const tx = await api('tp', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row({ maLk: 'LK3' }), row({ loai: 'sai' })] });
  const lk3 = await ds('tp', TP, '&maLk=LK3');
  t('Một dòng lỗi → không ghi dòng nào (giao dịch)', tx.status === 400 && lk3.body.rows.length === 0, lk3.body);
  const dq = await ds('dq', DQ);
  const dqTp = await ds('dq', TP);
  const dqW = await api('dq', 'POST', '/bv01/nhat-ky', { cskcbCode: TP, rows: [row()] });
  t('Giới hạn cơ sở: Đồng Quang không xem / ghi nhật ký Tân Phú', dq.body.rows.length === 0 && dqTp.status === 403 && dqW.status === 403, { dqTp: dqTp.status });

  // Danh mục BHYT (đăng ký /dmc)
  const L = await api('tp', 'GET', `/dmc/loai?cskcbCode=${TP}`);
  const bhyt = L.body.rows.filter((r) => r.group === 'BHYT').map((r) => r.loai);
  t('Có 7 danh mục BHYT mới', ['bhyt-dung-tuyen', 'bhyt-quyen-loi', 'bhyt-kcbbd', 'bhyt-ti-le', 'bhyt-gioi-han', 'bhyt-thuoc', 'bhyt-thuoc-thau'].every((l) => bhyt.includes(l)), bhyt);
  const save = (loai, r) => api('tp', 'POST', '/dmc/save', { cskcbCode: TP, loai, row: r, isNew: true });
  const k1 = await save('bhyt-kcbbd', { ma: '79024', ten: 'PK Đa khoa Việt Hương', tinh: '79', ma_kcb: '024' });
  const k2 = await save('bhyt-kcbbd', { ma: '7902', ten: 'Sai mã' });
  const tl = await save('bhyt-ti-le', { ma: '4', ten: 'Mức 4', dung_tuyen: 80, trai_tuyen: 40 });
  const tl2 = await save('bhyt-ti-le', { ma: '9', ten: 'Sai', dung_tuyen: 120 });
  const gh = await save('bhyt-gioi-han', { ten: '15% lương cơ sở', luong_co_so: 2340000, ty_le: 15, tu_ngay: '2024-07-01', den_ngay: '2024-01-01' });
  const gh2 = await save('bhyt-gioi-han', { ten: '15% lương cơ sở', luong_co_so: 2340000, ty_le: 15, tu_ngay: '2024-07-01' });
  t('DM BHYT: mã KCBBĐ 5 số; tỷ lệ ≤ 100; giới hạn từ ≤ đến ngày', k1.status === 200 && k2.status === 400 && tl.status === 200 && tl2.status === 400 && gh.status === 400 && gh2.status === 200, { k2: k2.body, tl2: tl2.body, gh: gh.body });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
