import assert from 'node:assert/strict';
import test from 'node:test';
import { htmlToRtf, htmlToText, rtfToHtml } from '../src/winsoft-rtf.mjs';
import { validateCls } from '../src/winsoft-cls.mjs';
import { WRITE_SPS } from '../src/winsoft-write.mjs';

const RTF = String.raw`{\rtf1\deff0{\fonttbl{\f0 Calibri;}{\f1\fcharset2 Symbol;}}{\*\defchp \fs22}{\stylesheet {\ql\fs22 Normal;}}\pard\plain\f0\fs22\b Gan:\b0  kh\u244?ng to\par{\listtext\pard\plain\f1 \'b7\tab}Th\u7853?n ph\u7843?i b\u236?nh th\u432?\u7901?ng\par\intbl A\cell B\cell\row}`;

test('CLS: RTF WinSoft → HTML (đậm, Unicode, gạch đầu dòng, bảng)', () => {
  const h = rtfToHtml(RTF);
  assert.equal(h, '<p><b>Gan:</b> không to</p><p>• Thận phải bình thường</p><p>A\tB</p>');
  assert.equal(htmlToText(h), 'Gan: không to\n• Thận phải bình thường\nA\tB');
});

test('CLS: HTML → RTF giữ chữ và kiểu chữ, đọc lại được', () => {
  const r = htmlToRtf('<div><b>Kết luận:</b> Gan nhiễm mỡ độ I</div><div>Đề nghị &amp; theo dõi {3} tháng<br></div>');
  assert.ok(r.startsWith(String.raw`{\rtf1\ansi`));
  assert.ok(r.includes(String.raw`\b K\u7871?t lu\u7853?n:\b0 `));
  assert.ok(r.includes(String.raw`\{3\}`));
  assert.equal(htmlToText(rtfToHtml(r)), 'Kết luận: Gan nhiễm mỡ độ I\nĐề nghị & theo dõi {3} tháng');
});

test('CLS: kiểm tra trước khi lưu như form', () => {
  const ok = { suggestedId: '1234567', menuId: 5, contents: '<p>Gan bình thường</p>', doctor: 'NV001', startDate: '2026-12-08T09:00', postingDate: '2026-12-08T09:20' };
  assert.deepEqual(validateCls(ok), []);
  assert.ok(validateCls({ ...ok, contents: '<p> </p>' }).length);
  assert.ok(validateCls({ ...ok, doctor: '' }).includes('Chọn bác sĩ thực hiện!'));
  assert.ok(validateCls({ ...ok, ktv1: 'K1', ktv2: 'K1' }).includes('Điều dưỡng, ktv, thư ký y khoa không được phép trùng nhau.'));
  assert.ok(validateCls({ ...ok, menuId: 9 }).length);
  assert.ok(validateCls({ ...ok, suggestedId: 'x' }).length);
});

test('CLS: chỉ gọi SP WinSoft đã khai báo', () => {
  assert.deepEqual(WRITE_SPS['cls-kq'], ['p_RadiologyEntry_CheckExists_TimeFinish', 'pro_Ins_ServiceRadiologyEntry', 'p_RadiologyEntry_Upd_PostingDate_BD']);
  assert.deepEqual(WRITE_SPS['huy-cls-kq'], ['pro_Del_ServiceRadiologyEntry']);
});
