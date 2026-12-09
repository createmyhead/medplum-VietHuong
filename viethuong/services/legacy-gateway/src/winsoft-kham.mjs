/**
 * Khám bệnh trên DB WinSoft — theo form e.Medical frmHoSoNgoaiTru_PhieuKham (cấu hình VH: SystemParameter 72 = 0).
 *
 * Đọc:  hàng đợi phòng khám = pro_PatientWaiting (SP chỉ SELECT, như form), danh mục xử trí (Tackle), ICD-10 (Diagnosis),
 *       hồ sơ khám đang có của lượt (MedicalRecord theo ReceiptID công khám) + sinh hiệu + ICD kèm theo.
 * Ghi:  khamLuu = SaveMedical() của form, đúng thứ tự:
 *   1 pro_Ins_MedicalRecord          (thêm / sửa theo ReceiptID công khám; SP tự cập nhật lượt, công khám, hàng đợi)
 *   2 pro_UpdPatients                (MedicalHistory = tiền sử bản thân, Allergy = quá trình bệnh lý — như form)
 *   3 p_MedicalRecord_Upd_Ngay_YL_TH_KQ
 *   4 p_PatientReceive_Upd_MA_LOAI_KCB
 *   5 MedicalRecordDiagnosisEnclosed (xóa + thêm — câu SQL có tham số y như eClinicDAL)
 *   6 p_MedicalRecord_Upd_ICD10KT_RV_Full
 *   7 pro_Ins_SurviveSign            (khi có sinh hiệu)
 *   8 PatientAppointment             (không hẹn → xóa theo mã hồ sơ, như DelApp_ForMedicalRecord)
 *   9 Số lưu trữ (UpdMedicalRecordFor_SoLuuTru — SQL có tham số)
 *  10 isHenTK                        — KHÔNG gọi p_MedicalRecord_upd_isHenTK: SP đó lọc "where @MedicalRecordCode=@MedicalRecordCode"
 *                                      (luôn đúng) → cập nhật MỌI hồ sơ. HIS cập nhật đúng 1 hồ sơ.
 *  11 proIU_MedicalRecordOutput_KB
 *  12 p_MedicalRecord_Upd_TimeOut_HSBA (butSave sau SaveMedical)
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock, shiftOf } from './winsoft-tiep-don.mjs';

const NO_LOCK = 'SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;';
const ICD = /^[A-Z][0-9]{2}(\.[0-9A-Z]{1,4})?$/;
const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const DDMMYYYY = (d) => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
const HHMM = (d) => `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const minute = (d) => new Date(Math.floor(d.getTime() / 60000) * 60000);

/** Hàng đợi phòng khám (pro_PatientWaiting). status 0 chờ / 1 đã khám / 2 kết thúc. Ngày dạng YYYY-MM-DD. */
export async function khamQueue(pool, { departmentCode, from, to, status = 0, paid = 0, doctor = '' }) {
  if (!CODE.test(String(departmentCode || ''))) throw new Error('Thiếu phòng khám');
  const dmy = (v) => {
    const [y, m, d] = String(v).split('-');
    return `${d}/${m}/${y}`;
  };
  const r = await pool
    .request()
    .input('FromDate', sql.Char(10), dmy(from))
    .input('Status', sql.Int, Number(status))
    .input('PatientType', sql.Int, 1)
    .input('DepartmentCode', sql.VarChar(15), departmentCode)
    .input('Paid', sql.Int, Number(paid))
    .input('ToDate', sql.Char(10), dmy(to || from))
    .input('EmployeeCodeDoctor', sql.VarChar(15), doctor || '')
    .input('isBN_DT_NT', sql.Bit, 0)
    .execute('pro_PatientWaiting');
  return (r.recordset || []).map((x) => ({
    patientReceiveId: Number(x.PatientReceiveID),
    receiptId: Number(x.ReceiptID),
    patientCode: String(x.PatientCode || '').trim(),
    patientName: String(x.PatientName || '').trim(),
    birthYear: x.PatientBirthyear,
    gender: x.GenderName,
    address: x.PatientAddress,
    objectCode: Number(x.ObjectCode),
    objectName: x.ObjectName,
    card: Number(x.ObjectCard) === 1,
    stt: x.STT,
    sttCode: x.STTCode,
    serviceCode: String(x.ServiceCode || '').trim(),
    serviceName: x.ServiceName,
    paid: Number(x.Paid) === 1,
    status: Number(x.Status),
    medicalRecordCode: String(x.MedicalRecordCode || '').trim(),
    referenceCode: String(x.ReferenceCode || '').trim(),
    maLoaiKcb: String(x.MA_LOAI_KCB || '').trim(),
    kbhyt: String(x.KBHYT || '').trim(),
    createDate: x.CreateDate,
    ngayYl: x.NGAY_YL,
  }));
}

/**
 * Phòng khám được chọn (frmChonphongkham): ServiceMenuForDepartment menu khám (1) ∩ Employee.PermissionDepart của NV.
 * Không có mã NV → không trả phòng nào.
 */
export async function khamRooms(pool, employeeCode, menuId = 1) {
  if (!CODE.test(String(employeeCode || ''))) return [];
  const e = await pool.request().input('e', sql.VarChar(15), employeeCode).query(`${NO_LOCK} SELECT TOP 1 PermissionDepart FROM Employee WHERE EmployeeCode = @e`);
  const codes = [...new Set(String(e.recordset[0]?.PermissionDepart || '').split(',').map((x) => x.trim()).filter((x) => CODE.test(x)))].slice(0, 200);
  if (!codes.length) return [];
  const req = pool.request().input('m', sql.Int, Number(menuId));
  codes.forEach((c, i) => req.input(`c${i}`, sql.VarChar(15), c));
  const r = await req.query(`${NO_LOCK}
    SELECT a.DepartmentCode, b.DepartmentName, b.Floor_, b.Serial, ISNULL(b.KBHYT, '') KBHYT
    FROM ServiceMenuForDepartment a INNER JOIN Department b ON a.DepartmentCode = b.DepartmentCode
    WHERE a.ServiceMenuID = @m AND a.DepartmentCode IN (${codes.map((_, i) => `@c${i}`).join(',')})
    ORDER BY b.DepartmentName`);
  return r.recordset.map((x) => ({
    code: String(x.DepartmentCode).trim(),
    name:
      String(x.DepartmentName || '').trim() +
      (Number(x.Floor_) ? ` [ Lầu ${x.Floor_}` : '') +
      (String(x.Serial || '').trim() ? ` - [Phòng ${String(x.Serial).trim()}]` : ''),
    kbhyt: String(x.KBHYT || '').trim(),
  }));
}

/** Danh mục màn khám: xử trí (Tackle). */
export async function khamDm(pool) {
  const t = await pool.request().query(`${NO_LOCK} SELECT TackleCode, TackleName FROM Tackle ORDER BY TackleCode`);
  return { tackles: t.recordset.map((x) => ({ code: Number(x.TackleCode), name: String(x.TackleName || '').trim() })) };
}

/** Tìm ICD-10 theo mã đầu hoặc tên (không dấu). */
export async function icdSearch(pool, q) {
  const term = String(q || '').trim().replace(/[%_[\]]/g, '');
  if (term.length < 1) return [];
  const r = await pool
    .request()
    .input('c', sql.VarChar(20), `${term.toUpperCase()}%`)
    .input('n', sql.NVarChar(100), `%${term}%`)
    .query(`${NO_LOCK} SELECT TOP 30 RowID, DiagnosisCode, DiagnosisName FROM Diagnosis
      WHERE DiagnosisCode LIKE @c OR DiagnosisName COLLATE Latin1_General_CI_AI LIKE @n
      ORDER BY CASE WHEN DiagnosisCode LIKE @c THEN 0 ELSE 1 END, DiagnosisCode`);
  return r.recordset.map((x) => ({ rowId: Number(x.RowID), code: String(x.DiagnosisCode).trim(), name: String(x.DiagnosisName || '').trim() }));
}

/** Hồ sơ khám đang có của 1 công khám (ReceiptID) + sinh hiệu + ICD kèm theo + tiền sử. */
export async function khamVisit(pool, { patientReceiveId, receiptId }) {
  const req = () => pool.request().input('r', sql.Decimal(18, 0), Number(patientReceiveId)).input('s', sql.Decimal(18, 0), Number(receiptId));
  const [mr, pt] = await Promise.all([
    req().query(`${NO_LOCK} SELECT TOP 1 m.MedicalRecordCode, m.Symptoms, m.DiagnosisCustom, m.ICD10_Custom, m.ICD10Name_Custom, m.TackleCode,
        m.Advices, m.Treatments, m.Status, m.EmployeeCodeDoctor, CONVERT(varchar(16), m.PostingDate, 120) PostingDate,
        o.ReasonIn, o.KQ_TTRaVien, o.KQ_DieuTri
      FROM MedicalRecord m LEFT JOIN MedicalRecordOutput_KB o ON o.MedicalRecordCode = m.MedicalRecordCode
      WHERE m.PatientReceiveID = @r AND m.ReceiptID = @s`),
    req().query(`${NO_LOCK} SELECT TOP 1 p.MedicalHistory, pr.Reason, pr.MA_LOAI_KCB, CONVERT(varchar(16), pr.CreateDate, 120) CreateDate
      FROM PatientReceive pr JOIN Patients p ON p.PatientCode = pr.PatientCode WHERE pr.PatientReceiveID = @r`),
  ]);
  const m = mr.recordset[0];
  let vitals = null;
  let enclosed = [];
  if (m) {
    const c = String(m.MedicalRecordCode).trim();
    const [v, e] = await Promise.all([
      pool.request().input('c', sql.VarChar(25), c).input('r', sql.Decimal(18, 0), Number(patientReceiveId))
        .query(`${NO_LOCK} SELECT TOP 1 RowID, Pulse, Temperature, BloodPressure, BloodPressure1, Weight, Hight, Breath, BMI, SPO2
          FROM SurviveSign WHERE ReferenceCode = @c AND RefID = @r ORDER BY RowID`),
      pool.request().input('c', sql.VarChar(25), c)
        .query(`${NO_LOCK} SELECT MaICD10, NameICD10 FROM MedicalRecordDiagnosisEnclosed WHERE MedicalRecordCode = @c ORDER BY STT`),
    ]);
    vitals = v.recordset[0] || null;
    enclosed = e.recordset.map((x) => ({ code: String(x.MaICD10).trim(), name: String(x.NameICD10 || '').trim() }));
  }
  const p = pt.recordset[0] || {};
  return {
    medicalRecord: m ? { ...m, MedicalRecordCode: String(m.MedicalRecordCode).trim() } : null,
    vitals,
    enclosed,
    medicalHistory: p.MedicalHistory || '',
    reason: p.Reason || '',
    maLoaiKcb: String(p.MA_LOAI_KCB || '').trim(),
    receiveDate: p.CreateDate,
  };
}

const VITALS = ['Pulse', 'Temperature', 'BloodPressure', 'BloodPressure1', 'Weight', 'Hight', 'Breath', 'SPO2'];

/** Kiểm tra dữ liệu lưu khám (như các kiểm tra đầu SaveMedical). */
export function validateKham(k) {
  const errs = [];
  if (!k || typeof k !== 'object') return ['Thiếu dữ liệu khám'];
  if (!(Number(k.patientReceiveId) > 0)) errs.push('Thiếu lượt tiếp nhận');
  if (!(Number(k.receiptId) > 0)) errs.push('Thiếu công khám (ReceiptID)');
  if (!CODE.test(s(k.patientCode))) errs.push('Mã BN không hợp lệ');
  if (!CODE.test(s(k.departmentCode))) errs.push('Thiếu phòng khám');
  if (!CODE.test(s(k.serviceCode))) errs.push('Thiếu mã công khám');
  if (!Number.isInteger(Number(k.tackleCode)) || k.tackleCode === undefined || k.tackleCode === null) errs.push('Chọn xử trí khám bệnh.');
  if (k.icd10 && !ICD.test(s(k.icd10).toUpperCase())) errs.push('Mã ICD10 không hợp lệ.');
  for (const e of k.enclosed || []) if (!ICD.test(s(e.code).toUpperCase())) errs.push(`ICD kèm theo ${s(e.code)} không hợp lệ`);
  if ((k.enclosed || []).length > 20) errs.push('Tối đa 20 ICD kèm theo');
  for (const f of Object.keys(k.vitals || {})) if (!VITALS.includes(f)) errs.push(`Sinh hiệu ${f} không hợp lệ`);
  for (const [f, v] of Object.entries(k.vitals || {})) if (s(v).length > (f === 'SPO2' ? 5 : 8)) errs.push(`Sinh hiệu ${f} quá dài`);
  if (k.appointmentDate && !/^\d{4}-\d{2}-\d{2}$/.test(s(k.appointmentDate))) errs.push('Ngày tái khám dạng YYYY-MM-DD');
  if (s(k.advices).length > 300) errs.push('Lời dặn tối đa 300 ký tự');
  if (s(k.diagnosisCustom).length > 250) errs.push('Chẩn đoán sơ bộ tối đa 250 ký tự');
  if (s(k.treatments).length > 200) errs.push('Phương pháp điều trị tối đa 200 ký tự');
  return errs;
}

/**
 * Lưu phiếu khám (ctx từ runWrite). Trả mã hồ sơ (BA...) do SP sinh.
 * employeeCode: NV đăng nhập (s_userCode); doctorCode: BS khám (mặc định = người đăng nhập, như form mở từ phòng khám).
 */
export async function khamLuu(ctx, k, { employeeCode, now = new Date() }) {
  const errs = validateKham(k);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const doctor = k.doctorCode && CODE.test(k.doctorCode) ? k.doctorCode : employeeCode;
  const wall = minute(vnWallClock(now));
  const icd = s(k.icd10).trim().toUpperCase();
  let icdName = '';
  if (icd) {
    const d = await ctx.query('SELECT TOP 1 DiagnosisName FROM Diagnosis WHERE DiagnosisCode = @c', { c: [sql.VarChar(20), icd] });
    if (!d.length) throw new Error(' Mã ICD10 không hợp lệ.');
    icdName = s(k.icd10Name).trim() || s(d[0].DiagnosisName).trim();
  }
  // Ngày vào / y lệnh / TH y lệnh / KQ (form: dtNgay_VV ≤ YL ≤ TH_YL ≤ KQ_KCB). Mặc định: vào = giờ tiếp nhận, còn lại = giờ lưu.
  const rcv = await ctx.query('SELECT TOP 1 CreateDate, ObjectCode FROM PatientReceive WHERE PatientReceiveID = @r AND PatientCode = @c', {
    r: [sql.Decimal(18, 0), Number(k.patientReceiveId)],
    c: [sql.VarChar(15), k.patientCode],
  });
  if (!rcv.length) throw new Error('Không thấy lượt tiếp nhận trong DB WinSoft');
  const ngayVV = minute(new Date(rcv[0].CreateDate));
  const ngayKQ = wall;
  const ngayYL = ngayVV <= ngayKQ ? ngayVV : ngayKQ;
  const ngayTH = ngayKQ;
  const hen = k.appointmentDate ? new Date(`${k.appointmentDate}T00:00:00Z`) : null;

  // 1. Hồ sơ khám
  const ins = await callSp(ctx, 'pro_Ins_MedicalRecord', {
    MedicalRecordCode: s(k.medicalRecordCode),
    PatientReceiveID: Number(k.patientReceiveId),
    PatientCode: k.patientCode,
    DepartmentCode: k.departmentCode,
    EmployeeCode: employeeCode,
    DiagnosisCode: 0,
    PostingDate: ngayKQ,
    AppointmentDate: hen || new Date(Date.UTC(1900, 0, 1)),
    ReferenceCode: s(k.referenceCode),
    Symptoms: s(k.symptoms),
    Status: Number(k.status) || 0,
    ObjectCode: Number(rcv[0].ObjectCode),
    Advices: s(k.advices),
    TackleCode: Number(k.tackleCode),
    ServiceCode: k.serviceCode,
    EmployeeCodeDoctor: doctor,
    DiagnosisCustom: s(k.diagnosisCustom),
    TypeMedical: 0,
    ReceiptID: Number(k.receiptId),
    ShiftWork: shiftOf(wall),
    Treatments: s(k.treatments).trim() || (icd ? s(k.tackleName) : ''),
    Pregnant: false,
    Breastfeeding: false,
    Use_Smoking: false,
    Use_Alcohol: false,
    EmployeeCodeDoing: employeeCode,
    ICD10_Custom: icd,
    ICD10Name_Custom: icd ? icdName : '',
    OffDay: 0,
    OffDay_From: '',
    OffDay_To: '',
    DateOfIssues: String(Number.isInteger(Number(k.soNgayCap)) ? Number(k.soNgayCap) : 0), // txtNgayCap (số ngày cấp thuốc)
    PostingDate_Into: ngayTH,
    Para: null, // form không có ô sản khoa → NULL như dữ liệu thật
    Date_KinhCuoi: null,
    isHenTK: !!hen,
  });
  const code = s(ins.output?.ResultMedicalCode).trim();
  if (!code) throw new Error('pro_Ins_MedicalRecord không trả mã hồ sơ');

  // 2. Tiền sử / quá trình bệnh lý vào Patients (như form)
  await callSp(ctx, 'pro_UpdPatients', { PatientCode: k.patientCode, MedicalHistory: s(k.medicalHistory), Allergy: s(k.symptoms) });
  // 3. Ngày YL / TH / KQ
  await callSp(ctx, 'p_MedicalRecord_Upd_Ngay_YL_TH_KQ', {
    MedicalRecordCode: code,
    NGAY_VV: ngayVV,
    NGAY_YL: ngayYL,
    NGAY_TH_YL: ngayTH,
    NGAY_KQ: ngayKQ,
    SuggestedID: Number(k.receiptId),
  });
  // 4. Loại hình KCB
  await callSp(ctx, 'p_PatientReceive_Upd_MA_LOAI_KCB', { PatientReceiveID: Number(k.patientReceiveId), MA_LOAI_KCB: s(k.maLoaiKcb || '01') });
  // 5. ICD kèm theo (SQL y như eClinicDAL, có tham số)
  await ctx.query('DELETE FROM MedicalRecordDiagnosisEnclosed WHERE MedicalRecordCode = @c', { c: [sql.VarChar(25), code] });
  let stt = 1;
  for (const e of k.enclosed || []) {
    const ec = s(e.code).toUpperCase();
    const d = await ctx.query('SELECT TOP 1 RowID, DiagnosisName FROM Diagnosis WHERE DiagnosisCode = @c', { c: [sql.VarChar(20), ec] });
    if (!d.length) throw new Error(`ICD kèm theo ${ec} không có trong danh mục`);
    await ctx.query(
      'INSERT INTO MedicalRecordDiagnosisEnclosed(RowIDDiagnosis, MedicalRecordCode, MaICD10, NameICD10, STT) VALUES (@id, @c, @m, @n, @s)',
      {
        id: [sql.Decimal(18, 0), Number(d[0].RowID)],
        c: [sql.VarChar(25), code],
        m: [sql.VarChar(20), ec],
        n: [sql.NVarChar(500), s(e.name).trim() || s(d[0].DiagnosisName).trim()],
        s: [sql.Int, stt++],
      }
    );
  }
  // 6. Chuỗi ICD đầy đủ
  await callSp(ctx, 'p_MedicalRecord_Upd_ICD10KT_RV_Full', { MedicalRecordCode: code });
  // 7. Sinh hiệu
  const v = k.vitals || {};
  if (['Pulse', 'Temperature', 'BloodPressure', 'BloodPressure1', 'Hight', 'Weight'].some((f) => s(v[f]).trim())) {
    const old = await ctx.query('SELECT TOP 1 RowID, CreateDate, EmployeeCodeNurse FROM SurviveSign WHERE ReferenceCode = @c AND RefID = @r AND PatientCode = @p ORDER BY RowID', {
      c: [sql.VarChar(25), code],
      r: [sql.Decimal(18, 0), Number(k.patientReceiveId)],
      p: [sql.VarChar(15), k.patientCode],
    });
    const h = Number(v.Hight) / 100;
    const bmi = h > 0 && Number(v.Weight) > 0 ? (Number(v.Weight) / (h * h)).toFixed(1) : '';
    await callSp(ctx, 'pro_Ins_SurviveSign', {
      RowID: old[0]?.RowID ?? 0,
      PatientCode: k.patientCode,
      ...Object.fromEntries(VITALS.map((f) => [f, s(v[f]).trim()])),
      EmployeeCode: employeeCode,
      RefID: Number(k.patientReceiveId),
      ReferenceCode: code,
      CreateDate: old[0]?.CreateDate ?? wall,
      BMI: bmi,
      VongNguc: '',
      EmployeeCodeNurse: old[0]?.EmployeeCodeNurse ?? employeeCode,
      isEdit_HSBA: !!old.length,
    });
  }
  // 8. Hẹn tái khám
  if (hen) {
    // SP tự thêm / sửa theo (BN, lượt, mã hồ sơ)
    await callSp(ctx, 'pro_Ins_PatientAppointment', {
      PatientCode: k.patientCode,
      ExaminationDate: wall,
      AppointmentDate: hen,
      EmloyeeCode: employeeCode,
      PatientReceiveID: Number(k.patientReceiveId),
      AppointmentNote: s(k.advices),
      STT: 0,
      ReferenceCode: code,
    });
  } else {
    await ctx.query('DELETE FROM PatientAppointment WHERE ReferenceCode = @c', { c: [sql.VarChar(25), code] });
  }
  // 9. Số lưu trữ — makp_hsngtr của form = Department.KBHYT của phòng khám (cột KBHYT hàng đợi)
  const kp = await ctx.query("SELECT TOP 1 ISNULL(KBHYT, '') KBHYT FROM Department WHERE DepartmentCode = @d", { d: [sql.VarChar(15), k.departmentCode] });
  const kbhyt = s(kp[0]?.KBHYT).trim();
  // số trong năm theo khoa BHYT (như UpdMedicalRecordFor_SoLuuTru, có tham số)
  await ctx.query(
    `IF EXISTS (SELECT 1 FROM MedicalRecord WHERE MedicalRecordCode = @c AND OrderNumberYYYY <= 0)
     BEGIN
       DECLARE @SoLuuTru int = (SELECT MAX(m.OrderNumberYYYY) + 1 FROM MedicalRecord m INNER JOIN Department dp ON m.DepartmentCode = dp.DepartmentCode
                                WHERE dp.KBHYT = @k AND YEAR(m.PostingDate) = YEAR(GETDATE()))
       UPDATE MedicalRecord SET OrderNumberYYYY = @SoLuuTru WHERE MedicalRecordCode = @c AND OrderNumberYYYY <= 0
     END`,
    { c: [sql.VarChar(25), code], k: [sql.VarChar(15), kbhyt] }
  );
  // 10. isHenTK — đúng 1 hồ sơ (SP gốc cập nhật cả bảng, không dùng)
  await ctx.query(
    hen
      ? 'UPDATE MedicalRecord SET isHenTK = 1 WHERE MedicalRecordCode = @c'
      : "UPDATE MedicalRecord SET isHenTK = 0, AppointmentDate = '1900-01-01' WHERE MedicalRecordCode = @c",
    { c: [sql.VarChar(25), code] }
  );
  // 11. Hồ sơ ngoại trú KB
  await callSp(ctx, 'proIU_MedicalRecordOutput_KB', {
    MedicalRecordCode: code,
    PatientReceiveID: Number(k.patientReceiveId),
    PatientCode: k.patientCode,
    DateIn: DDMMYYYY(ngayTH),
    HourIn: HHMM(ngayTH),
    isYTe: false,
    isTuDen: true,
    Anamnesis_Personal: s(k.medicalHistory).trim() ? s(k.medicalHistory) : null,
    Pathological_Process: s(k.symptoms).trim() ? s(k.symptoms) : null,
    KQ_PhuongPhapDieuTri: s(k.treatments).trim() ? s(k.treatments) : null,
    DateOut: DDMMYYYY(wall),
    HourOut: HHMM(wall),
    KQ_TTRaVien: Number(k.ttRaVien ?? 1),
    KQ_DieuTri: Number(k.kqDieuTri ?? 2),
    ReasonIn: s(k.reasonIn).trim() ? s(k.reasonIn) : null,
    isSave_HSBA: false,
  });
  // 12. Giờ kết thúc hồ sơ
  await callSp(ctx, 'p_MedicalRecord_Upd_TimeOut_HSBA', { MedicalRecordCode: code, DateOut: DDMMYYYY(wall), HourOut: HHMM(wall), TypeHS: 'KB' });

  return { medicalRecordCode: code, newRecord: !k.medicalRecordCode, logRef: `${k.patientCode}/${code}` };
}

/* ===================== Chỉ định dịch vụ / CLS (frmKB_ChiDinhDichVu) ===================== */

/** Tìm DV chỉ định theo đối tượng (DTServiceRealNotGroup: bỏ nhóm module THUOC, KCB). */
export async function chiDinhServices(pool, objectCode, q) {
  const term = String(q || '').trim().replace(/[%_[\]]/g, '');
  const r = await pool
    .request()
    .input('o', sql.Int, Number(objectCode) || 0)
    .input('c', sql.VarChar(20), `${term.toUpperCase()}%`)
    .input('n', sql.NVarChar(100), `%${term}%`)
    .query(`${NO_LOCK}
      SELECT TOP 60 a.RowID, a.ServiceCode, b.ServiceName, a.UnitPrice, a.DisparityPrice, b.DepartmentCode, c.ServiceGroupName, f.UnitOfMeasureName
      FROM [ServicePrice] a INNER JOIN [Service] b ON a.ServiceCode = b.ServiceCode INNER JOIN ServiceGroup c ON b.ServiceGroupCode = c.ServiceGroupCode
      LEFT JOIN UnitOfMeasure f ON b.UnitOfMeasureCode = f.UnitOfMeasureCode
      WHERE a.Hide = 0 AND b.Hide = 0 AND c.ServiceModuleCode NOT IN ('THUOC', 'KCB') AND a.ObjectCode = @o
        ${term ? 'AND (a.ServiceCode LIKE @c OR b.ServiceName COLLATE Latin1_General_CI_AI LIKE @n)' : ''}
      ORDER BY b.Serial`);
  return r.recordset.map((x) => ({
    priceRowId: Number(x.RowID),
    code: String(x.ServiceCode).trim(),
    name: String(x.ServiceName || '').trim(),
    price: Number(x.UnitPrice) || 0,
    disparity: Number(x.DisparityPrice) || 0,
    group: String(x.ServiceGroupName || '').trim(),
    unit: String(x.UnitOfMeasureName || '').trim(),
  }));
}

/** DV đã chỉ định trong hồ sơ khám (ReferenceCode = mã hồ sơ), không gồm dòng chênh lệch. */
export async function chiDinhList(pool, { patientReceiveId, medicalRecordCode }) {
  if (!medicalRecordCode) return [];
  const r = await pool
    .request()
    .input('r', sql.Decimal(18, 0), Number(patientReceiveId))
    .input('c', sql.VarChar(25), String(medicalRecordCode))
    .query(`${NO_LOCK}
      SELECT sg.ReceiptID, sg.ServiceCode, s.ServiceName, sg.DepartmentCode, d.DepartmentName, sg.ServicePrice, sg.DisparityPrice, sg.Quantity,
        sg.Status, sg.Paid, sg.STT_CD, sg.Content
      FROM SuggestedServiceReceipt sg LEFT JOIN [Service] s ON s.ServiceCode = sg.ServiceCode LEFT JOIN Department d ON d.DepartmentCode = sg.DepartmentCode
      WHERE sg.RefID = @r AND sg.ReferenceCode = @c AND sg.ReceiptID_DisparityPrice = 0
      ORDER BY sg.STT_CD, sg.ReceiptID`);
  return r.recordset.map((x) => ({
    receiptId: Number(x.ReceiptID),
    code: String(x.ServiceCode).trim(),
    name: String(x.ServiceName || '').trim(),
    department: String(x.DepartmentName || x.DepartmentCode || '').trim(),
    price: Number(x.ServicePrice) || 0,
    disparity: Number(x.DisparityPrice) || 0,
    quantity: Number(x.Quantity) || 1,
    status: Number(x.Status),
    paid: Number(x.Paid) === 1,
    content: String(x.Content || ''),
  }));
}

export function validateChiDinh(c) {
  const errs = [];
  if (!(Number(c?.patientReceiveId) > 0)) errs.push('Thiếu lượt tiếp nhận');
  if (!CODE.test(s(c?.patientCode))) errs.push('Mã BN không hợp lệ');
  if (!/^BA\d{8,20}$/.test(s(c?.medicalRecordCode))) errs.push('Lưu phiếu khám trước khi chỉ định (chưa có mã hồ sơ)');
  if (!CODE.test(s(c?.departmentCodeOrder))) errs.push('Thiếu phòng chỉ định');
  const list = c?.services || [];
  if (!Array.isArray(list) || !list.length || list.length > 50) errs.push('Chọn 1–50 dịch vụ');
  for (const sv of Array.isArray(list) ? list : []) {
    if (!CODE.test(s(sv.serviceCode))) errs.push(`Mã DV ${s(sv.serviceCode)} không hợp lệ`);
    const q = Number(sv.quantity ?? 1);
    if (!Number.isInteger(q) || q < 1 || q > 100) errs.push(`Số lượng ${s(sv.serviceCode)} 1–100`);
    if (s(sv.content).length > 500) errs.push('Ghi chú DV tối đa 500 ký tự');
  }
  return errs;
}

/**
 * Lưu chỉ định (butSave_Click của frmKB_ChiDinhDichVu): mỗi DV mới = 1 lần pro_Ins_SuggestedServiceReceipt
 * (ReceiptID -1, Check_ 1, Note '', ReferenceCode = mã hồ sơ, DepartmentCodeOrder = phòng khám, STT_CD tăng dần).
 * Giá: SP tự lấy theo bảng giá (ServiceCode + ObjectCode) — HIS không gửi giá. Phòng thực hiện: DV nhiều phòng → phòng ít chỉ định nhất hôm nay
 * (GetDepartmentCode_Doing / DT_StatisticReceive).
 */
export async function chiDinhLuu(ctx, c, { employeeCode, now = new Date() }) {
  const errs = validateChiDinh(c);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const wall = vnWallClock(now);
  const rcv = await ctx.query('SELECT TOP 1 ObjectCode, PatientType FROM PatientReceive WHERE PatientReceiveID = @r AND PatientCode = @p', {
    r: [sql.Decimal(18, 0), Number(c.patientReceiveId)],
    p: [sql.VarChar(15), c.patientCode],
  });
  if (!rcv.length) throw new Error('Không thấy lượt tiếp nhận trong DB WinSoft');
  const mr = await ctx.query('SELECT TOP 1 MedicalRecordCode FROM MedicalRecord WHERE MedicalRecordCode = @c AND PatientReceiveID = @r', {
    c: [sql.VarChar(25), c.medicalRecordCode],
    r: [sql.Decimal(18, 0), Number(c.patientReceiveId)],
  });
  if (!mr.length) throw new Error('Hồ sơ khám không thuộc lượt này');
  // BHYT chọn "chỉ định theo dịch vụ" (chkDoiTuongDV) → bảng giá đối tượng 2
  const objectCode = Number(rcv[0].ObjectCode) === 1 && c.doiTuongDV ? 2 : Number(rcv[0].ObjectCode);
  const doctor = c.doctorCode && CODE.test(c.doctorCode) ? c.doctorCode : employeeCode;
  const maxStt = await ctx.query('SELECT ISNULL(MAX(STT_CD), 0) n FROM SuggestedServiceReceipt WHERE RefID = @r AND ReferenceCode = @c', {
    r: [sql.Decimal(18, 0), Number(c.patientReceiveId)],
    c: [sql.VarChar(25), c.medicalRecordCode],
  });
  let stt = Number(maxStt[0]?.n || 0) + 1;
  const out = [];
  for (const sv of c.services) {
    const code = s(sv.serviceCode).trim();
    const pr = await ctx.query(
      `SELECT TOP 1 a.RowID, b.DepartmentCode, b.Note FROM ServicePrice a INNER JOIN [Service] b ON a.ServiceCode = b.ServiceCode
       INNER JOIN ServiceGroup g ON b.ServiceGroupCode = g.ServiceGroupCode
       WHERE a.ServiceCode = @s AND a.ObjectCode = @o AND a.Hide = 0 AND b.Hide = 0 AND g.ServiceModuleCode NOT IN ('THUOC', 'KCB')
         AND CONVERT(date, a.DateOfApplication) <= CONVERT(date, GETDATE())
       ORDER BY a.DateOfApplication DESC`,
      { s: [sql.VarChar(15), code], o: [sql.Int, objectCode] }
    );
    if (!pr.length) throw new Error(`DV ${code} không có trong bảng giá đối tượng ${objectCode}`);
    const rooms = String(pr[0].DepartmentCode || '').split(',').map((x) => x.trim()).filter((x) => CODE.test(x));
    let dept = rooms[0] || '';
    if (rooms.length > 1) {
      const p = {};
      rooms.forEach((x, i) => (p[`d${i}`] = [sql.VarChar(15), x]));
      const st = await ctx.query(
        `SELECT COUNT(*) Tong, DepartmentCode FROM SuggestedServiceReceipt
         WHERE CONVERT(date, WorkDate) = CONVERT(date, GETDATE()) AND ServiceCode <> 'DV000000' AND ReceiptID_DisparityPrice = 0
           AND DepartmentCode IN (${rooms.map((_, i) => `@d${i}`).join(',')}) GROUP BY DepartmentCode`,
        p
      );
      // như form: phòng có ít chỉ định nhất trong các phòng ĐÃ có chỉ định hôm nay; chưa phòng nào có → phòng đầu
      if (st.length) dept = st.reduce((a, b) => (Number(b.Tong) < Number(a.Tong) ? b : a)).DepartmentCode.trim();
    }
    const r = await callSp(ctx, 'pro_Ins_SuggestedServiceReceipt', {
      ReceiptID: -1,
      DepartmentCode: dept,
      ServiceCode: code,
      ServicePrice: 0,
      DisparityPrice: 0,
      PatientCode: c.patientCode,
      Status: 0,
      Paid: 0,
      ServicePackageCode: '',
      EmployeeCode: employeeCode,
      Note: '',
      RefID: Number(c.patientReceiveId),
      ObjectCode: objectCode,
      PatientType: Number(rcv[0].PatientType) || 1,
      WorkDate: wall,
      ReferenceCode: c.medicalRecordCode,
      DepartmentCodeOrder: c.departmentCodeOrder,
      ShiftWork: shiftOf(wall),
      Quantity: Number(sv.quantity ?? 1),
      // Như ListServicePriceReal: ghi chú mặc định = Service.Note (nơi thực hiện, vd "Phòng số 8")
      Content: s(sv.content).trim() || s(pr[0].Note).trim(),
      Check_: 1,
      EmployeeCodeDoctor: doctor,
      STT_CD: stt++,
      KSK_CTy_TypePaidCode: 0,
    });
    out.push({ serviceCode: code, receiptId: Number(r.output?.ReceiptID_Out) || null, departmentCode: dept });
  }
  return { orders: out, logRef: `${c.patientCode}/${c.medicalRecordCode}` };
}
