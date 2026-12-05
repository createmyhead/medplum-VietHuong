/** Kiểm thử đợt 4b — BHYT giám định: trạng thái gửi HS GĐ, nhật ký, check-in, nhập XML — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('BHYT giám định');
const core = await startCore();
const { api } = core;
const TP = '75440';
const DQ = '75298';
const today = (await core.pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
const ymd = today.replace(/-/g, '');
const hs = (k, extra = {}) => ({ maLk: `LK${k}`, encounterRef: `Encounter/enc-${k}`, tTongchi: 100000 * k, tBhtt: 80000 * k, ...extra });
try {
  // ---- Trạng thái gửi GĐ / nhật ký
  const ws = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'xuat', hoSo: [{ maLk: 'WS001', encounterRef: '12345' }] });
  t('Hồ sơ không phải lượt khám HIS mới (WinSoft) → từ chối', ws.status === 400 && /WinSoft/.test(ws.body.error), ws.body);
  const noLk = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'xuat', hoSo: [{ encounterRef: 'Encounter/x' }] });
  t('Thiếu MA_LK → 400', noLk.status === 400, noLk.body);
  const badAct = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'xoa-het', hoSo: [hs(1)] });
  t('Thao tác lạ → 400', badAct.status === 400, badAct.body);
  const dupIn = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'xuat', hoSo: [hs(1), hs(1)] });
  t('MA_LK trùng trong một lần gửi → 400', dupIn.status === 400, dupIn.body);

  const x = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'xuat', fileName: `KCB${TP}_${ymd}.xml`, hoSo: [hs(1), hs(2)] });
  t('Xuất XML: ghi nhật ký + đăng ký 2 hồ sơ (chưa gửi)', x.status === 200 && x.body.so_hs === 2 && x.body.da_gui === 0, x.body);
  let st = await api('tp', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${TP}&maLk=LK1,LK2`);
  t('Trạng thái: 2 hồ sơ chua_gui, lưu tổng chi', st.body.rows.length === 2 && st.body.rows.every((r) => r.status === 'chua_gui') && st.body.rows.some((r) => r.t_tongchi === 200000), st.body);

  const thu = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'gui-thu', hoSo: [hs(1)], content: 'Chế độ thử' });
  st = await api('tp', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${TP}&maLk=LK1`);
  t('Gửi thử (dry-run) không đổi trạng thái', thu.status === 200 && st.body.rows[0].status === 'chua_gui', st.body);

  const fail = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'gui-cong', ok: false, hoSo: [hs(1)], content: 'Cổng trả lỗi 401' });
  st = await api('tp', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${TP}&maLk=LK1`);
  t('Gửi cổng lỗi: vẫn chưa gửi', fail.status === 200 && st.body.rows[0].status === 'chua_gui', st.body);

  const kt0 = await api('tp', 'POST', '/bhyt/gd/kiem-tra', { cskcbCode: TP, hoSo: [hs(1), hs(2)] });
  t('Kiểm tra trước khi gửi: OK', kt0.status === 200 && kt0.body.ok === true, kt0.body);
  const g = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'gui-cong', ok: true, maGiaoDich: 'GD-001', fileName: `KCB${TP}_${ymd}.xml`, hoSo: [hs(1)], content: 'Mã kết quả 200' });
  st = await api('tp', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${TP}&maLk=LK1`);
  t('Gửi cổng thành công → da_gui, mã giao dịch, lần gửi 1', g.body.da_gui === 1 && st.body.rows[0].status === 'da_gui' && st.body.rows[0].ma_giao_dich === 'GD-001' && st.body.rows[0].so_lan_gui === 1, st.body);
  const kt1 = await api('tp', 'POST', '/bhyt/gd/kiem-tra', { cskcbCode: TP, hoSo: [hs(1), hs(2)] });
  t('Kiểm tra: LK1 đã gửi GĐ → không gửi lại', kt1.body.ok === false && kt1.body.da_gui.join() === 'LK1', kt1.body);
  const dd = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'danh-dau', hoSo: [hs(1)] });
  t('Đánh dấu đã gửi hồ sơ đã gửi → 409', dd.status === 409, dd.body);
  const other = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'xuat', hoSo: [{ maLk: 'LK2', encounterRef: 'Encounter/khac' }] });
  t('MA_LK đã gắn lượt khám khác → 409', other.status === 409, other.body);
  const kt2 = await api('tp', 'POST', '/bhyt/gd/kiem-tra', { cskcbCode: TP, hoSo: [{ maLk: 'LK2', encounterRef: 'Encounter/khac' }] });
  t('Kiểm tra: phát hiện MA_LK của lượt khác', kt2.body.khac_luot.join() === 'LK2', kt2.body);

  const ml0 = await api('tp', 'POST', '/bhyt/gd/mo-lai', { cskcbCode: TP, maLk: 'LK1' });
  t('Mở lại thiếu lý do → 400', ml0.status === 400, ml0.body);
  const ml1 = await api('tp', 'POST', '/bhyt/gd/mo-lai', { cskcbCode: TP, maLk: 'LK2', reason: 'x' });
  t('Mở lại hồ sơ chưa gửi → 400', ml1.status === 400, ml1.body);
  const ml = await api('tp', 'POST', '/bhyt/gd/mo-lai', { cskcbCode: TP, maLk: 'LK1', reason: 'BHXH yêu cầu sửa' });
  const dd2 = await api('tp', 'POST', '/bhyt/gd/ghi-nhan', { cskcbCode: TP, action: 'danh-dau', fileName: 'tai-tay.xml', hoSo: [hs(1)] });
  st = await api('tp', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${TP}&maLk=LK1`);
  t('Mở lại rồi gửi lại (đánh dấu thủ công) → lần gửi 2', ml.status === 200 && dd2.status === 200 && st.body.rows[0].status === 'da_gui' && st.body.rows[0].so_lan_gui === 2, st.body);

  const log = await api('tp', 'GET', `/bhyt/gd/log?cskcbCode=${TP}&from=${today}&to=${today}&maLk=LK1`);
  const acts = log.body.rows.map((r) => r.action);
  t('Nhật ký "Kết quả upload File": đủ xuất/gửi thử/gửi cổng/mở lại/đánh dấu', ['xuat', 'gui-thu', 'gui-cong', 'mo-lai', 'danh-dau'].every((a) => acts.includes(a)) && log.body.rows.some((r) => r.ok === false), acts);

  const dqSt = await api('dq', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${DQ}&maLk=LK1`);
  const dqTp = await api('dq', 'GET', `/bhyt/gd/trang-thai?cskcbCode=${TP}`);
  t('Cơ sở khác: không thấy hồ sơ Tân Phú, không đọc được cskcb Tân Phú', dqSt.status === 200 && dqSt.body.rows.length === 0 && dqTp.status === 403, { dqSt: dqSt.body, dqTp: dqTp.status });

  // ---- Check-in
  const row = (k, extra = {}) => ({
    maLk: `LK${k}`,
    encounterRef: `Encounter/enc-${k}`,
    data: { STT: 1, MA_BN: `BN${k}`, HO_TEN: `Nguyễn Văn ${k}`, MA_THE_BHYT: 'DN4797932146123', NGAY_VAO: `${ymd}0800`, MA_LOAI_KCB: '01', BAD_FIELD: 'x', ...extra },
  });
  const ci0 = await api('tp', 'POST', '/bhyt/checkin/save', { cskcbCode: TP, rows: [row(3, { MA_CSKCB: DQ })] });
  t('Check-in: MA_CSKCB khác cơ sở → 403', ci0.status === 403, ci0.body);
  const ci1 = await api('tp', 'POST', '/bhyt/checkin/save', { cskcbCode: TP, rows: [row(3, { HO_TEN: '' })] });
  t('Check-in thiếu HO_TEN → 400', ci1.status === 400, ci1.body);
  const ci = await api('tp', 'POST', '/bhyt/checkin/save', { cskcbCode: TP, rows: [row(3), row(4)] });
  let cl = await api('tp', 'GET', `/bhyt/checkin?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Check-in: lưu 2 dòng, gắn MA_CSKCB, bỏ trường lạ', ci.body.saved === 2 && cl.body.rows.length === 2 && cl.body.rows[0].data.MA_CSKCB === TP && !('BAD_FIELD' in cl.body.rows[0].data) && cl.body.fields.length === 26, cl.body);
  const kq0 = await api('tp', 'POST', '/bhyt/checkin/ket-qua', { cskcbCode: TP, action: 'checkin', items: [] });
  t('Sync check-in không chọn bệnh nhân → 400 như WinSoft', kq0.status === 400 && /Chọn bệnh nhân/.test(kq0.body.error), kq0.body);
  const kq = await api('tp', 'POST', '/bhyt/checkin/ket-qua', { cskcbCode: TP, action: 'checkin', items: [{ maLk: 'LK3', ok: true, maGiaoDich: 'CI-1', result: '200' }, { maLk: 'LK4', ok: false, result: 'Thẻ hết hạn' }] });
  cl = await api('tp', 'GET', `/bhyt/checkin?cskcbCode=${TP}&from=${today}&to=${today}&daGui=1`);
  const loi = await api('tp', 'GET', `/bhyt/checkin?cskcbCode=${TP}&from=${today}&to=${today}&daGui=0`);
  t('Sync check-in: 1 đã gửi, 1 lỗi (lọc Đã gửi)', kq.body.sent === 1 && kq.body.failed === 1 && cl.body.rows.length === 1 && loi.body.rows[0].status === 'loi', { kq: kq.body, loi: loi.body.rows });
  const re = await api('tp', 'POST', '/bhyt/checkin/save', { cskcbCode: TP, rows: [row(3, { HO_TEN: 'Đổi tên' }), row(4)] });
  cl = await api('tp', 'GET', `/bhyt/checkin?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Lưu lại: dòng đã gửi giữ nguyên, dòng lỗi về chưa gửi', re.body.saved === 1 && re.body.kept === 1 && cl.body.rows.find((r) => r.ma_lk === 'LK3').data.HO_TEN === 'Nguyễn Văn 3' && cl.body.rows.find((r) => r.ma_lk === 'LK4').status === 'chua_gui', cl.body.rows);
  const kqx = await api('tp', 'POST', '/bhyt/checkin/ket-qua', { cskcbCode: TP, action: 'checkin', items: [{ maLk: 'LK99', ok: true }] });
  t('Sync check-in MA_LK chưa có dữ liệu → 404', kqx.status === 404, kqx.body);

  // ---- Nhập file XML
  const file = {
    cskcbCode: TP, fileName: `KCB${TP}_${ymd}.xml`, loai: 'GIAMDINHHS', maCskcb: TP, ngayLap: ymd,
    hoSo: [
      { maLk: 'LK1', hoTen: 'A', maThe: 'DN1', tTongchi: 100000, tBhtt: 80000, tables: { XML1: [{ MA_LK: 'LK1' }] } },
      { maLk: 'LK2', hoTen: 'B', tTongchi: 199000, tBhtt: 160000 },
      { maLk: 'WS-OLD', hoTen: 'C', tTongchi: 50000, tBhtt: 40000 },
    ],
  };
  const imDq = await api('tp', 'POST', '/bhyt/nhap-xml/save', { ...file, maCskcb: DQ });
  t('Nhập XML của cơ sở khác → 403', imDq.status === 403, imDq.body);
  const im = await api('tp', 'POST', '/bhyt/nhap-xml/save', file);
  t('Nhập XML: 3 hồ sơ, tổng chi 349.000', im.status === 200 && im.body.so_hs === 3 && im.body.t_tongchi === 349000, im.body);
  const imDup = await api('tp', 'POST', '/bhyt/nhap-xml/save', file);
  t('Nhập trùng file → 409', imDup.status === 409, imDup.body);
  const gi = await api('tp', 'GET', `/bhyt/nhap-xml/get?cskcbCode=${TP}&id=${im.body.id}`);
  t('Xem file đã nhập: giữ bảng XML1', gi.body.hoSo.length === 3 && gi.body.hoSo[0].tables.XML1[0].MA_LK === 'LK1', gi.body);
  const dc = await api('tp', 'GET', `/bhyt/nhap-xml/doi-chieu?cskcbCode=${TP}&id=${im.body.id}`);
  const kq2 = Object.fromEntries(dc.body.rows.map((r) => [r.ma_lk, r.ket_qua]));
  t('Đối chiếu: LK1 khớp, LK2 lệch tổng chi, WS-OLD không có trên HIS mới', kq2.LK1 === 'Khớp' && kq2.LK2 === 'Lệch tổng chi' && kq2['WS-OLD'] === 'Không có trên HIS mới' && dc.body.khop === 1 && dc.body.lech === 1 && dc.body.khong_co === 1, dc.body);
  const dqGet = await api('dq', 'GET', `/bhyt/nhap-xml/get?cskcbCode=${DQ}&id=${im.body.id}`);
  t('Cơ sở khác không xem được file đã nhập', dqGet.status === 404, dqGet.body);
  const ls = await api('tp', 'GET', `/bhyt/nhap-xml?cskcbCode=${TP}`);
  const del = await api('tp', 'POST', '/bhyt/nhap-xml/xoa', { cskcbCode: TP, id: im.body.id });
  const ls2 = await api('tp', 'GET', `/bhyt/nhap-xml?cskcbCode=${TP}`);
  t('Danh sách / xóa file đã nhập', ls.body.rows.length === 1 && del.status === 200 && ls2.body.rows.length === 0, { ls: ls.body, del: del.body });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
