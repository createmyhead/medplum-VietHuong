/** Kiểm thử đợt 4c — tiện ích / hệ thống: QR CCCD, sao lưu, gửi mail (máy chủ SMTP giả), doanh thu ngày lên App, thiết lập LCD. */
import net from 'node:net';
import { startCore, tester } from './harness.mjs';

// Máy chủ SMTP giả (không TLS) để kiểm tra gửi mail thật qua socket
const mails = [];
const smtp = net.createServer((s) => {
  let data = false;
  let buf = '';
  let cur = { rcpt: [], body: '' };
  s.write('220 fake ESMTP\r\n');
  s.on('data', (d) => {
    buf += d.toString('utf8');
    let i;
    while ((i = buf.indexOf('\r\n')) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (data) {
        if (line === '.') {
          data = false;
          mails.push(cur);
          cur = { rcpt: [], body: '' };
          s.write('250 queued\r\n');
        } else cur.body += `${line}\n`;
        continue;
      }
      const c = line.slice(0, 4).toUpperCase();
      if (c === 'EHLO') s.write('250-fake\r\n250 AUTH PLAIN\r\n');
      else if (c === 'AUTH') s.write(Buffer.from(line.slice(11), 'base64').toString().includes('secret') ? '235 ok\r\n' : '535 bad\r\n');
      else if (c === 'MAIL') s.write('250 ok\r\n');
      else if (c === 'RCPT') {
        if (line.includes('reject@')) s.write('550 no such user\r\n');
        else {
          cur.rcpt.push(line);
          s.write('250 ok\r\n');
        }
      } else if (c === 'DATA') {
        data = true;
        s.write('354 go\r\n');
      } else if (c === 'QUIT') {
        s.write('221 bye\r\n');
        s.end();
      } else s.write('500 ?\r\n');
    }
  });
});
await new Promise((r) => smtp.listen(0, r));
process.env.SMTP_URL = `smtp://his%40vh.vn:secret@127.0.0.1:${smtp.address().port}`;
process.env.SMTP_FROM = 'HIS Việt Hương <his@vh.vn>';

const t = tester('Hệ thống');
const core = await startCore();
const { api, pool } = core;
const TP = '75440';
const DQ = '75298';
const today = (await pool.query(`SELECT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS d`)).rows[0].d;
try {
  // ---- QR CCCD
  const bad = await api('tp', 'POST', '/ht/qr-log/save', { cskcbCode: TP, loai: 'cccd', soGiayTo: '1234' });
  t('CCCD sai định dạng → 400', bad.status === 400, bad.body);
  const badBh = await api('tp', 'POST', '/ht/qr-log/save', { cskcbCode: TP, loai: 'bhyt', soGiayTo: 'XX12' });
  t('Mã thẻ BHYT sai định dạng → 400', badBh.status === 400, badBh.body);
  const q1 = await api('tp', 'POST', '/ht/qr-log/save', { cskcbCode: TP, loai: 'cccd', soGiayTo: '075199001234', hoTen: 'Trần Thị B', ngaySinh: '01011990', gioiTinh: 'Nữ', diaChi: 'Tân Phú', ngayCap: '01012021' });
  const q2 = await api('tp', 'POST', '/ht/qr-log/save', { cskcbCode: TP, loai: 'cccd', soGiayTo: '075199001234', hoTen: 'Trần Thị B' });
  t('Ghi nhật ký QR CCCD, đếm lần quét trong ngày', q1.status === 200 && q1.body.lan_trong_ngay === 1 && q2.body.lan_trong_ngay === 2, { q1: q1.body, q2: q2.body });
  await api('tp', 'POST', '/ht/qr-log/save', { cskcbCode: TP, loai: 'bhyt', soGiayTo: 'dn4797932146123', ketQua: 'canh-bao', ghiChu: 'Thẻ hết hạn' });
  const ql = await api('tp', 'GET', `/ht/qr-log?cskcbCode=${TP}&from=${today}&to=${today}`);
  const qs = await api('tp', 'GET', `/ht/qr-log?cskcbCode=${TP}&so=DN4797932146123`);
  t('Danh sách nhật ký QR (lọc theo số, mã thẻ viết hoa)', ql.body.rows.length === 3 && qs.body.rows.length === 1 && qs.body.rows[0].ket_qua === 'canh-bao', ql.body);
  const qdq = await api('dq', 'GET', `/ht/qr-log?cskcbCode=${DQ}`);
  t('Cơ sở khác không thấy nhật ký QR của Tân Phú', qdq.status === 200 && qdq.body.rows.length === 0, qdq.body);

  // ---- Sao lưu
  const sl0 = await api('tp', 'POST', '/ht/sao-luu', { cskcbCode: TP });
  t('Nhân viên cơ sở không được sao lưu CSDL → 403', sl0.status === 403, sl0.body);
  const sl = await api('admin', 'POST', '/ht/sao-luu', { cskcbCode: TP });
  t(
    'Quản trị: sao lưu toàn bộ bảng core (có site, qr_check_log)',
    sl.status === 200 && sl.body.table_count >= 20 && sl.body.backup.tables.site.length >= 4 && sl.body.backup.tables.qr_check_log.length === 3 && sl.body.file_name.endsWith('.json'),
    { n: sl.body.table_count, f: sl.body.file_name }
  );
  const ls = await api('admin', 'GET', `/ht/sao-luu/lich-su?cskcbCode=${TP}`);
  const ls0 = await api('tp', 'GET', `/ht/sao-luu/lich-su?cskcbCode=${TP}`);
  t('Lịch sử sao lưu (chỉ quản trị)', ls.body.rows.length === 1 && ls.body.rows[0].total_rows === sl.body.total_rows && ls0.status === 403, ls.body);

  // ---- Email
  const e0 = await api('tp', 'POST', '/ht/email/gui', { cskcbCode: TP, to: 'abc', subject: 'x' });
  t('Mail người nhận sai → 400', e0.status === 400, e0.body);
  const e1 = await api('tp', 'POST', '/ht/email/gui', { cskcbCode: TP, to: 'bs@vh.vn', subject: '' });
  t('Thiếu tiêu đề → 400', e1.status === 400, e1.body);
  const pdf = Buffer.from('%PDF-1.4 kết quả xét nghiệm').toString('base64');
  const e2 = await api('tp', 'POST', '/ht/email/gui', { cskcbCode: TP, to: 'bs@vh.vn; kh@vh.vn', subject: 'Kết quả xét nghiệm', body: 'Gửi anh/chị kết quả.', fileName: 'KQXN.pdf', fileBase64: pdf });
  t('Gửi mail kèm PDF qua SMTP → đã gửi', e2.status === 200 && e2.body.status === 'da_gui' && mails.length === 1 && mails[0].rcpt.length === 2 && mails[0].body.includes('KQXN.pdf') && mails[0].body.includes('=?UTF-8?B?'), { r: e2.body, m: mails.length });
  const e3 = await api('tp', 'POST', '/ht/email/gui', { cskcbCode: TP, to: 'reject@vh.vn', subject: 'Thử' });
  t('Máy chủ từ chối người nhận → trạng thái lỗi, lưu lý do', e3.status === 200 && e3.body.status === 'loi' && /550/.test(e3.body.error), e3.body);
  const el = await api('tp', 'GET', `/ht/email?cskcbCode=${TP}`);
  t('Danh sách thư (đã gửi / lỗi), cờ SMTP', el.body.smtp === true && el.body.rows.length === 2 && el.body.rows.some((r) => r.status === 'loi' && r.attempts === 1), el.body);
  const rs = await api('tp', 'POST', '/ht/email/gui-lai', { cskcbCode: TP, id: el.body.rows.find((r) => r.status === 'da_gui').id });
  t('Gửi lại thư đã gửi → 400', rs.status === 400, rs.body);
  const rdq = await api('dq', 'POST', '/ht/email/gui-lai', { cskcbCode: DQ, id: e3.body.id });
  t('Cơ sở khác không gửi lại thư của Tân Phú', rdq.status === 404, rdq.body);

  // ---- Doanh thu ngày lên App (cash_ledger)
  await pool.query(
    `INSERT INTO cash_ledger (cskcb_code, doc_number, direction, amount, encounter_id, status, book_type) VALUES
       ($1, 'PT-1', 'I', 300000, '11111111-0000-4000-8000-000000000001', 'posted', 'thu'),
       ($1, 'PT-2', 'I', 200000, '11111111-0000-4000-8000-000000000002', 'posted', 'thu'),
       ($1, 'PT-3', 'I', 999000, '11111111-0000-4000-8000-000000000003', 'cancelled', 'thu'),
       ($1, 'HT-1', 'O', 50000, '11111111-0000-4000-8000-000000000001', 'posted', 'hoan'),
       ($2, 'PT-9', 'I', 700000, NULL, 'posted', 'thu')`,
    [TP, DQ]
  );
  const dt = await api('tp', 'GET', `/ht/doanh-thu-ngay?cskcbCode=${TP}&from=${today}&to=${today}`);
  const d0 = dt.body.rows[0];
  t('Lấy số liệu: thu 500.000, chi 50.000, 3 phiếu, bỏ phiếu hủy, chỉ cơ sở mình', d0?.thu === 500000 && d0.chi === 50000 && d0.con_lai === 450000 && d0.so_phieu === 3 && d0.da_gui === false, dt.body);
  const fut = await api('tp', 'POST', '/ht/doanh-thu-ngay/gui', { cskcbCode: TP, from: today, to: '2999-01-01' });
  t('Gửi doanh thu ngày tương lai → 400', fut.status === 400, fut.body);
  const g = await api('tp', 'POST', '/ht/doanh-thu-ngay/gui', { cskcbCode: TP, from: today, to: today });
  const app = await api('tp', 'GET', `/ht/app/doanh-thu?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Gửi doanh thu lên App → App đọc được', g.body.so_ngay === 1 && app.body.rows[0].thu === 500000 && app.body.rows[0].chi_tiet.length === 2, app.body);
  await pool.query(`INSERT INTO cash_ledger (cskcb_code, doc_number, direction, amount, status, book_type) VALUES ($1, 'PT-4', 'I', 100000, 'posted', 'thu')`, [TP]);
  const dt2 = await api('tp', 'GET', `/ht/doanh-thu-ngay?cskcbCode=${TP}&from=${today}&to=${today}`);
  t('Phát sinh sau khi gửi → báo lệch để gửi lại', dt2.body.rows[0].da_gui === true && dt2.body.rows[0].lech === true, dt2.body.rows);
  const appDq = await api('dq', 'GET', `/ht/app/doanh-thu?cskcbCode=${TP}`);
  t('Cơ sở khác không đọc doanh thu App của Tân Phú', appDq.status === 403, appDq.body);

  // ---- Thiết lập màn hình LCD 2 dãy số
  const lcd = await api('tp', 'POST', '/dm/pref/save', { cskcbCode: TP, key: 'lcd-2-day-so', value: { title: 'PHÒNG KHÁM', kb: { x: 10, y: 20, size: 120 } } });
  const lcdGet = await api('tp', 'GET', `/dm/pref?cskcbCode=${TP}&key=lcd-2-day-so`);
  t('Lưu / đọc cấu hình LCD 2 dãy số', lcd.status === 200 && lcdGet.body.value?.kb?.size === 120, lcdGet.body);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  smtp.close();
  process.exit(fail ? 1 : 0);
}
