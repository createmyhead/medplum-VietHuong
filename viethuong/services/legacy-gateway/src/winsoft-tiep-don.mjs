/**
 * Phân hệ 1 — Tiếp đón, ghi vào DB WinSoft bằng SP của WinSoft (docs/decisions/db-winsoft-hsba.md §7).
 * Theo đúng thứ tự frmHis_TiepDonBHYT_New_130_02Cap (nút Lưu):
 *   1. pro_GetPatientCode            (BN mới: WinSoft sinh mã BN, tham số ra @vresult)
 *   2. pro_Ins_Patients              (thêm / cập nhật hành chính BN)
 *   3. pro_Ins_PatientReceive        (lượt tiếp nhận, tham số ra @vresult = ReferenceCode)
 *   4. SELECT PatientReceiveID       (như PatientReceiveDal.GetPatientReceive)
 *   5. p_PatientReceive_Upd_CCCD
 *   6. p_PatientReceive_Upd_HinhThuc_KCB_QD130
 * Bước sau (chưa làm): thẻ BHYT (BHYTDal), chỉ định phòng khám (pro_Ins_SuggestedServiceReceipt), hàng đợi.
 * Khóa dữ liệu = đúng tên tham số SP WinSoft (không đổi tên) để dễ đối chiếu với mã nguồn WinSoft.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';

/** Tham số pro_Ins_Patients (PatientsDal.InsPatients). */
export const PATIENT_FIELDS = [
  'PatientCode', 'PatientName', 'PatientGender', 'PatientBirthday', 'PatientBirthyear', 'PatientAge', 'PatientAddress',
  'PatientMobile', 'PatientEmail', 'CodeArise', 'MedicalHistory', 'Allergy', 'EThnicID', 'CareerCode', 'NationalityID',
  'ProvincialCode', 'DistrictCode', 'WardCode', 'IDTypeReceive', 'PatientMonth', 'HoTen_NCS', 'NSCha', 'CMND',
  'PatientBirthday_TheBHYT', 'ChaMeNCS_Loai', 'Mobile_ChaMeNCS_DD', 'PatientCode_PK', 'CMND_NgayCap', 'CMND_NoiCap', 'HoKhau_TT',
];
/** Tham số pro_Ins_PatientReceive (PatientReceiveDal.InsPatientReceive), trừ @vresult. */
export const RECEIVE_FIELDS = [
  'PatientReceiveID', 'PatientCode', 'Reason', 'EmployeeCode', 'Status', 'DepartmentCode', 'ObjectCode', 'PatientType',
  'ReferenceCode', 'EThnicID', 'CareerCode', 'NationalityID', 'ProvincialCode', 'DistrictCode', 'WardCode', 'CompanyInfo',
  'Address', 'IntroName', 'IDTypeReceive', 'PatientReceiveClinic', 'ShiftWork', 'TNTTID', 'CreateDate', 'ObjectPriorityID',
  'CompanyInfo_MST', 'Promotions_Code', 'HoTen_NCS', 'Mobile_ChaMeNCS_DD', 'ChaMeNCS_Loai', 'ChaMeNCS_NS', 'KSK_CTy',
  'CMND_NgayCap', 'CMND_NoiCap', 'HoKhau_TT', 'BH_TuNhan', 'EmployeeCode_YC', 'KSK_CaNhan', 'IntroCode_GuiMau',
  // Có trên SP thật (đối chiếu bản sao 75298, 08/12/2026), mã nguồn dịch ngược chưa có
  'KSK_CTy_Paid', 'CMND',
];
/** Trường form đi kèm lượt tiếp nhận nhưng ghi bằng SP riêng. */
const RECEIVE_EXTRA = ['MA_LOAI_KCB', 'MA_DOITUONG_KCB'];

/**
 * Giờ Việt Nam dạng Date để mssql (useUTC) ghi đúng "giờ tường" VN vào cột datetime — như WinSoft ghi giờ máy chủ VN.
 */
export function vnWallClock(d = new Date()) {
  return new Date(d.getTime() + 7 * 3600000);
}

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
const DMY = /^\d{2}\/\d{2}\/\d{4}$/;

/** Kiểm tra dữ liệu tiếp đón. Trả danh sách lỗi (rỗng = hợp lệ). now: giờ làm việc (Date). */
export function validateTiepDon(input, now = new Date()) {
  const p = input?.patient || {};
  const r = input?.receive || {};
  const errs = [];
  for (const k of Object.keys(p)) if (!PATIENT_FIELDS.includes(k)) errs.push(`patient.${k} không phải tham số pro_Ins_Patients`);
  for (const k of Object.keys(r)) if (!RECEIVE_FIELDS.includes(k) && !RECEIVE_EXTRA.includes(k)) errs.push(`receive.${k} không phải tham số pro_Ins_PatientReceive`);
  if (r.PatientCode !== undefined || r.PatientReceiveID !== undefined || r.EmployeeCode !== undefined || r.ReferenceCode !== undefined) {
    errs.push('receive.PatientCode / PatientReceiveID / EmployeeCode / ReferenceCode do hệ thống điền');
  }
  if (!String(p.PatientName || '').trim()) errs.push('Nhập họ tên người bệnh');
  if (![0, 1].includes(Number(p.PatientGender))) errs.push('Giới tính: 1 = Nam, 0 = Nữ');
  const y = Number(p.PatientBirthyear);
  if (!Number.isInteger(y) || y < 1900 || y > now.getFullYear()) errs.push('Năm sinh không hợp lệ');
  if (p.PatientBirthday && !DMY.test(String(p.PatientBirthday))) errs.push('Ngày sinh dạng dd/MM/yyyy');
  if (p.PatientCode !== undefined && !/^[A-Za-z0-9_-]{1,15}$/.test(String(p.PatientCode))) errs.push('Mã BN không hợp lệ');
  if (!String(r.DepartmentCode || '').trim()) errs.push('Chọn phòng khám (DepartmentCode)');
  if (!Number.isInteger(Number(r.ObjectCode)) || r.ObjectCode === undefined || r.ObjectCode === '') errs.push('Chọn đối tượng (ObjectCode)');
  if (!Number.isInteger(Number(r.PatientType)) || r.PatientType === undefined || r.PatientType === '') errs.push('Chọn loại BN (PatientType)');
  return errs;
}

/**
 * Ghi tiếp đón trong giao dịch (ctx từ winsoft-write.runWrite). employeeCode: mã nhân viên WinSoft của người tiếp đón.
 * now: giờ làm việc (Date) — CreateDate như WinSoft (ngày làm việc + giờ server).
 */
export async function tiepDon(ctx, input, { employeeCode, now = new Date() }) {
  const errs = validateTiepDon(input, now);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này — đăng nhập bằng tài khoản WinSoft');
  const p = { ...input.patient };
  const r = { ...input.receive };
  const isNew = !p.PatientCode;

  // 1. Mã BN do WinSoft sinh (BN mới)
  if (isNew) {
    const g = await callSp(ctx, 'pro_GetPatientCode', {});
    p.PatientCode = String(g.output?.vresult || '').trim();
    if (!p.PatientCode) throw new Error('pro_GetPatientCode không trả mã BN');
  } else {
    const ex = await ctx.query('SELECT TOP 1 PatientCode FROM Patients WHERE PatientCode = @c', { c: [sql.VarChar(15), p.PatientCode] });
    if (!ex.length) throw new Error(`Không thấy BN ${p.PatientCode} trong DB WinSoft`);
  }
  // Như WinSoft: tuổi = năm làm việc − năm sinh; ngày sinh trên thẻ mặc định = ngày sinh; nghề nghiệp chưa chọn = "-1"
  const wall = vnWallClock(now);
  p.PatientAge = wall.getUTCFullYear() - Number(p.PatientBirthyear);
  if (p.CareerCode === undefined) p.CareerCode = '-1';
  if (p.PatientBirthday_TheBHYT === undefined && p.PatientBirthday) p.PatientBirthday_TheBHYT = p.PatientBirthday;

  // 2. Hành chính BN
  await callSp(ctx, 'pro_Ins_Patients', pick(p, PATIENT_FIELDS));

  // 3. Lượt tiếp nhận — dùng chung hành chính từ BN như form WinSoft
  const recv = {
    PatientReceiveID: 0,
    Status: 0,
    ObjectPriorityID: 0,
    TNTTID: 0,
    IDTypeReceive: p.IDTypeReceive ?? 0,
    EThnicID: p.EThnicID,
    CareerCode: p.CareerCode,
    NationalityID: p.NationalityID,
    ProvincialCode: p.ProvincialCode,
    DistrictCode: p.DistrictCode,
    WardCode: p.WardCode,
    Address: p.PatientAddress,
    HoTen_NCS: p.HoTen_NCS,
    Mobile_ChaMeNCS_DD: p.Mobile_ChaMeNCS_DD,
    ChaMeNCS_Loai: p.ChaMeNCS_Loai,
    ChaMeNCS_NS: p.NSCha,
    CMND: p.CMND,
    CMND_NgayCap: p.CMND_NgayCap,
    CMND_NoiCap: p.CMND_NoiCap,
    HoKhau_TT: p.HoKhau_TT,
    ...pick(r, RECEIVE_FIELDS),
    PatientCode: p.PatientCode,
    EmployeeCode: employeeCode,
    // SP tự sinh ReferenceCode = 'DKKB' + giờ máy chủ khi thêm mới
    ReferenceCode: '',
    CreateDate: wall,
  };
  const ins = await callSp(ctx, 'pro_Ins_PatientReceive', recv);
  const referenceCode = String(ins.output?.vresult || '').trim();
  if (!referenceCode) throw new Error('pro_Ins_PatientReceive không trả mã tiếp nhận');

  // 4. PatientReceiveID (như GetPatientReceive — có tham số, không ghép chuỗi; ReferenceCode chứa tới mili giây)
  const ids = await ctx.query(
    'SELECT TOP 1 PatientReceiveID FROM PatientReceive WHERE PatientCode = @c AND ReferenceCode = @r ORDER BY PatientReceiveID DESC',
    { c: [sql.VarChar(15), p.PatientCode], r: [sql.VarChar(25), referenceCode] }
  );
  const patientReceiveId = ids[0]?.PatientReceiveID;
  if (!patientReceiveId) throw new Error('Không đọc lại được lượt tiếp nhận vừa ghi');

  // 5–6. CCCD + hình thức KCB QĐ 130
  const nz = (v) => (v === undefined || String(v).trim() === '' ? null : String(v).trim());
  await callSp(ctx, 'p_PatientReceive_Upd_CCCD', {
    PatientReceiveID: patientReceiveId,
    CMND: nz(r.CMND ?? p.CMND),
    CMND_NgayCap: nz(p.CMND_NgayCap),
    CMND_NoiCap: nz(p.CMND_NoiCap),
  });
  await callSp(ctx, 'p_PatientReceive_Upd_HinhThuc_KCB_QD130', {
    PatientReceiveID: patientReceiveId,
    PatientCode: p.PatientCode,
    MA_LOAI_KCB: nz(r.MA_LOAI_KCB),
    MA_DOITUONG_KCB: nz(r.MA_DOITUONG_KCB),
  });

  return { patientCode: p.PatientCode, newPatient: isNew, referenceCode, patientReceiveId: Number(patientReceiveId), logRef: `${p.PatientCode}/${referenceCode}` };
}
