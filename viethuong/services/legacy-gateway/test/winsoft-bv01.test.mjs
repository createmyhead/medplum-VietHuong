import assert from 'node:assert/strict';
import test from 'node:test';
import { bv01Tinh, bv01Validate, lieuDung, round, rtfText } from '../src/winsoft-bv01.mjs';
import { WINSOFT_STMTS, WRITE_SPS } from '../src/winsoft-write.mjs';

test('BV01: chỉ gọi SP WinSoft trong danh sách cho phép', () => {
  assert.ok(WRITE_SPS['bv01-luu'].includes('proIUReportBHYT'));
  assert.ok(WRITE_SPS['bv01-luu'].includes('proUpdReportBHYT_Total'));
  assert.ok(WRITE_SPS['bv01-huy'].includes('proUpd_ReportBHYT'));
  assert.ok(!WRITE_SPS['bv01-huy'].includes('proIUReportBHYT'));
  assert.match(WINSOFT_STMTS.UpdPatientReceiveConfirmBV01ForReportID, /^update PatientReceive set ConfirmBV01=@ConfirmBV01 where/);
});

test('BV01: làm tròn AwayFromZero như .NET Math.Round(MidpointRounding.AwayFromZero)', () => {
  assert.equal(round(2.5, 0), 3);
  assert.equal(round(-2.5, 0), -3);
  assert.equal(round(1.005, 2), 1.01);
  assert.equal(round(37950.125, 2), 37950.13);
});

test('BV01: RTF → chữ như RichEditControl.Text (Unicode \\uN, ký hiệu danh sách, bỏ \\par cuối)', () => {
  const rtf = "{\\rtf1\\deff0{\\fonttbl{\\f0 Calibri;}}{\\colortbl ;\\red0\\green0\\blue255 ;}\\pard\\plain{\\f0 Si\\u234\\'eau \\u226\\'e2m}\\par{\\listtext\\pard -\\tab }\\pard{\\f0 Gan b\\u236\\'ecnh th\\u432\\'75\\u7901\\'3fng}\\par}";
  assert.equal(rtfText(rtf), 'Siêu âm\r\n-Gan bình thường');
  assert.equal(rtfText('chữ thường'), 'chữ thường');
  assert.equal(rtfText(''), '');
});

test('BV01: liều dùng XML như form', () => {
  assert.equal(lieuDung({ morning: '1', noon: '', afternoon: '', evening: '1', unit: 'Viên', instruction: 'Uống sau ăn' }), 'Sáng: 1 Viên, tối: 1 Viên [2 Viên/ ngày]');
  assert.equal(lieuDung({ morning: '', noon: '', afternoon: '', evening: '', unit: 'Tuýp', instruction: 'Bôi ngày 2 lần' }), 'Bôi ngày 2 lần');
});

const base = (o = {}) => ({
  hdr: { rateBhyt: 80, rateSyt: 0, traiTuyen: 0, capCuu: 0, chuyenVien: 0, ...o.hdr },
  p: { giaLamTron: 3, tienLamTron: 2, under: 379500, ...o.p },
  dv: o.dv || [],
  thuoc: o.thuoc || [],
});

test('BV01: tiền DVKT / thuốc theo tỷ lệ thẻ; dưới mức 15% lương cơ sở BHYT trả 100%', () => {
  const kham = { key: 'k1', module: 'KCB', objectCode: 1, qty: 1, price: 37500, bhytPrice: 37500, rate: 100, disparity: 0 };
  const xn = { key: 'x1', module: 'XN', objectCode: 1, qty: 1, price: 500000, bhytPrice: 500000, rate: 100, disparity: 0 };
  const c1 = bv01Tinh(base({ dv: [kham, xn] }));
  assert.equal(c1.tong.tongBh, 537500);
  assert.equal(c1.tong.bhytTra, 430000);
  assert.equal(c1.tong.bnTra, 107500);
  // dưới mức (379.500): BHYT trả toàn bộ, BN 0
  const c2 = bv01Tinh(base({ dv: [kham] }));
  assert.equal(c2.tong.bhytTra, 37500);
  assert.equal(c2.tong.bnTra, 0);
  // bỏ chọn dòng → không tính
  const c3 = bv01Tinh(base({ dv: [kham, xn] }), { boDv: ['x1'] });
  assert.equal(c3.dv.length, 1);
  // thuốc tỷ lệ thanh toán 50%
  const th = { key: 't1', qty: 10, price: 1000, rateDvTh: 50 };
  const c4 = bv01Tinh(base({ dv: [{ ...xn }], thuoc: [th] }));
  assert.equal(c4.thuoc[0].amount, 10000);
  assert.equal(c4.thuoc[0].bhytPay, 4000);
  assert.equal(c4.thuoc[0].tBntt, 5000);
});

test('BV01: kiểm tra chặn hành chính / thẻ trước khi lưu', () => {
  const hdr = {
    serial: 'GD4797920000001', address: 'x', provincialCode: '75', wardCode: '26041', careerCode: '1', ethnicId: 1, nationalityId: 1, lyDoVv: 'Khám bệnh',
    maDoiTuongKcb: '1.1', maLoaiKcb: '01', dateInto: '2026-12-01T07:30', dateOut: '2026-12-01T09:00', ngayKb: '2026-12-01T07:40', checkIn: true,
    cardFrom: '2026-01-01', cardTo: '2026-12-31', kcbbd: '75298', departmentCode: 'K01', icd10: 'K21.9', icd10Name: 'Trào ngược', tackleCode: '1', doctor: 'NV1', daCoBv01: [],
  };
  const b = { hdr, p: { ca: ['05:00', '17:00', '17:30', '20:00'] }, cchn: { NV1: 'CC1' }, kqCls: [] };
  const calc = { dv: [{ name: 'Khám', module: 'KCB', price: 37500, doctor: 'NV1', codePk: '02.1896', rate: 100, ngayYl: new Date('2026-12-01T07:40:00Z'), ngayKq: new Date('2026-12-01T07:50:00Z') }], thuoc: [] };
  assert.deepEqual(bv01Validate(b, calc).loi, []);
  assert.match(bv01Validate({ ...b, hdr: { ...hdr, address: '' } }, calc).loi[0], /địa chỉ/);
  assert.match(bv01Validate({ ...b, hdr: { ...hdr, cardTo: '2026-11-30' } }, calc).loi[0], /hết hạn/);
  assert.match(bv01Validate({ ...b, hdr: { ...hdr, dateOut: '2026-12-02T09:00' } }, calc).loi[0], /Loại KCB 01/);
  assert.match(bv01Validate({ ...b, hdr: { ...hdr, dateInto: '2026-12-01T04:30', ngayKb: '2026-12-01T04:40' } }, calc).loi[0], /ngoài lịch làm việc/);
  assert.match(bv01Validate({ ...b, cchn: {} }, calc).loi[0], /CCHN/);
  assert.match(bv01Validate(b, calc, { coIcd: false }).loi[0], /ICD10 không tồn tại/);
  // chưa check thông tuyến → hỏi, xác nhận thì qua
  assert.equal(bv01Validate({ ...b, hdr: { ...hdr, checkIn: false } }, calc).hoi.length, 1);
  assert.equal(bv01Validate({ ...b, hdr: { ...hdr, checkIn: false } }, calc, { confirm: true }).hoi.length, 0);
});
