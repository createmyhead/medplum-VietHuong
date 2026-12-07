/** Kiểm thử đợt 5 — danh mục / khai báo dùng chung HIS mới (/dmc/*). */
import { startCore, tester } from './harness.mjs';

const t = tester('Danh mục chung');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const save = (who, cskcb, loai, row, extra = {}) => api(who, 'POST', '/dmc/save', { cskcbCode: cskcb, loai, row, isNew: true, ...extra });
try {
  const L = await api('tp', 'GET', `/dmc/loai?cskcbCode=${TP}`);
  t('Danh sách loại khai báo (≥ 45 loại, có trường)', L.status === 200 && L.body.rows.length >= 45 && L.body.rows.every((r) => r.fields.some((f) => f.k === 'ma')), L.body.rows?.length);
  const bad = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=khong-co`);
  t('Loại không tồn tại → 400', bad.status === 400, bad.body);

  // ---- Thêm, kiểm tra bắt buộc / trùng / kiểu
  const s1 = await save('tp', TP, 'vp-nhom-he-thong', { ma: 'CLS', ten: 'Cận lâm sàng', stt: 2 });
  await save('tp', TP, 'vp-nhom-he-thong', { ma: 'KB', ten: 'Khám bệnh', stt: 1 });
  t('Thêm nhóm hệ thống', s1.status === 200 && s1.body.action === 'them', s1.body);
  const dup = await save('tp', TP, 'vp-nhom-he-thong', { ma: 'CLS', ten: 'Trùng' });
  t('Trùng mã → 409', dup.status === 409, dup.body);
  const req = await save('tp', TP, 'vp-nhom-he-thong', { ma: 'X1', ten: '' });
  t('Thiếu tên → 400', req.status === 400 && /bắt buộc/.test(req.body.error), req.body);
  const badMa = await save('tp', TP, 'vp-nhom-he-thong', { ma: "X'; drop", ten: 'x' });
  t('Mã có ký tự lạ → 400', badMa.status === 400, badMa.body);

  // ---- Tham chiếu
  const nhom = await save('tp', TP, 'vp-nhom', { ma: 'XN', ten: 'Xét nghiệm', phan_he: 'CLS' });
  const nhomBad = await save('tp', TP, 'vp-nhom', { ma: 'XX', ten: 'Sai', phan_he: 'KHONGCO' });
  t('Tham chiếu hợp lệ / mã không có → 400', nhom.status === 200 && nhomBad.status === 400 && /chưa có/.test(nhomBad.body.error), nhomBad.body);
  const loai = await save('tp', TP, 'vp-loai', { ma: 'HH', ten: 'Huyết học', nhom: 'XN' });
  t('Loại viện phí gắn nhóm', loai.status === 200, loai.body);
  const del = await api('tp', 'POST', '/dmc/xoa', { cskcbCode: TP, loai: 'vp-nhom', ma: 'XN' });
  t('Xóa mã đang được dùng → 409 (gợi ý khóa)', del.status === 409 && /Khóa/.test(del.body.error), del.body);
  const rename = await api('tp', 'POST', '/dmc/save', { cskcbCode: TP, loai: 'vp-nhom', oldMa: 'XN', row: { ma: 'XN2', ten: 'Xét nghiệm', phan_he: 'CLS' } });
  t('Đổi mã đang được dùng → 409', rename.status === 409, rename.body);

  // ---- Số, khoảng, ngày, kiểm tra riêng
  const km = await save('tp', TP, 'vp-km', { ma: 'KM1', ten: 'Tri ân', tu_ngay: '2026-12-01', den_ngay: '2026-11-01' });
  t('Từ ngày > đến ngày → 400', km.status === 400 && /trước/.test(km.body.error), km.body);
  await save('tp', TP, 'vp-km', { ma: 'KM1', ten: 'Tri ân', tu_ngay: '01/12/2026', den_ngay: '31/12/2026' });
  const kmct = await save('tp', TP, 'vp-km-chi-tiet', { ten: 'KM1', tl_dv: 150 });
  t('Tỷ lệ > 100% → 400', kmct.status === 400 && /tối đa/.test(kmct.body.error), kmct.body);
  const a1 = await save('tp', TP, 'vp-km-chi-tiet', { ten: 'KM1', nhom: 'XN', tl_dv: 10 });
  const a2 = await save('tp', TP, 'vp-km-chi-tiet', { ten: 'KM1', tl_dv: '20' });
  t('Mã tự tăng (1, 2) + ngày dd/MM/yyyy', a1.body.ma === '1' && a2.body.ma === '2', { a1: a1.body, a2: a2.body });
  const kmList = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-km`);
  t('Ngày lưu dạng YYYY-MM-DD', kmList.body.rows[0].tu_ngay === '2026-12-01', kmList.body.rows[0]);
  const film = await save('tp', TP, 'so-luong-film', { ma: 'XQ01', ten: 'X-quang ngực', so_film: 1.5 });
  t('Số nguyên nhận số lẻ → 400', film.status === 400 && /số nguyên/.test(film.body.error), film.body);
  const tt = await save('tp', TP, 'tuong-tac-hc', { ten: 'A', hc2: 'A', muc_do: '3 - Nặng' });
  t('Tương tác cùng hoạt chất → 400', tt.status === 400, tt.body);
  const sel = await save('tp', TP, 'tra-kq-xn', { ma: 'XN01', ten: 'Glucose', hinh_thuc: 'Hình' });
  t('Giá trị chọn ngoài danh sách → 400', sel.status === 400 && /chọn một trong/.test(sel.body.error), sel.body);

  // ---- Sửa, khóa, tìm, lịch sử
  const up = await api('tp', 'POST', '/dmc/save', { cskcbCode: TP, loai: 'vp-nhom-he-thong', oldMa: 'KB', row: { ma: 'KB', ten: 'Khám bệnh (sửa)', stt: 1 } });
  const kh = await api('tp', 'POST', '/dmc/khoa', { cskcbCode: TP, loai: 'vp-nhom-he-thong', ma: 'KB', an: true });
  const l1 = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-nhom-he-thong`);
  const l2 = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-nhom-he-thong&an=1`);
  t('Sửa + khóa: danh sách ẩn bản ghi khóa, an=1 hiện đủ', up.body.action === 'sua' && kh.status === 200 && l1.body.rows.length === 1 && l2.body.rows.length === 2, { l1: l1.body.rows.length, l2: l2.body.rows.length });
  const fq = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-loai&q=huyết`);
  t('Tìm theo tên', fq.body.rows.length === 1 && fq.body.rows[0].nhom === 'XN', fq.body);
  const ls = await api('tp', 'GET', `/dmc/lich-su?cskcbCode=${TP}&loai=vp-nhom-he-thong&ma=KB`);
  t('Lịch sử: thêm, sửa, khóa', ls.body.rows.map((r) => r.action).join(',') === 'an,sua,them', ls.body.rows.map((r) => r.action));

  // ---- Cơ sở khác
  const dq = await api('dq', 'GET', `/dmc/list?cskcbCode=${DQ}&loai=vp-nhom-he-thong`);
  const dqTp = await api('dq', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-nhom-he-thong`);
  const dqSave = await save('dq', DQ, 'vp-nhom-he-thong', { ma: 'CLS', ten: 'CLS Đông Quân' });
  t('Mỗi cơ sở một bộ; không đọc được của cơ sở khác', dq.body.rows.length === 0 && dqTp.status === 403 && dqSave.status === 200, { dqTp: dqTp.status });
  const dqXoa = await api('dq', 'POST', '/dmc/xoa', { cskcbCode: DQ, loai: 'vp-nhom-he-thong', ma: 'KB' });
  t('Cơ sở khác không xóa được bản ghi của Tân Phú', dqXoa.status === 404, dqXoa.body);

  // ---- Nhập từ WinSoft (dòng đã đọc bằng SELECT)
  const ws = [
    { ObjectCode: '1', ObjectName: 'BHYT', ObjectCard: 1 },
    { ObjectCode: '2', ObjectName: 'Dịch vụ', ObjectCard: 0 },
    { ObjectCode: '', ObjectName: 'Thiếu mã' },
  ];
  const n1 = await api('tp', 'POST', '/dmc/nhap', { cskcbCode: TP, loai: 'doi-tuong', rows: ws });
  t('Nhập WinSoft: 2 thêm, 1 lỗi báo lại', n1.status === 200 && n1.body.them === 2 && n1.body.loi.length === 1 && n1.body.loi[0].dong === 3, n1.body);
  const n2 = await api('tp', 'POST', '/dmc/nhap', { cskcbCode: TP, loai: 'doi-tuong', rows: [{ ObjectCode: '1', ObjectName: 'BHYT (WinSoft mới)', ObjectCard: 1 }] });
  const n3 = await api('tp', 'POST', '/dmc/nhap', { cskcbCode: TP, loai: 'doi-tuong', ghiDe: true, rows: [{ ObjectCode: '1', ObjectName: 'BHYT (ghi đè)', ObjectCard: '1' }] });
  const dt = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=doi-tuong`);
  t('Nhập lại: mặc định bỏ qua, ghi đè khi chọn', n2.body.bo_qua === 1 && n3.body.cap_nhat === 1 && dt.body.rows.find((r) => r.ma === '1').ten === 'BHYT (ghi đè)' && dt.body.rows.find((r) => r.ma === '1').nhap_the === true && dt.body.rows[0].nguon === 'winsoft', dt.body.rows);
  const n4 = await api('tp', 'POST', '/dmc/nhap', { cskcbCode: TP, loai: 'vp-nhom-in', rows: [{ GroupPrinterCode: 'IN1', GroupPrinterName: 'Thuốc', Type_: 1, OrderNumber: 3 }] });
  const pin = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-nhom-in`);
  t('Nhập WinSoft: chuyển mã chọn (Type_ 1 → Thuốc), STT', n4.body.them === 1 && pin.body.rows[0].kieu === 'Thuốc' && pin.body.rows[0].stt === 3, pin.body.rows);
  const n5 = await api('tp', 'POST', '/dmc/nhap', { cskcbCode: TP, loai: 'vp-nhom', rows: [{ ServiceGroupcode: 'CDHA', ServiceGroupname: 'CĐHA', ServiceModuleCode: 'KHONGCO' }] });
  const cdha = await api('tp', 'GET', `/dmc/list?cskcbCode=${TP}&loai=vp-nhom&q=cdha`);
  t('Nhập WinSoft: tham chiếu chưa có → bỏ trống, không chặn', n5.body.them === 1 && cdha.body.rows[0].phan_he === null, cdha.body.rows);
  const dem = await api('tp', 'GET', `/dmc/dem?cskcbCode=${TP}`);
  t('Đếm theo loại', dem.body.rows.find((r) => r.loai === 'doi-tuong')?.n === 2, dem.body.rows);
  const wsTouch = (await pool.query(`SELECT count(*)::int AS n FROM dm_chung WHERE nguon = 'winsoft'`)).rows[0].n;
  t('Dữ liệu nhập lưu ở core (nguồn winsoft)', wsTouch === 4, wsTouch);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
