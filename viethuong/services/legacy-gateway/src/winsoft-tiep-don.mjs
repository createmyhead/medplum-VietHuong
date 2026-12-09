/**
 * Phân hệ 1 — Tiếp đón, ghi vào DB WinSoft bằng SP của WinSoft (docs/decisions/db-winsoft-hsba.md §7).
 * Theo đúng thứ tự frmHis_TiepDonBHYT_New_130_02Cap (nút Lưu):
 *   1. pro_GetPatientCode            (BN mới: WinSoft sinh mã BN, tham số ra @vresult)
 *   2. pro_Ins_Patients              (thêm / cập nhật hành chính BN)
 *   3. pro_Ins_PatientReceive        (lượt tiếp nhận, tham số ra @vresult = ReferenceCode)
 *   4. SELECT PatientReceiveID       (như PatientReceiveDal.GetPatientReceive)
 *   5. p_PatientReceive_Upd_CCCD
 *   6. p_PatientReceive_Upd_HinhThuc_KCB_QD130
 *   7. pro_Ins_BHYT                  (đối tượng có thẻ — BHYTDal.InsBHYT)
 *   8. pro_Ins_SuggestedServiceReceipt (mỗi công khám + phòng, Note 'TIEPDON'; SP tự gọi pro_InsPatientWaiting → hàng đợi)
 * Chưa làm: sinh hiệu (SurviveSign), sổ KCB, hẹn online, khám ngoài giờ.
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
/** Thẻ BHYT (pro_Ins_BHYT) — form gửi; RowID/PatientCode/PatientReceiveID/EmployeeCode do hệ thống điền. */
export const BHYT_FIELDS = ['Serial', 'KCBBDCodeFull', 'StartDate', 'EndDate', 'TraiTuyen', 'Capcuu', 'ReferralPaper', 'Rate', 'Rate_SYT', 'Benefit_Code', 'MAKV', 'NgayMienCungCT', 'Ngay_BD_Du5Nam'];
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const flag01 = (v) => (v === 1 || v === true || v === '1' ? 1 : 0);

/**
 * Tách thẻ như form WinSoft (txtThe01/02, txtKCBBD): Serial01 = 2 ký tự đầu, Serial02 = ký tự thứ 3 (mức hưởng),
 * KCBBDCode = 3 số cuối của "TT-XXX".
 */
export function bhytSp(b) {
  const serial = String(b.Serial || '').trim().toUpperCase();
  const full = String(b.KCBBDCodeFull || '').replace(/\s/g, '');
  const m = /^(\d{2})-?(\d{3})$/.exec(full);
  return {
    RowID: 0,
    Serial: serial,
    Serial01: serial.slice(0, 2),
    Serial02: serial.slice(2, 3),
    KCBBDCode: m ? m[2] : '',
    KCBBDCodeFull: m ? `${m[1]}-${m[2]}` : full,
    StartDate: b.StartDate,
    EndDate: b.EndDate,
    Hide: 0,
    TraiTuyen: flag01(b.TraiTuyen),
    Capcuu: flag01(b.Capcuu),
    ReferralPaper: flag01(b.ReferralPaper),
    Rate: Number(b.Rate ?? 0),
    Rate_SYT: Number(b.Rate_SYT ?? 0),
    ...(b.Benefit_Code !== undefined ? { Benefit_Code: String(b.Benefit_Code) } : {}),
    ...(b.MAKV !== undefined ? { MAKV: String(b.MAKV) } : {}),
    ...(b.NgayMienCungCT !== undefined ? { NgayMienCungCT: String(b.NgayMienCungCT) } : {}),
    ...(b.Ngay_BD_Du5Nam !== undefined ? { Ngay_BD_Du5Nam: String(b.Ngay_BD_Du5Nam) } : {}),
  };
}

/** Ca làm việc như WinSoft (AM/PM) theo giờ VN. */
export function shiftOf(wall) {
  return wall.getUTCHours() < 12 ? 'AM' : 'PM';
}

/** Trường form đi kèm lượt tiếp nhận nhưng ghi bằng SP riêng. */
const RECEIVE_EXTRA = ['MA_LOAI_KCB', 'MA_DOITUONG_KCB'];
const OPTIONAL_NULL = ['CompanyInfo', 'IntroName', 'CompanyInfo_MST', 'IntroCode_GuiMau', 'EmployeeCode_YC', 'Promotions_Code'];
const blankNull = (v) => (v === undefined || v === null || String(v).trim() === '' ? null : String(v).trim());

/** MA_DOITUONG_KCB như form (frmHis_TiepDonBHYT_New_130_02Cap): không thẻ → ''; thẻ ĐKBĐ tại cơ sở → '1.1'; cấp cứu → '2'; còn lại '1.11'. */
export function doiTuongKcb(bhyt, kcbbdCode, capCuu) {
  if (!bhyt) return '';
  const card = String(bhyt.KCBBDCodeFull || '').replace(/\D/g, '');
  if (card && card === String(kcbbdCode || '').replace(/\D/g, '')) return '1.1';
  return capCuu ? '2' : '1.11';
}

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
  // BN cũ không gửi năm sinh → giữ năm sinh đang có trên WinSoft
  const y = Number(p.PatientBirthyear);
  if (!(p.PatientCode && p.PatientBirthyear === undefined) && (!Number.isInteger(y) || y < 1900 || y > now.getFullYear())) errs.push('Năm sinh không hợp lệ');
  if (p.PatientBirthday && !DMY.test(String(p.PatientBirthday))) errs.push('Ngày sinh dạng dd/MM/yyyy');
  if (p.PatientCode !== undefined && !/^[A-Za-z0-9_-]{1,15}$/.test(String(p.PatientCode))) errs.push('Mã BN không hợp lệ');
  if (!String(r.DepartmentCode || '').trim()) errs.push('Chọn phòng khám (DepartmentCode)');
  if (!Number.isInteger(Number(r.ObjectCode)) || r.ObjectCode === undefined || r.ObjectCode === '') errs.push('Chọn đối tượng (ObjectCode)');
  if (r.ObjectPriorityID !== undefined && !(Number.isInteger(Number(r.ObjectPriorityID)) && Number(r.ObjectPriorityID) > 0)) errs.push('Ưu tiên (ObjectPriorityID) không hợp lệ');
  if (!Number.isInteger(Number(r.PatientType)) || r.PatientType === undefined || r.PatientType === '') errs.push('Chọn loại BN (PatientType)');
  // Công khám + phòng (lưới dtServiceDetail của WinSoft)
  const svc = input?.services;
  if (svc !== undefined) {
    if (!Array.isArray(svc) || !svc.length) errs.push('Chọn công khám và phòng khám');
    else if (svc.length > 10) errs.push('Tối đa 10 công khám mỗi lượt');
    else
      for (const x of svc) {
        if (!/^[A-Za-z0-9_-]{1,15}$/.test(String(x?.ServiceCode || ''))) errs.push('Mã công khám không hợp lệ');
        if (!/^[A-Za-z0-9_-]{1,15}$/.test(String(x?.DepartmentCode || ''))) errs.push('Mã phòng khám không hợp lệ');
      }
  }
  const b = input?.bhyt;
  if (b) {
    for (const k of Object.keys(b)) if (!BHYT_FIELDS.includes(k)) errs.push(`bhyt.${k} không phải tham số pro_Ins_BHYT`);
    if (!/^[A-Z]{2}\d{13}$/.test(String(b.Serial || '').trim().toUpperCase())) errs.push('Số thẻ BHYT gồm 2 chữ + 13 số');
    if (!/^\d{2}-?\d{3}$/.test(String(b.KCBBDCodeFull || '').replace(/\s/g, ''))) errs.push('Nơi ĐKBĐ dạng TT-XXX (vd 75-298)');
    if (!YMD.test(String(b.StartDate || '')) || !YMD.test(String(b.EndDate || ''))) errs.push('Hạn thẻ BHYT dạng YYYY-MM-DD');
    else if (b.StartDate > b.EndDate) errs.push('Hạn thẻ: từ ngày sau đến ngày');
    const rate = Number(b.Rate);
    if (!Number.isInteger(rate) || rate < 0 || rate > 100) errs.push('Mức hưởng BHYT 0–100');
  }
  return errs;
}

/**
 * Ghi tiếp đón trong giao dịch (ctx từ winsoft-write.runWrite). employeeCode: mã nhân viên WinSoft của người tiếp đón.
 * now: giờ làm việc (Date) — CreateDate như WinSoft (ngày làm việc + giờ server).
 */
export async function tiepDon(ctx, input, { employeeCode, now = new Date(), kcbbdCode = '' }) {
  const errs = validateTiepDon(input, now);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này — đăng nhập bằng tài khoản WinSoft');
  let p = { ...input.patient };
  const r = { ...input.receive };
  const isNew = !p.PatientCode;

  // 1. Mã BN do WinSoft sinh (BN mới)
  if (isNew) {
    const g = await callSp(ctx, 'pro_GetPatientCode', {});
    p.PatientCode = String(g.output?.vresult || '').trim();
    if (!p.PatientCode) throw new Error('pro_GetPatientCode không trả mã BN');
  } else {
    // BN cũ: pro_Ins_Patients cập nhật MỌI cột → lấy hành chính đang có làm nền, form chỉ ghi đè trường đã gửi
    // (như WinSoft nạp đủ thông tin BN lên form rồi mới lưu) — không xóa mất dân tộc, địa chỉ hành chính, NCS…
    const ex = await ctx.query(`SELECT TOP 1 ${PATIENT_FIELDS.map((f) => `[${f}]`).join(', ')} FROM Patients WHERE PatientCode = @c`, {
      c: [sql.VarChar(15), p.PatientCode],
    });
    if (!ex.length) throw new Error(`Không thấy BN ${p.PatientCode} trong DB WinSoft`);
    p = { ...ex[0], ...p };
  }
  // Như WinSoft: tuổi = năm làm việc − năm sinh; ngày sinh trên thẻ mặc định = ngày sinh; nghề nghiệp chưa chọn = "-1"
  const wall = vnWallClock(now);
  p.PatientAge = wall.getUTCFullYear() - Number(p.PatientBirthyear);
  if (p.CareerCode === undefined) p.CareerCode = '-1';
  // Form WinSoft khi làm mới: dân tộc = 1 (Kinh), quốc tịch = 1 (Việt Nam)
  if (p.EThnicID === undefined || p.EThnicID === null) p.EThnicID = 1;
  if (p.NationalityID === undefined || p.NationalityID === null) p.NationalityID = 1;
  if (p.PatientBirthday_TheBHYT === undefined && p.PatientBirthday) p.PatientBirthday_TheBHYT = p.PatientBirthday;

  // 2. Hành chính BN
  await callSp(ctx, 'pro_Ins_Patients', pick(p, PATIENT_FIELDS));

  // 3. Lượt tiếp nhận — dùng chung hành chính từ BN như form WinSoft
  const recv = {
    PatientReceiveID: 0,
    Status: 0,
    ObjectPriorityID: 1, // lktObjPriority mặc định 1 (thường)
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
    // WinSoft chỉ gán khi có nhập → để trống là NULL (không phải '')
    ...Object.fromEntries(OPTIONAL_NULL.map((k) => [k, blankNull(r[k])])),
    PatientCode: p.PatientCode,
    EmployeeCode: employeeCode,
    ShiftWork: r.ShiftWork || shiftOf(wall),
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
    MA_LOAI_KCB: r.MA_LOAI_KCB === undefined ? '01' : String(r.MA_LOAI_KCB ?? '').trim(),
    MA_DOITUONG_KCB:
      r.MA_DOITUONG_KCB === undefined ? doiTuongKcb(input.bhyt, kcbbdCode, input.capCuu === true) : String(r.MA_DOITUONG_KCB ?? '').trim(),
  });

  // 7. Thẻ BHYT (như form: chỉ khi đối tượng có thẻ)
  let bhyt = false;
  if (input.bhyt) {
    await callSp(ctx, 'pro_Ins_BHYT', {
      ...bhytSp(input.bhyt),
      PatientCode: p.PatientCode,
      EmployeeCode: employeeCode,
      PatientReceiveID: patientReceiveId,
    });
    bhyt = true;
  }

  // 8. Chỉ định công khám → phòng (Note TIEPDON, giá do SP lấy theo bảng giá) + hàng đợi (trong SP)
  const workDate = new Date(Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate(), wall.getUTCHours(), wall.getUTCMinutes()));
  const orders = [];
  for (const sv of input.services || []) {
    const o = await callSp(ctx, 'pro_Ins_SuggestedServiceReceipt', {
      ReceiptID: 0,
      DepartmentCode: String(sv.DepartmentCode).trim(),
      ServiceCode: String(sv.ServiceCode).trim(),
      ServicePrice: 0,
      DisparityPrice: 0,
      PatientCode: p.PatientCode,
      Status: 0,
      Paid: 0,
      ServicePackageCode: '',
      EmployeeCode: employeeCode,
      Note: 'TIEPDON',
      RefID: patientReceiveId,
      ObjectCode: Number(r.ObjectCode),
      PatientType: Number(r.PatientType),
      WorkDate: workDate,
      ReferenceCode: referenceCode,
      DepartmentCodeOrder: 'KP0000',
      EmployeeCodeDoctor: employeeCode,
      ShiftWork: r.ShiftWork || shiftOf(wall),
      Quantity: 1,
      Content: '',
      KSK_CTy_TypePaidCode: 0, // form tiếp đón không chọn → 0 (SP mặc định 1)
    });
    orders.push(Number(o.output?.ReceiptID_Out) || null);
  }

  return {
    patientCode: p.PatientCode,
    newPatient: isNew,
    referenceCode,
    patientReceiveId: Number(patientReceiveId),
    bhyt,
    orders,
    logRef: `${p.PatientCode}/${referenceCode}`,
  };
}
