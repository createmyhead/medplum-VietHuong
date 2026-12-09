/**
 * Dược | Nhập kho (frmDuoc_NhapKho, ribbon subItem_NhapKho) trên DB WinSoft.
 *
 * Hai bước như form:
 *   Lưu phiếu (butSave_Click)       → pro_Ins_Warehousing (Status 0; mã "PN" + yyMMddHHmmssfff + 4 số; số phiếu theo tháng)
 *                                    + pro_Ins_WarehousingDetail từng dòng (sửa phiếu Status 0: dòng bỏ đi xóa bằng câu DAL
 *                                      DelWarehousingDetail — chỉ khi phiếu còn Status 0).
 *   Cập nhật kho (butUpdateInventory_Click) → pro_Ins_InventoryGumshoe từng dòng (tạo lô + cộng tồn tổng), rồi Status = 1
 *                                    (câu DAL Upd_StatusWarehousing). Sau bước này phiếu không hủy được (như form).
 *   Hủy phiếu (butDelete_Click)     → chỉ Status 0: pro_Del_WarehousingDetail.
 * Tiền mỗi dòng tính ở gateway theo lưới form (gridView_Detail_ValidatingEditor), không nhận số tiền từ trình duyệt:
 *   nhập đơn giá chưa VAT (u) hoặc thành tiền (A → u = Round(A / SL, 3));
 *   UnitPrice = BHYTPrice = u + u·VAT%; Amount = Round(u·SL) (hoặc A); Scot = Round(SL·u·VAT%); TotalTax = Round((u + u·VAT%)·SL);
 *   chiết khấu % (trước thuế): TT_CK = Round(A·CK%, 3), Scot = Round((A − TT_CK)·VAT%, 3), TotalTax = A − TT_CK + Scot;
 *   lãi % = khung TT54 (tham số 205: ≤1.000 15%, ≤5.000 10%, ≤100.000 7%, ≤1.000.000 5%, còn lại 2%), SalesPrice = UnitPrice·(1 + lãi%).
 *   (Math.Round của .NET = làm tròn chẵn.) Đối chiếu 725 dòng nhập thật 10–12/2026: xem test.
 * Trùng số hóa đơn (tham số 221) bị chặn khi lập phiếu mới, như form.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';
import { roundEven as R } from './winsoft-vien-phi.mjs';

const CODE = /^[A-Za-z0-9_.-]{1,25}$/;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const n = (v) => Number(v) || 0;
const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : s(d).slice(0, 10));
const dmy = (ymd) => `${ymd.slice(8, 10)}/${ymd.slice(5, 7)}/${ymd.slice(0, 4)}`;

/** Khung lãi theo TT54 (GetPercentSalesPrice_ThongTu54). */
export function khungLai(p, on = true) {
  if (!on) return 0;
  return p <= 1000 ? 15 : p <= 5000 ? 10 : p <= 100000 ? 7 : p <= 1000000 ? 5 : 2;
}

/** Tiền một dòng như lưới form. */
export function tinhDong({ quantity, unitPriceNoVat, amount, tax = 0, chietKhau = 0 }, { khung = true } = {}) {
  const q = Number(quantity);
  const t = Number(tax) || 0;
  const byAmount = amount !== undefined && amount !== null && amount !== '';
  const u = byAmount ? R(Number(amount) / q, 3) : Number(unitPriceNoVat);
  const scotU = (u * t) / 100;
  const unit = u + scotU;
  const per = khungLai(unit, khung);
  const amt = byAmount ? Number(amount) : R(u * q, 0);
  let scot = byAmount ? R((amt * t) / 100, 0) : R(q * scotU, 0);
  let total = byAmount ? R(amt + scot, 0) : R((u + scotU) * q, 0);
  let ttCk = 0;
  const ck = Number(chietKhau) || 0;
  if (ck > 0) {
    ttCk = R((amt * ck) / 100, 3);
    scot = R(((amt - ttCk) * t) / 100, 3);
    total = amt - ttCk + scot;
  }
  return { quantity: q, unitPriceNoVat: u, unitPrice: unit, bhytPrice: unit, perSalesPrice: per, salesPrice: unit + (per * unit) / 100, amount: amt, scot, totalTax: total, chietKhau: ck, ttChietKhau: ttCk, tax: t };
}

async function param(q, id) {
  const r = await q(`SELECT TOP 1 [Values] v FROM SystemParameter WHERE RowID = ${Number(id)}`);
  return n(r[0]?.v);
}

/** Danh mục form: kho nhập (proRepositoryForUser nhóm 1; tham số 203 → mọi nhóm), NCC, nguồn, lý do. */
export async function nkDm(q, employeeCode) {
  if (!CODE.test(s(employeeCode))) return { kho: [], vendors: [], supplies: [], reasons: [] };
  const tatCa = (await param(q, 203)) === 1;
  const kho = await q(
    `SELECT RepositoryCode, RepositoryName, RepositoryGroupCode FROM RepositoryCatalog WHERE Hide = 0 ${tatCa ? '' : 'AND RepositoryGroupCode IN (1)'}
       AND (ISNULL((SELECT TOP 1 PermissionRepository FROM Employee WHERE EmployeeCode = @e), '') = ''
            OR RepositoryCode IN (SELECT * FROM dbo.fnSplitString((SELECT TOP 1 PermissionRepository FROM Employee WHERE EmployeeCode = @e), ',')))
     ORDER BY RowID`,
    { e: [sql.VarChar(20), employeeCode] }
  );
  const vendors = await q('SELECT VendorCode, VendorName FROM Vendor ORDER BY RowID DESC');
  const supplies = await q('SELECT RowID, SuppliesName FROM MedicalSupplies ORDER BY RowID ASC');
  const reasons = await q('SELECT RowID, ReasonName FROM MedicalReason ORDER BY RowID ASC');
  return {
    tatCa,
    kho: kho.map((x) => ({ code: s(x.RepositoryCode).trim(), name: s(x.RepositoryName).trim(), group: n(x.RepositoryGroupCode) })),
    vendors: vendors.map((x) => ({ code: s(x.VendorCode).trim(), name: s(x.VendorName).trim() })),
    supplies: supplies.map((x) => ({ id: n(x.RowID), name: s(x.SuppliesName).trim() })),
    reasons: reasons.map((x) => ({ id: n(x.RowID), name: s(x.ReasonName).trim() })),
  };
}

/** Thuốc nhập được vào kho (Items_Dal.ListItemsRef(kho): Items.RepositoryCode chứa mã kho). */
export async function nkItems(q, repositoryCode, term = '') {
  if (!CODE.test(s(repositoryCode))) return [];
  const t = s(term).trim();
  const r = await q(
    `SELECT TOP 80 a.ItemCode, a.ItemName, a.Active, c.UnitOfMeasureName, a.UnitPrice, a.SalesPrice, ISNULL(a1.BHYTPrice, 0) BHYTPrice, a.SODKGP, b.ItemCategoryName
     FROM Items a INNER JOIN ItemCategory b ON a.ItemCategoryCode = b.ItemCategoryCode LEFT JOIN UnitOfMeasure c ON a.UnitOfMeasureCode = c.UnitOfMeasureCode
       INNER JOIN Usage d ON a.UsageCode = d.UsageCode LEFT JOIN Items_BHYT_PK a1 ON a.ItemCode_PK = a1.ItemCode_PK AND a.MaDauThau_PK = a1.MaDauThau_PK
     WHERE a.RepositoryCode LIKE '%' + @k + '%' AND (@t = '' OR a.ItemCode LIKE '%' + @t + '%' OR a.ItemName LIKE N'%' + @t + '%' OR a.Active LIKE N'%' + @t + '%')
     ORDER BY a.ItemName`,
    { k: [sql.VarChar(15), repositoryCode], t: [sql.NVarChar(100), t] }
  );
  return r.map((x) => ({
    itemCode: s(x.ItemCode).trim(),
    name: s(x.ItemName).trim(),
    active: s(x.Active).trim(),
    unit: s(x.UnitOfMeasureName).trim(),
    unitPrice: n(x.UnitPrice),
    salesPrice: n(x.SalesPrice),
    bhytPrice: n(x.BHYTPrice),
    sodkgp: s(x.SODKGP).trim(),
    category: s(x.ItemCategoryName).trim(),
  }));
}

/** DS phiếu nhập theo ngày (Warehousing_DAL.ListSearch, kho NV được phép). */
export async function nkList(q, employeeCode, from, to) {
  if (!CODE.test(s(employeeCode)) || !YMD.test(s(from)) || !YMD.test(s(to))) return [];
  const r = await q(
    `SELECT a.WarehousingCode, a.ImportDate, a.Seri, a.InvoiceNnumber, c.VendorName, b.RepositoryName, a.Status, a.RepositoryCode,
       SUM(a1.Amount) AmountNoVAT, SUM(a1.Scot) AmountVAT, SUM(a1.TotalTax) TotalAmountVAT, (CONVERT(char(6), a.ImportDate, 112) + a.NumberOrder) NumberOrder,
       ep.EmployeeName, a.EmployeeCode, COUNT(*) lines
     FROM Warehousing a INNER JOIN RepositoryCatalog b ON a.RepositoryCode = b.RepositoryCode INNER JOIN Vendor c ON a.VendorCode = c.VendorCode
       INNER JOIN WarehousingDetail a1 ON a.WarehousingCode = a1.WarehousingCode LEFT JOIN Employee ep ON a.EmployeeCode = ep.EmployeeCode
     WHERE CONVERT(date, a.ImportDate) BETWEEN @f AND @t
       AND b.RepositoryCode IN (SELECT * FROM dbo.fnSplitString((SELECT PermissionRepository FROM Employee WHERE EmployeeCode = @e), ','))
     GROUP BY a.WarehousingCode, a.ImportDate, a.Seri, a.InvoiceNnumber, c.VendorName, b.RepositoryName, a.Status, a.RepositoryCode, a.NumberOrder, ep.EmployeeName, a.EmployeeCode
     ORDER BY a.ImportDate DESC, a.NumberOrder DESC`,
    { e: [sql.VarChar(20), employeeCode], f: [sql.Date, from], t: [sql.Date, to] }
  );
  return r.map((x) => ({
    code: s(x.WarehousingCode).trim(),
    date: iso(x.ImportDate),
    number: s(x.NumberOrder).trim(),
    seri: s(x.Seri).trim(),
    invoice: s(x.InvoiceNnumber).trim(),
    vendor: s(x.VendorName).trim(),
    repository: s(x.RepositoryName).trim(),
    status: n(x.Status),
    amount: n(x.AmountNoVAT),
    vat: n(x.AmountVAT),
    total: n(x.TotalAmountVAT),
    employeeName: s(x.EmployeeName).trim(),
    lines: n(x.lines),
  }));
}

/** Một phiếu: đầu phiếu + dòng (để xem / sửa khi còn Status 0). */
export async function nkGet(q, code) {
  if (!CODE.test(s(code))) return null;
  const h = await q(
    `SELECT WarehousingCode, ImportDate, Seri, InvoiceNnumber, InvoiceDate, ReportNumber, VendorCode, Shipper, Supplies, RepositoryCode, Reason, Note,
       EmployeeCode, Status, InventoryStaff, FormNo, NumberOrder, isHD_DauVao, isLK_DuocQG FROM Warehousing WHERE WarehousingCode = @c`,
    { c: [sql.VarChar(25), code] }
  );
  if (!h.length) return null;
  const d = await q(
    `SELECT CONVERT(varchar(30), a.RowID) RowID, a.ItemCode, b.ItemName, a.Active, c.UnitOfMeasureName, a.Quantity, a.QuantityInput, a.UnitPriceNoVAT, a.UnitPrice, a.Amount,
       a.Tax, a.Scot, a.TotalTax, a.SalesPrice, a.BHYTPrice, a.PerSalesPrice, a.Shipment, a.DateEnd, a.ChietKhau, a.TT_ChietKhau, a.SODKGP, a.DateBegin
     FROM WarehousingDetail a INNER JOIN Items b ON a.ItemCode = b.ItemCode LEFT JOIN UnitOfMeasure c ON b.UnitOfMeasureCode = c.UnitOfMeasureCode
     WHERE a.WarehousingCode = @c ORDER BY a.RowID`,
    { c: [sql.VarChar(25), code] }
  );
  const x = h[0];
  return {
    code: s(x.WarehousingCode).trim(),
    importDate: iso(x.ImportDate),
    seri: s(x.Seri),
    invoice: s(x.InvoiceNnumber),
    invoiceDate: s(x.InvoiceDate),
    reportNumber: s(x.ReportNumber),
    vendorCode: s(x.VendorCode).trim(),
    shipper: s(x.Shipper),
    supplies: n(x.Supplies),
    repositoryCode: s(x.RepositoryCode).trim(),
    reason: n(x.Reason),
    note: s(x.Note),
    employeeCode: s(x.EmployeeCode).trim(),
    status: n(x.Status),
    inventoryStaff: s(x.InventoryStaff),
    formNo: s(x.FormNo),
    numberOrder: s(x.NumberOrder),
    hdDauVao: !!x.isHD_DauVao,
    lines: d.map((l) => ({
      rowId: s(l.RowID),
      itemCode: s(l.ItemCode).trim(),
      name: s(l.ItemName).trim(),
      active: s(l.Active).trim(),
      unit: s(l.UnitOfMeasureName).trim(),
      quantity: n(l.QuantityInput) || n(l.Quantity),
      unitPriceNoVat: n(l.UnitPriceNoVAT),
      unitPrice: n(l.UnitPrice),
      amount: n(l.Amount),
      tax: n(l.Tax),
      scot: n(l.Scot),
      totalTax: n(l.TotalTax),
      salesPrice: n(l.SalesPrice),
      perSalesPrice: n(l.PerSalesPrice),
      shipment: s(l.Shipment).trim(),
      dateEnd: iso(l.DateEnd),
      chietKhau: n(l.ChietKhau),
      ttChietKhau: n(l.TT_ChietKhau),
      sodkgp: s(l.SODKGP).trim(),
      dateBegin: s(l.DateBegin).trim(),
    })),
  };
}

export function validateNk(t) {
  const errs = [];
  if (!YMD.test(s(t?.importDate))) errs.push('Ngày nhập không được để trống!');
  if (!s(t?.invoice).trim()) errs.push('Chưa nhập số hóa đơn!');
  if (!CODE.test(s(t?.repositoryCode))) errs.push('Chọn kho nhập hóa đơn!');
  if (!(Number(t?.supplies) > 0)) errs.push('Chọn nguồn nhập kho!');
  if (!CODE.test(s(t?.vendorCode))) errs.push('Chưa chọn nhà cung cấp!');
  if (!(Number(t?.reason) > 0)) errs.push('Chọn lý do nhập kho!');
  if (t?.invoiceDate && !YMD.test(s(t.invoiceDate))) errs.push('Ngày hóa đơn không hợp lệ');
  if (t?.code !== undefined && t.code !== '' && !CODE.test(s(t.code))) errs.push('Mã phiếu không hợp lệ');
  for (const [k, max] of [['seri', 50], ['invoice', 50], ['reportNumber', 50], ['shipper', 250], ['note', 250], ['inventoryStaff', 150], ['formNo', 100]]) {
    if (s(t?.[k]).length > max) errs.push(`${k} tối đa ${max} ký tự`);
  }
  if (!Array.isArray(t?.lines) || !t.lines.length) errs.push('Vui lòng nhập chi tiết hóa đơn mua hàng!');
  else {
    if (t.lines.length > 300) errs.push('Tối đa 300 dòng một phiếu');
    for (const l of t.lines) {
      if (!CODE.test(s(l.itemCode))) errs.push('Chọn thuốc nhập kho!');
      if (!(Number(l.quantity) > 0)) errs.push('Số lượng nhập phải > 0!');
      if (!YMD.test(s(l.dateEnd))) errs.push('Nhập hạn dùng của thuốc!');
      const byAmount = l.amount !== undefined && l.amount !== null && l.amount !== '';
      if (byAmount ? !(Number(l.amount) >= 0) : !(Number(l.unitPriceNoVat) >= 0)) errs.push('Nhập giá thuốc!');
      if (!(Number(l.tax || 0) >= 0 && Number(l.tax || 0) <= 100)) errs.push('VAT không hợp lệ');
      if (!(Number(l.chietKhau || 0) >= 0 && Number(l.chietKhau || 0) < 100)) errs.push('Chiết khấu không hợp lệ');
      if (l.dateBegin && !/^\d{2}\/\d{2}\/\d{4}$/.test(s(l.dateBegin))) errs.push('Ngày sản xuất của thuốc không hợp lệ!');
      if (l.rowId !== undefined && l.rowId !== '' && !/^\d{1,18}$/.test(s(l.rowId))) errs.push('Dòng không hợp lệ');
      if (s(l.shipment).length > 200 || s(l.sodkgp).length > 25) errs.push('Số lô / SĐK quá dài');
    }
  }
  return [...new Set(errs)];
}

export function newWarehousingCode(wall, rnd = Math.random) {
  const p = (x, l = 2) => String(x).padStart(l, '0');
  return `PN${p(wall.getUTCFullYear() % 100)}${p(wall.getUTCMonth() + 1)}${p(wall.getUTCDate())}${p(wall.getUTCHours())}${p(wall.getUTCMinutes())}${p(wall.getUTCSeconds())}${p(wall.getUTCMilliseconds(), 3)}${1000 + Math.floor(rnd() * 9000)}`;
}

/** Lưu phiếu nhập (Status 0). */
export async function nhapKhoLuu(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateNk(t);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const dm = await nkDm(q, employeeCode);
  if (!dm.kho.some((k) => k.code === t.repositoryCode)) throw new Error('Nhân viên không được nhập vào kho này');
  if (!dm.vendors.some((v) => v.code === t.vendorCode)) throw new Error('Nhà cung cấp không có trong danh mục');
  const khung = (await param(q, 205)) === 1;
  const trungHd = (await param(q, 221)) === 1;
  let code = s(t.code).trim();
  if (code) {
    const ex = await q('SELECT Status, RepositoryCode FROM Warehousing WHERE WarehousingCode = @c', { c: [sql.VarChar(25), code] });
    if (!ex.length) throw new Error('Không thấy phiếu nhập');
    if (n(ex[0].Status) !== 0) throw new Error(' Phiếu nhập đã cập nhật vào kho, không được phép sửa!');
  } else if (trungHd) {
    const d = await q("SELECT COUNT(*) c FROM Warehousing WHERE InvoiceNnumber = @i AND InvoiceNnumber <> ''", { i: [sql.NVarChar(50), s(t.invoice).trim()] });
    if (n(d[0]?.c)) throw new Error('Số hóa đơn đã tồn tại.');
  }
  const wall = vnWallClock(now);
  if (!code) code = newWarehousingCode(wall);

  // Dòng: thông tin thuốc lấy phía server; tiền tính lại như lưới form
  const lines = [];
  for (const l of t.lines) {
    const it = await q(
      `SELECT TOP 1 a.ItemCode, a.Active, a.UnitOfMeasureCode, a.MaDauThau_PK, a.ItemCode_PK,
         (SELECT TOP 1 b.BHYTPrice FROM Items_BHYT_PK b WHERE b.ItemCode_PK = a.ItemCode_PK AND b.MaDauThau_PK = a.MaDauThau_PK) thau
       FROM Items a WHERE a.ItemCode = @i AND a.RepositoryCode LIKE '%' + @k + '%'`,
      { i: [sql.VarChar(15), s(l.itemCode).trim()], k: [sql.VarChar(15), t.repositoryCode] }
    );
    if (!it.length) throw new Error(`Thuốc ${l.itemCode} không thuộc danh mục của kho nhập`);
    const m = tinhDong(l, { khung });
    const coThau = it[0].thau !== null && it[0].thau !== undefined;
    lines.push({ l, it: it[0], m, maDauThau: coThau ? s(it[0].MaDauThau_PK).trim() : '', thau: coThau ? n(it[0].thau) : 0 });
  }
  const sum = (k) => lines.reduce((a, x) => a + x.m[k], 0);
  const h = await callSp(ctx, 'pro_Ins_Warehousing', {
    WarehousingCode: code,
    ImportDate: t.importDate,
    Seri: s(t.seri),
    InvoiceNnumber: s(t.invoice).trim(),
    InvoiceDate: t.invoiceDate ? dmy(t.invoiceDate) : dmy(t.importDate),
    ReportNumber: s(t.reportNumber),
    ReportDate: null,
    VendorCode: t.vendorCode,
    Discount: 0,
    Shipper: s(t.shipper),
    Supplies: Number(t.supplies),
    RepositoryCode: t.repositoryCode,
    Reason: Number(t.reason),
    Note: s(t.note),
    EmployeeCode: employeeCode,
    Status: 0,
    InventoryStaff: s(t.inventoryStaff),
    ShiftWork: s(t.shiftWork) || 'AM',
    FormNo: s(t.formNo),
    VAT: 0,
    Depreciated: 0,
    isLK_DuocQG: false,
    Amount_Discount: R(sum('ttChietKhau'), 3),
    Amount_VAT: R(sum('scot'), 3),
    isHD_DauVao: !!t.hdDauVao,
    isCK_SauVAT: false,
  });
  const numberOrder = s(h.output?.OrderNumber_Out).trim();
  if (!numberOrder) throw new Error(' Lưu không thành công đơn nhập hàng! ');

  // Sửa phiếu: dòng không còn trong form → xóa (câu DelWarehousingDetail của DAL; chỉ khi Status 0)
  const keep = lines.map((x) => s(x.l.rowId)).filter(Boolean);
  const old = await q('SELECT CONVERT(varchar(30), RowID) RowID, ItemCode FROM WarehousingDetail WHERE WarehousingCode = @c', { c: [sql.VarChar(25), code] });
  for (const o of old) {
    if (!keep.includes(s(o.RowID)))
      await q(
        'DELETE WarehousingDetail FROM Warehousing w INNER JOIN WarehousingDetail w1 ON w.WarehousingCode = w1.WarehousingCode WHERE w.Status = 0 AND w.WarehousingCode = @c AND w1.ItemCode = @i AND w1.RowID = @r',
        { c: [sql.VarChar(25), code], i: [sql.VarChar(15), s(o.ItemCode).trim()], r: [sql.Decimal(18, 0), Number(o.RowID)] }
      );
  }
  for (const { l, it, m, maDauThau, thau } of lines) {
    const d = await callSp(ctx, 'pro_Ins_WarehousingDetail', {
      RowID: Number(l.rowId) || 0,
      WarehousingCode: code,
      ItemCode: s(it.ItemCode).trim(),
      Active: s(it.Active).trim(),
      UnitOfMeasureCode: s(it.UnitOfMeasureCode).trim(),
      Quantity: m.quantity,
      UnitPrice: m.unitPrice,
      Amount: m.amount,
      Tax: m.tax,
      Scot: m.scot,
      TotalTax: m.totalTax,
      SalesPrice: m.salesPrice,
      Shipment: s(l.shipment).trim(),
      DateEnd: l.dateEnd,
      BHYTPrice: m.bhytPrice,
      UnitPriceNoVAT: m.unitPriceNoVat,
      PerSalesPrice: m.perSalesPrice,
      QtyOfMeasure: 1,
      QuantityInput: m.quantity,
      MaDauThau_PK: maDauThau,
      UnitPrice_Thau: thau,
      ChietKhau: m.chietKhau,
      TT_ChietKhau: m.ttChietKhau,
      isLK_DuocQG: false,
      DateBegin: s(l.dateBegin),
      SODKGP: s(l.sodkgp).toUpperCase(),
      isHD_DauVao: !!t.hdDauVao,
      VendorCode: t.vendorCode,
    });
    if (!(n(d.output?.RowIDOut) > 0)) throw new Error(' Lưu không thành công đơn nhập hàng! Vui lòng kiểm tra lại.');
  }
  const cnt = await q('SELECT COUNT(*) c FROM WarehousingDetail WHERE WarehousingCode = @c', { c: [sql.VarChar(25), code] });
  if (n(cnt[0]?.c) !== lines.length) throw new Error(`Ghi chi tiết phiếu nhập không đủ (${n(cnt[0]?.c)}/${lines.length}) — đã hủy giao dịch`);
  return { code, number: `${t.importDate.slice(0, 4)}${t.importDate.slice(5, 7)}${numberOrder}`, lines: lines.length, total: R(sum('totalTax'), 3) };
}

/** Cập nhật số lượng phiếu nhập vào kho (tạo lô) — Status 0 → 1. */
export async function nhapKhoCapNhat(ctx, t, { employeeCode }) {
  if (!CODE.test(s(t?.code))) throw new Error('Thiếu mã phiếu');
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const h = await q('SELECT ImportDate, RepositoryCode, Status, isLK_DuocQG, isHD_DauVao FROM Warehousing WHERE WarehousingCode = @c', { c: [sql.VarChar(25), t.code] });
  if (!h.length) throw new Error('Không thấy phiếu nhập');
  if (n(h[0].Status) === 1) throw new Error(' Phiếu đã cập nhật tồn kho! ');
  if (n(h[0].Status) !== 0) throw new Error(' Phiếu xuất chuyển kho, không được phép cập nhật!');
  const repo = s(h[0].RepositoryCode).trim();
  const dm = await nkDm(q, employeeCode);
  if (!dm.kho.some((k) => k.code === repo)) throw new Error('Nhân viên không được nhập vào kho này');
  const d = await q(
    `SELECT CONVERT(varchar(30), RowID) RowID, ItemCode, Quantity, DateEnd, SalesPrice, UnitPrice, BHYTPrice, Shipment, MaDauThau_PK, UnitPriceNoVAT, DateBegin, SODKGP
     FROM WarehousingDetail WHERE WarehousingCode = @c ORDER BY RowID`,
    { c: [sql.VarChar(25), t.code] }
  );
  if (!d.length) throw new Error('Phiếu nhập không có dòng thuốc');
  const imp = h[0].ImportDate instanceof Date ? h[0].ImportDate : new Date(h[0].ImportDate);
  for (const l of d) {
    await callSp(ctx, 'pro_Ins_InventoryGumshoe', {
      DateImport: iso(imp),
      MM: imp.getUTCMonth() + 1,
      YYYY: imp.getUTCFullYear(),
      ItemCode: s(l.ItemCode).trim(),
      AmountImport: n(l.Quantity),
      WarehousingCode: t.code,
      DateEnd: iso(l.DateEnd),
      SalesPrice: n(l.SalesPrice),
      UnitPrice: n(l.UnitPrice),
      Shipment: s(l.Shipment),
      RepositoryCode: repo,
      BHYTPrice: n(l.BHYTPrice),
      IDWarehousingDetail: Number(l.RowID),
      MaDauThau_PK: s(l.MaDauThau_PK),
      UnitPriceNoVat: n(l.UnitPriceNoVAT),
      DateBegin: s(l.DateBegin),
      isLK_DuocQG: !!h[0].isLK_DuocQG,
      SODKGP: s(l.SODKGP),
      isHD_DauVao: !!h[0].isHD_DauVao,
    });
  }
  const lots = await q('SELECT COUNT(*) c FROM InventoryGumshoe WHERE WarehousingCode = @c AND RepositoryCode = @k', { c: [sql.VarChar(25), t.code], k: [sql.VarChar(15), repo] });
  if (n(lots[0]?.c) !== d.length) throw new Error(' Cập nhật số lượng vào kho không thành công! Vui lòng kiểm tra lại.');
  await q('UPDATE Warehousing SET Status = @s WHERE WarehousingCode = @c', { s: [sql.Int, 1], c: [sql.VarChar(25), t.code] });
  return { ok: true, lots: d.length, message: ' Số lượng thuốc của phiếu nhập đã cập nhật vào tồn kho thành công!' };
}

/** Hủy phiếu nhập chưa cập nhật kho. */
export async function nhapKhoHuy(ctx, t, { employeeCode }) {
  if (!CODE.test(s(t?.code))) throw new Error('Thiếu mã phiếu');
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const q = (text, ps = {}) => ctx.query(text, ps);
  const h = await q('SELECT Status, RepositoryCode FROM Warehousing WHERE WarehousingCode = @c', { c: [sql.VarChar(25), t.code] });
  if (!h.length) throw new Error('Không thấy phiếu nhập');
  if (n(h[0].Status) === 1) throw new Error(' Phiếu nhập đã cập nhật vào kho, không được phép hủy!');
  if (n(h[0].Status) === 2) throw new Error(' Phiếu xuất chuyển kho, không được phép hủy!');
  const dm = await nkDm(q, employeeCode);
  if (!dm.kho.some((k) => k.code === s(h[0].RepositoryCode).trim())) throw new Error('Nhân viên không có quyền kho của phiếu này');
  const r = await callSp(ctx, 'pro_Del_WarehousingDetail', { WarehousingCode: t.code });
  if (n(r.output?.iresult) !== 1) throw new Error('Hủy không thành công');
  return { ok: true, message: ' Xóa thành công đơn hàng!' };
}
