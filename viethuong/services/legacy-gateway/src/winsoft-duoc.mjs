/**
 * Dược — Duyệt toa thuốc BHYT - DV (frmDuyetToa_BHYT_DV_MultiKho, ribbon subItem_DuyetCapThuPhi) trên DB WinSoft.
 *
 * Kho: frmChonKho_Multi(nhóm kho "2,4", chọn hết) = Employee.PermissionRepository ∩ RepositoryCatalog (Hide 0, nhóm 2,4).
 * Đọc:  DS chờ / đã duyệt = p_MedicinesForPatients_Wait_Browse_View (TypeMedical "0,2", Done 0, đối tượng = tham số 215),
 *       chi tiết toa       = p_MedicinesForPatients_Wait_Browse_Detail_View.
 * Duyệt (butOK_Click, thứ tự như form):
 *   0 proCheck_Exists_MedicinesForPatients_For_RowIDGeneral (1 đã duyệt, 2 đã duyệt + thanh toán, -1 toa không còn)
 *   1 pro_Ins_MedicinesForPatients (RowID 0, MM/YYYY ngày server, ca)
 *   2 mỗi dòng: lô tồn InventoryGumshoe theo thứ tự tham số 202/201/200 (DateEnd, Shipment, DateImport),
 *     tham số 238 → proView_CheckQuantityRealTime từng lô; tách dòng theo lô; pro_Ins_MedicinesForPatientsDetail
 *     Đơn giá: đối tượng 1/5 → Math.Round(BHYTPrice, tham số 222) — giá BHYT theo DM thầu (214) / DM thuốc (225) / lô;
 *              còn lại → SalesPrice (DM thuốc khi 211, không thì lô). Thành tiền = Math.Round(SL × đơn giá, tham số 223).
 *   3 "Không lấy toa" → UPDATE MedicinesForPatients SET isKhongLayToa = 1 (SQL như eClinicDAL, có tham số)
 * Khác WinSoft (an toàn hơn): thiếu tồn → báo lỗi và không ghi gì (form cũ kiểm tra tồn với 0 nên luôn qua,
 * rồi xuất thiếu im lặng); mọi bước trong một giao dịch.
 * Hủy duyệt (butCancel_Click) = pro_Del_MedicinesForPatients: 1 xong, -1 đã thanh toán, -2 đã phát thuốc, -3 không phải người duyệt.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';
import { roundEven } from './winsoft-vien-phi.mjs';

const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const BIG = /^\d{1,30}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const n = (v) => Number(v) || 0;
/** decimal(18,0) đọc dạng chuỗi: ≤ 15 chữ số gửi số, dài hơn giữ chuỗi (callSp gửi varchar). */
const idv = (v) => (s(v).length > 15 ? s(v) : Number(v));

async function params(q) {
  const r = await q('SELECT RowID, [Values] v, CONVERT(nvarchar(100), Description) d FROM SystemParameter WHERE RowID IN (200,201,202,211,214,215,222,223,225,232,238)');
  const m = new Map(r.map((x) => [Number(x.RowID), { v: Number(x.v) || 0, d: s(x.d).trim() }]));
  const on = (id) => m.get(id)?.v === 1;
  let sort = '';
  if (on(202)) sort += 'DateEnd,';
  if (on(201)) sort += 'Shipment,';
  if (on(200)) sort += 'DateImport,';
  return {
    objectCodeMedical: on(215) ? m.get(215).d : '',
    giaDvDmThuoc: on(211),
    giaBhytDmThau: on(214),
    giaBhytDmThuoc: on(225),
    giaLamTron: on(222) ? Number(m.get(222).d) || 0 : 0,
    tienLamTron: on(223) ? Number(m.get(223).d) || 0 : 0,
    sort: sort.replace(/,$/, ''),
    khacNgay: on(232),
    kiemTraTon: on(238),
  };
}

/** Kho duyệt được của nhân viên (nhóm 2,4 — như frmChonKho_Multi). */
export async function duocKho(q, employeeCode) {
  if (!CODE.test(s(employeeCode))) return [];
  const r = await q(
    `SELECT RepositoryCode, RepositoryName FROM RepositoryCatalog
     WHERE Hide = 0 AND RepositoryGroupCode IN (2, 4)
       AND RepositoryCode IN (SELECT * FROM dbo.fnSplitString((SELECT TOP 1 PermissionRepository FROM Employee WHERE EmployeeCode = @e), ','))
     ORDER BY RowID`,
    { e: [sql.VarChar(20), employeeCode] }
  );
  return r.map((x) => ({ code: s(x.RepositoryCode).trim(), name: s(x.RepositoryName).trim() }));
}

const pickRepos = (all, want) => {
  const codes = all.map((x) => x.code);
  const w = Array.isArray(want) && want.length ? want.map((x) => s(x).trim()).filter((x) => codes.includes(x)) : codes;
  return w;
};

/** RowID_General 19 chữ số: SP trả decimal → JS làm tròn. Lấy chuỗi chính xác từ bảng rồi khớp theo giá trị số. */
async function exactGeneral(q, codes) {
  const out = new Map();
  const list = [...new Set(codes)].filter((c) => CODE.test(c));
  for (let i = 0; i < list.length; i += 200) {
    const part = list.slice(i, i + 200);
    const ps = Object.fromEntries(part.map((c, j) => [`c${j}`, [sql.VarChar(25), c]]));
    const r = await q(
      `SELECT DISTINCT MedicalRecordCode, CONVERT(varchar(30), RowID_General) g FROM MedicalPrescriptionDetail WHERE MedicalRecordCode IN (${part.map((_, j) => `@c${j}`).join(',')})`,
      ps
    );
    for (const x of r) {
      const k = s(x.MedicalRecordCode).trim();
      if (!out.has(k)) out.set(k, []);
      out.get(k).push(s(x.g));
    }
  }
  return (code, approx) => (out.get(code) || []).find((g) => Number(g) === Number(approx)) || '';
}

/** DS chờ duyệt (status 0) / đã duyệt (1). */
export async function duocQueue(pool, q, { employeeCode, from, to, status = 0, repositories }) {
  const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(s(d));
  if (!ok(from) || !ok(to)) return { rows: [], kho: [] };
  const kho = await duocKho(q, employeeCode);
  const repos = pickRepos(kho, repositories);
  if (!repos.length) return { rows: [], kho };
  const p = await params(q);
  const r = await pool
    .request()
    .input('FromDate', sql.Date, from)
    .input('ToDate', sql.Date, to)
    .input('RepositoryCode', sql.VarChar(50), repos.join(','))
    .input('TypeMedical', sql.VarChar(10), '0,2')
    .input('Done', sql.SmallInt, 0)
    .input('ObjectCodeMedical', sql.VarChar(10), p.objectCodeMedical)
    .input('Status', sql.SmallInt, status ? 1 : 0)
    .execute('p_MedicinesForPatients_Wait_Browse_View');
  const rs = r.recordset || [];
  const gen = await exactGeneral(q, rs.map((x) => s(x.MedicalRecordCode).trim()));
  return {
    kho,
    khacNgay: p.khacNgay,
    rows: rs.map((x) => {
      const code = s(x.MedicalRecordCode).trim();
      return {
        medicalRecordCode: code,
        patientReceiveId: n(x.PatientReceiveID),
        patientCode: s(x.PatientCode).trim(),
        patientName: s(x.PatientName).trim(),
        birthYear: n(x.PatientBirthyear),
        gender: s(x.PatientGenderName),
        departmentName: s(x.DepartmentName).trim(),
        objectCode: n(x.ObjectCode),
        objectName: s(x.ObjectName).trim(),
        rowIdMedicines: n(x.RowIDMedicinesFor),
        rowIdGeneral: gen(code, x.RowID_General),
        postingDate: x.PostingDate instanceof Date ? x.PostingDate.toISOString().slice(0, 10) : s(x.PostingDate),
        approvedBy: s(x.EmployeeName).trim(),
        khongLayToa: !!x.isKhongLayToa,
        paid: s(x.VienPhi) === 'x',
        loai: s(x.Loai_DT),
      };
    }),
  };
}

const mapDetail = (x) => ({
  rowId: n(x.RowID),
  itemCode: s(x.ItemCode).trim(),
  name: s(x.ItemName).trim(),
  active: s(x.Active).trim(),
  unit: s(x.UnitOfMeasureName).trim(),
  unitCode: s(x.UnitOfMeasureCode).trim(),
  repositoryCode: s(x.RepositoryCode).trim(),
  repositoryName: s(x.RepositoryName).trim(),
  dateOfIssues: n(x.DateOfIssues),
  morning: s(x.Morning),
  noon: s(x.Noon),
  afternoon: s(x.Afternoon),
  evening: s(x.Evening),
  instruction: s(x.Instruction),
  quantity: n(x.Quantity),
  unitPrice: n(x.UnitPrice),
  amount: n(x.Amount),
  objectCode: n(x.ObjectCode),
  rateBhyt: n(x.RateBHYT),
  shipment: s(x.Shipment).trim(),
  itemCodePk: s(x.ItemCode_PK).trim(),
  maDauThauPk: s(x.MaDauThau_PK).trim(),
  usageCode: s(x.UsageCode).trim(),
  isToaDungTrucTiep: !!x.isToaDungTrucTiep,
  mrPaid: n(x.Paid) === 1,
});

/** Chi tiết toa (status 0: dòng chưa duyệt của toa; 1: dòng đã xuất của phiếu duyệt). */
export async function duocDetail(pool, q, { employeeCode, medicalRecordCode, rowIdGeneral, status = 0, rowIdMedicines = 0, repositories }) {
  if (!CODE.test(s(medicalRecordCode)) || !BIG.test(s(rowIdGeneral) || '0')) return [];
  const kho = await duocKho(q, employeeCode);
  const repos = pickRepos(kho, repositories);
  if (!repos.length) return [];
  const p = await params(q);
  const r = await pool
    .request()
    .input('MedicalRecordCode', sql.VarChar(25), medicalRecordCode)
    .input('RowID_General', sql.VarChar(40), s(rowIdGeneral) || '0')
    .input('Status', sql.SmallInt, status ? 1 : 0)
    .input('RepositoryCode', sql.VarChar(50), repos.join(','))
    .input('ObjectCodeMedical', sql.VarChar(10), p.objectCodeMedical)
    .input('RowIDMedicines', sql.Decimal(22, 0), Number(rowIdMedicines) || 0)
    .execute('p_MedicinesForPatients_Wait_Browse_Detail_View');
  return (r.recordset || []).map(mapDetail);
}

export function validateDuyet(t) {
  const errs = [];
  if (!CODE.test(s(t?.medicalRecordCode))) errs.push('Thiếu mã hồ sơ khám');
  if (!(Number(t?.patientReceiveId) > 0)) errs.push('Thiếu lượt tiếp nhận');
  if (!BIG.test(s(t?.rowIdGeneral)) || s(t?.rowIdGeneral) === '0') errs.push('Thiếu mã toa (RowID_General)');
  if (t?.shiftWork !== undefined && !/^[A-Z]{2}$/.test(s(t.shiftWork))) errs.push('Ca làm việc không hợp lệ');
  return errs;
}

/** Tách số lượng theo lô (như vòng foreach InventoryGumshoe của form). lots: [{rowId, ton, salesPrice, bhytPrice}] */
export function chiaLo(qty, lots, { objectCode, giaLamTron, tienLamTron }) {
  const out = [];
  let con = qty;
  for (const lo of lots) {
    if (con <= 0) break;
    if (lo.ton <= 0) continue;
    const sl = lo.ton >= con ? con : lo.ton;
    con = roundEven(con - sl, 4);
    const unitPrice = objectCode === 1 || objectCode === 5 ? roundEven(lo.bhytPrice, giaLamTron) : lo.salesPrice;
    out.push({ rowIdGumshoe: lo.rowId, quantity: sl, unitPrice, salesPrice: lo.salesPrice, bhytPrice: lo.bhytPrice, amount: roundEven(sl * unitPrice, tienLamTron) });
  }
  return { parts: out, thieu: con > 0 ? con : 0 };
}

/** Duyệt toa — ghi MedicinesForPatients + Detail, trừ tồn lô (qua SP WinSoft). */
export async function duyetToa(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateDuyet(t);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const wall = vnWallClock(now);
  const rowIdGeneral = s(t.rowIdGeneral);

  const chk = await callSp(ctx, 'proCheck_Exists_MedicinesForPatients_For_RowIDGeneral', {
    RowID_General: rowIdGeneral,
    MedicalRecordCode: t.medicalRecordCode,
    PatientReceiveID: Number(t.patientReceiveId),
    ToaDongY: 0,
  });
  const ex = n(chk.output?.OutResult);
  if (ex === 1) throw new Error(' Toa thuốc đã được duyệt!');
  if (ex === 2) throw new Error(' Toa thuốc đã duyệt và đã thanh toán!');
  if (ex === -1) throw new Error(' Toa thuốc không tồn tại trong đơn bác sĩ! Có thể toa thuốc đã được xóa.');

  const mr = await q('SELECT TOP 1 MedicalRecordCode, PatientCode, ObjectCode FROM MedicalRecord WHERE MedicalRecordCode = @c AND PatientReceiveID = @r', {
    c: [sql.VarChar(25), t.medicalRecordCode],
    r: [sql.Decimal(18, 0), Number(t.patientReceiveId)],
  });
  if (!mr.length) throw new Error('Hồ sơ khám không thuộc lượt này');
  const kho = await duocKho(q, employeeCode);
  const repos = pickRepos(kho, t.repositories);
  if (!repos.length) throw new Error('Nhân viên không có quyền kho cấp phát nào (nhóm kho 2, 4)');
  const p = await params(q);

  const det = await callSp(ctx, 'p_MedicinesForPatients_Wait_Browse_Detail_View', {
    MedicalRecordCode: t.medicalRecordCode,
    RowID_General: rowIdGeneral,
    Status: 0,
    RepositoryCode: repos.join(','),
    ObjectCodeMedical: p.objectCodeMedical,
    RowIDMedicines: 0,
  });
  const lines = (det.recordset || []).map(mapDetail);
  if (!lines.length) throw new Error(' Toa thuốc kê không phát sinh thuốc!');

  const ins = await callSp(ctx, 'pro_Ins_MedicinesForPatients', {
    MedicalRecordCode: t.medicalRecordCode,
    PatientReceiveID: Number(t.patientReceiveId),
    PatientCode: s(mr[0].PatientCode).trim(),
    EmployeeCode: employeeCode,
    MM: wall.getUTCMonth() + 1,
    YYYY: wall.getUTCFullYear(),
    ObjectCode: n(mr[0].ObjectCode),
    RowID: 0,
    ShiftWork: s(t.shiftWork) || 'AM',
  });
  const rowIdMedicines = n(ins.output?.OutRowID);
  if (!(rowIdMedicines > 0)) throw new Error(' Lỗi khi duyệt toa, xem lại thông tin toa thuốc.!');
  if (t.khongLayToa) await q('UPDATE MedicinesForPatients SET isKhongLayToa = 1 WHERE RowID = @r', { r: [sql.Decimal(18, 0), rowIdMedicines] });

  const priceSales = p.giaDvDmThuoc ? 'b.SalesPrice' : 'a.SalesPrice';
  const priceBhyt = p.giaBhytDmThau ? 'ISNULL(b1.BHYTPrice, 0)' : p.giaBhytDmThuoc ? 'ISNULL(b.BHYTPrice, 0)' : 'a.BHYTPrice';
  const order = p.sort ? p.sort.split(',').map((c) => `a.${c}`).join(',') : 'a.DateImport ASC';
  const ghi = [];
  for (const ln of lines) {
    const lots = await q(
      `SELECT CONVERT(varchar(30), a.RowID) RowID, a.AmountImport + a.Quantity_CL - a.AmountExport ton, ${priceSales} SalesPrice, ${priceBhyt} BHYTPrice
       FROM InventoryGumshoe a INNER JOIN Items b ON a.ItemCode = b.ItemCode
       LEFT JOIN Items_BHYT_PK b1 ON b.ItemCode_PK = b1.ItemCode_PK AND b1.Hide = 0 AND b.MaDauThau_PK = b1.MaDauThau_PK
       WHERE a.ItemCode = @i AND a.RepositoryCode = @k AND (a.AmountImport + a.Quantity_CL - a.AmountExport) > 0
       ORDER BY ${order}`,
      { i: [sql.VarChar(15), ln.itemCode], k: [sql.VarChar(15), ln.repositoryCode] }
    );
    if (!lots.length) throw new Error(' Thuốc trong kho đã hết vui lòng xem lại tồn kho! (' + ln.name + ')');
    const ls = [];
    for (const lo of lots) {
      let ton = n(lo.ton);
      if (p.kiemTraTon) {
        const c = await callSp(ctx, 'proView_CheckQuantityRealTime', { RepositoryCode: ln.repositoryCode, ItemCode: ln.itemCode, RowIDGumshoe: idv(lo.RowID) });
        const qe = n(c.output?.QuantityEnd);
        if (ton !== qe) ton = qe;
      }
      ls.push({ rowId: s(lo.RowID), ton, salesPrice: n(lo.SalesPrice), bhytPrice: n(lo.BHYTPrice) });
    }
    const { parts, thieu } = chiaLo(ln.quantity, ls, { objectCode: ln.objectCode, giaLamTron: p.giaLamTron, tienLamTron: p.tienLamTron });
    if (thieu > 0) throw new Error(` Những thuốc sau không đủ tồn: ${ln.name} (thiếu ${thieu})`);
    for (const pt of parts) {
      await callSp(ctx, 'pro_Ins_MedicinesForPatientsDetail', {
        MedicalRecordCode: t.medicalRecordCode,
        ItemCode: ln.itemCode,
        DateOfIssues: ln.dateOfIssues,
        Quantity: pt.quantity,
        UnitPrice: pt.unitPrice,
        SalesPrice: pt.salesPrice,
        BHYTPrice: pt.bhytPrice,
        Amount: pt.amount,
        RowIDInventoryGumshoe: idv(pt.rowIdGumshoe),
        RateBHYT: ln.rateBhyt,
        ObjectCode: ln.objectCode,
        RepositoryCode: ln.repositoryCode,
        QuantityExport: pt.quantity,
        RowIDMedicines: rowIdMedicines,
        RowIDMedicalPrescription: ln.rowId,
        ItemCode_PK: ln.itemCodePk,
        MaDauThau_PK: ln.maDauThauPk,
        Morning: ln.morning,
        Noon: ln.noon,
        Afternoon: ln.afternoon,
        Evening: ln.evening,
        Instruction: ln.instruction,
        RowID_General: rowIdGeneral,
        isToaDungTrucTiep: ln.isToaDungTrucTiep,
        UnitOfMeasureCode: ln.unitCode,
        UsageCode: ln.usageCode,
      });
      ghi.push({ itemCode: ln.itemCode, quantity: pt.quantity, unitPrice: pt.unitPrice, amount: pt.amount, rowIdGumshoe: pt.rowIdGumshoe });
    }
  }
  const cnt = await q('SELECT COUNT(*) c FROM MedicinesForPatientsDetail WHERE RowIDMedicines = @r', { r: [sql.Decimal(18, 0), rowIdMedicines] });
  if (n(cnt[0]?.c) !== ghi.length) throw new Error(`Ghi chi tiết duyệt không đủ (${n(cnt[0]?.c)}/${ghi.length} dòng) — đã hủy giao dịch`);
  return { rowIdMedicines, lines: ghi, total: roundEven(ghi.reduce((a, x) => a + x.amount, 0), 2) };
}

/** Hủy duyệt toa (trả tồn lô, toa về chờ duyệt). */
export async function huyDuyetToa(ctx, t, { employeeCode }) {
  if (!CODE.test(s(t?.medicalRecordCode)) || !(Number(t?.rowIdMedicines) > 0)) throw new Error(' Chọn bệnh nhân để hủy phiếu.');
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const r = await callSp(ctx, 'pro_Del_MedicinesForPatients', { MedicalRecordCode: t.medicalRecordCode, RowID: Number(t.rowIdMedicines), EmployeeCode: employeeCode });
  const res = n(r.output?.Result);
  if (res === 1) return { ok: true, message: ' Hủy duyệt toa thuốc thành công!' };
  if (res === -2) throw new Error(' Toa thuốc đã phát cho bệnh nhân, không được phép hủy.');
  if (res === -3) throw new Error(' Chỉ cho phép hủy khi user đó duyệt, tài khoản này không phải người duyệt toa trước đó!');
  throw new Error(' Bệnh nhân đã thanh toán không cho phép hủy.');
}
