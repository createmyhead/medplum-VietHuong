import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chiaLo, validateDuyet } from '../src/winsoft-duoc.mjs';
import { WRITE_SPS } from '../src/winsoft-write.mjs';

const opt = { giaLamTron: 3, tienLamTron: 2 };

test('chiaLo: một lô đủ — giá DV = SalesPrice', () => {
  const r = chiaLo(7, [{ rowId: '1', ton: 100, salesPrice: 2000, bhytPrice: 1500 }], { ...opt, objectCode: 2 });
  assert.deepEqual(r.parts, [{ rowIdGumshoe: '1', quantity: 7, unitPrice: 2000, salesPrice: 2000, bhytPrice: 1500, amount: 14000 }]);
  assert.equal(r.thieu, 0);
});

test('chiaLo: BHYT (đối tượng 1 và 5) = BHYTPrice làm tròn 3 số, thành tiền 2 số kiểu .NET (ToEven)', () => {
  for (const objectCode of [1, 5]) {
    const r = chiaLo(3, [{ rowId: '1', ton: 10, salesPrice: 9, bhytPrice: 265.12345 }], { ...opt, objectCode });
    assert.equal(r.parts[0].unitPrice, 265.123);
    assert.equal(r.parts[0].amount, 795.37);
  }
  const r = chiaLo(1, [{ rowId: '1', ton: 10, salesPrice: 0, bhytPrice: 0.0125 }], { ...opt, objectCode: 1, tienLamTron: 2 });
  assert.equal(r.parts[0].unitPrice, 0.012); // 0.0125 → ToEven → 0.012
});

test('chiaLo: tách lô theo thứ tự, bỏ lô hết tồn, báo thiếu', () => {
  const lots = [
    { rowId: 'a', ton: 0, salesPrice: 1, bhytPrice: 1 },
    { rowId: 'b', ton: 4, salesPrice: 1000, bhytPrice: 1 },
    { rowId: 'c', ton: 10, salesPrice: 1100, bhytPrice: 1 },
  ];
  const r = chiaLo(9, lots, { ...opt, objectCode: 2 });
  assert.deepEqual(r.parts.map((p) => [p.rowIdGumshoe, p.quantity, p.amount]), [['b', 4, 4000], ['c', 5, 5500]]);
  assert.equal(r.thieu, 0);
  assert.equal(chiaLo(20, lots, { ...opt, objectCode: 2 }).thieu, 6);
});

test('validateDuyet: bắt buộc hồ sơ, lượt, RowID_General số nguyên', () => {
  assert.equal(validateDuyet({ medicalRecordCode: 'BA1', patientReceiveId: 5, rowIdGeneral: '2612090821533476079' }).length, 0);
  assert.ok(validateDuyet({ medicalRecordCode: "x';--", patientReceiveId: 5, rowIdGeneral: '1' }).length);
  assert.ok(validateDuyet({ medicalRecordCode: 'BA1', patientReceiveId: 5, rowIdGeneral: '1.5' }).length);
  assert.ok(validateDuyet({ medicalRecordCode: 'BA1', patientReceiveId: 0, rowIdGeneral: '1' }).length);
});

test('SP duyệt / hủy duyệt toa nằm trong danh sách ghi', () => {
  assert.ok(WRITE_SPS['duyet-toa'].includes('pro_Ins_MedicinesForPatientsDetail'));
  assert.deepEqual(WRITE_SPS['huy-duyet-toa'], ['pro_Del_MedicinesForPatients']);
});

import { newExpCode, validateCk } from '../src/winsoft-chuyen-kho.mjs';

test('Chuyển kho: mã phiếu PX + yyMMddHHmmssfff + 4 số như form', () => {
  const c = newExpCode(new Date(Date.UTC(2026, 11, 9, 8, 27, 14, 422)), () => 0.5);
  assert.equal(c, 'PX2612090827144225500');
});

test('Chuyển kho: kiểm tra kho, dòng, SL ≥ 1, lô trùng', () => {
  const ok = { fromRepository: 'KHO026', toRepository: 'KHO029', lines: [{ rowId: '356076', quantity: 2 }] };
  assert.equal(validateCk(ok).length, 0);
  assert.ok(validateCk({ ...ok, toRepository: 'KHO026' }).length);
  assert.ok(validateCk({ ...ok, lines: [] }).length);
  assert.ok(validateCk({ ...ok, lines: [{ rowId: '1', quantity: 0 }] }).length);
  assert.ok(validateCk({ ...ok, lines: [{ rowId: '1', quantity: 1 }, { rowId: '1', quantity: 1 }] }).length);
  assert.ok(validateCk({ ...ok, lines: [{ rowId: "1'--", quantity: 1 }] }).length);
});

test('SP chuyển kho / hủy nằm trong danh sách ghi', () => {
  assert.ok(WRITE_SPS['chuyen-kho'].includes('pro_Ins_ExportWarehousingDetail'));
  assert.deepEqual(WRITE_SPS['huy-chuyen-kho'], ['pro_Del_ExportWarehousing']);
});

import { khungLai, newWarehousingCode, tinhDong, validateNk } from '../src/winsoft-nhap-kho.mjs';

test('Nhập kho: khung lãi TT54', () => {
  assert.deepEqual([1000, 1001, 5000, 5001, 100000, 100001, 1000000, 1000001].map((p) => khungLai(p)), [15, 10, 10, 7, 7, 5, 5, 2]);
  assert.equal(khungLai(500, false), 0);
});

test('Nhập kho: dòng nhập đơn giá chưa VAT', () => {
  const m = tinhDong({ quantity: 6000, unitPriceNoVat: 2350, tax: 0 });
  assert.equal(m.unitPrice, 2350);
  assert.equal(m.amount, 14100000);
  assert.equal(m.totalTax, 14100000);
  assert.equal(m.perSalesPrice, 10);
  assert.equal(m.salesPrice, 2585);
});

test('Nhập kho: dòng nhập thành tiền → đơn giá Round(A/SL, 3)', () => {
  const m = tinhDong({ quantity: 1800, amount: 7800000, tax: 0 });
  assert.equal(m.unitPriceNoVat, 4333.333);
  assert.equal(m.amount, 7800000);
  assert.equal(m.totalTax, 7800000);
});

test('Nhập kho: chiết khấu trước thuế và VAT', () => {
  const m = tinhDong({ quantity: 10, unitPriceNoVat: 1000, tax: 5, chietKhau: 10 });
  assert.equal(m.unitPrice, 1050);
  assert.equal(m.amount, 10000);
  assert.equal(m.ttChietKhau, 1000);
  assert.equal(m.scot, 450);
  assert.equal(m.totalTax, 9450);
});

test('Nhập kho: kiểm tra đầu phiếu, dòng, mã phiếu PN', () => {
  const ok = { importDate: '2026-12-09', invoice: 'HD1', repositoryCode: 'KHO026', supplies: 1, vendorCode: 'NCC01', reason: 1, lines: [{ itemCode: 'TH1', quantity: 1, unitPriceNoVat: 10, dateEnd: '2028-01-01' }] };
  assert.equal(validateNk(ok).length, 0);
  assert.ok(validateNk({ ...ok, invoice: '' }).length);
  assert.ok(validateNk({ ...ok, lines: [{ ...ok.lines[0], dateEnd: '' }] }).length);
  assert.ok(validateNk({ ...ok, lines: [{ ...ok.lines[0], quantity: 0 }] }).length);
  assert.ok(validateNk({ ...ok, lines: [{ ...ok.lines[0], dateBegin: '2026-01-01' }] }).length);
  assert.match(newWarehousingCode(new Date(Date.UTC(2026, 11, 9, 8, 0, 0, 5)), () => 0), /^PN2612090800000051000$/);
});
