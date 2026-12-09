/**
 * CLS | Xét nghiệm trên DB WinSoft — frmLab_LayMau_KetQua_New (lấy mẫu → trả kết quả, 2 bước).
 *
 *  DS bệnh nhân: proWaitingLaboratory (@Status 0 chờ lấy mẫu · 2 đã lấy mẫu · 1 có KQ).
 *  Nhóm XN của BN: proLaboratoryForPatient; chỉ số: Get_LaboratoryPackageDetail (status 0 theo gói, 1/2 theo phiếu).
 *  KQ máy: iLAB proLayKetQuaXN(@PostingDate = ngày KQ, @ResultCode = barcode, @MachineCode = MachineLists.MechineCode)
 *          — ghép theo ParameterMachine = TestCode (như LayKQTuDong của form; tham số 401 = tự lấy).
 *  Cờ bất thường: CheckNormalResult của form (theo giới; max 0 = chỉ có cận dưới; min 0 = chỉ có cận trên).
 *
 *  Ghi (chỉ SP WinSoft, một giao dịch):
 *   Lấy mẫu (0→2): proIU_ServiceLab_STTMau · pro_Ins_ServiceLaboratoryEntry (Status 2) · pro_Ins_ServiceLaboratoryDetail ·
 *                  pro_Upd_SuggestedServiceReceipt(2).
 *   Trả KQ (2→1):  pro_Ins_ServiceLaboratoryEntry (RowID có sẵn → cập nhật, Status 1) ·
 *                  p_his_UpdSuggested_Date_EmployeeDoctor_TH (giờ KQ 'dd/MM/yyyy HH:mm' như dữ liệu WinSoft) ·
 *                  pro_Ins_ServiceLaboratoryDetail (RowID có sẵn → cập nhật giá trị) · pro_Upd_SuggestedServiceReceipt(1).
 *     (Form WinSoft dùng câu UPDATE trực tiếp UpdLaboratoryEntryResult; HIS đi qua SP cho cùng kết quả trên bảng.)
 *   Hủy KQ (1→2): pro_Ins_ServiceLaboratoryDetail (xóa giá trị, Normal 0, isDuyet 0 — như ClearResultLaboratoryDetail) ·
 *                  pro_Ins_ServiceLaboratoryEntry (Status 2) · p_his_UpdSuggested_Date_EmployeeDoctor_TH (giữ giờ KQ cũ) ·
 *                  pro_Upd_SuggestedServiceReceipt(2, isCancel) · pLab_Del_ServiceLaboratory_Print.
 *   Hủy mẫu (2→0): pro_Upd_SuggestedServiceReceipt(0, isCancel) · p_ServiceLaboratoryEntry_Detail_Del_By_LaEnTryID.
 *  Quyền sửa/hủy của người khác: tham số 402 = 1 hoặc admin (như isEditEmployeeCodeOther).
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';

const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const STT = /^[A-Za-z0-9]{1,10}$/;
const ID = /^\d{1,18}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const n = (v) => Number(v) || 0;
const dt = (d) => (d instanceof Date ? d.toISOString().slice(0, 16) : '');
const toDb = (v) => new Date(`${v}:00Z`);
const dmy = (ymd) => `${ymd.slice(8, 10)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}`;
// p_his_UpdSuggested_Date_EmployeeDoctor_TH: menu 16 rơi vào nhánh ServiceRadiologyEntry trước; 7/8/9/13 mới tới nhánh
// ServiceLaboratoryEntry (PostingDateResult = 'dd/MM/yyyy HH:mm'). ReceiptID 0 → không đụng chỉ định.
const MENU_GIO_KQ = 7;
const ILAB_DB = () => {
  const d = process.env.WINSOFT_ILAB_DB || 'iLAB_VietHuong';
  return /^[A-Za-z0-9_]{1,64}$/.test(d) ? d : 'iLAB_VietHuong';
};

/** CheckNormalResult của form: 1 = bất thường (in đỏ). Giá trị không phải số → 0. */
export function laBatThuong(value, gender, r) {
  const t = s(value).trim();
  if (!t || !/^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(t)) return 0;
  const x = Number(t.replace(',', '.'));
  const [lo, hi] = n(gender) === 1 ? [n(r.minMale), n(r.maxMale)] : [n(r.minFemale), n(r.maxFemale)];
  if (hi === 0 && x > lo) return 1;
  if (lo === 0 && x < hi) return 0;
  return x < lo || x > hi ? 1 : 0;
}

async function params(q) {
  const r = await q('SELECT RowID, [Values] v, Description d FROM SystemParameter WHERE RowID IN (401, 402, 403, 409, 505)');
  const p = Object.fromEntries(r.map((x) => [n(x.RowID), x]));
  return {
    autoMay: n(p[401]?.v) === 1,
    autoNhom: s(p[401]?.d).split(',').map((x) => x.trim()).filter(Boolean),
    suaCuaNguoiKhac: n(p[402]?.v) === 1,
    sttTuDong: n(p[409]?.v) === 1,
    paid: n(p[505]?.v),
  };
}

/** Danh mục: máy XN (MachineLists menu 16), BS, KTV, khoa phòng XN, người đang đăng nhập, tham số. */
export async function xnDm(q, employeeCode) {
  const [machines, doctors, ktv, rooms, me, p] = await Promise.all([
    q('SELECT RowID, MechineCode, MechineName FROM MachineLists WHERE ServiceMenuID = 16 AND Hide = 0 ORDER BY RowID'),
    q('SELECT EmployeeCode, EmployeeName FROM Employee WHERE PositionCode IN (3, 10) AND ISNULL(OffWork, 0) = 0 ORDER BY EmployeeName'),
    q('SELECT EmployeeCode, EmployeeName FROM Employee WHERE PositionCode IN (2, 7, 8, 11, 12, 15) AND ISNULL(OffWork, 0) = 0 ORDER BY EmployeeName'),
    q('SELECT d.DepartmentCode, d.DepartmentName FROM ServiceMenuForDepartment a INNER JOIN Department d ON d.DepartmentCode = a.DepartmentCode WHERE a.ServiceMenuID = 16 ORDER BY d.DepartmentName'),
    q('SELECT TOP 1 EmployeeCode, EmployeeName, DepartmentCode, EmployeeGroupID FROM Employee WHERE EmployeeCode = @e', { e: [sql.VarChar(20), s(employeeCode)] }),
    params(q),
  ]);
  return {
    machines: machines.map((x) => ({ id: n(x.RowID), code: s(x.MechineCode).trim(), name: s(x.MechineName).trim() })),
    doctors: doctors.map((x) => ({ code: s(x.EmployeeCode).trim(), name: s(x.EmployeeName).trim() })),
    ktv: ktv.map((x) => ({ code: s(x.EmployeeCode).trim(), name: s(x.EmployeeName).trim() })),
    rooms: rooms.map((x) => ({ code: s(x.DepartmentCode).trim(), name: s(x.DepartmentName).trim() })),
    me: me[0] ? { code: s(me[0].EmployeeCode).trim(), name: s(me[0].EmployeeName).trim(), department: s(me[0].DepartmentCode).trim(), admin: n(me[0].EmployeeGroupID) === -9999 } : null,
    params: p,
  };
}

/** DS BN theo trạng thái (0 chờ lấy mẫu, 2 đã lấy mẫu, 1 có KQ) — proWaitingLaboratory như form. */
export async function xnQueue(pool, q, { from, to, status = 0 }) {
  if (!YMD.test(s(from)) || !YMD.test(s(to))) return [];
  const st = [0, 1, 2].includes(Number(status)) ? Number(status) : 0;
  const p = await params(q);
  const r = await pool
    .request()
    .input('DateStart', sql.Char(10), dmy(from))
    .input('DateEnd', sql.Char(10), dmy(to))
    .input('Status', sql.Int, st)
    .input('STT', sql.VarChar(10), st ? '0' : '')
    .input('Paid', sql.Int, p.paid)
    .input('DepartmentCode', sql.VarChar(15), '')
    .execute('proWaitingLaboratory');
  return (r.recordset || []).map((x) => ({
    patientReceiveId: s(x.PatientReceiveId),
    patientCode: s(x.PatientCode).trim(),
    patientName: s(x.PatientName).trim(),
    birthYear: n(x.PatientBirthyear),
    gender: s(x.GenderName),
    objectCode: n(x.ObjectCode),
    objectName: s(x.ObjectName).trim(),
    orderDate: x.OrderDate instanceof Date ? x.OrderDate.toISOString().slice(0, 10) : '',
    postingDate: x.PostingDate instanceof Date ? x.PostingDate.toISOString().slice(0, 10) : '',
    resultDate: s(x.ResultDate).trim(),
    stt: s(x.STT).trim(),
    diagnosis: s(x.DiagnosisCustom).trim(),
    doctorOrder: s(x.EmployeeDoctorCodeOrder).trim(),
    printed: !!x.isPrint,
    status: st,
  }));
}

/** Khóa 1 chỉ số: dòng đã lưu → r<RowID>; dòng theo gói (chưa lưu) → <SuggestedID>-<thứ tự trong chỉ định>. */
const rowKey = (x, k) => (n(x.RowID) > 0 ? `r${s(x.RowID)}` : `${s(x.SuggestedID)}-${k}`);

function mapRow(x, i, counters) {
  const sid = s(x.SuggestedID);
  const k = (counters[sid] = (counters[sid] || 0) + 1);
  return {
    key: rowKey(x, k),
    rowId: s(x.RowID),
    suggestedId: sid,
    serviceCode: s(x.ServiceCode).trim(),
    serviceName: s(x.ServiceName_ || x.ServiceName).trim(),
    name: s(x.LaboratoryName).trim(),
    value: s(x.ValuesEntry).trim(),
    unit: s(x.UnitValues).trim(),
    rangeMale: s(x.ValuedMale).trim(),
    rangeFemale: s(x.ValuedFemale).trim(),
    minMale: n(x.MinValuedMale),
    maxMale: n(x.MaxValuedMale),
    minFemale: n(x.MinValuedFemale),
    maxFemale: n(x.MaxValuedFemale),
    normal: n(x.Normal),
    machineParam: s(x.ParameterMachine).trim(),
    approved: n(x.isDuyet) === 1,
    order: i,
  };
}

async function detailRows(exec, { receiveId, patientCode, status, category, entryId }) {
  const rs = await exec(receiveId, patientCode, status, category, entryId);
  const c = {};
  return { raw: rs, rows: rs.map((x, i) => mapRow(x, i, c)) };
}

const execDetailPool = (pool) => async (rid, pc, st, cat, entry) =>
  (
    await pool
      .request()
      .input('PatientReceiveID', sql.Decimal(18, 0), rid)
      .input('PatientCode', sql.VarChar(15), pc)
      .input('Status', sql.Int, st)
      .input('ServiceCategoryCode', sql.VarChar(15), cat)
      .input('RowIDLaboratoryEnTry', sql.Decimal(18, 0), entry || 0)
      .execute('Get_LaboratoryPackageDetail')
  ).recordset || [];

const execDetailTx = (ctx) => async (rid, pc, st, cat, entry) =>
  ctx.query('EXEC Get_LaboratoryPackageDetail @PatientReceiveID = @r, @PatientCode = @p, @Status = @s, @ServiceCategoryCode = @c, @RowIDLaboratoryEnTry = @e', {
    r: [sql.Decimal(18, 0), rid],
    p: [sql.VarChar(15), pc],
    s: [sql.Int, st],
    c: [sql.VarChar(15), cat],
    e: [sql.Decimal(18, 0), entry || 0],
  });

/**
 * Phiếu XN của 1 lượt khám: thông tin BN + các nhóm XN (theo trạng thái) + chỉ số từng nhóm.
 * status 0: nhóm chờ lấy mẫu (chỉ số theo gói); 2/1: nhóm đã có phiếu (cần stt + chẩn đoán như dòng DS).
 */
export async function xnGet(pool, q, { patientReceiveId, status = 0, stt = '', diagnosis = '', from, to }) {
  if (!ID.test(s(patientReceiveId))) return null;
  const st = [0, 1, 2].includes(Number(status)) ? Number(status) : 0;
  const pr = (
    await q(
      `SELECT TOP 1 pr.PatientReceiveID, pr.PatientCode, pr.ObjectCode, pr.CreateDate, p.PatientName, p.PatientBirthyear, p.PatientGender, p.PatientAddress, o.ObjectName
       FROM PatientReceive pr INNER JOIN Patients p ON p.PatientCode = pr.PatientCode LEFT JOIN [Object] o ON o.ObjectCode = pr.ObjectCode
       WHERE pr.PatientReceiveID = @id`,
      { id: [sql.Decimal(18, 0), Number(patientReceiveId)] }
    )
  )[0];
  if (!pr) return null;
  const pc = s(pr.PatientCode).trim();
  const p = await params(q);
  const f = YMD.test(s(from)) ? from : '2000-01-01';
  const t = YMD.test(s(to)) ? to : vnWallClock(new Date()).toISOString().slice(0, 10);
  const cats = (
    await pool
      .request()
      .input('PatientReceiveId', sql.Decimal(18, 0), pr.PatientReceiveID)
      .input('PatientCode', sql.VarChar(15), pc)
      .input('Status', sql.Int, st)
      .input('STT', sql.VarChar(10), st ? s(stt) || '0' : '0')
      .input('StartDate', sql.Char(10), dmy(f))
      .input('ToDate', sql.Char(10), dmy(t))
      .input('DiagnosisCustom', sql.NVarChar(1000), s(diagnosis))
      .execute('proLaboratoryForPatient')
  ).recordset || [];
  const exec = execDetailPool(pool);
  const categories = [];
  for (const c of cats) {
    const entryId = n(c.RowIDLaboratory);
    if (st && !entryId) continue; // dòng KQ dạng mô tả (ServiceRadiologyEntry) — không thuộc màn này
    const { rows } = await detailRows(exec, { receiveId: pr.PatientReceiveID, patientCode: pc, status: st, category: s(c.ServiceCategoryCode).trim(), entryId });
    categories.push({
      code: s(c.ServiceCategoryCode).trim(),
      name: s(c.ServiceCategoryName).trim(),
      entryId: s(entryId),
      status: n(c.Status),
      stt: s(c.STT).trim(),
      machineId: n(c.IDMachine),
      sampleAt: dt(c.PostingDate),
      resultAt: c.PostingDateResult instanceof Date ? dt(c.PostingDateResult) : '',
      employeeCode: s(c.EmployeeCode).trim(),
      doctorResult: s(c.EmployeeCode_Result).trim(),
      doctorOrder: s(c.EmployeeDoctorCodeOrder).trim(),
      conclusion: s(c.Conclusion).trim(),
      autoMay: p.autoNhom.includes(s(c.ServiceCategoryCode).trim()),
      rows,
    });
  }
  const sttMacDinh = st === 0 && !p.sttTuDong ? pc.slice(-4) : '';
  return {
    patient: {
      patientReceiveId: s(pr.PatientReceiveID),
      patientCode: pc,
      name: s(pr.PatientName).trim(),
      birthYear: n(pr.PatientBirthyear),
      gender: n(pr.PatientGender),
      address: s(pr.PatientAddress).trim(),
      objectCode: n(pr.ObjectCode),
      objectName: s(pr.ObjectName).trim(),
    },
    status: st,
    stt: st ? s(stt) : sttMacDinh,
    categories,
    params: p,
  };
}

/** KQ máy từ iLAB (proLayKetQuaXN) — [{ testCode, value }]. */
export async function xnMay(pool, { date, stt, machineId }) {
  if (!YMD.test(s(date)) || !STT.test(s(stt)) || !(n(machineId) > 0)) return { ok: false, error: 'Thiếu ngày KQ, barcode hoặc máy' };
  const m = (await pool.request().input('id', sql.Int, n(machineId)).query('SELECT TOP 1 MechineCode FROM MachineLists WHERE RowID = @id AND ServiceMenuID = 16')).recordset[0];
  if (!m) return { ok: false, error: 'Máy không thuộc danh mục máy xét nghiệm' };
  const db = ILAB_DB();
  const has = (await pool.request().input('d', sql.NVarChar(128), db).query('SELECT DB_ID(@d) AS id')).recordset[0]?.id;
  if (!has) return { ok: false, error: `Chưa có CSDL ${db} (iLAB) trên server này` };
  const r = await pool
    .request()
    .input('PostingDate', sql.Date, date)
    .input('ResultCode', sql.VarChar(50), s(stt))
    .input('MachineCode', sql.VarChar(50), s(m.MechineCode).trim())
    .execute(`[${db}].dbo.proLayKetQuaXN`);
  return { ok: true, machineCode: s(m.MechineCode).trim(), values: (r.recordset || []).map((x) => ({ testCode: s(x.TestCode).trim(), value: s(x.ValueMachine).trim() })) };
}

async function loadEmp(ctx, code) {
  const e = (await ctx.query('SELECT TOP 1 EmployeeCode, DepartmentCode, EmployeeGroupID FROM Employee WHERE EmployeeCode = @e', { e: [sql.VarChar(20), s(code)] }))[0];
  if (!e) throw new Error('Không thấy nhân viên đang đăng nhập trong danh mục WinSoft');
  return { code: s(e.EmployeeCode).trim(), department: s(e.DepartmentCode).trim(), admin: n(e.EmployeeGroupID) === -9999 };
}

async function checkEmp(ctx, code, label) {
  if (!s(code)) return;
  if (!CODE.test(s(code))) throw new Error(`${label} không hợp lệ`);
  const r = await ctx.query('SELECT 1 x FROM Employee WHERE EmployeeCode = @e', { e: [sql.VarChar(20), s(code)] });
  if (!r.length) throw new Error(`${label} không có trong danh mục nhân viên`);
}

async function loadEntry(ctx, entryId) {
  if (!ID.test(s(entryId))) throw new Error('Thiếu phiếu xét nghiệm');
  const e = (
    await ctx.query(
      `SELECT e.*, p.PatientGender FROM ServiceLaboratoryEntry e INNER JOIN Patients p ON p.PatientCode = e.PatientCode WHERE e.RowID = @id`,
      { id: [sql.Decimal(18, 0), Number(entryId)] }
    )
  )[0];
  if (!e) throw new Error('Không thấy phiếu xét nghiệm');
  return e;
}

function canEdit(e, me, p) {
  return p.suaCuaNguoiKhac || me.admin || s(e.EmployeeCode).trim() === me.code;
}

export function validateLayMau(t) {
  const e = [];
  if (!ID.test(s(t?.patientReceiveId))) e.push('Thiếu lượt khám');
  if (!STT.test(s(t?.stt)) || s(t?.stt) === '0') e.push('Nhập số barcode (ID mẫu)');
  if (!DT.test(s(t?.sampleAt))) e.push('Ngày giờ lấy mẫu không hợp lệ');
  if (!Array.isArray(t?.categories) || !t.categories.length) e.push('Chọn xét nghiệm lấy mẫu');
  for (const c of t?.categories || []) if (!CODE.test(s(c?.code))) e.push('Mã nhóm xét nghiệm không hợp lệ');
  return e;
}

/** Lấy mẫu (0 → 2). t: { patientReceiveId, stt, sampleAt, doctorOrder, diagnosis, departmentCode, categories:[{code, machineId, keys?}] } */
export async function xnLayMau(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateLayMau(t);
  if (errs.length) throw new Error(errs.join('; '));
  const me = await loadEmp(ctx, employeeCode);
  const nowVn = vnWallClock(now).toISOString();
  if (t.sampleAt.slice(0, 10) > nowVn.slice(0, 10)) throw new Error('Ngày lấy mẫu không được lớn hơn ngày hiện tại!');
  await checkEmp(ctx, t.doctorOrder, 'Bác sĩ chỉ định');
  const dept = s(t.departmentCode) || me.department;
  if (!CODE.test(dept)) throw new Error('Khoa/phòng xét nghiệm không hợp lệ');
  const pr = (
    await ctx.query('SELECT PatientReceiveID, PatientCode, ObjectCode, CreateDate FROM PatientReceive WHERE PatientReceiveID = @id', { id: [sql.Decimal(18, 0), Number(t.patientReceiveId)] })
  )[0];
  if (!pr) throw new Error('Không thấy lượt khám');
  const pc = s(pr.PatientCode).trim();
  const exec = execDetailTx(ctx);
  const sampleAt = toDb(t.sampleAt);
  const saved = [];
  for (const c of t.categories) {
    if (c.machineId && !(await ctx.query('SELECT 1 x FROM MachineLists WHERE RowID = @m AND ServiceMenuID = 16', { m: [sql.Int, n(c.machineId)] })).length)
      throw new Error('Máy không thuộc danh mục máy xét nghiệm');
    const { raw, rows } = await detailRows(exec, { receiveId: pr.PatientReceiveID, patientCode: pc, status: 0, category: c.code, entryId: 0 });
    const pick = Array.isArray(c.keys) && c.keys.length ? new Set(c.keys.map(String)) : null;
    const sel = rows.map((r, i) => [r, raw[i]]).filter(([r]) => !pick || pick.has(r.key));
    if (!sel.length) throw new Error(`Nhóm ${c.code}: không còn chỉ định chờ lấy mẫu (đã lấy mẫu hoặc chưa đóng tiền)`);
    const first = sel[0][1];
    const doctorOrder = s(t.doctorOrder) || s(first.EmployeeDoctorCodeOrder).trim();
    const ins = await callSp(ctx, 'pro_Ins_ServiceLaboratoryEntry', {
      RowID: 0,
      PatientCode: pc,
      ReferenceCode: s(first.ReferenceCode).trim() || null,
      Conclusion: '',
      Proposal: null,
      PostingDate: sampleAt,
      PatientReceiveID: pr.PatientReceiveID,
      ServiceCategoryCode: c.code,
      Status: 2,
      EmployeeCode: me.code,
      ObjectCode: n(pr.ObjectCode),
      STT: s(t.stt),
      DepartmentCodeOrder: s(first.DepartmentCodeOrder).trim(),
      LabPathologicalID: 0,
      OrderDate: dmy(YMD.test(s(t.orderDate)) ? t.orderDate : t.sampleAt.slice(0, 10)),
      EmployeeCodeOrder: null,
      EmployeeDoctorCodeOrder: doctorOrder,
      ShiftWork: 'AM',
      IDMachine: n(c.machineId),
      DepartmentCode: dept,
      EmployeeCode_Sample: me.code,
      EmployeeCode_Result: '',
      DiagnosisCustom: s(t.diagnosis).trim(),
    });
    const entryId = n(ins.output.ResultRowID);
    if (!(entryId > 0)) throw new Error(`Nhóm ${c.code}: không tạo được phiếu xét nghiệm`);
    let stt = 0;
    let ctl = 0;
    let last = '';
    for (const [r, x] of sel) {
      stt++;
      if (last !== r.serviceCode) {
        last = r.serviceCode;
        ctl++;
      }
      await callSp(ctx, 'pro_Ins_ServiceLaboratoryDetail', detailValues(x, { entryId, value: s(x.ValuesEntry).trim(), normal: 0, isDuyet: 1, stt, ctl }));
    }
    await callSp(ctx, 'pro_Upd_SuggestedServiceReceipt', { RowIDLaboratoryEnTry: entryId, Status: 2, PostingDateResult: sampleAt, isCancel: false });
    saved.push({ code: c.code, entryId: String(entryId), rows: sel.length });
  }
  await callSp(ctx, 'proIU_ServiceLab_STTMau', { PostingDate: new Date(`${t.sampleAt.slice(0, 10)}T00:00:00Z`), IDMau: s(t.stt), PatientReceiveID: pr.PatientReceiveID });
  return { saved: true, stt: s(t.stt), entries: saved, logRef: `lay-mau ${saved.map((x) => x.entryId).join(',')}` };
}

/** Tham số pro_Ins_ServiceLaboratoryDetail từ 1 dòng Get_LaboratoryPackageDetail / ServiceLaboratoryDetail. */
function detailValues(x, { entryId, value, normal, isDuyet, stt, ctl }) {
  return {
    RowIDLaboratoryEnTry: entryId,
    ServiceCode: s(x.ServiceCode).trim(),
    UnitValues: s(x.UnitValues),
    ValuesEntry: value,
    ValuedFemale: s(x.ValuedFemale).trim(),
    ValuedMale: s(x.ValuedMale).trim(),
    MinValuedFemale: n(x.MinValuedFemale),
    MaxValuedFemale: n(x.MaxValuedFemale),
    MinValuedMale: n(x.MinValuedMale),
    MaxValuedMale: n(x.MaxValuedMale),
    Normal: normal,
    LaboratoryName: s(x.LaboratoryName),
    STT: stt ?? n(x.STT),
    Status: 2,
    ParameterMachine: s(x.ParameterMachine),
    isDuyet,
    SuggestedID: s(x.SuggestedID),
    isSampleTransfer: n(x.isSampleTransfer),
    Warning_Male: n(x.Warning_Male),
    Warning_Female: n(x.Warning_Female),
    isWarning: n(x.isWarning),
    WarningMin_Male: n(x.WarningMin_Male),
    WarningMin_Female: n(x.WarningMin_Female),
    RowID: s(x.RowID) || 0,
    ID_ChiSoXN_CLS: n(x.ID_ChiSoXN_CLS),
    Ma_ChiSoXN_CLS: s(x.Ma_ChiSoXN_CLS),
    Ten_ChiSoXN_CLS: s(x.Ten_ChiSoXN_CLS),
    IDLisText: s(x.IDLisText),
    IDLisText_Content: s(x.IDLisText_Content),
    isOnline: x.isOnline === true || n(x.isOnline) === 1,
    Lab_RackNo: s(x.Lab_RackNo),
    STT_Print: n(x.STT_Print) || 1,
    ValuesEntry_OLD: s(x.ValuesEntry_OLD),
    STT_CTLoai: ctl ?? (n(x.STT_CTLoai) || 1),
    DepartmentCodeOrder: s(x.DepartmentCodeOrder).trim(),
    EmployeeDoctorCodeOrder: s(x.EmployeeDoctorCodeOrder).trim(),
    ReferenceCode: s(x.ReferenceCode).trim(),
  };
}

const ENTRY_KEEP = (e) => ({
  PatientCode: s(e.PatientCode).trim(),
  ReferenceCode: e.ReferenceCode ?? null,
  Proposal: e.Proposal ?? null,
  PatientReceiveID: e.PatientReceiveID,
  ServiceCategoryCode: s(e.ServiceCategoryCode).trim(),
  ObjectCode: n(e.ObjectCode),
  STT: s(e.STT).trim(),
  DepartmentCodeOrder: s(e.DepartmentCodeOrder).trim(),
  LabPathologicalID: n(e.LabPathologicalID),
  OrderDate: s(e.OrderDate).trim(),
  EmployeeCodeOrder: e.EmployeeCodeOrder ?? null,
  EmployeeDoctorCodeOrder: s(e.EmployeeDoctorCodeOrder).trim(),
  ShiftWork: s(e.ShiftWork).trim() || 'AM',
  DepartmentCode: s(e.DepartmentCode).trim(),
  EmployeeCode_Sample: s(e.EmployeeCode_Sample).trim(),
});

async function entryDetails(ctx, entryId) {
  return ctx.query('SELECT * FROM ServiceLaboratoryDetail WHERE RowIDLaboratoryEnTry = @id ORDER BY STT_Print, STT', { id: [sql.Decimal(18, 0), Number(entryId)] });
}

/** 'dd/MM/yyyy HH:mm' (PostingDateResult) → Date giờ VN. */
function parseKq(v) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/.exec(s(v).trim());
  return m ? new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4] || '00'}:${m[5] || '00'}:00Z`) : null;
}

export function validateTraKq(t) {
  const e = [];
  if (!ID.test(s(t?.entryId))) e.push('Thiếu phiếu xét nghiệm');
  if (!DT.test(s(t?.resultAt))) e.push('Ngày giờ trả kết quả không hợp lệ');
  if (t?.values && typeof t.values !== 'object') e.push('Giá trị chỉ số không hợp lệ');
  for (const v of Object.values(t?.values || {})) if (s(v).length > 200) e.push('Giá trị chỉ số quá dài (tối đa 200 ký tự)');
  if (s(t?.conclusion).length > 1000) e.push('Kết luận quá dài');
  return e;
}

/**
 * Trả / sửa KQ (2 → 1, hoặc 1 → 1). t: { entryId, resultAt, doctorResult, conclusion, diagnosis, machineId,
 *   values: { key: giá trị }, unapproved: [key] }. key = r<RowID chỉ số> như xnGet.
 */
export async function xnTraKq(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateTraKq(t);
  if (errs.length) throw new Error(errs.join('; '));
  const me = await loadEmp(ctx, employeeCode);
  const p = await params((text, prm) => ctx.query(text, prm));
  const e = await loadEntry(ctx, t.entryId);
  const st = n(e.Status);
  if (st !== 2 && st !== 1) throw new Error('Phiếu chưa lấy mẫu');
  if (st === 1 && !canEdit(e, me, p)) throw new Error('Khác KTV hoặc bác sĩ trả kết quả. Không được phép sửa kết quả!');
  const nowVn = vnWallClock(now).toISOString();
  if (t.resultAt.slice(0, 10) > nowVn.slice(0, 10)) throw new Error('Ngày trả kết quả không được lớn hơn ngày hiện tại!');
  if (toDb(t.resultAt) < e.PostingDate) throw new Error('Ngày trả kết quả không được nhỏ hơn ngày lấy mẫu.');
  await checkEmp(ctx, t.doctorResult, 'Bác sĩ/KTV trả kết quả');
  const machineId = t.machineId === undefined ? n(e.IDMachine) : n(t.machineId);
  if (machineId && !(await ctx.query('SELECT 1 x FROM MachineLists WHERE RowID = @m AND ServiceMenuID = 16', { m: [sql.Int, machineId] })).length)
    throw new Error('Máy không thuộc danh mục máy xét nghiệm');
  const det = await entryDetails(ctx, e.RowID);
  if (!det.length) throw new Error('Phiếu không có chỉ số xét nghiệm');
  const resultAt = toDb(t.resultAt);
  const ins = await callSp(ctx, 'pro_Ins_ServiceLaboratoryEntry', {
    ...ENTRY_KEEP(e),
    RowID: e.RowID,
    Conclusion: s(t.conclusion ?? e.Conclusion).trim(),
    PostingDate: e.PostingDate,
    Status: 1,
    EmployeeCode: me.code,
    IDMachine: machineId,
    EmployeeCode_Result: s(t.doctorResult) || s(e.EmployeeCode_Result).trim() || me.code,
    DiagnosisCustom: s(t.diagnosis ?? e.DiagnosisCustom).trim(),
  });
  if (String(ins.output.ResultRowID) !== String(e.RowID)) throw new Error('Trùng phiếu kết quả cùng barcode/nhóm trong ngày — kiểm tra lại DS đã có KQ');
  await callSp(ctx, 'p_his_UpdSuggested_Date_EmployeeDoctor_TH', {
    PatientReceiveID: e.PatientReceiveID,
    ReceiptID: 0,
    EmployeeCode: me.code,
    isDate_TH: true,
    PostingDate: resultAt,
    ServiceMenuID: MENU_GIO_KQ,
    RowIDLaboratory: e.RowID,
  });
  const unap = new Set((t.unapproved || []).map(String));
  let abnormal = 0;
  for (const x of det) {
    const key = rowKey(x, 0);
    const value = t.values && Object.prototype.hasOwnProperty.call(t.values, key) ? s(t.values[key]).trim() : s(x.ValuesEntry).trim();
    const normal = laBatThuong(value, e.PatientGender, { minMale: x.MinValuedMale, maxMale: x.MaxValuedMale, minFemale: x.MinValuedFemale, maxFemale: x.MaxValuedFemale });
    abnormal += normal;
    await callSp(ctx, 'pro_Ins_ServiceLaboratoryDetail', { ...detailValues(x, { entryId: e.RowID, value, normal, isDuyet: unap.has(key) ? 0 : 1 }), Status: 1 });
  }
  await callSp(ctx, 'pro_Upd_SuggestedServiceReceipt', { RowIDLaboratoryEnTry: e.RowID, Status: 1, PostingDateResult: resultAt, isCancel: false });
  const chk = (await ctx.query('SELECT Status, PostingDateResult FROM ServiceLaboratoryEntry WHERE RowID = @id', { id: [sql.Decimal(18, 0), e.RowID] }))[0];
  if (n(chk?.Status) !== 1) throw new Error('Lưu kết quả không thành công');
  return { saved: true, entryId: String(e.RowID), resultAt: s(chk.PostingDateResult), rows: det.length, abnormal, logRef: `tra-kq ${e.RowID}` };
}

/** Hủy KQ (1 → 2) hoặc hủy mẫu (2 → 0) — như butDelete của form. */
export async function xnHuy(ctx, t, { employeeCode }) {
  const me = await loadEmp(ctx, employeeCode);
  const p = await params((text, prm) => ctx.query(text, prm));
  const e = await loadEntry(ctx, t?.entryId);
  if (!canEdit(e, me, p)) throw new Error('Khác KTV hoặc bác sĩ đọc trả kết quả. Không được phép hủy kết quả!');
  const st = n(e.Status);
  if (st === 1) {
    const det = await entryDetails(ctx, e.RowID);
    for (const x of det) await callSp(ctx, 'pro_Ins_ServiceLaboratoryDetail', detailValues(x, { entryId: e.RowID, value: '', normal: 0, isDuyet: 0, stt: n(x.STT), ctl: n(x.STT_CTLoai) || 1 }));
    const oldKq = parseKq(e.PostingDateResult);
    const up = await callSp(ctx, 'pro_Ins_ServiceLaboratoryEntry', {
      ...ENTRY_KEEP(e),
      RowID: e.RowID,
      Conclusion: s(e.Conclusion),
      PostingDate: e.PostingDate,
      Status: 2,
      EmployeeCode: s(e.EmployeeCode).trim(),
      IDMachine: n(e.IDMachine),
      EmployeeCode_Result: s(e.EmployeeCode_Result).trim(),
      DiagnosisCustom: s(e.DiagnosisCustom),
    });
    if (String(up.output.ResultRowID) !== String(e.RowID)) throw new Error('Đã có phiếu đã lấy mẫu khác cùng barcode/nhóm trong ngày — không hủy được');
    if (oldKq)
      await callSp(ctx, 'p_his_UpdSuggested_Date_EmployeeDoctor_TH', {
        PatientReceiveID: e.PatientReceiveID,
        ReceiptID: 0,
        EmployeeCode: s(e.EmployeeCode).trim(),
        isDate_TH: true,
        PostingDate: oldKq,
        ServiceMenuID: MENU_GIO_KQ,
        RowIDLaboratory: e.RowID,
      });
    await callSp(ctx, 'pro_Upd_SuggestedServiceReceipt', { RowIDLaboratoryEnTry: e.RowID, Status: 2, PostingDateResult: e.PostingDate, isCancel: true });
    await callSp(ctx, 'pLab_Del_ServiceLaboratory_Print', { PatientReceiveID: e.PatientReceiveID, RowIDLaboratoryEntry: String(e.RowID), STTMau: s(e.STT).trim() });
    const chk = (await ctx.query('SELECT Status FROM ServiceLaboratoryEntry WHERE RowID = @id', { id: [sql.Decimal(18, 0), e.RowID] }))[0];
    if (n(chk?.Status) !== 2) throw new Error('Hủy kết quả không thành công');
    return { cancelled: 'ket-qua', entryId: String(e.RowID), logRef: `huy-kq ${e.RowID}` };
  }
  if (st === 2) {
    await callSp(ctx, 'pro_Upd_SuggestedServiceReceipt', { RowIDLaboratoryEnTry: e.RowID, Status: 0, PostingDateResult: e.PostingDate, isCancel: true });
    await callSp(ctx, 'p_ServiceLaboratoryEntry_Detail_Del_By_LaEnTryID', { RowIDLaboratoryEnTry: e.RowID, PatientReceiveID: e.PatientReceiveID, Status: 2 });
    const left = await ctx.query('SELECT 1 x FROM ServiceLaboratoryEntry WHERE RowID = @id', { id: [sql.Decimal(18, 0), e.RowID] });
    if (left.length) throw new Error('Hủy mẫu không thành công');
    return { cancelled: 'mau', entryId: String(e.RowID), logRef: `huy-mau ${e.RowID}` };
  }
  throw new Error('Phiếu không ở trạng thái có thể hủy');
}
