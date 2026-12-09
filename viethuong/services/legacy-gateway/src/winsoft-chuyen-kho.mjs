/**
 * Dược | Xuất chuyển kho (frmDuoc_XuatChuyenKho, ribbon subItem_ChuyenKho) trên DB WinSoft.
 *
 * Kho xuất = proRepositoryForUser(nhóm "1"; "Luân chuyển kho" → "1,2,4"), kho nhận = kho được phép NV có nhóm ∉ (1)
 * (luân chuyển → mọi nhóm), khác kho xuất — y như form.
 * Lô xuất được = InventoryGumshoe của kho xuất còn tồn, phiếu nhập đã duyệt (Warehousing.Status 1) — câu SQL của
 * Warehousing_DAL.DT_ListDetailExport (có tham số).
 * Lưu (butSave_Click): ngày xuất = hôm nay; mỗi dòng SL ≥ 1 và ≤ tồn thực (proView_CheckQuantityRealTime);
 *   mã phiếu "PX" + yyMMddHHmmssfff + 4 số; pro_Ins_ExportWarehousing (Type 1) → mỗi lô pro_Ins_ExportWarehousingDetail
 *   (SP tự tạo lô ở kho nhận + trừ AmountExport lô xuất) → pro_Ins_InventoryGeneral (tồn tổng 2 kho).
 *   pro_Ins_ExportWarehousingDetail có BEGIN TRAN/ROLLBACK riêng: kết quả ≠ 1 → dừng ngay, cả giao dịch bị hủy.
 * Hủy phiếu (butDelete_Click): chỉ người lập hoặc admin; pro_Del_ExportWarehousing (-2 = thuốc ở kho nhận đã xuất cho BN).
 *   HIS chặn thêm (an toàn hơn WinSoft): lô ở kho nhận đã xuất / chuyển tiếp bất kỳ số lượng nào → không cho hủy.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';

const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const n = (v) => Number(v) || 0;
const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : s(d).slice(0, 10));

/** Kho xuất / nhận như form (luanChuyen = ô "Luân chuyển kho"). */
export async function ckKho(q, employeeCode, luanChuyen = false) {
  if (!CODE.test(s(employeeCode))) return { xuat: [], nhan: [] };
  const perm = `RepositoryCode IN (SELECT * FROM dbo.fnSplitString((SELECT TOP 1 PermissionRepository FROM Employee WHERE EmployeeCode = @e), ','))`;
  const e = { e: [sql.VarChar(20), employeeCode] };
  const xuat = await q(
    `SELECT RepositoryCode, RepositoryName, RepositoryGroupCode FROM RepositoryCatalog WHERE Hide = 0 AND RepositoryGroupCode IN (${luanChuyen ? '1,2,4' : '1'})
       AND (ISNULL((SELECT TOP 1 PermissionRepository FROM Employee WHERE EmployeeCode = @e), '') = '' OR ${perm}) ORDER BY RowID`,
    e
  );
  const nhan = await q(
    `SELECT RepositoryCode, RepositoryName, RepositoryGroupCode FROM RepositoryCatalog WHERE Hide = 0 ${luanChuyen ? '' : 'AND RepositoryGroupCode NOT IN (1)'} AND ${perm} ORDER BY RowID`,
    e
  );
  const m = (x) => ({ code: s(x.RepositoryCode).trim(), name: s(x.RepositoryName).trim(), group: n(x.RepositoryGroupCode) });
  return { xuat: xuat.map(m), nhan: nhan.map(m) };
}

/** Lô còn tồn của kho xuất. */
export async function ckLots(q, repositoryCode, term = '') {
  if (!CODE.test(s(repositoryCode))) return [];
  const r = await q(
    `SELECT CONVERT(varchar(30), a.RowID) RowID, b.ItemCode, b.ItemName, b.Active, c.UnitOfMeasureName, a.DateEnd, a.Shipment, a.UnitPrice, a.SalesPrice, a.BHYTPrice,
       a.AmountImport + a.Quantity_CL - a.AmountExport AS AmountExist, b1.ItemCategoryName, a.MaDauThau_PK, a.WarehousingCode
     FROM InventoryGumshoe a INNER JOIN Items b ON a.ItemCode = b.ItemCode LEFT JOIN ItemCategory b1 ON b.ItemCategoryCode = b1.ItemCategoryCode
       LEFT JOIN UnitOfMeasure c ON b.UnitOfMeasureCode = c.UnitOfMeasureCode INNER JOIN Warehousing d ON a.WarehousingCode = d.WarehousingCode
     WHERE a.RepositoryCode = @k AND (a.AmountImport + a.Quantity_CL) > a.AmountExport AND d.Status = 1
     ORDER BY b.ItemName, a.DateEnd`,
    { k: [sql.VarChar(15), repositoryCode] }
  );
  const norm = (x) => s(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const t = norm(term).trim();
  return r
    .filter((x) => !t || norm(x.ItemCode).includes(t) || norm(x.ItemName).includes(t) || norm(x.Active).includes(t))
    .map((x) => ({
      rowId: s(x.RowID),
      itemCode: s(x.ItemCode).trim(),
      name: s(x.ItemName).trim(),
      active: s(x.Active).trim(),
      unit: s(x.UnitOfMeasureName).trim(),
      dateEnd: iso(x.DateEnd),
      shipment: s(x.Shipment).trim(),
      unitPrice: n(x.UnitPrice),
      salesPrice: n(x.SalesPrice),
      bhytPrice: n(x.BHYTPrice),
      exist: n(x.AmountExist),
      category: s(x.ItemCategoryName).trim(),
      maDauThauPk: s(x.MaDauThau_PK).trim(),
    }));
}

/** DS phiếu chuyển kho theo ngày (Warehousing_DAL... ExportWarehousingDAL.ListForDate, Type 1, kho xuất NV được phép). */
export async function ckList(q, employeeCode, from, to) {
  const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(s(d));
  if (!CODE.test(s(employeeCode)) || !ok(from) || !ok(to)) return [];
  const r = await q(
    `SELECT a.ExpWarehousingCode, a.ExportDate, a.ExpRepositoryCode, b.RepositoryName ExpRepositoryName, a.ImpRepositoryCode, c.RepositoryName ImpRepositoryName,
       a.Note, a.EmployeeCode, a.EmployeeNameReceive, (CONVERT(char(6), a.ExportDate, 112) + a.NumberOrder) AS NumberOrder, ep.EmployeeName,
       (SELECT COUNT(*) FROM ExportWarehousingDetail x WHERE x.ExpWarehousingCode = a.ExpWarehousingCode) lines
     FROM ExportWarehousing a INNER JOIN RepositoryCatalog b ON a.ExpRepositoryCode = b.RepositoryCode
       INNER JOIN RepositoryCatalog c ON a.ImpRepositoryCode = c.RepositoryCode
         AND b.RepositoryCode IN (SELECT * FROM dbo.fnSplitString((SELECT PermissionRepository FROM Employee WHERE EmployeeCode = @e), ','))
       LEFT JOIN Employee ep ON a.EmployeeCode = ep.EmployeeCode
     WHERE CONVERT(date, a.ExportDate) BETWEEN @f AND @t AND a.Type = 1
     ORDER BY a.ExportDate DESC, a.NumberOrder DESC`,
    { e: [sql.VarChar(20), employeeCode], f: [sql.Date, from], t: [sql.Date, to] }
  );
  return r.map((x) => ({
    code: s(x.ExpWarehousingCode).trim(),
    date: iso(x.ExportDate),
    number: s(x.NumberOrder).trim(),
    from: s(x.ExpRepositoryName).trim(),
    fromCode: s(x.ExpRepositoryCode).trim(),
    to: s(x.ImpRepositoryName).trim(),
    toCode: s(x.ImpRepositoryCode).trim(),
    note: s(x.Note),
    receiver: s(x.EmployeeNameReceive),
    employeeCode: s(x.EmployeeCode).trim(),
    employeeName: s(x.EmployeeName).trim(),
    lines: n(x.lines),
  }));
}

/** Chi tiết phiếu (nhánh sExpCode của DT_ListDetailExport). */
export async function ckDetail(q, code) {
  if (!CODE.test(s(code))) return [];
  const r = await q(
    `SELECT b.ItemCode, c.ItemName, c.Active, d.UnitOfMeasureName, b.DateEnd, b.Shipment, b.UnitPrice, b.SalesPrice, b.BHYTPrice, b.AmountRealExport
     FROM ExportWarehousingDetail b INNER JOIN Items c ON b.ItemCode = c.ItemCode LEFT JOIN UnitOfMeasure d ON c.UnitOfMeasureCode = d.UnitOfMeasureCode
     WHERE b.ExpWarehousingCode = @c ORDER BY c.ItemName`,
    { c: [sql.VarChar(25), code] }
  );
  return r.map((x) => ({
    itemCode: s(x.ItemCode).trim(),
    name: s(x.ItemName).trim(),
    active: s(x.Active).trim(),
    unit: s(x.UnitOfMeasureName).trim(),
    dateEnd: iso(x.DateEnd),
    shipment: s(x.Shipment).trim(),
    unitPrice: n(x.UnitPrice),
    quantity: n(x.AmountRealExport),
    amount: n(x.AmountRealExport) * n(x.UnitPrice),
  }));
}

export function validateCk(t) {
  const errs = [];
  if (!CODE.test(s(t?.fromRepository))) errs.push(' Chưa chọn kho xuất!');
  if (!CODE.test(s(t?.toRepository))) errs.push(' Chưa chọn kho nhận!');
  if (t?.fromRepository && t.fromRepository === t.toRepository) errs.push('Kho nhận phải khác kho xuất');
  if (!Array.isArray(t?.lines) || !t.lines.length) errs.push('Chưa chọn thuốc chuyển kho! Vui lòng kiểm tra lại.');
  else {
    if (t.lines.length > 300) errs.push('Tối đa 300 dòng một phiếu');
    const seen = new Set();
    for (const l of t.lines) {
      if (!/^\d{1,18}$/.test(s(l.rowId))) errs.push('Dòng lô không hợp lệ');
      else if (seen.has(s(l.rowId))) errs.push('Một lô chọn hai lần');
      seen.add(s(l.rowId));
      if (!(Number(l.quantity) >= 1)) errs.push(' Những thuốc sau chưa nhập số lượng xuất');
    }
  }
  if (s(t?.note).length > 250 || s(t?.receiver).length > 250) errs.push('Ghi chú / người nhận tối đa 250 ký tự');
  return [...new Set(errs)];
}

export function newExpCode(wall, rnd = Math.random) {
  const p = (x, l = 2) => String(x).padStart(l, '0');
  const d = `${p(wall.getUTCFullYear() % 100)}${p(wall.getUTCMonth() + 1)}${p(wall.getUTCDate())}${p(wall.getUTCHours())}${p(wall.getUTCMinutes())}${p(wall.getUTCSeconds())}${p(wall.getUTCMilliseconds(), 3)}`;
  return `PX${d}${1000 + Math.floor(rnd() * 9000)}`;
}

/** Lưu phiếu xuất chuyển kho. */
export async function chuyenKho(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateCk(t);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const kho = await ckKho(q, employeeCode, !!t.luanChuyen);
  if (!kho.xuat.some((k) => k.code === t.fromRepository)) throw new Error('Nhân viên không được xuất từ kho này');
  if (!kho.nhan.some((k) => k.code === t.toRepository)) throw new Error('Kho nhận không hợp lệ cho nhân viên');
  const wall = vnWallClock(now);

  const lots = [];
  const thieu = [];
  for (const l of t.lines) {
    const r = await q(
      `SELECT a.ItemCode, b.ItemName, a.MaDauThau_PK FROM InventoryGumshoe a INNER JOIN Items b ON a.ItemCode = b.ItemCode
         INNER JOIN Warehousing d ON a.WarehousingCode = d.WarehousingCode
       WHERE a.RowID = @r AND a.RepositoryCode = @k AND d.Status = 1`,
      { r: [sql.Decimal(18, 0), Number(l.rowId)], k: [sql.VarChar(15), t.fromRepository] }
    );
    if (!r.length) throw new Error(`Lô ${l.rowId} không thuộc kho xuất`);
    const c = await callSp(ctx, 'proView_CheckQuantityRealTime', { RepositoryCode: t.fromRepository, ItemCode: s(r[0].ItemCode).trim(), RowIDGumshoe: Number(l.rowId) });
    const ton = n(c.output?.QuantityEnd);
    const qty = Number(l.quantity);
    if (ton < qty) thieu.push(`${s(r[0].ItemName).trim()} (tồn ${ton})`);
    lots.push({ rowId: Number(l.rowId), itemCode: s(r[0].ItemCode).trim(), maDauThau: s(r[0].MaDauThau_PK).trim(), quantity: qty });
  }
  if (thieu.length) throw new Error(` Những thuốc sau không đủ tồn: ${thieu.join('; ')} Vui lòng kiểm tra lại.`);

  const code = newExpCode(wall);
  const h = await callSp(ctx, 'pro_Ins_ExportWarehousing', {
    ExpWarehousingCode: code,
    ExportDate: wall.toISOString().slice(0, 10),
    ExpRepositoryCode: t.fromRepository,
    ImpRepositoryCode: t.toRepository,
    Note: s(t.note),
    EmployeeCode: employeeCode,
    Type: 1,
    EmployeeNameReceive: s(t.receiver),
  });
  const number = s(h.output?.ResultCode).trim();
  if (!number) throw new Error(' Chuyển kho không thành công!');
  for (const lo of lots) {
    const d = await callSp(ctx, 'pro_Ins_ExportWarehousingDetail', {
      RowIDGumshoe: lo.rowId,
      RepositoryReceiveCode: t.toRepository,
      RepositoryExportCode: t.fromRepository,
      AmountRealExport: lo.quantity,
      ExpWarehousingCode: code,
      MaDauThau_PK: lo.maDauThau,
    });
    // SP có ROLLBACK riêng — kết quả ≠ 1 thì giao dịch ngoài cũng đã bị hủy: dừng ngay, không chạy thêm lệnh nào.
    if (n(d.output?.isResult) !== 1) throw new Error(' Lỗi trong quá trình chuyển kho! Vui lòng kiểm tra lại.');
    await callSp(ctx, 'pro_Ins_InventoryGeneral', {
      ItemCode: lo.itemCode,
      RepositoryCodeExport: t.fromRepository,
      RepositoryCodeReceived: t.toRepository,
      WarehousingCode: '',
      AmountImport: lo.quantity,
    });
  }
  const cnt = await q('SELECT COUNT(*) c FROM ExportWarehousingDetail WHERE ExpWarehousingCode = @c', { c: [sql.VarChar(25), code] });
  if (n(cnt[0]?.c) !== lots.length) throw new Error(' Xuất chuyển kho không thành công! Vui lòng kiểm tra lại.');
  return { code, number: `${wall.toISOString().slice(0, 7).replace('-', '')}${number}`, lines: lots.length };
}

/** Hủy phiếu chuyển kho. */
export async function huyChuyenKho(ctx, t, { employeeCode }) {
  if (!CODE.test(s(t?.code))) throw new Error('Thiếu mã phiếu');
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const h = await q('SELECT TOP 1 EmployeeCode, ImpRepositoryCode FROM ExportWarehousing WHERE ExpWarehousingCode = @c AND Type = 1', { c: [sql.VarChar(25), t.code] });
  if (!h.length) throw new Error('Không thấy phiếu chuyển kho');
  const admin = await q('SELECT COUNT(*) c FROM Employee WHERE EmployeeCode = @e AND EmployeeGroupID = -9999', { e: [sql.VarChar(20), employeeCode] });
  if (s(h[0].EmployeeCode).trim() !== employeeCode && !n(admin[0]?.c)) throw new Error(' Chỉ cho phép user tạo phiếu hoặc admin mới được quyền hủy!');
  const used = await q('SELECT COUNT(*) c FROM InventoryGumshoe WHERE ExpWarehousingCode = @c AND RepositoryCode = @k AND AmountExport > 0', {
    c: [sql.VarChar(25), t.code],
    k: [sql.VarChar(15), s(h[0].ImpRepositoryCode).trim()],
  });
  if (n(used[0]?.c)) throw new Error(' Thuốc đã xuất, không được phép hủy !');
  const r = await callSp(ctx, 'pro_Del_ExportWarehousing', { ExpWarehousingCode: t.code });
  const res = n(r.output?.iresult);
  if (res === -2) throw new Error(' Thuốc đã xuất, không được phép hủy !');
  if (res < 1) throw new Error(' Hủy không thành công !');
  return { ok: true, message: 'Hủy thành công phiếu chuyển kho!' };
}
