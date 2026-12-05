/** Kiểm thử Luồng 2 — KSK hợp đồng / bảng kê / kết quả trên PostgreSQL thật qua HTTP. */
import { startCore, tester } from './harness.mjs';

const t = tester('KSK');
const core = await startCore();
const { api } = core;
const TP = '75440';
try {
  const g0 = await api('tp', 'POST', '/ksk/goi/save', { cskcbCode: TP, code: '', name: 'x' });
  t('Gói: bắt buộc mã + tên', g0.status === 400, g0.body);
  const g = await api('tp', 'POST', '/ksk/goi/save', {
    cskcbCode: TP, code: 'G1', name: 'Gói cơ bản',
    items: [
      { serviceCode: 'KHAM-KSK', serviceName: 'Khám sức khỏe tổng quát', groupName: 'Khám', price: 100000 },
      { serviceCode: 'XN-CTM', serviceName: 'Công thức máu', groupName: 'Xét nghiệm', price: 80000 },
      { serviceCode: 'XQ-PHOI', serviceName: 'X-quang phổi', groupName: 'CĐHA', price: 120000 },
    ],
  });
  const goi = await api('tp', 'GET', `/ksk/goi?cskcbCode=${TP}`);
  t('Lưu gói 3 DV, tổng 300.000', g.status === 200 && goi.body[0]?.items.length === 3 && goi.body[0].total === 300000, goi.body);

  const c0 = await api('tp', 'POST', '/ksk/hop-dong/save', { cskcbCode: TP, contract: { companyName: '' } });
  t('HĐ: bắt buộc công ty', c0.status === 400, c0.body);
  const c = await api('tp', 'POST', '/ksk/hop-dong/save', {
    cskcbCode: TP,
    contract: { companyName: 'Cty TNHH ABC', taxCode: '3600000001', contractNumber: '01/2026/HĐ', title: 'KSK định kỳ 2026', signDate: '2026-12-01', startDate: '2026-12-01', endDate: '2026-12-31', contractValue: 600000, signer: 'GĐ', manager: 'Lan' },
  });
  const C = c.body.id;
  t('Tạo HĐ tự cấp mã', c.status === 200 && /^HD\d{2}\d{5}$/.test(c.body.contract_code), c.body);

  const bad = await api('tp', 'POST', '/ksk/nhan-vien/save', { cskcbCode: TP, contractId: C, members: [{ fullName: 'A', gender: 'nam', packageCode: 'G1' }] });
  t('Nhân viên: thiếu ngày sinh → "Nhập ngày sinh nhân viên!"', bad.status === 400 && /ngày sinh/.test(bad.body.error), bad.body);
  const bad2 = await api('tp', 'POST', '/ksk/nhan-vien/save', { cskcbCode: TP, contractId: C, members: [{ fullName: 'A', gender: 'nam', birthDate: '1990-01-01' }] });
  t('Nhân viên: thiếu gói → "Chọn gói dịch vụ…"', bad2.status === 400 && /gói/.test(bad2.body.error), bad2.body);
  const dupIn = await api('tp', 'POST', '/ksk/nhan-vien/save', {
    cskcbCode: TP, contractId: C,
    members: [
      { staffCode: 'NV01', fullName: 'Trần A', gender: 'Nam', birthDate: '1990-01-01', packageCode: 'G1' },
      { staffCode: 'NV01', fullName: 'Lê B', gender: 'Nữ', birthDate: '1992-02-02', packageCode: 'G1' },
    ],
  });
  t('Excel: trùng mã NV trong file → chặn, không lưu gì', dupIn.status === 409, dupIn.body);
  const mem = await api('tp', 'POST', '/ksk/nhan-vien/save', {
    cskcbCode: TP, contractId: C,
    members: [
      { staffCode: 'NV01', fullName: 'Trần A', gender: 'Nam', birthDate: '1990-01-01', packageCode: 'G1', department: 'Kế toán' },
      { staffCode: 'NV02', fullName: 'Lê B', gender: 'Nữ', birthDate: '1992-02-02', packageCode: 'G1' },
    ],
  });
  t('Thêm 2 nhân viên, tự gán DV theo gói', mem.status === 200 && mem.body.members.length === 2 && mem.body.members.every((m) => m.service_count === 3), mem.body);
  t('Giá trị DV công ty trả = 600.000', mem.body.totals?.company_total === 600000, mem.body.totals);
  const dup = await api('tp', 'POST', '/ksk/nhan-vien/save', { cskcbCode: TP, contractId: C, members: [{ staffCode: 'NV02', fullName: 'X', gender: 'nam', birthDate: '1990-01-01', packageCode: 'G1' }] });
  t('Mã nhân viên đã tồn tại → chặn', dup.status === 409 && /đã tồn tại/.test(dup.body.error), dup.body);
  const [A, B] = mem.body.members;

  // Duyệt chi tiết gói NV A: thêm DV siêu âm (CĐ thêm, NV trả vì HĐ không chọn "CTy chi trả tất cả")
  const det = await api('tp', 'GET', `/ksk/nhan-vien/get?cskcbCode=${TP}&id=${A.id}`);
  const svc = det.body.services.map((s) => ({ serviceCode: s.service_code, serviceName: s.service_name, price: s.price, source: s.source, payer: s.payer }));
  const ap = await api('tp', 'POST', '/ksk/nhan-vien/dich-vu', { cskcbCode: TP, memberId: A.id, services: [...svc, { serviceCode: 'SA-BUNG', serviceName: 'Siêu âm bụng', price: 150000, source: 'them' }] });
  const sa = ap.body.services?.find((s) => s.service_code === 'SA-BUNG');
  t('DV chỉ định thêm: nhân viên trả (HĐ không bao DV phát sinh)', ap.status === 200 && sa?.payer === 'bn' && !!ap.body.services_approved_at, ap.body);

  // Thực hiện DV + kết quả
  for (const s of ap.body.services.filter((x) => x.service_code !== 'SA-BUNG'))
    await api('tp', 'POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: TP, id: s.id, performed: true, resultText: 'Bình thường' });
  const rem = ap.body.services.find((s) => s.service_code === 'XN-CTM');
  const drop = await api('tp', 'POST', '/ksk/nhan-vien/dich-vu', { cskcbCode: TP, memberId: A.id, services: svc.filter((s) => s.serviceCode !== 'XN-CTM') });
  t('Không bỏ được DV đã thực hiện', drop.status === 409 && /đã thực hiện/.test(drop.body.error), [drop.body, rem?.id]);

  const r1 = await api('tp', 'POST', '/ksk/ket-qua/save', {
    cskcbCode: TP, memberId: A.id,
    result: { history: 'Không', vitals: { height: 170, weight: 65, pulse: 78, bp: '120/80' }, specialties: { noi: 'Bình thường', mat: 'Thị lực 10/10' }, clsSummary: 'CTM bình thường', conclusion: 'Đủ sức khỏe làm việc', healthClass: 'I', doctor: 'BS Hùng' },
  });
  t('Lưu kết quả: tính BMI, trạng thái đã khám', r1.status === 200 && r1.body.result.vitals.bmi === 22.49 && r1.body.status === 'da_kham', r1.body.result);
  const badClass = await api('tp', 'POST', '/ksk/ket-qua/save', { cskcbCode: TP, memberId: A.id, result: { healthClass: 'VI' } });
  t('Phân loại sức khỏe ngoài I–V → từ chối', badClass.status === 400, badClass.body);
  const ap1 = await api('tp', 'POST', '/ksk/ket-qua/duyet', { cskcbCode: TP, memberId: A.id });
  t('Duyệt khi còn DV chưa thực hiện → chặn, nêu tên DV', ap1.status === 409 && /Siêu âm bụng/.test(ap1.body.error), ap1.body);
  const saDone = await api('tp', 'POST', '/ksk/dich-vu/thuc-hien', { cskcbCode: TP, id: sa.id, performed: true });
  const ap2 = await api('tp', 'POST', '/ksk/ket-qua/duyet', { cskcbCode: TP, memberId: A.id });
  t('Duyệt hồ sơ khám', saDone.status === 200 && ap2.status === 200 && ap2.body.status === 'da_duyet' && ap2.body.result.approved_by === 'Practitioner/tp', ap2.body);
  const edit = await api('tp', 'POST', '/ksk/ket-qua/save', { cskcbCode: TP, memberId: A.id, result: { conclusion: 'Sửa' } });
  t('Không sửa kết quả đã duyệt', edit.status === 409, edit.body);
  const delA = await api('tp', 'POST', '/ksk/nhan-vien/xoa', { cskcbCode: TP, ids: [A.id] });
  t('Không xóa nhân viên đã khám', delA.status === 409, delA.body);

  // NV B đã tiếp nhận nhưng chưa duyệt → vào DS chưa duyệt
  await api('tp', 'POST', '/ksk/nhan-vien/tiep-nhan', { cskcbCode: TP, memberId: B.id });
  const cd = await api('tp', 'GET', `/ksk/nhan-vien?cskcbCode=${TP}&kind=chua_duyet`);
  t('DS nhân viên chưa duyệt HS khám = [Lê B]', cd.status === 200 && cd.body.length === 1 && cd.body[0].full_name === 'Lê B', cd.body);
  const them = await api('tp', 'GET', `/ksk/nhan-vien?cskcbCode=${TP}&kind=them`);
  t('DS nhân viên chỉ định thêm CLS = [Trần A]', them.body.length === 1 && them.body[0].full_name === 'Trần A', them.body);

  // Bảng kê
  const bk = await api('tp', 'GET', `/ksk/bang-ke?cskcbCode=${TP}&contractId=${C}`);
  t('Bảng kê: 7 dòng, công ty 600.000, NV trả 150.000', bk.body.rows.length === 7 && bk.body.totals.company === 600000 && bk.body.totals.patient === 150000 && bk.body.totals.members === 2, bk.body.totals);
  const bkDone = await api('tp', 'GET', `/ksk/bang-ke?cskcbCode=${TP}&contractId=${C}&performed=done`);
  t('Bảng kê chỉ DV đã thực hiện: 4 dòng', bkDone.body.rows.length === 4, bkDone.body.totals);

  // Thanh toán HĐ + công nợ
  const p1 = await api('tp', 'POST', '/ksk/hop-dong/thanh-toan', { cskcbCode: TP, contractId: C, amount: 400000, method: 'CK', payer: 'Cty ABC', invoiceNo: 'HD001' });
  t('Thanh toán đợt 1', p1.status === 200 && p1.body.payments.length === 1 && p1.body.totals.remaining === 200000, p1.body.totals);
  const p2 = await api('tp', 'POST', '/ksk/hop-dong/thanh-toan', { cskcbCode: TP, contractId: C, amount: 300000 });
  t('Chặn thanh toán vượt giá trị HĐ', p2.status === 409, p2.body);
  const cn = await api('tp', 'GET', `/ksk/cong-no?cskcbCode=${TP}`);
  t('Công nợ: đã TT 400.000 còn 200.000', cn.body[0]?.paid === 400000 && cn.body[0]?.remaining === 200000, cn.body);

  // Khóa HĐ
  await api('tp', 'POST', '/ksk/hop-dong/khoa', { cskcbCode: TP, id: C, locked: true });
  const lockedEdit = await api('tp', 'POST', '/ksk/nhan-vien/save', { cskcbCode: TP, contractId: C, members: [{ fullName: 'C', gender: 'nam', birthDate: '1990-01-01', packageCode: 'G1' }] });
  t('HĐ khóa: không thêm nhân viên', lockedEdit.status === 409, lockedEdit.body);
  const list0 = await api('tp', 'GET', `/ksk/hop-dong?cskcbCode=${TP}`);
  const list1 = await api('tp', 'GET', `/ksk/hop-dong?cskcbCode=${TP}&locked=1`);
  t('Danh sách HĐ / Danh sách khóa', list0.body.length === 0 && list1.body.length === 1 && list1.body[0].member_count === 2, [list0.body.length, list1.body.length]);

  // Kết quả cũ: đợt KSK mới của cùng người (họ tên + ngày sinh) thấy kết quả đợt trước
  const c2 = await api('tp', 'POST', '/ksk/hop-dong/save', { cskcbCode: TP, contract: { companyName: 'Cty TNHH ABC', title: 'KSK 2027' } });
  const m2 = await api('tp', 'POST', '/ksk/nhan-vien/save', { cskcbCode: TP, contractId: c2.body.id, members: [{ fullName: 'trần a', gender: 'nam', birthDate: '1990-01-01', packageCode: 'G1' }] });
  const hist = await api('tp', 'GET', `/ksk/nhan-vien/lich-su?cskcbCode=${TP}&id=${m2.body.members[0].id}`);
  t('Kết quả XN cũ của cùng người (đợt trước)', hist.status === 200 && hist.body.length === 4 && hist.body.some((h) => h.service_code === 'XN-CTM' && h.result_text === 'Bình thường'), hist.body);

  // Cơ sở khác
  const other = await api('dq', 'GET', `/ksk/hop-dong/get?cskcbCode=75298&id=${C}`);
  const other2 = await api('dq', 'GET', `/ksk/bang-ke?cskcbCode=${TP}`);
  t('Cơ sở khác không xem được HĐ / bảng kê', other.status === 404 && other2.status === 403, [other.status, other2.status]);
} catch (e) {
  t('Lỗi không mong đợi', false, String(e.stack || e));
  console.log(core.log());
} finally {
  const fail = t.done();
  await core.stop();
  process.exit(fail ? 1 : 0);
}
