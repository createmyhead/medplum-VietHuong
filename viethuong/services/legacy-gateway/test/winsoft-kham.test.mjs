// node test/winsoft-kham.test.mjs — lưu phiếu khám vào DB WinSoft (giả lập giao dịch, không cần SQL Server)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ws-kham-'));
process.env.EMR_TARGET_DIR = dir;
const w = await import('../src/winsoft-write.mjs');
const km = await import('../src/winsoft-kham.mjs');
const tk = await import('../src/winsoft-toa.mjs');

let pass = 0;
let fail = 0;
async function t(name, fn) {
  try {
    await fn();
    pass++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    fail++;
    console.log(`  ✗ ${name}\n    ${err.stack || err.message}`);
  }
}

const P = (names, out = []) => [
  ...names.map((n) => ({ name: `@${n}`, type: 'nvarchar', maxLength: 200, isOutput: false })),
  ...out.map((n) => ({ name: `@${n}`, type: 'varchar', maxLength: 25, isOutput: true })),
];
// Tham số thật (bản sao 75298)
const SP_PARAMS = {
  pro_Ins_MedicalRecord: P(['MedicalRecordCode', 'PatientReceiveID', 'PatientCode', 'DepartmentCode', 'EmployeeCode', 'DiagnosisCode', 'PostingDate',
    'AppointmentDate', 'ReferenceCode', 'Symptoms', 'Status', 'ObjectCode', 'Advices', 'TackleCode', 'ServiceCode', 'EmployeeCodeDoctor', 'DiagnosisCustom',
    'TypeMedical', 'ReceiptID', 'ShiftWork', 'Treatments', 'Pregnant', 'Breastfeeding', 'Use_Smoking', 'Use_Alcohol', 'EmployeeCodeDoing', 'ICD10_Custom',
    'ICD10Name_Custom', 'OffDay', 'OffDay_From', 'OffDay_To', 'DateOfIssues', 'PostingDate_Into', 'Para', 'Date_KinhCuoi', 'isHenTK'], ['ResultMedicalCode']),
  pro_UpdPatients: P(['PatientCode', 'MedicalHistory', 'Allergy']),
  p_MedicalRecord_Upd_Ngay_YL_TH_KQ: P(['MedicalRecordCode', 'NGAY_VV', 'NGAY_YL', 'NGAY_TH_YL', 'NGAY_KQ', 'SuggestedID'], ['ResultID']),
  p_PatientReceive_Upd_MA_LOAI_KCB: P(['PatientReceiveID', 'MA_LOAI_KCB'], ['iresult']),
  p_MedicalRecord_Upd_ICD10KT_RV_Full: P(['MedicalRecordCode']),
  pro_Ins_SurviveSign: P(['RowID', 'PatientCode', 'Pulse', 'Temperature', 'BloodPressure', 'Weight', 'EmployeeCode', 'RefID', 'ReferenceCode', 'BloodPressure1',
    'Hight', 'Breath', 'CreateDate', 'BMI', 'VongNguc', 'SPO2', 'isKCB', 'isInput_BNNT', 'EmployeeCodeNurse', 'isEdit_HSBA']),
  pro_Ins_PatientAppointment: P(['PatientCode', 'ExaminationDate', 'AppointmentDate', 'PatientReceiveID', 'EmloyeeCode', 'AppointmentNote', 'STT', 'ReferenceCode']),
  proIU_MedicalRecordOutput_KB: P(['MedicalRecordCode', 'PatientReceiveID', 'PatientCode', 'FullNameFamily', 'MobileFamily', 'DateIn', 'HourIn', 'DiagnosisIntroduce',
    'isYTe', 'isTuDen', 'Pathological_Process', 'Anamnesis_Personal', 'Anamnesis_Family', 'KB_Totality', 'KB_Parts', 'KB_Summary_CLS', 'Drug_Process',
    'KQ_Process_BenhLi_LamSang', 'KQ_Summary_CLS_CDoan', 'KQ_PhuongPhapDieuTri', 'KQ_HuongDieuTriTiepTheo', 'DateOut', 'HourOut', 'KQ_TTRaVien', 'KQ_DieuTri',
    'Employee_SendFile', 'Employee_ReceiveFile', 'ReasonIn', 'isSave_HSBA', 'is_KTat_Y', 'is_KTat_N', 'KTat_Dang', 'KTat_MucDo']),
  p_MedicalRecord_Upd_TimeOut_HSBA: P(['MedicalRecordCode', 'DateOut', 'HourOut', 'TypeHS']),
  pro_Ins_SuggestedServiceReceipt: P(['ReceiptID', 'DepartmentCode', 'ServiceCode', 'ServicePrice', 'DisparityPrice', 'PatientCode', 'Status', 'Paid',
    'ServicePackageCode', 'EmployeeCode', 'Note', 'RefID', 'ObjectCode', 'PatientType', 'WorkDate', 'ReferenceCode', 'DepartmentCodeOrder', 'EmployeeCodeDoctor',
    'ShiftWork', 'StatusDepartment', 'Quantity', 'Content', 'Check_', 'Promotions_Serial', 'Add_BV01', 'KSK_CTy_isDuyet', 'KSK_CTy_isChiDinhThem',
    'KSK_CTy_TypePaidCode', 'KSK_CTy_Status', 'STT_CD'], ['ReceiptID_Out']),
  p_MedicalDetail_SubQuantity: P(['MedicalRecordCode', 'RowID_General']),
  proIU_MedicalPrescriptionGeneral: [
    { name: '@RowID_General', type: 'decimal', precision: 22, scale: 0, isOutput: false },
    ...P(['MedicalRecordCode', 'DepartmentCode', 'EmployeeCode', 'EmployeeCodeDoctor', 'PostingDate', 'DateOfIssues', 'Type_']),
  ],
  pro_Ins_MedicalPrescriptionDetail: P(['MedicalRecordCode', 'EmployeeCode', 'ItemCode', 'DateOfIssues', 'Morning', 'Noon', 'Afternoon', 'Evening', 'Quantity',
    'Instruction', 'UnitPrice', 'Amount', 'PostingDate', 'Status', 'New', 'RepositoryCode', 'ObjectCode', 'DoseOf', 'DoseOfPills', 'BHYT',
    'UnitOfMeasureCode_Medi', 'STT', 'RowID_General', 'isToaDungTrucTiep', 'RowID', 'UsageCode']),
};

function fakeCtx() {
  const log = [];
  return {
    calls: [],
    log,
    spParams: async (n) => SP_PARAMS[n] || [],
    async exec(name, inputs) {
      log.push({ name, inputs: Object.fromEntries(inputs.map((i) => [i.name, i.value])) });
      if (name === 'pro_Ins_MedicalRecord') return { output: { ResultMedicalCode: 'BA20261209090000123' } };
      if (name === 'pro_Ins_SuggestedServiceReceipt') return { output: { ReceiptID_Out: 900 + log.length } };
      return { output: {} };
    },
    async query(text, params) {
      log.push({ query: text.replace(/\s+/g, ' ').trim(), params: Object.fromEntries(Object.entries(params).map(([k, v]) => [k, v[1]])) });
      if (/FROM Diagnosis/.test(text)) return params.c[1] === 'Z99.X' ? [] : [{ RowID: 7, DiagnosisName: `Tên ${params.c[1]}` }];
      if (/FROM PatientReceive/.test(text)) return [{ CreateDate: new Date('2026-12-09T08:10:00Z'), ObjectCode: 1, PatientType: 1 }];
      if (/FROM MedicalRecord WHERE MedicalRecordCode/.test(text)) return [{ MedicalRecordCode: params.c[1] }];
      if (/MAX\(STT_CD\)/.test(text)) return [{ n: 2 }];
      if (/FROM ServicePrice a/.test(text)) {
        if (params.s[1] === 'XX') return [];
        return [{ RowID: 1, DepartmentCode: params.s[1] === 'XN1' ? 'KP0009,KP0010' : 'KP0020', Note: 'Phòng số 8' }];
      }
      if (/COUNT\(\*\) Tong/.test(text)) return [{ Tong: 9, DepartmentCode: 'KP0009' }, { Tong: 3, DepartmentCode: 'KP0010 ' }];
      if (/FROM SurviveSign/.test(text)) return [];
      if (/FROM Department/.test(text)) return [{ KBHYT: 'K03' }];
      return [];
    },
  };
}

const NOW = new Date('2026-12-09T09:30:00+07:00');
const INPUT = {
  patientReceiveId: 1630000,
  receiptId: 3619707,
  patientCode: 'BN1',
  departmentCode: 'KP0001',
  serviceCode: 'DV002007',
  referenceCode: 'DKKB1',
  symptoms: 'Ho',
  medicalHistory: 'Không',
  diagnosisCustom: 'Viêm họng',
  icd10: 'j06.9',
  enclosed: [{ code: 'R05' }],
  tackleCode: 2,
  advices: 'Uống nước',
  vitals: { Pulse: '80', Weight: '60', Hight: '165' },
};

await t('Lưu phiếu khám: đúng thứ tự như SaveMedical, mã hồ sơ do SP sinh', async () => {
  const ctx = fakeCtx();
  const r = await km.khamLuu(ctx, INPUT, { employeeCode: 'NV01', now: NOW });
  assert.equal(r.medicalRecordCode, 'BA20261209090000123');
  assert.equal(r.newRecord, true);
  const sps = ctx.log.filter((x) => x.name).map((x) => x.name);
  assert.deepEqual(sps, [
    'pro_Ins_MedicalRecord',
    'pro_UpdPatients',
    'p_MedicalRecord_Upd_Ngay_YL_TH_KQ',
    'p_PatientReceive_Upd_MA_LOAI_KCB',
    'p_MedicalRecord_Upd_ICD10KT_RV_Full',
    'pro_Ins_SurviveSign',
    'proIU_MedicalRecordOutput_KB',
    'p_MedicalRecord_Upd_TimeOut_HSBA',
  ]);
  const mr = ctx.log.find((x) => x.name === 'pro_Ins_MedicalRecord').inputs;
  assert.equal(mr.ICD10_Custom, 'J06.9');
  assert.equal(mr.ICD10Name_Custom, 'Tên J06.9');
  assert.equal(mr.TypeMedical, 0);
  assert.equal(mr.ObjectCode, 1);
  assert.equal(mr.EmployeeCodeDoctor, 'NV01');
  assert.equal(mr.Para, null);
  assert.equal(mr.DateOfIssues, '0');
  assert.equal(mr.ShiftWork, 'AM');
  assert.equal(mr.AppointmentDate.toISOString().slice(0, 10), '1900-01-01');
  assert.equal(mr.PostingDate.toISOString().slice(0, 16), '2026-12-09T09:30');
  // Như form: Allergy = quá trình bệnh lý
  assert.deepEqual(ctx.log.find((x) => x.name === 'pro_UpdPatients').inputs, { PatientCode: 'BN1', MedicalHistory: 'Không', Allergy: 'Ho' });
  const sv = ctx.log.find((x) => x.name === 'pro_Ins_SurviveSign').inputs;
  assert.equal(sv.BMI, '22.0');
  assert.equal(sv.RowID, 0);
  assert.equal(sv.isEdit_HSBA, false);
  const ins = ctx.log.find((x) => /INSERT INTO MedicalRecordDiagnosisEnclosed/.test(x.query || ''));
  assert.equal(ins.params.m, 'R05');
  assert.equal(ins.params.s, 1);
});

await t('Không gọi p_MedicalRecord_upd_isHenTK (SP gốc cập nhật cả bảng) — cập nhật đúng 1 hồ sơ', async () => {
  assert.ok(!w.WRITE_SPS.kham.includes('p_MedicalRecord_upd_isHenTK'));
  const ctx = fakeCtx();
  await km.khamLuu(ctx, INPUT, { employeeCode: 'NV01', now: NOW });
  const upd = ctx.log.filter((x) => /UPDATE MedicalRecord SET isHenTK/.test(x.query || ''));
  assert.equal(upd.length, 1);
  assert.match(upd[0].query, /WHERE MedicalRecordCode = @c$/);
  assert.equal(upd[0].params.c, 'BA20261209090000123');
  // Không hẹn → xóa lịch hẹn theo mã hồ sơ
  assert.ok(ctx.log.some((x) => /DELETE FROM PatientAppointment WHERE ReferenceCode = @c/.test(x.query || '')));
});

await t('Hẹn tái khám: pro_Ins_PatientAppointment + isHenTK = 1', async () => {
  const ctx = fakeCtx();
  await km.khamLuu(ctx, { ...INPUT, appointmentDate: '2026-12-16' }, { employeeCode: 'NV01', now: NOW });
  const a = ctx.log.find((x) => x.name === 'pro_Ins_PatientAppointment').inputs;
  assert.equal(a.ReferenceCode, 'BA20261209090000123');
  assert.equal(a.AppointmentDate.toISOString().slice(0, 10), '2026-12-16');
  assert.equal(ctx.log.find((x) => x.name === 'pro_Ins_MedicalRecord').inputs.isHenTK, true);
  assert.ok(!ctx.log.some((x) => /DELETE FROM PatientAppointment/.test(x.query || '')));
});

await t('Kiểm tra dữ liệu khám như form', async () => {
  assert.deepEqual(km.validateKham(INPUT), []);
  const e = km.validateKham({ ...INPUT, tackleCode: undefined, icd10: 'XYZ', enclosed: [{ code: '1' }], vitals: { Hack: 1 }, patientCode: "x';--" });
  assert.ok(e.includes('Chọn xử trí khám bệnh.'));
  assert.ok(e.some((x) => /ICD10 không hợp lệ/.test(x)));
  assert.ok(e.some((x) => /kèm theo 1/.test(x)));
  assert.ok(e.some((x) => /Sinh hiệu Hack/.test(x)));
  assert.ok(e.some((x) => /Mã BN/.test(x)));
  // ICD không có trong danh mục → dừng
  await assert.rejects(km.khamLuu(fakeCtx(), { ...INPUT, enclosed: [{ code: 'Z99.X' }] }, { employeeCode: 'NV01', now: NOW }), /không có trong danh mục/);
  await assert.rejects(km.khamLuu(fakeCtx(), INPUT, { now: NOW }), /mã nhân viên/);
});

await t('Chỉ định CLS: 1 SP/DV, giá do SP, phòng ít chỉ định nhất, STT_CD nối tiếp, ghi chú = Service.Note', async () => {
  const ctx = fakeCtx();
  const r = await km.chiDinhLuu(
    ctx,
    { patientReceiveId: 1630000, patientCode: 'BN1', medicalRecordCode: 'BA20261209090000123', departmentCodeOrder: 'KP0001', services: [{ serviceCode: 'XN1' }, { serviceCode: 'SA1', quantity: 2, content: 'Bụng' }] },
    { employeeCode: 'NV01', now: NOW }
  );
  const calls = ctx.log.filter((x) => x.name === 'pro_Ins_SuggestedServiceReceipt').map((x) => x.inputs);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].ReceiptID, -1);
  assert.equal(calls[0].Check_, 1);
  assert.equal(calls[0].Note, '');
  assert.equal(calls[0].ServicePrice, 0);
  assert.equal(calls[0].DepartmentCode, 'KP0010');
  assert.equal(calls[0].STT_CD, 3);
  assert.equal(calls[1].STT_CD, 4);
  assert.equal(calls[0].ReferenceCode, 'BA20261209090000123');
  assert.equal(calls[0].DepartmentCodeOrder, 'KP0001');
  assert.equal(calls[0].Content, 'Phòng số 8');
  assert.equal(calls[1].Content, 'Bụng');
  assert.equal(calls[1].Quantity, 2);
  assert.equal(r.orders.length, 2);
  assert.ok(km.validateChiDinh({ patientReceiveId: 1, patientCode: 'BN1', medicalRecordCode: '', departmentCodeOrder: 'KP1', services: [] }).some((e) => /Lưu phiếu khám trước/.test(e)));
  await assert.rejects(
    km.chiDinhLuu(fakeCtx(), { patientReceiveId: 1, patientCode: 'BN1', medicalRecordCode: 'BA20261209090000123', departmentCodeOrder: 'KP1', services: [{ serviceCode: 'XX' }] }, { employeeCode: 'NV01', now: NOW }),
    /không có trong bảng giá/
  );
});

function toaCtx({ existing = null, ton = 100, listBhyt = 1, bhPk = 1, obj = 1 } = {}) {
  const ctx = fakeCtx();
  const q0 = ctx.query;
  ctx.query = async (text, params) => {
    if (/FROM MedicalRecord m INNER JOIN PatientReceive/.test(text)) return [{ MedicalRecordCode: params.c[1], PostingDate: new Date('2026-12-09T09:00:00Z'), EmployeeCodeDoctor: 'BS01', ObjectCode: obj }];
    if (/FROM SystemParameter/.test(text)) return [{ v: 0 }];
    if (/FROM Items a INNER JOIN InventoryGeneral/.test(text)) return params.i[1] === 'NO' ? [] : [{ ItemCode: params.i[1], ItemName: `Thuốc ${params.i[1]}`, ListBHYT: listBhyt, BHYTPrice: 1500, SalesPrice: 2000, UnitOfMeasureCode_Medi: 'DVT1', bhPk, bhPkPrice: 1400 }];
    if (/FROM InventoryGumshoe/.test(text)) return [{ AmountEnd: ton }];
    if (/FROM MedicalPrescriptionGeneral/.test(text)) return existing ? [{ RowID_General: existing }] : [];
    ctx.log.push({ query: text.replace(/\s+/g, ' ').trim(), params: Object.fromEntries(Object.entries(params).map(([k, v]) => [k, v[1]])) });
    return q0 === ctx.query ? [] : [];
  };
  return ctx;
}
const TOA = {
  patientReceiveId: 1630000,
  medicalRecordCode: 'BA20261209090000123',
  departmentCode: 'KP0001',
  soNgayCap: 5,
  items: [
    { itemCode: 'TH1', repositoryCode: 'KHO1', quantity: 10, dateOfIssues: 5, morning: '1', evening: '1', instruction: 'Uống sau ăn' },
    { itemCode: 'TH2', repositoryCode: 'KHO1', quantity: 4.4, dateOfIssues: 5, morning: '1', instruction: 'Uống' },
  ],
};

await t('Kê toa mới: General rồi từng dòng; BHYT có danh mục thầu → đối tượng 1 giá BHYT; SL làm tròn; isKeDon = 1', async () => {
  const ctx = toaCtx();
  const r = await tk.toaLuu(ctx, TOA, { employeeCode: 'NV01', now: NOW });
  const sps = ctx.log.filter((x) => x.name).map((x) => x.name);
  assert.deepEqual(sps, ['proIU_MedicalPrescriptionGeneral', 'pro_Ins_MedicalPrescriptionDetail', 'pro_Ins_MedicalPrescriptionDetail']);
  assert.match(r.rowIdGeneral, /^261209093000\d{5,9}$/);
  const g = ctx.log.find((x) => x.name === 'proIU_MedicalPrescriptionGeneral').inputs;
  assert.equal(g.RowID_General, r.rowIdGeneral);
  assert.equal(g.EmployeeCodeDoctor, 'BS01');
  assert.equal(g.DateOfIssues, '5');
  const d = ctx.log.filter((x) => x.name === 'pro_Ins_MedicalPrescriptionDetail').map((x) => x.inputs);
  assert.equal(d[0].ObjectCode, 1);
  assert.equal(d[0].BHYT, 1);
  assert.equal(d[0].UnitPrice, 1500);
  assert.equal(d[0].Amount, 15000);
  assert.equal(d[1].Quantity, 4);
  assert.equal(d[1].STT, 2);
  assert.equal(d[0].RowID, 0);
  assert.ok(ctx.log.some((x) => /UPDATE MedicalRecord SET isKeDon = 1 WHERE MedicalRecordCode = @c/.test(x.query || '')));
});

await t('Toa: thuốc ngoài danh mục BHYT → đối tượng 2 giá bán; toa đã có → trả tồn ảo trước, giữ RowID_General 19 số', async () => {
  const ctx = toaCtx({ existing: '2612090716100486869', listBhyt: 0 });
  const r = await tk.toaLuu(ctx, { ...TOA, items: [{ ...TOA.items[0], rowId: 77 }] }, { employeeCode: 'NV01', now: NOW });
  assert.equal(r.rowIdGeneral, '2612090716100486869');
  assert.deepEqual(ctx.log.filter((x) => x.name).map((x) => x.name), ['p_MedicalDetail_SubQuantity', 'proIU_MedicalPrescriptionGeneral', 'pro_Ins_MedicalPrescriptionDetail']);
  const d = ctx.log.find((x) => x.name === 'pro_Ins_MedicalPrescriptionDetail').inputs;
  assert.equal(d.ObjectCode, 2);
  assert.equal(d.UnitPrice, 2000);
  assert.equal(d.RowID, 77);
  assert.equal(d.RowID_General, '2612090716100486869');
});

await t('Toa: thiếu tồn / thiếu cách dùng / thuốc ngoài kho phòng → dừng, không ghi', async () => {
  await assert.rejects(tk.toaLuu(toaCtx({ ton: 3 }), TOA, { employeeCode: 'NV01', now: NOW }), /không đủ tồn/);
  await assert.rejects(tk.toaLuu(toaCtx(), { ...TOA, items: [{ ...TOA.items[0], instruction: '' }] }, { employeeCode: 'NV01', now: NOW }), /chưa nhập cách dùng/);
  await assert.rejects(tk.toaLuu(toaCtx(), { ...TOA, items: [{ ...TOA.items[0], itemCode: 'NO' }] }, { employeeCode: 'NV01', now: NOW }), /không có trong kho/);
  await assert.rejects(tk.toaLuu(toaCtx(), { ...TOA, items: [{ ...TOA.items[0], quantity: 0 }] }, { employeeCode: 'NV01', now: NOW }), /chưa nhập số lượng/);
  await assert.rejects(tk.toaLuu(toaCtx(), { ...TOA, medicalRecordCode: '' }, { employeeCode: 'NV01', now: NOW }), /Lưu phiếu khám trước/);
});

await t('callSp: decimal > 15 chữ số gửi dạng chuỗi (không làm tròn qua JS number)', async () => {
  const ctx = fakeCtx();
  await w.callSp(ctx, 'proIU_MedicalPrescriptionGeneral', { RowID_General: '2612090716100486869', MedicalRecordCode: 'BA1' });
  assert.equal(ctx.log.at(-1).inputs.RowID_General, '2612090716100486869');
});

fs.rmSync(dir, { recursive: true, force: true });
console.log(`Khám bệnh WinSoft: ${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
