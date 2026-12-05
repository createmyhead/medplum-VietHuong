/**
 * Kiểm thử Luồng 1 — Viện phí trên PostgreSQL thật qua HTTP.
 * Chạy: node services/core/test/vien-phi.test.mjs  (cần TEST_DATABASE_URL hoặc EMBEDDED_PG_DIR)
 */
import { startCore, tester } from './harness.mjs';

const t = tester('Viện phí');
const core = await startCore();
const { api } = core;
const ENC = 'aaaaaaaa-0000-4000-8000-000000000001';
const TP = '75440';
try {
  // Tạm ứng 500k, thu 300k dùng 200k tạm ứng + 100k tiền mặt
  const tu = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 500000, encounterId: ENC, bookType: 'tam_ung', patientDisplay: 'Nguyễn Văn A' });
  t('Lập phiếu tạm ứng', tu.status === 201 && tu.body.receiptNo === 'TU-000001', tu.body);
  let bal = await api('tp', 'GET', `/cash/advance-balance?cskcbCode=${TP}&encounterId=${ENC}`);
  t('Số dư tạm ứng 500.000', bal.body.balance === 500000, bal.body);

  const over = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 0, advanceUsed: 600000, encounterId: ENC, bookType: 'thu' });
  t('Chặn trừ tạm ứng vượt số dư', over.status === 409, over.body);

  const pt = await api('tp', 'POST', '/cash/receipt', {
    cskcbCode: TP, amount: 100000, advanceUsed: 200000, encounterId: ENC, bookType: 'thu', patientDisplay: 'Nguyễn Văn A',
    lines: [{ chargeId: 'c1', name: 'Khám nội', amount: 150000 }, { chargeId: 'c2', name: 'Công thức máu', amount: 150000 }],
  });
  t('Lập phiếu thu có trừ tạm ứng', pt.status === 201 && pt.body.receiptNo === 'PT-000001' && pt.body.advanceUsed === 200000, pt.body);
  bal = await api('tp', 'GET', `/cash/advance-balance?cskcbCode=${TP}&encounterId=${ENC}`);
  t('Số dư tạm ứng còn 300.000 sau khi trừ', bal.body.balance === 300000, bal.body);

  // Hoàn tiền DV không làm giảm tạm ứng; hoàn ứng vượt số dư bị chặn
  const hdv = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 50000, encounterId: ENC, bookType: 'hoan', refundKind: 'dich_vu' });
  t('Hoàn tiền dịch vụ', hdv.status === 201, hdv.body);
  bal = await api('tp', 'GET', `/cash/advance-balance?cskcbCode=${TP}&encounterId=${ENC}`);
  t('Hoàn DV không trừ số dư tạm ứng', bal.body.balance === 300000 && bal.body.serviceRefunds === 50000, bal.body);
  const hu = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 400000, encounterId: ENC, bookType: 'hoan' });
  t('Chặn hoàn ứng vượt số dư', hu.status === 409, hu.body);

  // Hủy phiếu thu: bắt buộc lý do
  const noReason = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: pt.body.id, reason: '   ' });
  t('Hủy phiếu thu không lý do → từ chối', noReason.status === 400 && /lý do/.test(noReason.body.error), noReason.body);
  // Cơ sở khác không thấy/không hủy được
  const other = await api('dq', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: pt.body.id, reason: 'x' });
  t('Nhân viên cơ sở khác không hủy được (403)', other.status === 403, other.body);
  const otherList = await api('dq', 'GET', `/vp/phieu-thu?cskcbCode=${TP}`);
  t('Nhân viên cơ sở khác không xem được sổ thu TP', otherList.status === 403, otherList.body);
  const dqList = await api('dq', 'GET', '/vp/phieu-thu?cskcbCode=75298');
  t('Sổ thu Định Quán không có phiếu của Tân Phú', dqList.status === 200 && dqList.body.length === 0, dqList.body);

  // Xuất hóa đơn → không hủy phiếu thu được cho tới khi hủy hóa đơn
  const hd = await api('tp', 'POST', '/vp/hoa-don/save', {
    cskcbCode: TP, receiptIds: [pt.body.id], invoiceForm: '1', invoiceSymbol: 'C26TVH', customerName: 'Nguyễn Văn A', taxCode: '', vatPct: 0,
  });
  t('Xuất hóa đơn từ phiếu thu', hd.status === 200 && hd.body.invoice_no === '0000001' && Number(hd.body.total) === 100000, hd.body);
  const hd2 = await api('tp', 'POST', '/vp/hoa-don/save', { cskcbCode: TP, receiptIds: [pt.body.id], invoiceSymbol: 'C26TVH', customerName: 'A' });
  t('Chặn xuất hóa đơn trùng phiếu thu', hd2.status === 409, hd2.body);
  const hdTu = await api('tp', 'POST', '/vp/hoa-don/save', { cskcbCode: TP, receiptIds: [tu.body.id], invoiceSymbol: 'C26TVH', customerName: 'A' });
  t('Chặn xuất hóa đơn cho phiếu tạm ứng', hdTu.status === 409, hdTu.body);
  const blocked = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: pt.body.id, reason: 'Thu nhầm' });
  t('Chặn hủy phiếu đã xuất hóa đơn', blocked.status === 409 && /hóa đơn/.test(blocked.body.error), blocked.body);
  const huyHd0 = await api('tp', 'POST', '/vp/hoa-don/huy', { cskcbCode: TP, id: hd.body.id, reason: '' });
  t('Hủy hóa đơn không lý do → từ chối', huyHd0.status === 400, huyHd0.body);
  const huyHd = await api('tp', 'POST', '/vp/hoa-don/huy', { cskcbCode: TP, id: hd.body.id, reason: 'Sai thông tin khách' });
  t('Hủy hóa đơn có lý do', huyHd.status === 200 && huyHd.body.status === 'cancelled' && huyHd.body.cancel_reason === 'Sai thông tin khách', huyHd.body);

  // Không phải người lập (cùng cơ sở) — dùng admin lập phiếu, nhân viên TP hủy → 403
  const ptAdmin = await api('admin', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 20000, bookType: 'thu' });
  const notOwner = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: ptAdmin.body.id, reason: 'x' });
  t('Chỉ người lập hoặc quản trị được hủy', notOwner.status === 403, notOwner.body);

  // Hủy tạm ứng khi đã dùng → chặn
  const huyTu = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: tu.body.id, reason: 'Nhầm' });
  t('Chặn hủy tạm ứng đã trừ vào phiếu thu', huyTu.status === 409, huyTu.body);

  // Hủy phiếu thu hợp lệ → lưu người/giờ/lý do, trả lại tạm ứng
  const ok = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: pt.body.id, reason: 'Thu nhầm bệnh nhân' });
  t(
    'Hủy phiếu thu: lưu lý do, người hủy, giờ hủy',
    ok.status === 200 && ok.body.status === 'cancelled' && ok.body.cancel_reason === 'Thu nhầm bệnh nhân' && ok.body.cancelled_by === 'Practitioner/tp' && !!ok.body.cancelled_at,
    ok.body
  );
  t('Nhật ký có dòng lập + hủy', ok.body.audit?.map((a) => a.action).join(',') === 'lap,huy', ok.body.audit);
  const again = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: pt.body.id, reason: 'lần 2' });
  t('Không hủy lại phiếu đã hủy', again.status === 409, again.body);
  bal = await api('tp', 'GET', `/cash/advance-balance?cskcbCode=${TP}&encounterId=${ENC}`);
  t('Hủy phiếu thu trả lại tạm ứng (500.000)', bal.body.balance === 500000, bal.body);

  // Phiếu khác ngày: nhân viên không hủy được, quản trị được
  const old = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 10000, bookType: 'thu' });
  await core.pool.query(`UPDATE cash_ledger SET posted_at = now() - interval '2 day' WHERE id = $1`, [old.body.id]);
  const oldStaff = await api('tp', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: old.body.id, reason: 'x' });
  t('Phiếu khác ngày: nhân viên không hủy được', oldStaff.status === 403, oldStaff.body);
  const oldAdmin = await api('admin', 'POST', '/vp/phieu-thu/huy', { cskcbCode: TP, id: old.body.id, reason: 'Quản trị hủy' });
  t('Phiếu khác ngày: quản trị hủy được', oldAdmin.status === 200 && oldAdmin.body.status === 'cancelled', oldAdmin.body);

  // Sổ thu tổng hợp: phiếu hủy tách riêng
  const so = await api('tp', 'GET', `/vp/so-thu?cskcbCode=${TP}`);
  const thuRow = so.body.rows?.find((r) => r.book_type === 'thu' && r.nguoi_thu === 'Practitioner/tp');
  t('Sổ thu: đếm phiếu hủy riêng, không cộng vào tiền thu', thuRow && thuRow.so_huy === 1 && thuRow.tien_huy === 100000, so.body);

  // Quyển sổ: thêm, trùng, hết số
  const qs = await api('tp', 'POST', '/vp/quyen-so/save', { cskcbCode: TP, symbol: 'pt2', name: 'Quyển 2', bookType: 'thu', fromNo: 1, toNo: 1 });
  t('Thêm quyển sổ PT2', qs.status === 200 && qs.body.id, qs.body);
  const dup = await api('tp', 'POST', '/vp/quyen-so/save', { cskcbCode: TP, symbol: 'PT2', bookType: 'thu' });
  t('Chặn quyển sổ trùng', dup.status === 409, dup.body);
  const r1 = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 1000, symbol: 'PT2' });
  const r2 = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 1000, symbol: 'PT2' });
  t('Quyển sổ hết số → chặn', r1.status === 201 && r1.body.receiptNo === 'PT2-000001' && r2.status === 409, [r1.body, r2.body]);

  // Ghi chú DVKT
  const gc = await api('tp', 'POST', '/vp/ghi-chu-dvkt/save', { cskcbCode: TP, serviceCode: 'XN001', serviceName: 'Glucose', note: 'Nhịn ăn 8 giờ' });
  const gcl = await api('tp', 'GET', `/vp/ghi-chu-dvkt?cskcbCode=${TP}`);
  t('Khai báo ghi chú cảnh báo DVKT', gc.status === 200 && gcl.body[0]?.note === 'Nhịn ăn 8 giờ', gcl.body);
  const gcDq = await api('dq', 'GET', '/vp/ghi-chu-dvkt?cskcbCode=75298');
  t('Ghi chú DVKT tách theo cơ sở', gcDq.body.length === 0, gcDq.body);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
