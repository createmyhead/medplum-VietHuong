// Viện phí WinSoft — tính tiền như frmVP_PhieuThuTien (hàm thuần, không cần DB). node test/winsoft-vien-phi.test.mjs
import assert from 'node:assert/strict';
const vp = await import('../src/winsoft-vien-phi.mjs');
let pass = 0, fail = 0;
async function t(name, fn) {
  try { await fn(); pass++; console.log(`  ✓ ${name}`); } catch (e) { fail++; console.log(`  ✗ ${name}\n    ${e.message}`); }
}
const svc = (o) => ({ receiptId: 1, receiveId: 9, quantity: 1, servicePrice: 36500, disparityPrice: 0, objectCode: 1, salesOff: 0, promDV: 0, promBHYT: 0, promPThu: 0, pk: 0, pkDisp: 0, rateBHYT: 100, rateBHYT_DV: 100, bhytPay: 0, sytPay: 0, patientPay: 0, amount: 36500, serviceModuleCode: 'KCB', ...o });
const drug = (o) => ({ rowIdDetail: 5, quantity: 10, unitPrice: 1200, amount: 12000, objectCode: 1, disparityPrice: 0, salesOff: 0, promDV: 0, promBHYT: 0, promPThu: 0, pk: 0, pkDisp: 0, rateBHYT_DV: 100, bhytPay: 12000, sytPay: 0, patientPay: 0, ...o });
const C = { objectCode: 1, tileBHYT: 80, tileSYT: 0, traiTuyen: 0, capCuu: 0, chuyenVien: 0, sumBHYT: 500000, underPrice: 379500, ttien: 2, mgDct: false };

await t('Làm tròn như .NET: AwayFromZero và ToEven', () => {
  assert.equal(vp.roundAway(2.5), 3);
  assert.equal(vp.roundAway(-2.5), -3);
  assert.equal(vp.roundEven(2.5), 2);
  assert.equal(vp.roundEven(3.5), 4);
  assert.equal(vp.roundAway(1.005, 2), 1.01);
});
await t('BHYT 80% trên mức: BHYT trả 80%, BN cùng chi trả 20%, thực thu = cùng chi trả', () => {
  const s = [svc()], d = [drug()];
  const r = vp.tinhPhieuThu(s, d, C);
  assert.equal(s[0].bhytPay, 29200);
  assert.equal(s[0].patientPay, 7300);
  assert.equal(d[0].bhytPay, 9600);
  assert.equal(d[0].patientPay, 2400);
  assert.equal(r.bhytPay, 38800);
  assert.equal(r.bhytPatientPay, 9700);
  assert.equal(r.totalBHYT, 48500);
  assert.equal(r.totalReal, 9700);
});
await t('Dưới mức 15% lương cơ sở, đúng tuyến → BHYT trả 100%; trái tuyến không cấp cứu → không áp', () => {
  const s = [svc()], d = [drug()];
  const r = vp.tinhPhieuThu(s, d, { ...C, sumBHYT: 48500 });
  assert.equal(s[0].bhytPay, 36500);
  assert.equal(d[0].bhytPay, 12000);
  assert.equal(r.totalReal, 0);
  const s2 = [svc()];
  assert.equal(vp.tinhPhieuThu(s2, [], { ...C, sumBHYT: 48500, traiTuyen: 1 }).totalReal, 7300);
  const s3 = [svc()];
  assert.equal(vp.tinhPhieuThu(s3, [], { ...C, sumBHYT: 48500, traiTuyen: 1, capCuu: 1 }).totalReal, 0);
});
await t('BN dịch vụ: thu đủ giá + phụ thu; dòng không chọn không tính', () => {
  const s = [svc({ objectCode: 2, servicePrice: 40000, amount: 40000 }), svc({ receiptId: 2, objectCode: 2, servicePrice: 20000, disparityPrice: 5000, check: false })];
  const r = vp.tinhPhieuThu(s, [drug({ objectCode: 2, bhytPay: 0 })], { ...C, objectCode: 2, tileBHYT: 0 });
  assert.equal(r.thuPhi, 52000);
  assert.equal(r.surcharge, 0);
  assert.equal(r.totalReal, 52000);
  assert.equal(r.totalAmount, 52000);
});
await t('BN BHYT có DV ngoài BHYT + phụ thu (như phiếu thật 38.000 = 18.000 + 20.000)', () => {
  const s = [svc({ objectCode: 2, servicePrice: 18000, amount: 18000 }), svc({ receiptId: 2, disparityPrice: 20000 })];
  const r = vp.tinhPhieuThu(s, [], { ...C, sumBHYT: 36500 });
  assert.equal(r.thuPhi, 18000);
  assert.equal(r.surcharge, 20000);
  assert.equal(r.totalReal, 38000);
});
await t('Mã phiếu thu: yyyyMMddHHmmssfff + 4 số', () => {
  assert.match(vp.newBanksAccountCode(new Date('2026-12-09T08:10:46.700Z'), () => 0.5), /^20261209081046700\d{4}$/);
});
await t('Kiểm tra đầu vào thu tiền', () => {
  assert.ok(vp.validateThu({}).length >= 3);
  assert.deepEqual(vp.validateThu({ patientReceiveId: 1, noteBookId: 101, expectedTotalReal: 0 }), []);
  assert.ok(vp.validateThu({ patientReceiveId: 1, noteBookId: 101, expectedTotalReal: 0, services: ['x'] }).length);
});
console.log(`Viện phí WinSoft: ${pass} đạt, ${fail} lỗi`);
if (fail) process.exit(1);
