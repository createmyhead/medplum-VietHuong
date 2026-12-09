/**
 * CLS | Chẩn đoán hình ảnh – thăm dò chức năng trên DB WinSoft
 * (frmPacs_SieuAmGeneral / frmPacs_XQuang / frmPacs_DienTim_TDCN / frmPacs_NoiSoiGeneral — cùng một luồng, khác MenuID).
 *
 *  DS chờ / đã trả: pro_WaitingServiceForDate (@Status 0 chờ, 1 đã có KQ; @Paid theo tham số 504; @isGet_ALL theo tham số 301).
 *  Lưu KQ (butSave_Click): pro_Ins_ServiceRadiologyEntry (Done 1, ServiceGroupCode 'CDHA'; SP tự cập nhật SuggestedServiceReceipt.Status=1)
 *                         + p_RadiologyEntry_Upd_PostingDate_BD (NGAY_TH_YLENH). Nội dung / kết luận lưu dạng RTF như RichEdit WinSoft.
 *     Kiểm tra như form: bác sĩ thực hiện bắt buộc; KTV 1 ≠ KTV 2; NGAY_YLENH ≤ NGAY_TH_YLENH ≤ NGAY_KQ;
 *     BHYT: thời gian thực hiện < Service.TimeFinished (tham số 321) và trùng giờ (p_RadiologyEntry_CheckExists_TimeFinish) → cảnh báo, cần xác nhận.
 *     Ảnh đã chụp bên WinSoft giữ nguyên (HIS không xóa / ghi lại ServiceRadiologyDetailEntry).
 *  Hủy KQ (butCancel_Click): pro_Del_ServiceRadiologyEntry — chỉ BS đọc KQ, admin, hoặc khi tham số 301 = 1.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';
import { htmlToRtf, htmlToText, rtfToHtml } from './winsoft-rtf.mjs';

export const CLS_MENUS = { 3: 'X-Quang', 4: 'Điện Tim - TDCN', 5: 'Siêu Âm', 6: 'Nội Soi', 10: 'MRI', 11: 'CT Scanner', 14: 'Đo mật độ xương' };
const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const n = (v) => Number(v) || 0;
const pad = (x) => String(x).padStart(2, '0');
/** Ngày giờ DB (giờ VN lưu như UTC trong mssql) → 'yyyy-MM-ddTHH:mm'. */
const dt = (d) => (d instanceof Date ? d.toISOString().slice(0, 16) : '');
const toDb = (v) => new Date(`${v}:00Z`);

async function params(q) {
  const r = await q('SELECT RowID, [Values] v FROM SystemParameter WHERE RowID IN (301, 303, 310, 320, 321, 504, 65)');
  const p = Object.fromEntries(r.map((x) => [n(x.RowID), n(x.v)]));
  return { bsKhac: p[301] === 1, ngayMay: p[303] !== 1, soCaMay: p[310] === 1, canhBao320: p[320] === 1, canhBao321: p[321] === 1, paid: p[504] === 1 };
}

const isMenu = (m) => Object.prototype.hasOwnProperty.call(CLS_MENUS, Number(m));

/** Danh mục màn trả KQ: phòng (ServiceMenuForDepartment), máy, BS (chức vụ 3,10), KTV (2,7,8,11,12,15), mẫu mô tả. */
export async function clsDm(q, menuId, employeeCode) {
  if (!isMenu(menuId)) return null;
  const m = { m: [sql.Int, Number(menuId)] };
  const [rooms, machines, doctors, ktv, templates, me, p] = await Promise.all([
    q('SELECT d.DepartmentCode, d.DepartmentName FROM ServiceMenuForDepartment a INNER JOIN Department d ON d.DepartmentCode = a.DepartmentCode WHERE a.ServiceMenuID = @m ORDER BY d.DepartmentName', m),
    q('SELECT RowID, MechineName FROM MachineLists WHERE ServiceMenuID = @m AND Hide = 0 ORDER BY RowID', m),
    q("SELECT EmployeeCode, EmployeeName FROM Employee WHERE PositionCode IN (3, 10) AND ISNULL(OffWork, 0) = 0 ORDER BY EmployeeName"),
    q("SELECT EmployeeCode, EmployeeName FROM Employee WHERE PositionCode IN (2, 7, 8, 11, 12, 15) AND ISNULL(OffWork, 0) = 0 ORDER BY EmployeeName"),
    q("SELECT TemplateHeaderCode, TemplateHeaderName, ServiceCode, (CASE WHEN Apply = '0' THEN N'Nữ' WHEN Apply = '1' THEN N'Nam' ELSE N'Chung' END) ApplyName FROM TemplateDescription WHERE ServiceMenuID = @m ORDER BY TemplateHeaderName", m),
    q('SELECT TOP 1 EmployeeCode, EmployeeName, DepartmentCode, EmployeeGroupID FROM Employee WHERE EmployeeCode = @e', { e: [sql.VarChar(20), s(employeeCode)] }),
    params(q),
  ]);
  return {
    menuId: Number(menuId),
    menuName: CLS_MENUS[menuId],
    rooms: rooms.map((x) => ({ code: s(x.DepartmentCode).trim(), name: s(x.DepartmentName).trim() })),
    machines: machines.map((x) => ({ id: n(x.RowID), name: s(x.MechineName).trim() })),
    doctors: doctors.map((x) => ({ code: s(x.EmployeeCode).trim(), name: s(x.EmployeeName).trim() })),
    ktv: ktv.map((x) => ({ code: s(x.EmployeeCode).trim(), name: s(x.EmployeeName).trim() })),
    templates: templates.map((x) => ({ code: s(x.TemplateHeaderCode).trim(), name: s(x.TemplateHeaderName).trim(), serviceCode: s(x.ServiceCode).trim(), apply: s(x.ApplyName) })),
    me: me[0] ? { code: s(me[0].EmployeeCode).trim(), name: s(me[0].EmployeeName).trim(), department: s(me[0].DepartmentCode).trim(), admin: n(me[0].EmployeeGroupID) === -9999 } : null,
    params: p,
  };
}

/** DS bệnh nhân chờ (status 0) / đã có KQ (status 1) — pro_WaitingServiceForDate như form. */
export async function clsQueue(pool, q, { menuId, departmentCode, from, to, status = 0, employeeCode, all }) {
  if (!isMenu(menuId) || !CODE.test(s(departmentCode)) || !YMD.test(s(from)) || !YMD.test(s(to))) return [];
  const p = await params(q);
  const r = await pool
    .request()
    .input('DateFrom', sql.Date, from)
    .input('DateTo', sql.Date, to)
    .input('Status', sql.Int, status ? 1 : 0)
    .input('DepartmentCode', sql.VarChar(15), departmentCode)
    .input('Paid', sql.Int, p.paid ? 1 : 0)
    .input('MenuID', sql.Int, Number(menuId))
    .input('EmployeeCodeDoctor', sql.VarChar(10), s(employeeCode))
    .input('isGet_ALL', sql.Bit, all || p.bsKhac ? 1 : 0)
    .execute('pro_WaitingServiceForDate');
  return (r.recordset || []).map((x) => ({
    suggestedId: s(x.ReceiptID),
    patientReceiveId: s(x.RefID),
    patientCode: s(x.PatientCode).trim(),
    patientName: s(x.PatientName).trim(),
    gender: s(x.GenderName),
    birthYear: n(x.PatientBirthyear),
    address: s(x.PatientAddress).trim(),
    objectCode: n(x.ObjectCode),
    objectName: s(x.ObjectName).trim(),
    serviceCode: s(x.ServiceCode).trim(),
    serviceName: s(x.ServiceName).trim(),
    referenceCode: s(x.ReferenceCode).trim(),
    departmentOrder: s(x.DepartmentName).trim(),
    orderedAt: dt(x.CreateDate),
    stt: n(x.STT),
    paid: n(x.Paid),
    diagnosis: s(x.DiagnosisCustom).trim(),
    doctorOrder: s(x.EmployeeCodeDoctor_CD).trim(),
    doctorName: s(x.EmployeeNameDoctor).trim(),
    conclusion: x.Conclusion ? htmlToText(rtfToHtml(s(x.Conclusion))).slice(0, 200) : '',
    doneAt: dt(x.NGAY_KQ),
  }));
}

/** Một chỉ định: thông tin BN + KQ đã lưu (nếu có) + lịch sử cùng loại. */
export async function clsGet(q, suggestedId) {
  if (!/^\d{1,18}$/.test(s(suggestedId))) return null;
  const id = { id: [sql.Decimal(18, 0), Number(suggestedId)] };
  const o = await q(
    `SELECT a.ReceiptID, a.RefID, a.PatientCode, a.ServiceCode, a.ReferenceCode, a.ObjectCode, a.WorkDate, a.WorkDateDone_BD, a.DepartmentCode, a.Status, a.EmployeeCodeDoctor,
       s.ServiceName, p.PatientName, p.PatientBirthyear, p.PatientGender, p.PatientAddress, o.ObjectName, m.Symptoms,
       ISNULL((CASE WHEN LEN(m.DiagnosisCustom) > 0 AND LEN(m.ICD10_Custom) > 0 THEN CONCAT(m.DiagnosisCustom, '; (', m.ICD10_Custom, ')', m.ICD10Name_Custom)
                    WHEN LEN(m.ICD10_Custom) > 0 THEN CONCAT('(', m.ICD10_Custom, ')', m.ICD10Name_Custom) ELSE m.DiagnosisCustom END), '') Diagnosis
     FROM SuggestedServiceReceipt a INNER JOIN Patients p ON p.PatientCode = a.PatientCode LEFT JOIN [Service] s ON s.ServiceCode = a.ServiceCode
       LEFT JOIN Object o ON o.ObjectCode = a.ObjectCode LEFT JOIN MedicalRecord m ON m.MedicalRecordCode = a.ReferenceCode
     WHERE a.ReceiptID = @id`,
    id
  );
  if (!o.length) return null;
  const x = o[0];
  const e = await q(
    `SELECT TOP 1 CONVERT(varchar(30), e.RowID) RowID, e.Contents, e.Conclusion, e.Proposal, e.PostingDate, e.EmployeeCodeDoctor, e.EmployeeCodeDoctor_CD, e.EmployeeCodeDoing, e.EmployeeCodeDoing_2,
       e.ChanDoanSoBo, e.MachineID, e.ServiceMenuID, e.EmployeeCode, d.EmployeeName DoctorName,
       (SELECT COUNT(*) FROM ServiceRadiologyDetailEntry i WHERE i.RadiologyRowID = e.RowID) Images
     FROM ServiceRadiologyEntry e LEFT JOIN Employee d ON d.EmployeeCode = e.EmployeeCodeDoctor WHERE e.SuggestedID = @id`,
    id
  );
  const hist = await q(
    `SELECT TOP 10 CONVERT(varchar(30), e.SuggestedID) SuggestedID, e.PostingDate, s.ServiceName, e.Conclusion, d.EmployeeName
     FROM ServiceRadiologyEntry e LEFT JOIN [Service] s ON s.ServiceCode = e.ServiceCode LEFT JOIN Employee d ON d.EmployeeCode = e.EmployeeCodeDoctor
     WHERE e.PatientCode = @p AND e.SuggestedID <> @id AND e.Done = 1 ORDER BY e.PostingDate DESC`,
    { ...id, p: [sql.VarChar(15), s(x.PatientCode).trim()] }
  );
  const r = e[0];
  return {
    suggestedId: s(x.ReceiptID),
    patientReceiveId: s(x.RefID),
    patientCode: s(x.PatientCode).trim(),
    patientName: s(x.PatientName).trim(),
    birthYear: n(x.PatientBirthyear),
    gender: n(x.PatientGender) === 1 ? 'Nam' : n(x.PatientGender) === 0 ? 'Nữ' : 'Khác',
    address: s(x.PatientAddress).trim(),
    objectCode: n(x.ObjectCode),
    objectName: s(x.ObjectName).trim(),
    serviceCode: s(x.ServiceCode).trim(),
    serviceName: s(x.ServiceName).trim(),
    referenceCode: s(x.ReferenceCode).trim(),
    departmentCode: s(x.DepartmentCode).trim(),
    orderedAt: dt(x.WorkDate),
    doctorOrder: s(x.EmployeeCodeDoctor).trim(),
    diagnosis: s(x.Diagnosis).trim(),
    symptoms: s(x.Symptoms).trim(),
    status: n(x.Status),
    result: r
      ? {
          rowId: s(r.RowID),
          contents: rtfToHtml(s(r.Contents)),
          conclusion: rtfToHtml(s(r.Conclusion)),
          proposal: s(r.Proposal),
          postingDate: dt(r.PostingDate),
          startDate: dt(x.WorkDateDone_BD) || dt(r.PostingDate),
          doctor: s(r.EmployeeCodeDoctor).trim(),
          doctorName: s(r.DoctorName).trim(),
          doctorOrder: s(r.EmployeeCodeDoctor_CD).trim(),
          ktv1: s(r.EmployeeCodeDoing).trim(),
          ktv2: s(r.EmployeeCodeDoing_2).trim(),
          diagnosis: s(r.ChanDoanSoBo),
          machineId: n(r.MachineID),
          menuId: n(r.ServiceMenuID),
          images: n(r.Images),
        }
      : null,
    history: hist.map((h) => ({ suggestedId: s(h.SuggestedID), date: dt(h.PostingDate), service: s(h.ServiceName).trim(), conclusion: htmlToText(rtfToHtml(s(h.Conclusion))).slice(0, 300), doctor: s(h.EmployeeName).trim() })),
  };
}

/** Mẫu mô tả (ObjTemplate) → HTML cho ô soạn thảo. */
export async function clsTemplate(q, code) {
  if (!CODE.test(s(code))) return null;
  const r = await q('SELECT TemplateHeaderCode, TemplateHeaderName, Contents, Conclusion, Proposal, PrintPaper FROM TemplateDescription WHERE TemplateHeaderCode = @c', { c: [sql.VarChar(25), code] });
  if (!r.length) return null;
  return { code: s(r[0].TemplateHeaderCode).trim(), name: s(r[0].TemplateHeaderName).trim(), contents: rtfToHtml(s(r[0].Contents)), conclusion: rtfToHtml(s(r[0].Conclusion)), proposal: s(r[0].Proposal), printPaper: s(r[0].PrintPaper) };
}

export function validateCls(t) {
  const errs = [];
  if (!/^\d{1,18}$/.test(s(t?.suggestedId))) errs.push('Chọn bệnh nhân / chỉ định cần trả kết quả');
  if (!isMenu(t?.menuId)) errs.push('Loại CLS không hợp lệ');
  if (!htmlToText(t?.contents).trim()) errs.push('Chưa nhập nội dung kết quả!');
  if (!CODE.test(s(t?.doctor))) errs.push('Chọn bác sĩ thực hiện!');
  for (const k of ['doctorOrder', 'ktv1', 'ktv2']) if (t?.[k] && !CODE.test(s(t[k]))) errs.push('Mã nhân viên không hợp lệ');
  if (t?.ktv1 && t?.ktv2 && t.ktv1 === t.ktv2) errs.push('Điều dưỡng, ktv, thư ký y khoa không được phép trùng nhau.');
  for (const k of ['startDate', 'postingDate']) if (t?.[k] && !DT.test(s(t[k]))) errs.push('Ngày giờ không hợp lệ');
  if (t?.machineId !== undefined && t.machineId !== null && !(Number.isInteger(Number(t.machineId)) && Number(t.machineId) >= 0)) errs.push('Máy không hợp lệ');
  if (s(t?.contents).length > 200000 || s(t?.conclusion).length > 50000 || s(t?.proposal).length > 4000 || s(t?.diagnosis).length > 4000) errs.push('Nội dung quá dài');
  return [...new Set(errs)];
}

/** Lưu / sửa kết quả CĐHA. */
export async function clsLuu(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateCls(t);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const p = await params(q);
  const o = await q(
    `SELECT a.ReceiptID, a.RefID, a.PatientCode, a.ServiceCode, a.ReferenceCode, a.ObjectCode, a.WorkDate, a.DepartmentCode, a.Status, a.EmployeeCodeDoctor, a.ReceiptID_DisparityPrice,
       (SELECT TOP 1 ServiceMenuID FROM ServiceMenuForService WHERE ServiceCode = a.ServiceCode AND ServiceMenuID = @m) menu,
       (SELECT TOP 1 TimeFinished FROM [Service] WHERE ServiceCode = a.ServiceCode) TimeFinished
     FROM SuggestedServiceReceipt a WHERE a.ReceiptID = @id`,
    { id: [sql.Decimal(18, 0), Number(t.suggestedId)], m: [sql.Int, Number(t.menuId)] }
  );
  if (!o.length) throw new Error('Không thấy chỉ định');
  const x = o[0];
  if (!x.menu) throw new Error('Dịch vụ không thuộc loại CLS này');
  const rooms = await q('SELECT DepartmentCode FROM ServiceMenuForDepartment WHERE ServiceMenuID = @m', { m: [sql.Int, Number(t.menuId)] });
  if (!rooms.some((r) => s(r.DepartmentCode).trim() === s(x.DepartmentCode).trim())) throw new Error('Chỉ định không thuộc phòng thực hiện của loại CLS này');
  const docs = await q('SELECT EmployeeCode, PositionCode FROM Employee WHERE EmployeeCode IN (@a, @b, @c, @d)', {
    a: [sql.VarChar(10), s(t.doctor)],
    b: [sql.VarChar(10), s(t.doctorOrder)],
    c: [sql.VarChar(10), s(t.ktv1)],
    d: [sql.VarChar(10), s(t.ktv2)],
  });
  const has = (c) => !c || docs.some((d) => s(d.EmployeeCode).trim() === c);
  if (!docs.some((d) => s(d.EmployeeCode).trim() === t.doctor && [3, 10].includes(n(d.PositionCode)))) throw new Error('Chọn bác sĩ thực hiện!');
  if (![t.doctorOrder, t.ktv1, t.ktv2].every(has)) throw new Error('Nhân viên không có trong danh mục');

  const old = await q('SELECT EmployeeCodeDoctor FROM ServiceRadiologyEntry WHERE SuggestedID = @id', { id: [sql.Decimal(18, 0), Number(t.suggestedId)] });
  if (old.length && !p.bsKhac) {
    const admin = await q('SELECT COUNT(*) c FROM Employee WHERE EmployeeCode = @e AND EmployeeGroupID = -9999', { e: [sql.VarChar(20), employeeCode] });
    const owner = s(old[0].EmployeeCodeDoctor).trim();
    if (owner !== employeeCode && owner !== t.doctor && !n(admin[0]?.c)) throw new Error('Khác bác sĩ đọc kết quả cận lâm sàng, không cho phép sửa kết quả!');
  }

  const wall = vnWallClock(now);
  const nowStr = `${wall.getUTCFullYear()}-${pad(wall.getUTCMonth() + 1)}-${pad(wall.getUTCDate())}T${pad(wall.getUTCHours())}:${pad(wall.getUTCMinutes())}`;
  const kq = s(t.postingDate) || nowStr;
  const bd = s(t.startDate) || kq;
  const yl = dt(x.WorkDate);
  if (yl && bd < yl) throw new Error('Ngày bắt đầu thực hiện NGAY_TH_YLENH không được nhỏ hơn NGAY_YLENH.');
  if (kq < bd) throw new Error('Ngày trả kết quả (NGAY_KQ) không được nhỏ hơn ngày bắt đầu thực hiện (NGAY_TH_YLENH).');

  const warnings = [];
  if (n(x.ObjectCode) === 1) {
    if (p.canhBao320 && yl === bd) warnings.push('Ngày y lệnh trùng ngày thực hiện y lệnh.');
    const tf = Number(s(x.TimeFinished).trim());
    if (p.canhBao321 && tf > 0) {
      const mins = (toDb(kq) - toDb(bd)) / 60000;
      if (mins < tf) warnings.push(`Dịch vụ kỹ thuật có ngay_th_ylenh ${bd.replace('T', ' ')} và ngay_kq ${kq.replace('T', ' ')}: thời gian thực hiện ${mins} phút < ${tf} phút quy định.`);
    }
    const chk = await callSp(ctx, 'p_RadiologyEntry_CheckExists_TimeFinish', {
      PatientReceiveID: Number(x.RefID),
      PatientCode: s(x.PatientCode).trim(),
      ServiceCode: s(x.ServiceCode).trim(),
      SuggestedID: Number(t.suggestedId),
      ServiceGroupCode: 'CDHA',
      PostingDate_BD: toDb(bd),
      PostingDate_KT: toDb(kq),
      EmployeeCodeDoctor: t.doctor,
      EmployeeCodeDoing: s(t.ktv1),
      MachineID: Number(t.machineId) || 0,
    });
    const msg = s(chk.output?.ResultMsg);
    if (msg && !msg.startsWith('1')) warnings.push(`Trùng khoảng thời gian thực hiện: ${msg.replace(/^-?\d+\^/, '')}`);
  }
  if (warnings.length && !t.confirm) return { saved: false, needConfirm: true, warnings };

  const ins = await callSp(ctx, 'pro_Ins_ServiceRadiologyEntry', {
    ServiceCode: s(x.ServiceCode).trim(),
    PatientCode: s(x.PatientCode).trim(),
    ReferenceCode: s(x.ReferenceCode).trim(),
    AppointmentDate: new Date(Date.UTC(1990, 0, 1)),
    AppointmentNote: '',
    Contents: htmlToRtf(t.contents),
    Conclusion: htmlToRtf(t.conclusion || ''),
    Proposal: s(t.proposal),
    PostingDate: toDb(kq),
    PatientReceiveID: Number(x.RefID),
    Done: 1,
    EmployeeCode: employeeCode,
    SuggestedID: Number(t.suggestedId),
    EmployeeCodeDoctor: t.doctor,
    ServiceGroupCode: 'CDHA',
    ShiftWork: 'AM',
    Note: '',
    ServiceMenuID: Number(t.menuId),
    MachineID: Number(t.machineId) || 0,
    EmployeeCodeDoctor_CD: s(t.doctorOrder || x.EmployeeCodeDoctor).trim(),
    ChanDoanSoBo: s(t.diagnosis),
    WorkDateOrder: toDb(nowStr), // ServiceRadiologyEntryInf.WorkDateOrder = DateTime.Now (mặc định SP là chuỗi 'getdate' → lỗi nếu bỏ trống)
    STT_Mau: '',
    EmployeeCodeDoing: s(t.ktv1),
    EmployeeCodeDoing_2: s(t.ktv2),
  });
  const rowId = s(ins.output?.ResultRowID);
  if (!(n(rowId) > 0)) throw new Error(' Lưu kết quả cận lâm sàng không thành công !');
  await callSp(ctx, 'p_RadiologyEntry_Upd_PostingDate_BD', {
    PatientReceiveID: Number(x.RefID),
    PatientCode: s(x.PatientCode).trim(),
    ServiceCode: s(x.ServiceCode).trim(),
    SuggestedID: Number(t.suggestedId),
    ServiceGroupCode: 'CDHA',
    PostingDate_BD: toDb(bd),
  });
  const v = await q('SELECT a.Status, e.Done FROM SuggestedServiceReceipt a INNER JOIN ServiceRadiologyEntry e ON e.SuggestedID = a.ReceiptID WHERE a.ReceiptID = @id', { id: [sql.Decimal(18, 0), Number(t.suggestedId)] });
  if (!v.length || n(v[0].Status) !== 1 || n(v[0].Done) !== 1) throw new Error('Lưu kết quả chưa cập nhật trạng thái chỉ định — đã hủy giao dịch');
  return { saved: true, rowId, postingDate: kq, startDate: bd, updated: old.length > 0, warnings };
}

/** Hủy kết quả đọc trả. */
export async function clsHuy(ctx, t, { employeeCode }) {
  if (!/^\d{1,18}$/.test(s(t?.suggestedId))) throw new Error('Thiếu chỉ định');
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const id = { id: [sql.Decimal(18, 0), Number(t.suggestedId)] };
  const e = await q('SELECT EmployeeCodeDoctor, ServiceMenuID FROM ServiceRadiologyEntry WHERE SuggestedID = @id', id);
  if (!e.length) throw new Error(' Kết quả cận lâm sàn chưa có ! ');
  if (!isMenu(e[0].ServiceMenuID)) throw new Error('Kết quả không thuộc màn CĐHA');
  const p = await params(q);
  if (!p.bsKhac && s(e[0].EmployeeCodeDoctor).trim() !== employeeCode) {
    const admin = await q('SELECT COUNT(*) c FROM Employee WHERE EmployeeCode = @e AND EmployeeGroupID = -9999', { e: [sql.VarChar(20), employeeCode] });
    if (!n(admin[0]?.c)) throw new Error(' Khác bác sĩ đọc kết quả cận lâm sàng, không cho phép hủy kết quả! ');
  }
  let r;
  try {
    r = await callSp(ctx, 'pro_Del_ServiceRadiologyEntry', { SuggestedID: Number(t.suggestedId) });
  } catch (err) {
    if (/winsoft_Img/i.test(err.message)) throw new Error('Hủy kết quả cần CSDL ảnh winsoft_Img (thủ tục WinSoft xóa ảnh ở đó) — CSDL này chưa có trên máy chủ.');
    throw err;
  }
  const res = n(r.output?.Result);
  if (res === -1) throw new Error(' Kết quả cận lâm sàn chưa có ! ');
  if (res !== 1) throw new Error(' Hủy kết quả không thành công! ');
  return { ok: true, message: ' Hủy kết quả thành công.' };
}
