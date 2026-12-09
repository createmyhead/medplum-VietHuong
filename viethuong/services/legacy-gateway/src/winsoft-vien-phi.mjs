/**
 * Viện phí ngoại trú trên DB WinSoft — frmVP_PhieuThuTien (thu tiền / hoàn trả phiếu thu).
 *
 * Đọc (SP WinSoft chỉ SELECT):
 *   proWaitingForPayMent (DS chờ thu), Fee_NoteBook (quyển sổ NoteType 1),
 *   proView_PatientWaitingForService / proView_PatientWaitingForItems (khoản chưa thu, đọc theo CHỈ SỐ cột như eClinicDAL),
 *   pro_CheckTotalBHYT, pro_CheckPatient_ThanhToanDot, p_Banks_View_ObjBankAccountForCode_Date.
 * Tính tiền: chép đúng ListService / ListMedical (isReset) / GetTotalServiceMedical (dưới mức 15% lương cơ sở → BHYT trả 100%)
 *   / SumAmountTotal của form — tính lại phía server trong giao dịch, không tin số tiền từ trình duyệt.
 * Ghi (thứ tự như butReceipt_Click): pro_Ins_BanksAccount → pro_Ins_BanksAccountDetail × DV → pro_Ins_BanksAccountDetail_Item × thuốc
 *   → MedicalRecord.Paid (SQL như eClinicDAL). Lỗi giữa chừng → rollback cả giao dịch (WinSoft tự hủy phiếu bằng pro_Del_BanksAccount).
 * Hoàn trả: pro_Del_BanksAccount (ResultMsg OK / DUYETTOA / INBV01 / NO).
 * Chưa hỗ trợ (báo dùng WinSoft): chương trình miễn giảm (Promotions_Code), thanh toán theo đợt, trừ tạm ứng, miễn giảm tay.
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';

const NO_LOCK = 'SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;';
const s = (v) => (v === undefined || v === null ? '' : String(v));
const n = (v) => Number(v) || 0;

/** Math.Round(x, d, MidpointRounding.AwayFromZero) */
export function roundAway(x, d = 0) {
  const f = 10 ** d;
  const v = Math.abs(x) * f;
  const r = Math.floor(v + 0.5 + 1e-9);
  return (Math.sign(x) * r) / f;
}
/** Math.Round(x, d) — mặc định .NET là ToEven (banker's) */
export function roundEven(x, d = 0) {
  const f = 10 ** d;
  const v = x * f;
  const fl = Math.floor(v);
  const diff = v - fl;
  let r;
  if (Math.abs(diff - 0.5) < 1e-9) r = fl % 2 === 0 ? fl : fl + 1;
  else r = Math.round(v);
  return r / f;
}

/** Bộ chạy truy vấn cho pool (đọc) — cùng giao diện với ctx của runWrite. */
export function poolQ(pool) {
  const mk = (params) => {
    const req = pool.request();
    for (const [k, [type, v]] of Object.entries(params)) req.input(k, type, v);
    return req;
  };
  return {
    query: async (text, params = {}) => (await mk(params).query(text)).recordset,
    queryRows: async (text, params = {}) => {
      const req = mk(params);
      req.arrayRowMode = true;
      return (await req.query(text)).recordset;
    },
  };
}

const ddmmyyyy = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

/** DS chờ thu (proWaitingForPayMent; ngày dd/MM/yyyy). */
export async function vpQueue(pool, { from, to }) {
  const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(s(d));
  if (!ok(from) || !ok(to)) return [];
  const r = await pool.request().input('DateFrom', sql.Char(10), ddmmyyyy(from)).input('DateTo', sql.Char(10), ddmmyyyy(to)).execute('proWaitingForPayMent');
  return (r.recordset || []).map((x) => ({
    patientReceiveId: Number(x.PatientReceiveID),
    patientCode: s(x.PatientCode).trim(),
    patientName: s(x.PatientName).trim(),
    gender: s(x.GenderName),
    birthYear: s(x.PatientBirthyear),
    objectName: s(x.ObjectName),
    createDate: x.CreateDate,
  }));
}

/** Quyển sổ thu phí (frmVP_ChonQuyenSo, NoteType 1, Hide 0). */
export async function vpNoteBooks(pool) {
  const r = await pool.request().query(`${NO_LOCK} SELECT RowID, Symbol, NoteBookName, FromNumber, ToNumber, WriteNumber FROM Fee_NoteBook WHERE Hide = 0 AND NoteType = 1 ORDER BY RowID`);
  return r.recordset.map((x) => ({ rowId: x.RowID, symbol: s(x.Symbol).trim(), name: s(x.NoteBookName).trim(), next: x.WriteNumber, to: x.ToNumber, full: x.WriteNumber > x.ToNumber }));
}

/** Phiếu thu của lượt (để xem / hoàn trả). */
export async function vpReceipts(pool, patientReceiveId) {
  if (!(Number(patientReceiveId) > 0)) return [];
  const r = await pool
    .request()
    .input('r', sql.Decimal(18, 0), Number(patientReceiveId))
    .query(`${NO_LOCK} SELECT BanksAccountCode, PostingDate, TotalAmount, TotalReal, BHYTPay, PatientPay, TotalSurcharge, Exemptions, Cancel, CashierCode, Serial, RowID_NoteBook, Invoice_NoteBook, ReasonCancel
      FROM BanksAccount WHERE ReferenceCode = @r ORDER BY PostingDate DESC`);
  return r.recordset.map((x) => ({
    banksAccountCode: s(x.BanksAccountCode),
    postingDate: x.PostingDate,
    totalAmount: n(x.TotalAmount),
    totalReal: n(x.TotalReal),
    bhytPay: n(x.BHYTPay),
    patientPay: n(x.PatientPay),
    surcharge: n(x.TotalSurcharge),
    exemptions: n(x.Exemptions),
    cancel: Number(x.Cancel) === 1,
    cashier: s(x.CashierCode).trim(),
    serial: x.Serial,
    invoice: x.Invoice_NoteBook,
    noteBookId: x.RowID_NoteBook,
    reasonCancel: s(x.ReasonCancel),
  }));
}

/** Dòng DV từ proView_PatientWaitingForService (chỉ số cột như SuggestedServiceReceiptDal.ListView). */
export function mapService(r, dongia, ttien) {
  const qty = Math.trunc(n(r[18]));
  const price = roundAway(n(r[5]), dongia);
  return {
    receiptId: n(r[0]),
    receiveId: n(r[1]),
    serviceCode: s(r[3]).trim(),
    serviceName: s(r[4]).trim(),
    servicePrice: price,
    disparityPrice: n(r[6]),
    objectCode: n(r[9]),
    serviceGroupCode: s(r[12]),
    serviceGroupName: s(r[13]),
    unitName: s(r[15]),
    serviceModuleCode: s(r[16]),
    salesOff: n(r[17]),
    quantity: qty,
    promDV: n(r[20]),
    promBHYT: n(r[21]),
    promPThu: n(r[22]),
    pk: n(r[23]),
    pkDisp: n(r[24]),
    rateBHYT: n(r[25]),
    patientPay: roundAway(n(r[27]), ttien),
    bhytPay: roundAway(n(r[28]), ttien),
    sytPay: roundAway(n(r[29]), ttien),
    amount: roundAway(qty * price, ttien),
    rateBHYT_DV: n(r[31]),
    departmentCodeOrder: s(r[32]),
    unitCode: s(r[33]),
    employeeCodeOrder: s(r[34]),
    employeeCodeDone: s(r[35]),
  };
}

/** Dòng thuốc từ proView_PatientWaitingForItems (như ListMedicalView, paid = 0). */
export function mapDrug(r, dongia, ttien) {
  const qty = n(r[2]);
  const unitPrice = roundAway(n(r[3]), dongia);
  const amount = roundAway(qty * unitPrice, ttien);
  const obj = n(r[12]);
  const rateDV = n(r[32]);
  const bhytPay = n(r[15]) === 1 && obj === 1 ? (amount * rateDV) / 100 : 0;
  return {
    medicalRecordCode: s(r[0]).trim(),
    itemCode: s(r[1]).trim(),
    quantity: qty,
    unitPrice,
    amount,
    itemName: s(r[5]).trim(),
    unitName: s(r[9]),
    patientReceiveId: n(r[10]),
    rowIdPrice: n(r[11]),
    objectCode: obj,
    objectName: s(r[13]),
    disparityPrice: obj === 1 ? n(r[14]) : 0,
    rowId: n(r[16]),
    medicinesType: n(r[17]),
    rowIdDetail: n(r[18]),
    salesOff: n(r[19]),
    promDV: n(r[20]),
    promBHYT: n(r[21]),
    promPThu: n(r[22]),
    pk: n(r[23]),
    pkDisp: n(r[24]),
    bhytPay,
    sytPay: 0,
    patientPay: amount - bhytPay,
    departmentCodeOrder: s(r[28]),
    unitCode: s(r[29]),
    employeeCodeOrder: s(r[30]),
    employeeCodeDoing: s(r[31]),
    rateBHYT_DV: rateDV,
  };
}

/**
 * Tính tiền như form (phiếu mới: isReset = true). Thay đổi tại chỗ các dòng; trả tổng như các ô của form.
 * c = { objectCode, tileBHYT, tileSYT, traiTuyen, capCuu, chuyenVien, sumBHYT, underPrice, ttien, mgDct }
 */
export function tinhPhieuThu(services, drugs, c) {
  const tile = c.tileBHYT + c.tileSYT;
  for (const it of services) {
    const raw = roundAway(it.quantity * it.servicePrice, c.ttien);
    if (c.objectCode === 1 && it.objectCode === 1) {
      it.amount = raw;
      const a = roundEven((((it.quantity * it.servicePrice * it.rateBHYT_DV) / 100) * c.tileBHYT) / 100, c.ttien);
      const b = tile !== 100 || c.tileSYT <= 0 ? roundEven((((it.quantity * it.servicePrice * it.rateBHYT_DV) / 100) * c.tileSYT) / 100, c.ttien) : it.amount - a;
      it.bhytPay = a;
      it.sytPay = b;
      it.patientPay = raw - a - b;
      it.pk = (it.patientPay * it.promBHYT) / 100;
      it.pkDisp = (it.disparityPrice * it.quantity * it.promPThu) / 100;
      if (c.mgDct) it.salesOff = it.patientPay;
    } else {
      it.patientPay = raw;
      it.pk = (it.patientPay * it.promDV) / 100;
      it.pkDisp = c.objectCode === 1 ? (it.disparityPrice * it.quantity * it.promPThu) / 100 : (roundAway(it.disparityPrice * it.quantity, c.ttien) * it.promPThu) / 100;
      it.bhytPay = 0;
      it.sytPay = 0;
      it.amount = raw;
    }
  }
  for (const it of drugs) {
    if (c.objectCode === 1 && it.objectCode === 1) {
      it.amount = roundAway(it.quantity * it.unitPrice, c.ttien);
      const a = roundAway((it.bhytPay * c.tileBHYT) / 100, c.ttien);
      const b = tile !== 100 || c.tileSYT <= 0 ? roundAway((it.bhytPay * c.tileSYT) / 100, c.ttien) : it.amount - a;
      it.bhytPay = a;
      it.sytPay = b;
      it.patientPay = it.amount - a - b;
      if (c.mgDct) it.salesOff = it.patientPay;
      it.pk = (it.patientPay * it.promBHYT) / 100;
      it.pkDisp = (it.disparityPrice * it.quantity * it.promPThu) / 100;
    } else {
      it.amount = roundAway(it.quantity * it.unitPrice, c.ttien);
      it.patientPay = it.amount;
      it.pk = (it.patientPay * it.promDV) / 100;
      it.pkDisp = c.objectCode === 1 ? (it.disparityPrice * it.quantity * it.promPThu) / 100 : (roundAway(it.disparityPrice * it.quantity, c.ttien) * it.promPThu) / 100;
      it.bhytPay = 0;
      it.sytPay = 0;
    }
  }
  // GetTotalServiceMedical: tổng chi BHYT dưới mức → BHYT trả 100% (đúng tuyến / cấp cứu / có giấy chuyển)
  const floor = c.objectCode === 1 && c.sumBHYT < c.underPrice && (c.traiTuyen === 0 || c.capCuu === 1 || c.chuyenVien === 1);
  if (floor) {
    for (const it of services)
      if (it.objectCode === 1) {
        it.bhytPay = it.quantity * it.servicePrice;
        it.patientPay = 0;
        it.salesOff = 0;
        it.sytPay = 0;
        it.pk = 0;
      }
    for (const it of drugs)
      if (it.objectCode === 1) {
        it.bhytPay = roundAway((it.amount * it.rateBHYT_DV) / 100, c.ttien);
        it.salesOff = 0;
        it.sytPay = 0;
        it.pk = 0;
        it.patientPay = it.amount - it.bhytPay - it.sytPay;
      }
  }
  return tongPhieu(services.filter((x) => x.check !== false), drugs.filter((x) => x.check !== false));
}

/** SumAmountTotal — các ô tổng của form (đã làm tròn N2 / N0 như hiển thị). */
export function tongPhieu(svc, drugs) {
  let tongDv = 0, phuThu = 0, bhytChiPhi = 0, bnCungChiTraDv = 0, thuPhiDv = 0, bhytTraDv = 0, mienGiam = 0, sytDv = 0, uuDai = 0;
  let bhytTraThuoc = 0, sytThuoc = 0, bnCungChiTraThuoc = 0, chiPhiThuocBhyt = 0, thuPhiThuoc = 0;
  for (const it of svc) {
    phuThu += it.disparityPrice * it.quantity;
    tongDv += it.servicePrice * it.quantity;
    if (it.objectCode === 1) {
      bhytChiPhi += it.quantity * it.servicePrice;
      bnCungChiTraDv += it.amount - it.bhytPay - it.sytPay;
    } else thuPhiDv += it.quantity * it.servicePrice;
    bhytTraDv += it.bhytPay;
    mienGiam += it.salesOff;
    sytDv += it.sytPay;
    uuDai += it.pk + it.pkDisp;
  }
  for (const it of drugs) {
    if (it.objectCode !== 5 && it.objectCode === 1) {
      bhytTraThuoc += it.bhytPay;
      sytThuoc += it.sytPay;
      bnCungChiTraThuoc += it.patientPay;
      chiPhiThuocBhyt += it.quantity * it.unitPrice;
    } else if (it.objectCode !== 5) thuPhiThuoc += it.patientPay;
    mienGiam += it.salesOff;
    phuThu += it.disparityPrice * it.quantity;
    uuDai += it.pk + it.pkDisp;
  }
  const r2 = (x) => roundAway(x, 2);
  const t = {
    totalAmount: r2(tongDv + bhytTraThuoc + thuPhiThuoc + bnCungChiTraThuoc + phuThu),
    totalBHYT: r2(bhytChiPhi + chiPhiThuocBhyt),
    thuPhi: r2(thuPhiDv + thuPhiThuoc),
    bhytPay: r2(bhytTraDv + bhytTraThuoc),
    sytPay: r2(sytDv + sytThuoc),
    bhytPatientPay: r2(bnCungChiTraDv + bnCungChiTraThuoc),
    surcharge: r2(phuThu),
    exemptions: mienGiam,
    promotions: r2(uuDai),
    advance: 0,
  };
  t.totalReal = roundAway(t.bhytPatientPay + t.thuPhi + t.surcharge - t.exemptions - t.advance - t.promotions, 0);
  return t;
}

/** Nạp toàn bộ dữ liệu tính tiền của 1 lượt (q = poolQ(pool) hoặc ctx của runWrite). */
export async function vpLoad(q, { patientReceiveId, now = new Date() }) {
  const rid = Number(patientReceiveId);
  if (!(rid > 0)) throw new Error('Thiếu lượt tiếp nhận');
  const R = { r: [sql.Decimal(18, 0), rid] };
  const recv = (await q.query('SELECT TOP 1 PatientReceiveID, PatientCode, ObjectCode, PatientType, Promotions_Code FROM PatientReceive WHERE PatientReceiveID = @r', R))[0];
  if (!recv) throw new Error('Không thấy lượt tiếp nhận');
  const patientCode = s(recv.PatientCode).trim();
  const objectCode = n(recv.ObjectCode);
  const P = { ...R, p: [sql.VarChar(15), patientCode] };
  const pr = await q.query('SELECT RowID, [Values] v, Description d FROM SystemParameter WHERE RowID IN (222, 223, 534, 540)');
  const par = (id) => pr.find((x) => x.RowID === id) || {};
  const lam = (id) => (n(par(id).v) === 1 ? Math.trunc(n(par(id).d)) : 0);
  const dongia = lam(222);
  const ttien = lam(223);
  const underPrice = n((await q.query('SELECT TOP 1 BHYTUnderPrice FROM BHYTParameters WHERE RowID IN (1) ORDER BY RowID'))[0]?.BHYTUnderPrice);
  let bh = { Rate: 0, Rate_SYT: 0, TraiTuyen: 0, CapCuu: 0, ReferralPaper: 0 };
  if (objectCode === 1) {
    const b = await q.query(
      `SELECT TOP 1 a.Rate, a.Rate_SYT, a.TraiTuyen, a.CapCuu, a.ReferralPaper FROM BHYT a INNER JOIN KCBBD b ON a.KCBBDCodeFull = (b.ProvincialIDBHYT + '-' + b.KCBBDCode)
       WHERE a.PatientReceiveID = @r AND a.PatientCode = @p`,
      P
    );
    if (b[0]) bh = b[0];
  }
  const dot = n((await q.query('DECLARE @x int; EXEC pro_CheckPatient_ThanhToanDot @PatientReceiveID = @r, @isResult = @x OUTPUT; SELECT @x AS v', R))[0]?.v);
  const today = vnWallClock(now).toISOString().slice(0, 10);
  const paidRows = await q.query(
    'EXEC p_Banks_View_ObjBankAccountForCode_Date @PatientCode = @p, @PostingDate = @d, @ReferenceCode = @r, @TotalBHYTPay = @u, @isThanhToanDot = @dot',
    { ...P, d: [sql.Date, today], u: [sql.Decimal(18, 0), underPrice], dot: [sql.Bit, dot > 0] }
  );
  const paid = paidRows[0] || null;
  const sumBHYT = (await q.query('EXEC pro_CheckTotalBHYT @dPatientReceiveID = @r, @ThanhToan_TongChiPhi = 0', R)).reduce((a, x) => a + n(x.TotalBHYT), 0);
  // BanksAccountCode_Repaid như ListService / ListMedical (phiếu trước đó cùng ngày dưới mức BHYT)
  let rpSvc = paid && n(paid.TotalBHYTPay) < underPrice && n(paid.TotalBHYTPay) > 0 ? s(paid.BanksAccountCode) : '';
  if (rpSvc && sumBHYT < underPrice && objectCode === 1) rpSvc = '';
  else if (rpSvc && paid && n(paid.TotalBHYTPay) >= underPrice && objectCode === 1) rpSvc = '';
  let rpDrug = paid && n(paid.TotalBHYTPay) < underPrice && n(paid.TotalBHYTPay) > 0 && objectCode === 1 ? s(paid.BanksAccountCode) : '';
  if (rpDrug && sumBHYT < underPrice && objectCode === 1) rpDrug = '';
  const promo = s(recv.Promotions_Code).trim();
  const view = (sp, rp) =>
    q.queryRows(
      `EXEC ${sp} @PatientReceiveID = @r, @PatientCode = @p, @Paid = 0, @BanksAccountCode = '', @Promotions_Code = @pc, @BanksAccountCode_Repaid = @rp, @ThanhToan_TongChiPhi = 0`,
      { ...P, pc: [sql.VarChar(20), promo], rp: [sql.VarChar(25), rp] }
    );
  const services = (await view('proView_PatientWaitingForService', rpSvc)).map((r) => mapService(r, dongia, ttien));
  const drugs = (await view('proView_PatientWaitingForItems', rpDrug)).map((r) => mapDrug(r, dongia, ttien));
  return {
    patientReceiveId: rid,
    patientCode,
    objectCode,
    patientType: n(recv.PatientType),
    promotionsCode: promo,
    thanhToanDot: dot,
    kiemTraTruocLuu: n(par(534).v) === 1,
    c: {
      objectCode,
      tileBHYT: n(bh.Rate),
      tileSYT: n(bh.Rate_SYT),
      traiTuyen: n(bh.TraiTuyen),
      capCuu: n(bh.CapCuu),
      chuyenVien: n(bh.ReferralPaper),
      sumBHYT,
      underPrice,
      ttien,
      mgDct: n(par(540).v) === 1,
    },
    services,
    drugs,
  };
}

/** Xem trước phiếu thu (đọc). sel: { services?: receiptId[], items?: rowIdDetail[] } — bỏ trống = chọn hết như form. */
export async function vpPreview(q, { patientReceiveId, services: selS, items: selI }, now) {
  const d = await vpLoad(q, { patientReceiveId, now });
  applySelection(d, selS, selI);
  const totals = tinhPhieuThu(d.services, d.drugs, d.c);
  return {
    patientReceiveId: d.patientReceiveId,
    patientCode: d.patientCode,
    objectCode: d.objectCode,
    tileBHYT: d.c.tileBHYT + d.c.tileSYT,
    duoiMuc: d.c.objectCode === 1 && d.c.sumBHYT < d.c.underPrice,
    unsupported: unsupported(d),
    services: d.services,
    drugs: d.drugs,
    totals,
  };
}

function applySelection(d, selS, selI) {
  if (Array.isArray(selS)) {
    const set = new Set(selS.map(Number));
    for (const x of d.services) x.check = set.has(x.receiptId);
  }
  if (Array.isArray(selI)) {
    const set = new Set(selI.map(Number));
    for (const x of d.drugs) x.check = set.has(x.rowIdDetail);
  }
}

function unsupported(d) {
  if (d.promotionsCode) return 'Lượt có chương trình miễn giảm — thu trên WinSoft';
  if (d.thanhToanDot > 0) return 'Bệnh nhân thanh toán theo đợt — thu trên WinSoft';
  return '';
}

export function validateThu(t) {
  const errs = [];
  if (!(Number(t?.patientReceiveId) > 0)) errs.push('Thiếu lượt tiếp nhận');
  if (!(Number.isInteger(Number(t?.noteBookId)) && Number(t?.noteBookId) > 0)) errs.push('Chưa chọn quyển sổ thu phí');
  if (t?.expectedTotalReal === undefined || !Number.isFinite(Number(t.expectedTotalReal))) errs.push('Thiếu số tiền thực thu để đối chiếu');
  for (const k of ['services', 'items']) if (t?.[k] !== undefined && (!Array.isArray(t[k]) || t[k].length > 300 || t[k].some((x) => !(Number(x) > 0)))) errs.push(`Danh sách ${k} không hợp lệ`);
  if (s(t?.description).length > 300) errs.push('Ghi chú tối đa 300 ký tự');
  if (t?.shiftWork !== undefined && !/^[A-Z]{2}$/.test(s(t.shiftWork))) errs.push('Ca làm việc không hợp lệ');
  return errs;
}

/** Mã phiếu thu như form: yyyyMMddHHmmssfff + số ngẫu nhiên 1000–9999 (giờ VN). */
export function newBanksAccountCode(wall, rnd = Math.random) {
  const p = (x, l = 2) => String(x).padStart(l, '0');
  return `${wall.getUTCFullYear()}${p(wall.getUTCMonth() + 1)}${p(wall.getUTCDate())}${p(wall.getUTCHours())}${p(wall.getUTCMinutes())}${p(wall.getUTCSeconds())}${p(wall.getUTCMilliseconds(), 3)}${1000 + Math.floor(rnd() * 9000)}`;
}

/** Thu tiền (ctx từ runWrite). */
export async function thuTien(ctx, t, { employeeCode, now = new Date() }) {
  const errs = validateThu(t);
  if (errs.length) throw new Error(errs.join('; '));
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const d = await vpLoad(ctx, { patientReceiveId: t.patientReceiveId, now });
  const u = unsupported(d);
  if (u) throw new Error(u);
  applySelection(d, t.services, t.items);
  const totals = tinhPhieuThu(d.services, d.drugs, d.c);
  const svc = d.services.filter((x) => x.check !== false);
  const drugs = d.drugs.filter((x) => x.check !== false);
  if (!svc.length && !drugs.length) throw new Error(' Không có khoản thu cần thu tiền!');
  if (Math.abs(totals.totalReal - Number(t.expectedTotalReal)) > 0.5) throw new Error(`Số tiền đã thay đổi (thực thu ${totals.totalReal.toLocaleString('vi-VN')}). Tải lại phiếu trước khi thu.`);

  const nb = (await ctx.query('SELECT TOP 1 RowID, WriteNumber, ToNumber FROM Fee_NoteBook WHERE RowID = @n AND Hide = 0 AND NoteType = 1', { n: [sql.Int, Number(t.noteBookId)] }))[0];
  if (!nb || !(n(nb.WriteNumber) <= n(nb.ToNumber))) throw new Error('Số hoá đơn dịch vụ không không hợp lệ, hoặc số hoá đơn dịch vụ của quyển sổ đã hết.');

  const code = newBanksAccountCode(vnWallClock(now));
  await callSp(ctx, 'pro_Ins_BanksAccount', {
    BanksAccountCode: code,
    ReferenceCode: d.patientReceiveId,
    BHYTPay: totals.bhytPay,
    PatientPay: totals.thuPhi,
    Exemptions: totals.exemptions,
    TotalAmount: totals.totalAmount,
    Description: s(t.description),
    EmployeeCode: employeeCode,
    PatientCode: d.patientCode,
    Cancel: 0,
    PatientType: d.patientType,
    ObjectCode: d.objectCode,
    TotalReal: totals.totalReal,
    RateExemptions: 0,
    RateSurcharge: 0,
    TotalSurcharge: totals.surcharge,
    IntroCode: '-1',
    Serial: 0,
    CashierCode: employeeCode,
    ShiftWork: s(t.shiftWork) || 'AM',
    TotalBHYTPay: totals.totalBHYT,
    TotalPatientPay: totals.advance,
    TotalSYTPay: totals.sytPay,
    TotalPromotions: totals.promotions,
    RowID_NoteBook: Number(nb.RowID),
    Invoice_NoteBook: n(nb.WriteNumber),
    RowID_HinhThucTT: 0,
  });
  const C = { c: [sql.VarChar(25), code] };
  if (!(await ctx.query('SELECT 1 x FROM BanksAccount WHERE BanksAccountCode = @c', C)).length) throw new Error('Ghi sổ không thành công');
  let stt = 1;
  for (const it of svc) {
    await callSp(ctx, 'pro_Ins_BanksAccountDetail', {
      BanksAccountCode: code,
      EmployeeCode: employeeCode,
      ReceiptID: it.receiptId,
      STT: stt++,
      Type: d.patientType,
      BHYTPay: it.bhytPay,
      PatientPay: it.patientPay,
      ServicePriceSalesOff: it.salesOff,
      Quantity: it.quantity,
      SYTPay: it.sytPay,
      Promotions_DV_Rate: it.promDV,
      Promotions_BHYT_Rate: it.promBHYT,
      Promotions_PThu_Rate: it.promPThu,
      PKPromotions_Amount: it.pk,
      PKPromotions_Amount_Disparity: it.pkDisp,
      ReferenceCode: d.patientReceiveId,
      isThanhToanDot: false,
      PatientReceiveID: it.receiveId,
      RateBHYT: it.rateBHYT,
      RateBHYT_DV: it.rateBHYT_DV,
      DepartmentCodeOrder: it.departmentCodeOrder,
      UnitOfMeasureCode: it.unitCode,
      EmployeeCodeOrder: it.employeeCodeOrder,
      EmployeeCodeDone: it.employeeCodeDone,
    });
  }
  stt = 1;
  let medicalRecordCode = '';
  for (const it of drugs) {
    medicalRecordCode = it.medicalRecordCode;
    await callSp(ctx, 'pro_Ins_BanksAccountDetail_Item', {
      BanksAccountCode: code,
      ServiceCode: it.itemCode,
      ServicePrice: it.unitPrice,
      DisparityPrice: it.disparityPrice,
      STT: stt++,
      ObjectCode: it.objectCode,
      EmployeeCode: employeeCode,
      RowIDPrice: it.rowIdPrice,
      ReceiptID: it.rowIdDetail,
      Type: d.patientType,
      Quantity: it.quantity,
      RowIDDetail: it.rowIdDetail,
      MedicinesType: it.medicinesType,
      MedicalRecordCode: it.medicalRecordCode,
      RowIDMedicines: it.rowId,
      BHYTPay: it.bhytPay,
      PatientPay: it.patientPay,
      ServicePriceSalesOff: it.salesOff,
      SYTPay: it.sytPay,
      Promotions_DV_Rate: it.promDV,
      Promotions_BHYT_Rate: it.promBHYT,
      Promotions_PThu_Rate: it.promPThu,
      PKPromotions_Amount: it.pk,
      PKPromotions_Amount_Disparity: it.pkDisp,
      PatientReceiveID: it.patientReceiveId,
      RateBHYT: it.objectCode === 1 ? 100 : 0,
      RateBHYT_DV: it.objectCode === 1 ? it.rateBHYT_DV || 100 : 0,
      DepartmentCodeOrder: it.departmentCodeOrder,
      UnitOfMeasureCode: it.unitCode,
      EmployeeCodeOrder: it.employeeCodeOrder,
      EmployeeCodeDoing: it.employeeCodeDoing,
    });
  }
  const cnt = n((await ctx.query('SELECT COUNT(*) k FROM BanksAccountDetail WHERE BanksAccountCode = @c', C))[0]?.k);
  if (cnt !== svc.length + drugs.length) throw new Error(`Chi tiết phiếu thu lưu không đủ (${cnt}/${svc.length + drugs.length}) — đã hoàn tác`);
  if (medicalRecordCode)
    await ctx.query('UPDATE MedicalRecord SET Paid = @Paid, BanksAccountCode = @BanksAccountCode WHERE MedicalRecordCode = @MedicalRecordCode', {
      Paid: [sql.Int, 1],
      BanksAccountCode: [sql.VarChar(25), code],
      MedicalRecordCode: [sql.VarChar(25), medicalRecordCode],
    });
  return { banksAccountCode: code, invoice: n(nb.WriteNumber), noteBookId: Number(nb.RowID), totals, services: svc.length, drugs: drugs.length, logRef: `${d.patientCode}/${code}` };
}

/** Hoàn trả phiếu thu: chỉ phiếu trong ngày, do chính thu ngân đó lập (các trường hợp khác cần quyền quản trị trên WinSoft). */
export async function huyThu(ctx, t, { employeeCode }) {
  const code = s(t?.banksAccountCode);
  if (!/^\d{18,25}$/.test(code)) throw new Error('Mã phiếu thu không hợp lệ');
  const reason = s(t?.reason).trim();
  if (!reason || reason.length > 250) throw new Error('Nhập lý do hoàn trả (tối đa 250 ký tự)');
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft của cơ sở này');
  const b = (await ctx.query('SELECT TOP 1 BanksAccountCode, PatientCode, ReferenceCode, CashierCode, Cancel, CASE WHEN CONVERT(date, PostingDate) = CONVERT(date, GETDATE()) THEN 1 ELSE 0 END AS homNay FROM BanksAccount WHERE BanksAccountCode = @c', { c: [sql.VarChar(25), code] }))[0];
  if (!b) throw new Error('Không thấy phiếu thu');
  if (Number(b.Cancel) === 1) throw new Error(' Phiếu thu đã được hoàn trả!');
  if (Number(b.homNay) !== 1 || s(b.CashierCode).trim() !== employeeCode) throw new Error('Tài khoản người dùng chưa được phân quyền hoàn trả. \r\n Liên hệ quản trị để được phân quyền.');
  const r = await callSp(ctx, 'pro_Del_BanksAccount', {
    BanksAccountCode: code,
    PatientCode: s(b.PatientCode).trim(),
    PatientReceiveID: Number(b.ReferenceCode),
    ShiftWork: s(t.shiftWork) || 'AM',
    EmployeeCodeCancel: employeeCode,
    ReasonCancel: reason,
  });
  const msg = s(r?.output?.ResultMsg).trim();
  if (msg === 'DUYETTOA') throw new Error('Phiếu thu có toa thuốc đã cấp phát không được phép hoàn trả.');
  if (msg === 'INBV01') throw new Error('Bệnh nhân đã in BV01, hủy in BV01 trước khi hoàn phiếu thu!');
  if (msg !== 'OK') throw new Error('Phiếu thu đã hoàn trả trước đó hoặc chưa phát sinh chi phí thu.');
  return { banksAccountCode: code, cancelled: true, logRef: `${s(b.PatientCode).trim()}/${code}` };
}
