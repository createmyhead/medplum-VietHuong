/** Kiểm thử đợt 8i — xác nhận chiết khấu (/ck/*) + chương trình ưu đãi trên phiếu thu — PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('Chiết khấu / khuyến mãi');
const core = await startCore();
const { api } = core;
const TP = '75440';
const DQ = '75298';
const d = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const row = (k, extra = {}) => ({ lineKey: `ChargeItem/${k}`, nguoi: 'BS Nguyễn A', encounterRef: 'Encounter/e1', patient: 'Trần B', ngay: d, maDv: 'SA-BUNG', tenDv: 'Siêu âm bụng', thanhTien: 250000, pct: 10, ...extra });
try {
  const x1 = await api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [row('c1'), row('c2', { thanhTien: 100000, pct: 15, nguoi: 'BS Lê C' })] });
  t('Xác nhận 2 dòng', x1.status === 200 && x1.body.them === 2, x1.body);
  const x2 = await api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [row('c1', { pct: 50 }), row('c3')] });
  const l = await api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=thuc-hien&from=${d}&to=${d}`);
  const c1 = l.body.rows.find((r) => r.line_key === 'ChargeItem/c1');
  t('Dòng đã chốt không ghi đè (giữ 10% = 25.000); thêm dòng mới', x2.body.them === 1 && x2.body.bo_qua === 1 && l.body.rows.length === 3 && c1.tien_ck === 25000 && c1.pct === 10, l.body.rows);
  const other = await api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=chi-dinh&from=${d}&to=${d}`);
  const gt = await api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'gioi-thieu', rows: [row('c1', { nguoi: 'GT01 · Phạm D', pct: 5 })] });
  t('Cùng dòng chốt riêng theo loại (chỉ định rỗng, giới thiệu chốt được)', other.body.rows.length === 0 && gt.body.them === 1, other.body);
  const bad = await Promise.all([
    api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'xyz', rows: [row('z')] }),
    api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [row('z', { pct: 120 })] }),
    api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [row('z', { nguoi: '' })] }),
    api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [row('z', { encounterRef: 'PatientReceive/9' })] }),
    api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [] }),
    api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=thuc-hien`),
  ]);
  t('Loại sai / % > 100 / thiếu người / lượt WinSoft / rỗng / thiếu kỳ → 400', bad.every((r) => r.status === 400), bad.map((r) => r.body));
  const th = await api('tp', 'GET', `/ck/tong-hop?cskcbCode=${TP}&loai=thuc-hien&from=${d}&to=${d}`);
  const a = th.body.rows.find((r) => r.nguoi === 'BS Nguyễn A');
  t('Tổng hợp theo người', th.body.rows.length === 2 && a.so_dong === 2 && a.tien_ck === 50000 && a.thanh_tien === 500000, th.body.rows);
  const huyNo = await api('tp', 'POST', '/ck/huy', { cskcbCode: TP, loai: 'thuc-hien', lineKeys: ['ChargeItem/c1'] });
  const huy = await api('tp', 'POST', '/ck/huy', { cskcbCode: TP, loai: 'thuc-hien', lineKeys: ['ChargeItem/c1'], lyDo: 'Nhầm bác sĩ' });
  const l2 = await api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=thuc-hien&from=${d}&to=${d}`);
  const lgt = await api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=gioi-thieu&from=${d}&to=${d}`);
  t('Bỏ chốt bắt buộc lý do; chỉ bỏ đúng loại', huyNo.status === 400 && huy.body.huy === 1 && l2.body.rows.length === 2 && lgt.body.rows.length === 1, { huyNo: huyNo.body, l2: l2.body });
  const re = await api('tp', 'POST', '/ck/xac-nhan', { cskcbCode: TP, loai: 'thuc-hien', rows: [row('c1', { pct: 20 })] });
  const l3 = await api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=thuc-hien&from=${d}&to=${d}`);
  t('Chốt lại sau khi bỏ với % mới', re.body.them === 1 && l3.body.rows.find((r) => r.line_key === 'ChargeItem/c1').tien_ck === 50000, l3.body);
  const dq = await api('dq', 'GET', `/ck/ds?cskcbCode=${TP}&loai=thuc-hien&from=${d}&to=${d}`);
  const dqHuy = await api('dq', 'POST', '/ck/huy', { cskcbCode: DQ, loai: 'thuc-hien', lineKeys: ['ChargeItem/c2'], lyDo: 'x' });
  const l4 = await api('tp', 'GET', `/ck/ds?cskcbCode=${TP}&loai=thuc-hien&from=${d}&to=${d}`);
  t('Cơ sở khác: không xem (403), không bỏ chốt của Tân Phú', dq.status === 403 && dqHuy.body.huy === 0 && l4.body.rows.length === 3, { dq: dq.status, dqHuy: dqHuy.body });
  const pt = await api('tp', 'POST', '/cash/receipt', { cskcbCode: TP, amount: 90000, encounterId: 'aaaaaaaa-0000-4000-8000-000000000009', bookType: 'thu', discountAmount: 10000, promotionCode: 'KM10', promotionName: 'Ưu đãi tháng 12' });
  const ds = await api('tp', 'GET', `/vp/phieu-thu?cskcbCode=${TP}&from=${d}&to=${d}`);
  const r = (Array.isArray(ds.body) ? ds.body : []).find((x) => x.doc_number === pt.body.receiptNo);
  t('Phiếu thu ghi chương trình ưu đãi + tiền giảm', pt.status === 201 && r?.promotion_code === 'KM10' && r?.promotion_name === 'Ưu đãi tháng 12' && Number(r?.discount_amount) === 10000, { pt: pt.body, r });
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
