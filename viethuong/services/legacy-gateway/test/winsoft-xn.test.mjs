import assert from 'node:assert/strict';
import test from 'node:test';
import { laBatThuong, validateLayMau, validateTraKq } from '../src/winsoft-xn.mjs';
import { WRITE_SPS } from '../src/winsoft-write.mjs';

const r = { minMale: 4, maxMale: 10, minFemale: 3.5, maxFemale: 9 };

test('XN: cờ bất thường như CheckNormalResult của WinSoft', () => {
  assert.equal(laBatThuong('5.2', 1, r), 0);
  assert.equal(laBatThuong('12', 1, r), 1);
  assert.equal(laBatThuong('3.8', 1, r), 1);
  assert.equal(laBatThuong('3.8', 0, r), 0); // nữ dùng khoảng nữ
  assert.equal(laBatThuong('9,5', 0, r), 1); // dấu phẩy thập phân
  assert.equal(laBatThuong('Âm tính', 1, r), 0); // chữ → không đánh dấu
  assert.equal(laBatThuong('', 1, r), 0);
  // chỉ cận dưới (max 0): lớn hơn min là bất thường (như form)
  assert.equal(laBatThuong('0.5', 1, { minMale: 0.3, maxMale: 0 }), 1);
  // chỉ cận trên (min 0): nhỏ hơn max là bình thường
  assert.equal(laBatThuong('0.2', 1, { minMale: 0, maxMale: 0.3 }), 0);
  assert.equal(laBatThuong('0.4', 1, { minMale: 0, maxMale: 0.3 }), 1);
});

test('XN: kiểm tra dữ liệu lấy mẫu / trả KQ', () => {
  assert.deepEqual(validateLayMau({ patientReceiveId: '1630052', stt: '0432', sampleAt: '2026-12-08T08:00', categories: [{ code: 'LO0015' }] }), []);
  const e = validateLayMau({ patientReceiveId: 'x', stt: '0', sampleAt: '08/12/2026', categories: [] });
  assert.equal(e.length, 4);
  assert.ok(validateLayMau({ patientReceiveId: '1', stt: '1', sampleAt: '2026-12-08T08:00', categories: [{ code: "LO'1" }] }).length);
  assert.deepEqual(validateTraKq({ entryId: '1405917', resultAt: '2026-12-08T09:30', values: { r1: '5.2' } }), []);
  assert.ok(validateTraKq({ entryId: '1', resultAt: '2026-12-08T09:30', values: { r1: 'x'.repeat(201) } }).length);
});

test('XN: chỉ gọi SP WinSoft trong danh sách ghi', () => {
  assert.deepEqual(WRITE_SPS['xn-lay-mau'], ['pro_Ins_ServiceLaboratoryEntry', 'pro_Ins_ServiceLaboratoryDetail', 'pro_Upd_SuggestedServiceReceipt', 'proIU_ServiceLab_STTMau']);
  assert.ok(WRITE_SPS['xn-tra-kq'].includes('p_his_UpdSuggested_Date_EmployeeDoctor_TH'));
  assert.ok(WRITE_SPS['xn-huy'].includes('p_ServiceLaboratoryEntry_Detail_Del_By_LaEnTryID'));
});
