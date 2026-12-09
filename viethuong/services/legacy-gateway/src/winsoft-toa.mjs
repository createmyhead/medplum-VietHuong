/**
 * Kê toa thuốc trên DB WinSoft — frmHoSoNgoaiTru_PhieuKham.SaveMedicalPrescriptionDetail (+ butSave: UpdMedicalRecordForKeDon).
 *
 * Đọc:  danh mục thuốc kê được = pro_ItemsInventory_View_KP_USER_KD (SP chỉ SELECT; kho gắn phòng ∩ kho NV được phép),
 *       toa đang có của hồ sơ (MedicalPrescriptionGeneral Type_ 0 + MedicalPrescriptionDetail).
 * Ghi (thứ tự như form):
 *   0 kiểm tra SL > 0 và đủ tồn (AmountEnd_ItemInventory = InventoryGumshoe, hoặc InventoryGeneral − ảo khi quản lý tồn ảo)
 *   1 p_MedicalDetail_SubQuantity     (toa đã có — trả tồn ảo trước khi ghi lại)
 *   2 proIU_MedicalPrescriptionGeneral
 *   3 pro_Ins_MedicalPrescriptionDetail × mỗi dòng chưa xuất (Status 0), STT 1..n
 *   4 MedicalRecord.isKeDon = 1       (SQL y như eClinicDAL, có tham số)
 * Giá / đối tượng mỗi dòng lấy phía server theo danh mục (không tin giá từ form):
 *   ListBHYT = 1 + BN BHYT + có Items_BHYT_PK (chưa ẩn) + không "theo DV" → ObjectCode 1, giá BHYTPrice; còn lại → ObjectCode = đối tượng BN
 *   (BHYT → 2), giá SalesPrice.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';

const NO_LOCK = 'SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;';
const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));

async function param(q, rowId) {
  const r = await q(`SELECT TOP 1 [Values] v FROM SystemParameter WHERE RowID = ${Number(rowId)}`);
  return Number(r[0]?.v || 0);
}

/** Danh mục thuốc kê đơn của phòng + NV (như tableItem của form). */
export async function toaItems(pool, { departmentCode, employeeCode, q = '' }) {
  if (!CODE.test(s(departmentCode)) || !CODE.test(s(employeeCode))) return [];
  const conv = await param((t) => pool.request().query(t).then((r) => r.recordset), 224);
  const r = await pool
    .request()
    .input('IsConvertObjectCode', sql.Bit, conv === 1)
    .input('Status', sql.Int, 0)
    .input('DepartmentCode', sql.VarChar(15), departmentCode)
    .input('RepositoryGroupCode', sql.VarChar(10), '2,4')
    .input('DongY', sql.Int, 0)
    .input('EmployeeCode', sql.VarChar(20), employeeCode)
    .execute('pro_ItemsInventory_View_KP_USER_KD');
  const term = s(q).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const norm = (x) => s(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  return (r.recordset || [])
    .filter((x) => !term || norm(x.ItemCode).includes(term) || norm(x.ItemName).includes(term) || norm(x.Active).includes(term))
    .slice(0, term ? 80 : 300)
    .map((x) => ({
      itemCode: s(x.ItemCode).trim(),
      name: s(x.ItemName).trim(),
      active: s(x.Active).trim(),
      unit: s(x.UnitOfMeasureName).trim(),
      repositoryCode: s(x.RepositoryCode).trim(),
      repositoryName: s(x.RepositoryName).trim(),
      stock: Number(x.AmountEnd) || 0,
      bhytPrice: Number(x.BHYTPrice) || 0,
      salesPrice: Number(x.SalesPrice) || 0,
      listBhyt: Number(x.ListBHYT) === 1,
      usageCode: s(x.UsageCode).trim(),
    }));
}

/** Toa đang có của hồ sơ khám (Type_ 0 — toa kê tại phòng khám). */
export async function toaList(pool, medicalRecordCode) {
  if (!/^BA\d{8,20}$/.test(s(medicalRecordCode))) return { rowIdGeneral: null, items: [] };
  const req = () => pool.request().input('c', sql.VarChar(25), medicalRecordCode);
  const g = await req().query(`${NO_LOCK} SELECT TOP 1 CONVERT(varchar(30), RowID_General) RowID_General FROM MedicalPrescriptionGeneral WHERE MedicalRecordCode = @c AND Type_ = 0 ORDER BY PostingDate DESC`);
  const rowIdGeneral = g.recordset[0]?.RowID_General ?? null;
  if (rowIdGeneral === null) return { rowIdGeneral: null, items: [] };
  const d = await req()
    .input('g', sql.VarChar(30), rowIdGeneral) // 19 chữ số: giữ dạng chuỗi, JS number làm tròn
    .query(`${NO_LOCK} SELECT d.RowID, d.ItemCode, i.ItemName, d.RepositoryCode, d.Quantity, d.DateOfIssues, d.Morning, d.Noon, d.Afternoon, d.Evening,
        d.Instruction, d.UnitPrice, d.Amount, d.ObjectCode, d.Status, d.STT, d.DoseOf
      FROM MedicalPrescriptionDetail d LEFT JOIN Items i ON i.ItemCode = d.ItemCode
      WHERE d.MedicalRecordCode = @c AND d.RowID_General = CONVERT(decimal(22, 0), @g) ORDER BY d.STT`);
  return {
    rowIdGeneral: String(rowIdGeneral),
    items: d.recordset.map((x) => ({
      rowId: Number(x.RowID),
      itemCode: s(x.ItemCode).trim(),
      name: s(x.ItemName).trim(),
      repositoryCode: s(x.RepositoryCode).trim(),
      quantity: Number(x.Quantity),
      dateOfIssues: Number(x.DateOfIssues) || 0,
      morning: s(x.Morning),
      noon: s(x.Noon),
      afternoon: s(x.Afternoon),
      evening: s(x.Evening),
      instruction: s(x.Instruction),
      unitPrice: Number(x.UnitPrice) || 0,
      amount: Number(x.Amount) || 0,
      objectCode: Number(x.ObjectCode),
      status: Number(x.Status),
      doseOf: Number(x.DoseOf) || 0,
    })),
  };
}

export function validateToa(t) {
  const errs = [];
  if (!(Number(t?.patientReceiveId) > 0)) errs.push('Thiếu lượt tiếp nhận');
  if (!/^BA\d{8,20}$/.test(s(t?.medicalRecordCode))) errs.push('Lưu phiếu khám trước khi kê toa (chưa có mã hồ sơ)');
  if (!CODE.test(s(t?.departmentCode))) errs.push('Thiếu phòng khám');
  const items = t?.items;
  if (!Array.isArray(items) || !items.length || items.length > 40) errs.push('Toa có 1–40 thuốc');
  const qtyErr = [];
  for (const it of Array.isArray(items) ? items : []) {
    if (!CODE.test(s(it.itemCode)) || !CODE.test(s(it.repositoryCode))) errs.push(`Mã thuốc/kho ${s(it.itemCode)} không hợp lệ`);
    if (!(Math.round(Number(it.quantity)) > 0)) qtyErr.push(s(it.itemCode));
    if (!s(it.instruction).trim()) errs.push(`Thuốc ${s(it.itemCode)} chưa nhập cách dùng`);
    for (const f of ['morning', 'noon', 'afternoon', 'evening']) if (s(it[f]).length > 50) errs.push(`${f} tối đa 50 ký tự`);
    const di = Number(it.dateOfIssues ?? 0);
    if (!Number.isInteger(di) || di < 0 || di > 365) errs.push('Số ngày dùng 0–365');
    if (it.rowId !== undefined && !(Number.isInteger(Number(it.rowId)) && Number(it.rowId) >= 0)) errs.push('RowID dòng toa không hợp lệ');
  }
  if (qtyErr.length) errs.push(` Những thuốc sau chưa nhập số lượng: ${qtyErr.join(', ')}`);
  if (t?.appointmentDate && !/^\d{4}-\d{2}-\d{2}$/.test(s(t.appointmentDate))) errs.push(' Ngày hẹn tái khám không hợp lệ!');
  return errs;
}

/** RowID_General như form: yyMMddHHmmsss (giây lặp, giữ nguyên cách WinSoft) + số ngẫu nhiên 1000–999999. */
export function newRowIdGeneral(wall, rnd = Math.random) {
  const p = (n, l = 2) => String(n).padStart(l, '0');
  const ss = p(wall.getUTCSeconds());
  const head = `${p(wall.getUTCFullYear() % 100)}${p(wall.getUTCMonth() + 1)}${p(wall.getUTCDate())}${p(wall.getUTCHours())}${p(wall.getUTCMinutes())}${ss}${ss[1]}`;
  return head + String(1000 + Math.floor(rnd() * (999999 - 1000)));
}

/** Lưu toa (ctx từ runWrite). t.items = mọi dòng chưa xuất của toa (dòng đã có gửi kèm rowId), như lưới của form. */
export async function toaLuu(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateToa(t);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const wall = vnWallClock(now);
  if (t.appointmentDate && t.appointmentDate <= wall.toISOString().slice(0, 10)) throw new Error(' Ngày hẹn tái khám không hợp lệ! Ngày tái khám phải lớn hơn ngày làm việc.');
  const mr = await ctx.query(
    `SELECT TOP 1 m.MedicalRecordCode, m.PostingDate, m.EmployeeCodeDoctor, pr.ObjectCode
     FROM MedicalRecord m INNER JOIN PatientReceive pr ON pr.PatientReceiveID = m.PatientReceiveID
     WHERE m.MedicalRecordCode = @c AND m.PatientReceiveID = @r`,
    { c: [sql.VarChar(25), t.medicalRecordCode], r: [sql.Decimal(18, 0), Number(t.patientReceiveId)] }
  );
  if (!mr.length) throw new Error('Hồ sơ khám không thuộc lượt này');
  const objectCode = Number(mr[0].ObjectCode);
  const q = (text, params = {}) => ctx.query(text, params);
  const tonAo = (await param(q, 217)) === 1;
  const giaDmThau = (await param(q, 214)) === 1; // giá BHYT theo danh mục thầu (như SP danh mục thuốc)

  // Dòng thuốc: lấy danh mục phía server (kho phải gắn phòng + NV được phép — như pro_ItemsInventory_View_KP_USER_KD)
  const lines = [];
  const thieuTon = [];
  for (const it of t.items) {
    const itemCode = s(it.itemCode).trim();
    const repo = s(it.repositoryCode).trim();
    const row = await q(
      `SELECT TOP 1 a.ItemCode, a.ItemName, a.ListBHYT, a.BHYTPrice, a.SalesPrice, a.UnitOfMeasureCode_Medi, a.ItemCode_PK, a.MaDauThau_PK,
         (SELECT COUNT(*) FROM Items_BHYT_PK b WHERE b.ItemCode_PK = a.ItemCode_PK AND b.MaDauThau_PK = a.MaDauThau_PK AND b.Hide = 0) bhPk,
         (SELECT TOP 1 b.BHYTPrice FROM Items_BHYT_PK b WHERE b.ItemCode_PK = a.ItemCode_PK AND b.MaDauThau_PK = a.MaDauThau_PK AND b.Hide = 0) bhPkPrice
       FROM Items a INNER JOIN InventoryGeneral d ON d.ItemCode = a.ItemCode
       WHERE a.ItemCode = @i AND d.RepositoryCode = @k AND a.Status = 0 AND a.KeDonBacSy = 1
         AND d.RepositoryCode IN (SELECT RepositoryCode FROM DepartmentForRepository WHERE DepartmentCode = @d)
         AND d.RepositoryCode IN (SELECT * FROM dbo.fnSplitString((SELECT PermissionRepository FROM Employee WHERE EmployeeCode = @e), ','))`,
      { i: [sql.VarChar(15), itemCode], k: [sql.VarChar(15), repo], d: [sql.VarChar(15), t.departmentCode], e: [sql.VarChar(20), employeeCode] }
    );
    if (!row.length) throw new Error(`Thuốc ${itemCode} không có trong kho ${repo} của phòng / nhân viên`);
    const qty = Math.round(Number(it.quantity));
    // Tồn (form: tồn thật InventoryGumshoe; quản lý tồn ảo: InventoryGeneral.AmountEnd − AmountVirtual)
    let ton;
    if (tonAo) {
      const g = await q('SELECT TOP 1 AmountEnd, AmountVirtual FROM InventoryGeneral WHERE ItemCode = @i AND RepositoryCode = @k', {
        i: [sql.VarChar(15), itemCode],
        k: [sql.VarChar(15), repo],
      });
      ton = (Number(g[0]?.AmountEnd) || 0) - (Number(g[0]?.AmountVirtual) || 0);
    } else {
      const g = await q(
        'SELECT ISNULL(SUM(a.AmountImport - a.AmountExport + a.Quantity_CL), 0) AS AmountEnd FROM InventoryGumshoe a WHERE a.ItemCode = @i AND a.RepositoryCode = @k AND (a.AmountImport - a.AmountExport + a.Quantity_CL) > 0',
        { i: [sql.VarChar(15), itemCode], k: [sql.VarChar(15), repo] }
      );
      ton = Number(g[0]?.AmountEnd) || 0;
    }
    if (ton < qty) thieuTon.push(`${s(row[0].ItemName).trim()} tồn hiện tại: ${ton}`);
    const bh = Number(row[0].ListBHYT) === 1 && objectCode === 1 && Number(row[0].bhPk) > 0 && !t.doiTuongDV;
    const lineObject = bh ? 1 : objectCode === 1 ? 2 : objectCode;
    const bhytPrice = giaDmThau && row[0].bhPkPrice !== null && row[0].bhPkPrice !== undefined ? Number(row[0].bhPkPrice) : Number(row[0].BHYTPrice);
    const unitPrice = bh ? bhytPrice || 0 : Number(row[0].SalesPrice) || 0;
    lines.push({ it, itemCode, repo, qty, lineObject, unitPrice, unitMedi: s(row[0].UnitOfMeasureCode_Medi) });
  }
  if (thieuTon.length) throw new Error(` Thuốc không đủ tồn : ${thieuTon.join('; ')}`);

  // RowID_General: toa đang có (Type_ 0) hoặc sinh mới
  const g = await q('SELECT TOP 1 CONVERT(varchar(30), RowID_General) RowID_General FROM MedicalPrescriptionGeneral WHERE MedicalRecordCode = @c AND Type_ = 0 ORDER BY PostingDate DESC', {
    c: [sql.VarChar(25), t.medicalRecordCode],
  });
  let rowIdGeneral = g[0]?.RowID_General !== undefined ? String(g[0].RowID_General) : '';
  if (rowIdGeneral) await callSp(ctx, 'p_MedicalDetail_SubQuantity', { MedicalRecordCode: t.medicalRecordCode, RowID_General: rowIdGeneral });
  else rowIdGeneral = newRowIdGeneral(wall);

  // Ngày kê: không trước giờ server, không trước ngày KQ khám
  let posting = wall;
  const kq = mr[0].PostingDate ? new Date(mr[0].PostingDate) : null;
  if (kq && posting < kq) posting = kq;
  const doctor = s(mr[0].EmployeeCodeDoctor).trim() || employeeCode;

  await callSp(ctx, 'proIU_MedicalPrescriptionGeneral', {
    RowID_General: rowIdGeneral,
    MedicalRecordCode: t.medicalRecordCode,
    DepartmentCode: t.departmentCode,
    EmployeeCode: employeeCode,
    EmployeeCodeDoctor: doctor,
    PostingDate: posting,
    DateOfIssues: String(Number(t.soNgayCap) || 0),
    Type_: 0,
  });
  let stt = 1;
  for (const l of lines) {
    await callSp(ctx, 'pro_Ins_MedicalPrescriptionDetail', {
      MedicalRecordCode: t.medicalRecordCode,
      EmployeeCode: employeeCode,
      ItemCode: l.itemCode,
      DateOfIssues: Number(l.it.dateOfIssues) || 0,
      Morning: s(l.it.morning),
      Noon: s(l.it.noon),
      Afternoon: s(l.it.afternoon),
      Evening: s(l.it.evening),
      Quantity: l.qty,
      Instruction: s(l.it.instruction),
      UnitPrice: l.unitPrice,
      Amount: l.qty * l.unitPrice,
      PostingDate: posting,
      Status: 0,
      New: 0,
      RepositoryCode: l.repo,
      ObjectCode: l.lineObject,
      DoseOf: Number.isInteger(Number(l.it.doseOf)) ? Number(l.it.doseOf) : 0,
      DoseOfPills: s(l.it.doseOfPills),
      BHYT: l.lineObject === 1 ? 1 : 0,
      UnitOfMeasureCode_Medi: l.unitMedi,
      STT: stt++,
      RowID_General: rowIdGeneral,
      isToaDungTrucTiep: false,
      RowID: Number(l.it.rowId) || 0,
    });
  }
  await q('UPDATE MedicalRecord SET isKeDon = 1 WHERE MedicalRecordCode = @c', { c: [sql.VarChar(25), t.medicalRecordCode] });
  return { medicalRecordCode: t.medicalRecordCode, rowIdGeneral, lines: lines.length, logRef: `${t.medicalRecordCode}/${rowIdGeneral}` };
}
