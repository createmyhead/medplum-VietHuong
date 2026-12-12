/**
 * BHYT | Kiểm, duyệt mẫu BV01 trên DB WinSoft — frmConfirmReportBV01_GDBH_130 (ribbon Giám Định BHYT › Kiểm duyệt).
 *
 *  DS: chờ duyệt = PatientReceive ConfirmBV01 0, đối tượng BHYT (TableWaitingForDateBV01);
 *      đã duyệt / đã gửi GĐ = p_ReportBHYT_View_WaitingForDateBV01_Duyet (@SendFile 0 → ≠2, 2).
 *  Dựng hồ sơ như form khi bấm đúp 1 dòng chờ:
 *    hành chính  PatientReceive (ListPatientReceive) · thẻ BHYT (ListBHYTForPatientReceiveId)
 *    khám        p_MedicalRecord_View_ForReceiveID_SortCongKham_ASC (+ chẩn đoán kèm MedicalRecordDiagnosisEnclosed,
 *                sinh hiệu SurviveSign của phiếu khám đầu, hẹn tái khám PatientAppointment)
 *    DV / thuốc  proView_PatientWaitingForService_BV01_QD130 · proView_PatientWaitingForItems_BV01_QD130
 *    XML4 / XML5 proView_ResultCanLamSang · proView_DienBienLamSang
 *  Tiền: như ListService / ListMedical của form (làm tròn đơn giá tham số 222, thành tiền 223; dưới mức
 *        BHYTUnderPrice + đúng tuyến/cấp cứu/chuyển viện → BHYT trả 100%). Đã đối chiếu 468/468 dòng BV01 thật.
 *
 *  Lưu (chỉ SP WinSoft, một giao dịch, thứ tự như butReceipt_Click):
 *    proIUReportBHYT → proDel_ReportBHYTDetail_Follow_Repository → proDel_ReportBHYTDetail →
 *    mỗi DV: proIUReportBHYTDetail (+ KQ CLS pro_Ins_ReportBHYTDetail_KetQuaCLS, không có KQ → diễn biến
 *    pro_Ins_ReportBHYTDetail_DienBienLamSang) → mỗi thuốc: proIUReportBHYTDetail →
 *    proUpdReportBHYT_Total (tham số 514) → p_bhyt_Upd_ReportBHYT_CCHN_CD →
 *    câu WinSoft UpdPatientReceiveConfirmBV01ForReportID → p_ReportBHYT_Upd_SendFile_ReportID(1).
 *    Không làm (tham số cơ sở đang tắt): trừ tồn kho BHYT (229), thêm DVKT từ BV01 (528), cập nhật ngày/BS TH (68/368…).
 *  Hủy duyệt: mỗi DV proBV01_Del_SuggestedServiceReceipt → proUpd_ReportBHYT. Hồ sơ đã gửi GĐ (SendFile 2) chỉ
 *    người trong tham số 525 được hủy (như form).
 */
import sql from 'mssql';
import { callSp } from './winsoft-write.mjs';
import { vnWallClock } from './winsoft-tiep-don.mjs';

const YMD = /^\d{4}-\d{2}-\d{2}$/;
const DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const ID = /^\d{1,18}$/;
const RID = /^\d{14,20}$/;
const s = (v) => (v === undefined || v === null ? '' : String(v));
const t = (v) => s(v).trim();
const n = (v) => Number(v) || 0;
const iso = (d) => (d instanceof Date && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 16) : '');
const toDb = (v) => new Date(`${v}:00Z`);
const dmy = (d) => (d instanceof Date ? `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}` : '');
/** Math.Round(x, d, MidpointRounding.AwayFromZero) */
export const round = (x, d) => {
  const f = 10 ** d;
  return (Math.sign(x) * Math.round(Math.abs(x) * f + 1e-7)) / f;
};

/** Mặc định ngày 1990 của WinSoft = chưa có. */
const realDate = (d) => d instanceof Date && d.getUTCFullYear() > 1990;

/** IN (@k0,@k1…) có tham số (không dùng string_split: DB WinSoft có thể ở mức tương thích cũ). */
function inList(key, arr, type) {
  const params = Object.fromEntries(arr.map((v, i) => [`${key}${i}`, [type, v]]));
  return { list: arr.map((_, i) => `@${key}${i}`).join(',') || 'NULL', params };
}

/** Chạy SP xem / SELECT qua request factory (pool hoặc giao dịch ghi). */
function runner(newReq) {
  const bind = (req, inputs) => {
    for (const [k, [type, v]] of Object.entries(inputs)) req.input(k, type, v);
    return req;
  };
  return {
    sp: async (name, inputs = {}) => (await bind(newReq(), inputs).execute(name)).recordset || [],
    spRows: async (name, inputs = {}) => {
      const req = bind(newReq(), inputs);
      req.arrayRowMode = true;
      return (await req.execute(name)).recordset || [];
    },
    q: async (text, inputs = {}) => (await bind(newReq(), inputs).query(text)).recordset || [],
  };
}
export const poolRunner = (pool) => runner(() => pool.request());
export const txRunner = (ctx) => runner(() => ctx.request());

async function params(r) {
  const rows = await r.q('SELECT RowID, [Values] v, Description d FROM SystemParameter WHERE RowID IN (59, 222, 223, 230, 514, 525, 529, 816)');
  const p = Object.fromEntries(rows.map((x) => [n(x.RowID), x]));
  const on = (id) => n(p[id]?.v) === 1;
  const bh = (await r.q('SELECT TOP 1 BHYTUnderPrice, BHYTOnPrice FROM BHYTParameters WHERE RowID = 1'))[0] || {};
  const clinic = (await r.q('SELECT TOP 1 EmployeeCode_TTDV, WorkingTimeLineFrom01, WorkingTimeLineTo01, WorkingTimeLineFrom02, WorkingTimeLineTo02 FROM ClinicInformation'))[0] || {};
  return {
    giaLamTron: on(222) ? n(p[222].d) : 0,
    giaTheoThau: on(230),
    thuocSauKqCls: on(816),
    tienLamTron: on(223) ? n(p[223].d) : 0,
    coKqMoiLuu: on(59),
    capNhatTongTien: on(514),
    nguoiHuyDaGui: on(525) ? t(p[525].d).split(',').map((x) => x.trim()).filter(Boolean) : [],
    loaiHsMacDinh: on(529) ? n(p[529].d) : 0,
    under: n(bh.BHYTUnderPrice),
    ttdv: t(clinic.EmployeeCode_TTDV),
    ca: [clinic.WorkingTimeLineFrom01, clinic.WorkingTimeLineTo01, clinic.WorkingTimeLineFrom02, clinic.WorkingTimeLineTo02].map((x) => t(x)),
  };
}

/** Danh sách: phase cho | duyet | gui. */
export async function bv01Queue(r, { from, to, phase = 'cho' }) {
  if (!YMD.test(s(from)) || !YMD.test(s(to))) return [];
  let rows;
  if (phase === 'cho') {
    // TableWaitingForDateBV01 (DAL WinSoft) — chờ duyệt: ConfirmBV01 = 0, đối tượng BHYT
    rows = await r.q(
      `select a.PatientCode,b.PatientName,(case when b.PatientGender=0 then N'Nữ' when b.PatientGender=1 then N'Nam' else N'Khác' end) as GenderName
        ,b.PatientBirthyear,c.ObjectName,convert(date,a.CreateDate,103) CreateDate,a.PatientReceiveID,a.ReferenceCode,'' as ReportID,0 as SendFile
        from PatientReceive a left join Patients b on a.PatientCode=b.PatientCode left join Object c on a.ObjectCode=c.ObjectCode
        where CONVERT(date,a.CreateDate,103) >= @f and CONVERT(date,a.CreateDate,103) <= @t and a.ConfirmBV01 = 0 and a.ObjectCode = 1
        order by CONVERT(date,a.CreateDate,103) desc`,
      { f: [sql.Date, from], t: [sql.Date, to] }
    );
  } else {
    rows = await r.sp('p_ReportBHYT_View_WaitingForDateBV01_Duyet', {
      FromDate: [sql.Date, from],
      ToDate: [sql.Date, to],
      SendFile: [sql.SmallInt, phase === 'gui' ? 2 : 0],
    });
  }
  return rows.map((x) => ({
    patientReceiveId: s(x.PatientReceiveID),
    patientCode: t(x.PatientCode),
    patientName: t(x.PatientName),
    gender: s(x.GenderName),
    birthYear: n(x.PatientBirthyear),
    objectName: t(x.ObjectName),
    date: x.CreateDate instanceof Date ? x.CreateDate.toISOString().slice(0, 10) : '',
    referenceCode: t(x.ReferenceCode),
    reportId: t(x.ReportID),
    sendFile: n(x.SendFile),
    maLk: t(x.MA_LK),
    phongKham: t(x.Ten_PK),
    khoa: t(x.TenKhoa),
    checkIn: !!x.isCheckIn,
  }));
}

/** RichEditControl.Text của WinSoft cho RTF (MO_TA / KET_LUAN XML4). Chuỗi không phải RTF giữ nguyên. */
export function rtfText(rtf) {
  const src = s(rtf);
  if (!/^\s*\{\\rtf/.test(src)) return src;
  let out = '';
  const stack = [];
  let skip = 0; // độ sâu nhóm bị bỏ (fonttbl, colortbl, \*…)
  let uc = 1;
  let pending = 0; // ký tự thay thế sau \uN còn phải bỏ
  let inList = false; // {\listtext …}: ký hiệu đầu dòng — RichEditControl.Text giữ '-' liền chữ, bỏ \tab
  let i = 0;
  const DEST = new Set(['fonttbl', 'colortbl', 'stylesheet', 'info', 'pict', 'header', 'footer', 'listtable', 'listoverridetable', 'rsidtbl', 'generator', 'themedata', 'colorschememapping', 'latentstyles', 'datastore', 'xmlnstbl', 'mmathPr']);
  const emit = (ch) => {
    if (skip) return;
    if (pending > 0) {
      pending--;
      return;
    }
    out += ch;
  };
  while (i < src.length) {
    const c = src[i];
    if (c === '{') {
      stack.push({ skip, uc, inList });
      if (skip) skip++;
      i++;
    } else if (c === '}') {
      const st = stack.pop() || { skip: 0, uc: 1, inList: false };
      skip = st.skip;
      uc = st.uc;
      inList = st.inList;
      pending = 0;
      i++;
    } else if (c === '\\') {
      const nx = src[i + 1];
      if (nx === '\\' || nx === '{' || nx === '}') {
        emit(nx);
        i += 2;
      } else if (nx === '*') {
        if (!skip) skip = 1;
        i += 2;
      } else if (nx === "'") {
        emit(Buffer.from([parseInt(src.slice(i + 2, i + 4), 16)]).toString('latin1'));
        i += 4;
      } else if (nx === '~') {
        emit(' ');
        i += 2;
      } else if (nx === '\n' || nx === '\r') {
        emit('\r\n');
        i += 2;
      } else {
        const m = /^\\([a-zA-Z]+)(-?\d+)? ?/.exec(src.slice(i, i + 40));
        if (!m) {
          i += 2;
          continue;
        }
        const [all, word, arg] = m;
        i += all.length;
        if (DEST.has(word)) {
          if (!skip) skip = 1;
        } else if (word === 'uc') uc = n(arg);
        else if (word === 'u') {
          let code = Number(arg);
          if (code < 0) code += 65536;
          if (!skip) {
            out += String.fromCharCode(code);
            pending = uc;
          }
        } else if (word === 'listtext' || word === 'pntext') inList = true;
        else if (word === 'par' || word === 'line' || word === 'row') emit('\r\n');
        else if (word === 'tab' || word === 'cell') {
          if (!inList) emit('\t');
        }
      }
    } else if (c === '\r' || c === '\n') i++;
    else {
      emit(c);
      i++;
    }
  }
  // .Text của DevExpress không có dấu xuống dòng của đoạn cuối (\par cuối)
  return out.endsWith('\r\n') ? out.slice(0, -2) : out;
}

/** Liều dùng XML (Lieu_Dung_XML) như form. */
export function lieuDung(it) {
  let txt = '';
  let total = 0;
  const isNum = (v) => /^\s*-?\d+([.,]\d+)?\s*$/.test(s(v));
  for (const [label, v] of [['Sáng', it.morning], ['trưa', it.noon], ['chiều', it.afternoon], ['tối', it.evening]]) {
    if (s(v)) {
      txt += `${label}: ${v} ${it.unit}, `;
      if (isNum(v)) total += Number(s(v).replace(',', '.'));
    }
  }
  if (total > 0) txt = `${txt.trimEnd().replace(/,+$/, '')} [${total} ${it.unit}/ ngày]`;
  return txt || it.instruction;
}

/**
 * Dựng hồ sơ BV01 chờ duyệt (như form) — đọc. dateOut 'yyyy-MM-ddTHH:mm' (mặc định: ngày ra của lượt, không có → giờ hiện tại).
 */
export async function bv01Build(r, { patientReceiveId, dateOut }) {
  if (!ID.test(s(patientReceiveId))) throw new Error('Thiếu lượt khám');
  const id = s(patientReceiveId);
  const p = await params(r);
  const pr = (
    await r.q(
      `select a.PatientReceiveID,a.PatientCode,Reason,a.CreateDate,a.Status,a.DepartmentCode,a.ObjectCode,a.PatientType,a.ReferenceCode,a.EThnicID,a.CareerCode,a.NationalityID,
        a.ProvincialCode,a.DistrictCode,a.WardCode,a.[Address],a.OutDate,a.ConfirmBV01,a.TNTTID,a.MA_DOITUONG_KCB,a.MA_LOAI_KCB,a.ShiftWork,a.isSendGD_CheckIn,a.isCheck_TT,a.MA_LK,
        b.PatientName,b.PatientGender,b.PatientBirthyear
        from PatientReceive a inner join Patients b on a.PatientCode=b.PatientCode where a.PatientReceiveID = @id`,
      { id: [sql.Numeric(18, 0), id] }
    )
  )[0];
  if (!pr) throw new Error('Không tìm thấy lượt khám');
  const code = t(pr.PatientCode);
  const the = (
    await r.q(
      `select a.Serial,a.KCBBDCode,a.StartDate,a.EndDate,a.TraiTuyen,a.Serial01,a.Serial02,a.ReferralPaper,a.KCBBDCodeFull,a.CapCuu,a.Rate_SYT,a.Benefit_Code,a.Rate,
        a.MAKV,a.NgayMienCungCT,a.Ngay_BD_Du5Nam,b.KCBBDName
        from BHYT a inner join KCBBD b on a.KCBBDCodeFull=(b.ProvincialIDBHYT+'-'+b.KCBBDCode) where a.PatientReceiveID = @id and a.PatientCode = @c`,
      { id: [sql.Numeric(18, 0), id], c: [sql.VarChar(15), code] }
    )
  )[0];
  const mrs = await r.sp('p_MedicalRecord_View_ForReceiveID_SortCongKham_ASC', { PatientReceiveID_List: [sql.VarChar(500), id] });
  // Chẩn đoán: phiếu đầu = chính; ICD chính của phiếu sau + chẩn đoán kèm của mọi phiếu = bệnh kèm (không trùng)
  const kem = [];
  const addKem = (x) => {
    if (x.icd && !kem.some((k) => k.icd === x.icd)) kem.push(x);
  };
  let first;
  const symptoms = [];
  const diags = [];
  for (const m of mrs) {
    symptoms.push(s(m.Symptoms));
    diags.push(s(m.DiagnosisCustom));
    if (first) {
      const icd = t(m.ICD10_Custom);
      const d = (await r.q('SELECT TOP 1 RowID FROM Diagnosis WHERE DiagnosisCode = @c', { c: [sql.VarChar(20), icd] }))[0];
      addKem({ rowId: s(d?.RowID ?? m.DiagnosisCode), icd, name: s(m.ICD10Name_Custom) });
    } else first = m;
    const enc = await r.q(
      `select a.RowID, ISNULL(b.MaICD10, a.DiagnosisCode) as ICD10, isnull(b.NameICD10,a.DiagnosisName) as ICD10Name
        from MedicalRecordDiagnosisEnclosed b inner join Diagnosis a on b.RowIDDiagnosis=a.RowID where b.MedicalRecordCode = @m order by b.STT`,
      { m: [sql.VarChar(30), t(m.MedicalRecordCode)] }
    );
    for (const e of enc) addKem({ rowId: s(e.RowID), icd: t(e.ICD10), name: s(e.ICD10Name) });
  }
  const sinhHieu = first
    ? (
        await r.q(
          `select top 1 Pulse,Temperature,BloodPressure,BloodPressure1,Weight,Hight,Breath from SurviveSign where ReferenceCode = @m and RefID = @id and PatientCode = @c order by RowID asc`,
          { m: [sql.VarChar(30), t(first.MedicalRecordCode)], id: [sql.Numeric(18, 0), id], c: [sql.VarChar(15), code] }
        )
      )[0]
    : undefined;
  const hen = (
    await r.q('select top 1 AppointmentDate, AppointmentNote from PatientAppointment where PatientReceiveID = @id', { id: [sql.Numeric(18, 0), id] })
  )[0];
  const kbDate = first ? (Array.isArray(first.PostingDate_Into) ? first.PostingDate_Into[0] : first.PostingDate_Into) : null;
  const now = vnWallClock(new Date()).toISOString().slice(0, 16);
  const out = DT.test(s(dateOut)) ? s(dateOut) : realDate(pr.OutDate) ? iso(pr.OutDate) : now;
  const into = iso(pr.CreateDate);
  const workDate = out.slice(0, 10);

  const viewIn = {
    PatientReceiveID: [sql.VarChar(100), id],
    PatientCode: [sql.VarChar(15), code],
    ReportID: [sql.VarChar(25), ''],
    Done: [sql.Int, 0],
    WorkDate: [sql.Date, workDate],
  };
  const svRaw = await r.spRows('proView_PatientWaitingForService_BV01_QD130', viewIn);
  const itRaw = await r.spRows('proView_PatientWaitingForItems_BV01_QD130', { ...viewIn, PatientType: [sql.Int, n(pr.PatientType)] });
  const g = p.giaLamTron;
  const m2 = p.tienLamTron;
  const dv = svRaw.map((x) => ({
    key: s(x[0]),
    suggestedId: s(x[25]),
    code: t(x[3]),
    name: t(x[4]),
    price: round(n(x[5]), g),
    disparity: n(x[6]),
    status: n(x[7]),
    objectCode: n(x[9]),
    banksAccountCode: s(x[10]),
    groupCode: t(x[12]),
    groupName: t(x[13]),
    unit: t(x[14]),
    module: t(x[15]),
    qty: n(x[16]),
    codePk: s(x[17]),
    doctor: t(x[23]),
    maCchn: s(x[24]),
    rate: n(x[26]),
    bhytPrice: n(x[27]),
    ngayYl: x[29],
    ngayKq: x[30],
    ngayKqGoc: x[30], // giờ KQ gốc: XML4 giữ giờ này kể cả khi sửa giờ trên lưới (như form)
    dept: s(x[31]),
    ngayTt: x[32],
    maNhomTt: t(x[33]),
    doctorCd: s(x[34]),
    deptOrder: s(x[36]),
    ekip: s(x[37]),
    ngayThYl: x[38],
    menuId: n(x[39]),
    machineId: n(x[40]),
    doctorDocKq: s(x[41]),
  }));
  const thuoc = itRaw
    .filter((x) => n(x[12]) === 1)
    .map((x, i) => ({
      key: `${t(x[1])}-${t(x[0])}-${i}`,
      medicalRecordCode: t(x[0]),
      code: t(x[1]),
      qty: n(x[2]),
      price: round(n(x[3]), g),
      name: t(x[5]),
      salesPrice: n(x[6]),
      bhytPrice: n(x[7]),
      rate: Math.trunc(n(x[8])),
      unit: t(x[9]),
      rowIdPrice: s(x[11]),
      objectCode: n(x[12]),
      dateOfIssues: s(x[19]),
      morning: s(x[20]),
      noon: s(x[21]),
      afternoon: s(x[22]),
      evening: s(x[23]),
      instruction: s(x[24]),
      codePk: s(x[25]),
      sodkgp: s(x[26]),
      doctor: t(x[30]),
      maCchn: s(x[31]),
      banksAccountCode: s(x[32]),
      ngayYl: x[33],
      dept: s(x[34]),
      ngayTt: x[35],
      activeName: t(x[36]),
      rateDvTh: n(x[37]),
    }));
  // Giá BHYT theo danh mục thầu (tham số 230) · mã CCHN BS (ListEmployeeMapStaff) · nhóm BHYT / ẩn BV01 của thuốc
  const codes = [...new Set(thuoc.map((x) => x.code))];
  const refs = codes.length
    ? await r.q(
        `select a.ItemCode, a1.BHYTPrice, a.MaDauThau_PK, a.MaBYT_PK, isnull(ig.GroupID_BHYT,-1) as GroupID_BHYT, a1.Hide_BV
          from Items a inner join Items_BHYT_PK a1 on a.MaDauThau_PK = a1.MaDauThau_PK and a.ItemCode_PK = a1.ItemCode_PK
          left join ItemCategory ic on a.ItemCategoryCode = ic.ItemCategoryCode left join ItemGroup ig on ic.GroupCode = ig.GroupCode
          where a.ItemCode in (${inList('c', codes, sql.VarChar(25)).list})`,
        inList('c', codes, sql.VarChar(25)).params
      )
    : [];
  for (const x of thuoc) {
    const ref = refs.find((k) => t(k.ItemCode) === x.code && t(k.MaDauThau_PK) === x.sodkgp.trim() && t(k.MaBYT_PK) === x.codePk.trim());
    if (p.giaTheoThau && ref) x.price = round(n(ref.BHYTPrice), g);
    const any = refs.find((k) => t(k.ItemCode) === x.code);
    x.groupBhyt = any ? n(any.GroupID_BHYT) : -1;
    x.anBv01 = refs.some((k) => t(k.ItemCode) === x.code && t(k.MaDauThau_PK) === x.sodkgp.trim() && n(k.Hide_BV) === 1);
  }
  const docs = [...new Set([...dv.map((x) => x.doctor), ...thuoc.map((x) => x.doctor), t(mrs[0]?.EmployeeCodeDoctor)].filter(Boolean))];
  const cchn = docs.length
    ? Object.fromEntries(
        (
          await r.q(
            `select e.EmployeeCode, s.MaCCHN from Employee e inner join Hospital_Staff s on e.StaffCode = s.StaffCode where e.EmployeeCode in (${inList('e', docs, sql.VarChar(15)).list})`,
            inList('e', docs, sql.VarChar(15)).params
          )
        ).map((k) => [t(k.EmployeeCode), s(k.MaCCHN)])
      )
    : {};
  const kqCls = await r.sp('proView_ResultCanLamSang', {
    ReportID: [sql.VarChar(20), ''],
    PatientReceiveID: [sql.Decimal(22, 0), id],
    PatientCode: [sql.VarChar(15), code],
    Done: [sql.Int, 0],
  });
  const dienBien = await r.sp('proView_DienBienLamSang', {
    ReportID: [sql.VarChar(20), ''],
    PatientReceiveID: [sql.Decimal(22, 0), id],
    PatientCode: [sql.VarChar(15), code],
    Done: [sql.Int, 0],
  });
  const dupe = await r.q('select r.ReportID from ReportBHYT r where r.Cancel=0 and r.PatientCode=@c and r.PatientReceiveID=@id', {
    c: [sql.VarChar(15), code],
    id: [sql.Numeric(18, 0), id],
  });
  const tB = n(the?.Rate);
  const tS = n(the?.Rate_SYT);
  const hdr = {
    patientReceiveId: id,
    patientCode: code,
    patientName: t(pr.PatientName),
    gender: n(pr.PatientGender),
    birthYear: n(pr.PatientBirthyear),
    referenceCode: t(pr.ReferenceCode),
    maLk: t(pr.MA_LK),
    confirmBv01: n(pr.ConfirmBV01),
    checkIn: !!pr.isCheck_TT,
    patientType: n(pr.PatientType),
    shiftWork: t(pr.ShiftWork) || 'AM',
    dateInto: into,
    dateOut: out,
    ngayKb: first ? iso(kbDate) : into,
    ngayKbFull: first ? kbDate.toISOString().slice(0, 23) : `${into}:00.000`,
    departmentCode: t(mrs.length ? mrs[mrs.length - 1].DepartmentCode : pr.DepartmentCode),
    doctor: t(first?.EmployeeCodeDoctor),
    doctorKl: t(first?.EmployeeCodeDoctor_KL),
    symptoms: symptoms.join('; ').trimEnd().replace(/;+$/, ''),
    diagnosis: diags.join('; ').trimEnd().replace(/;+$/, ''),
    icd10: t(first?.ICD10_Custom),
    icd10Name: t(first?.ICD10Name_Custom),
    kem,
    treatments: s(first?.Treatments),
    advices: s(first?.Advices),
    tackleCode: n(first?.TackleCode),
    ttrv: n(first?.TackleCode) === 4 ? 2 : 1,
    kqdt: first ? n(first.KQ_DieuTri) || 2 : 2,
    tnttId: n(pr.TNTTID),
    appointmentDate: hen && realDate(hen.AppointmentDate) ? dmy(hen.AppointmentDate) : '',
    appointmentNote: hen && realDate(hen.AppointmentDate) ? s(hen.AppointmentNote) : '',
    pulse: t(sinhHieu?.Pulse),
    temperature: t(sinhHieu?.Temperature),
    bloodPressure: t(sinhHieu?.BloodPressure),
    bloodPressure1: t(sinhHieu?.BloodPressure1),
    weight: t(sinhHieu?.Weight),
    height: s(sinhHieu?.Hight),
    breath: t(sinhHieu?.Breath),
    serial: t(the?.Serial),
    serial01: t(the?.Serial01),
    serial02: t(the?.Serial02),
    kcbbd: t(the?.KCBBDCodeFull),
    kcbbdName: t(the?.KCBBDName),
    cardFrom: the?.StartDate instanceof Date ? the.StartDate.toISOString().slice(0, 10) : '',
    cardTo: the?.EndDate instanceof Date ? the.EndDate.toISOString().slice(0, 10) : '',
    traiTuyen: n(the?.TraiTuyen),
    capCuu: n(the?.CapCuu),
    chuyenVien: n(the?.ReferralPaper),
    rateBhyt: tB,
    rateSyt: tS,
    maQuyenLoi: s(the?.Benefit_Code),
    maKv: s(the?.MAKV),
    ngayMienCct: t(the?.NgayMienCungCT),
    ngayDu5Nam: s(the?.Ngay_BD_Du5Nam),
    careerCode: s(pr.CareerCode),
    ethnicId: pr.EThnicID ?? -1,
    nationalityId: pr.NationalityID ?? -1,
    provincialCode: s(pr.ProvincialCode),
    districtCode: s(pr.DistrictCode),
    wardCode: s(pr.WardCode),
    address: s(pr.Address),
    lyDoVv: s(pr.Reason),
    maDoiTuongKcb: s(pr.MA_DOITUONG_KCB),
    maLoaiKcb: s(pr.MA_LOAI_KCB),
    ttdv: p.ttdv,
    hsKb: p.loaiHsMacDinh || (into.slice(0, 10) < out.slice(0, 10) ? 2 : 1),
    daCoBv01: dupe.map((x) => t(x.ReportID)),
  };
  return {
    hdr,
    dv,
    thuoc,
    kqCls: kqCls.map((x) => ({
      serviceCode: t(x.ServiceCode),
      suggestedId: s(x.SuggestedID),
      code9324: s(x.ServiceCode_9324),
      objectCode: n(x.ObjectCode),
      radiologyId: s(x.RadiologyID),
      maChiSo: s(x.MA_CHI_SO),
      tenChiSo: s(x.TEN_CHI_SO),
      giaTri: s(x.GIA_TRI),
      maMay: s(x.MA_MAY),
      moTaRtf: s(x.MO_TA_RTF),
      ketLuanRtf: s(x.KET_LUAN_RTF),
      module: s(x.ServiceModuleCode),
      laboratoryName: s(x.LaboratoryName),
      unitValues: s(x.UnitValues),
      valuedFemale: s(x.ValuedFemale),
      valuedMale: s(x.ValuedMale),
      serviceName: t(x.ServiceName),
    })),
    dienBien: dienBien.map((x) => ({
      serviceCode: t(x.ServiceCode),
      suggestedId: s(x.SuggestedID),
      dienBien: s(x.DIEN_BIEN),
      hoiChan: s(x.HOI_CHAN),
      phauThuat: s(x.PHAU_THUAT),
      type: s(x._Type),
    })),
    cchn,
    p,
  };
}

/** Tiền như ListService / ListMedical (+ dưới mức BHYTUnderPrice) — trên các dòng đang chọn. */
export function bv01Tinh(b, { boDv = [], boThuoc = [] } = {}) {
  const { hdr, p } = b;
  const g = p.giaLamTron;
  const m2 = p.tienLamTron;
  const tB = hdr.rateBhyt;
  const tS = hdr.rateSyt;
  const dv = b.dv.filter((x) => !boDv.includes(x.key)).map((x) => ({ ...x }));
  const thuoc = b.thuoc.filter((x) => !boThuoc.includes(x.key)).map((x) => ({ ...x }));
  let tongBh = 0;
  const kcbDu = dv.filter((x) => x.module === 'KCB' && x.price === x.bhytPrice);
  let flag = false;
  for (const x of dv) {
    if (x.objectCode === 1) {
      if (!kcbDu.length && x.module === 'KCB' && !flag) {
        x.price = x.bhytPrice;
        x.rate = 100;
        flag = true;
      }
      const pr = round(x.price, g);
      x.bhytPay = round(x.qty * pr * tB / 100, m2);
      x.sytPay = round(x.qty * pr * tS / 100, m2);
      x.amount = round(x.qty * pr, m2);
      x.patientPay = round(x.qty * pr, m2) - x.bhytPay - x.sytPay;
      tongBh += x.amount;
    } else {
      const pr = round(x.price, g);
      x.amount = x.qty * pr;
      x.patientPay = x.amount;
      x.bhytPay = 0;
      x.sytPay = 0;
    }
  }
  for (const x of thuoc) {
    const pr = round(x.price, g);
    x.amount = round(x.qty * x.price, m2);
    const base = round(x.qty * pr * x.rateDvTh / 100, m2);
    x.bhytPay = round(base * tB / 100, m2);
    x.sytPay = round(base * tS / 100, m2);
    x.patientPay = round(base - x.bhytPay - x.sytPay, m2);
    x.tBntt = x.amount - base;
    tongBh += round(x.qty * pr, m2);
  }
  if (tongBh < p.under && (hdr.traiTuyen === 0 || hdr.capCuu === 1 || hdr.chuyenVien === 1)) {
    for (const x of dv) {
      if (x.objectCode !== 1) continue;
      x.bhytPay = round(x.qty * round(x.price, g), m2);
      x.patientPay = 0;
      x.sytPay = 0;
    }
    for (const x of thuoc) {
      if (x.rateDvTh > 0 && x.rateDvTh < 100) {
        x.bhytPay = round(x.amount * x.rateDvTh / 100, m2);
        x.tBntt = x.amount - x.bhytPay;
      } else {
        x.bhytPay = round(x.qty * round(x.price, g), m2);
        x.tBntt = 0;
      }
      x.patientPay = 0;
      x.sytPay = 0;
    }
  }
  const sum = (a, k) => a.reduce((acc, x) => acc + n(x[k]), 0);
  const tong = {
    tongChiPhi: sum(dv, 'amount') + sum(thuoc, 'amount'),
    tongBh,
    bhytTra: sum(dv.filter((x) => x.objectCode === 1), 'bhytPay') + sum(thuoc, 'bhytPay'),
    sytTra: sum(dv, 'sytPay') + sum(thuoc, 'sytPay'),
    phuThu: dv.reduce((a, x) => a + x.disparity * x.qty, 0),
  };
  tong.bnTra = tong.tongBh - tong.bhytTra - tong.sytTra;
  return { dv, thuoc, tong };
}

/**
 * Kiểm tra trước khi lưu — theo thứ tự butReceipt_Click. loi = chặn (form báo rồi dừng); hoi = form hỏi "tiếp tục?".
 * Gọi sau bv01Chuan (đã điền BS / mã CCHN).
 */
export function bv01Validate(b, calc, { confirm = false, coIcd = true } = {}) {
  const { hdr: h, p } = b;
  const loi = [];
  const hoi = [];
  const ngay = (v) => s(v).slice(0, 10);
  const hm = (v) => s(v).slice(11, 16);
  if (!h.serial) loi.push('Lượt khám không có thẻ BHYT');
  if (!s(h.address).trim()) loi.push('Chưa có địa chỉ bệnh nhân');
  if (!h.provincialCode) loi.push('Chưa nhập tỉnh / thành phố cư trú');
  if (!h.wardCode) loi.push('Chưa nhập phường / xã cư trú');
  if (!h.careerCode) loi.push('Chưa chọn nghề nghiệp');
  if (n(h.ethnicId) === -1) loi.push('Chưa nhập dân tộc');
  else if (n(h.nationalityId) === -1) loi.push('Chưa nhập quốc tịch');
  else if (!s(h.lyDoVv).trim()) loi.push('Chưa nhập lý do vào viện');
  else if (s(h.weight) && !/^\d+([.,]\d+)?$/.test(h.weight)) loi.push('Cân nặng phải là số');
  else if (!h.maDoiTuongKcb) loi.push('Mã đối tượng thẻ không được để trống');
  else if (!h.maLoaiKcb) loi.push('Mã loại hình thức KCB không được để trống');
  else if (ngay(h.dateInto) !== ngay(h.dateOut) && h.maLoaiKcb === '01') loi.push('Loại KCB 01 (khám bệnh) nhưng ngày vào khác ngày ra');
  if (loi.length) return { loi, hoi };
  if (!h.checkIn && !confirm) hoi.push('Bệnh nhân chưa check thông tuyến. Tiếp tục lưu BV01?');
  if (!h.cardFrom || !h.cardTo) loi.push('Ngày hiệu lực thẻ BHYT không hợp lệ');
  else if (h.cardFrom > ngay(h.dateInto)) loi.push('Ngày bắt đầu thẻ lớn hơn ngày vào — thẻ không hợp lệ');
  else if (h.cardTo < ngay(h.dateInto)) loi.push('Thẻ BHYT hết hạn');
  else if (h.cardTo < h.cardFrom) loi.push('Ngày bắt đầu thẻ lớn hơn ngày kết thúc');
  if (s(h.kcbbd).trim().length < 5) loi.push('Mã ĐK KCB ban đầu không hợp lệ');
  if (h.ngayDu5Nam && !/^\d{2}\/\d{2}\/\d{4}$/.test(h.ngayDu5Nam)) loi.push('Ngày đủ 5 năm liên tục không hợp lệ');
  if (loi.length) return { loi, hoi };
  // Giờ làm việc phòng khám (ClinicInformation ca 1 / ca 2)
  const [c1a, c1b, c2a, c2b] = p.ca;
  if (c1a && c1b && c2a && c2b) {
    const vao = hm(h.dateInto);
    const ra = hm(h.dateOut);
    if (vao < c1a || (vao > c1b && vao < c2a) || vao > c2b) loi.push('Giờ vào viện ngoài lịch làm việc của phòng khám');
    else if ((ra > c1b && ra < c2a) || ra > c2b) loi.push('Giờ ra viện ngoài lịch làm việc');
    else if (ngay(h.dateInto) === ngay(h.dateOut) && vao >= c1a && vao <= c1b && ra > c1b) loi.push('Giờ ra viện sai lệch ca làm việc');
    else if (ngay(h.dateInto) === ngay(h.dateOut) && vao >= c2a && vao <= c2b && ra > c2b) loi.push('Giờ ra viện sai lệch ca làm việc');
  }
  if (!DT.test(h.dateOut)) loi.push('Ngày, giờ ra viện không hợp lệ');
  else if (h.dateInto > h.dateOut) loi.push('Ngày giờ ra viện nhỏ hơn ngày giờ vào viện');
  else if (h.ngayKb > h.dateOut) loi.push('Ngày giờ khám bệnh lớn hơn ngày giờ kết thúc điều trị');
  else if (h.ngayKb < h.dateInto) loi.push('Ngày giờ khám bệnh nhỏ hơn ngày giờ vào viện');
  if (loi.length) return { loi, hoi };
  if (!h.departmentCode) loi.push('Chưa chọn khoa phòng điều trị');
  else if (!h.icd10 || !s(h.icd10Name).trim()) loi.push('Chưa nhập mã, tên chẩn đoán ICD10');
  else if (h.icd10.length > 7 || /\s/.test(h.icd10)) loi.push('Mã ICD10 tối đa 7 ký tự, không có khoảng trắng');
  else if (!coIcd) loi.push('Mã ICD10 không tồn tại');
  else if (!h.tackleCode) loi.push('Chưa chọn xử trí khám bệnh');
  else if (!h.doctor) loi.push('Chưa chọn bác sĩ điều trị');
  else if (!calc.dv.length && !calc.thuoc.length) loi.push('Chi tiết DVKT và thuốc chưa phát sinh');
  if (loi.length) return { loi, hoi };
  if (h.kqdt === 5 && !confirm) hoi.push('Kết quả điều trị TỬ VONG. Tiếp tục lưu?');
  // Liều dùng (thuốc, không phải VTYT nhóm 10/11) · giá · CCHN · mã giám định
  const thieuLieu = calc.thuoc.filter((x) => x.groupBhyt !== -1 && x.groupBhyt !== 10 && x.groupBhyt !== 11 && !(x.morning || x.noon || x.afternoon || x.evening || x.instruction));
  if (thieuLieu.length) return { loi: [`Thuốc chưa có liều dùng: ${thieuLieu.map((x) => x.name).join(', ')}`], hoi };
  const giaSai = [...calc.dv.filter((x) => x.price <= 0), ...calc.thuoc.filter((x) => x.price <= 0)].map((x) => x.name);
  if (giaSai.length) return { loi: [`Thuốc và DVKT giá không hợp lệ: ${giaSai.join(', ')}`], hoi };
  const chuaCchn = [...calc.dv, ...calc.thuoc].filter((x) => !(x.doctor in b.cchn)).map((x) => `${x.name} (BS ${x.doctor || '?'})`);
  if (chuaCchn.length) return { loi: [`Thuốc và DVKT chưa có mã CCHN của bác sĩ: ${chuaCchn.join(', ')}`], hoi };
  const chuaMa = [...calc.dv, ...calc.thuoc].filter((x) => !s(x.codePk).trim()).map((x) => x.name);
  if (chuaMa.length) return { loi: [`Thuốc và DVKT chưa có mã giám định: ${chuaMa.join(', ')}`], hoi };
  const an = calc.thuoc.filter((x) => x.anBv01).map((x) => x.name);
  if (an.length && !confirm) hoi.push(`Thuốc đã đánh dấu ẩn trong BV01: ${an.join(', ')}. Tiếp tục?`);
  // Ngày y lệnh / kết quả (KiemTra_NgayYLenh_NgayKQ) — form hỏi tiếp tục
  const dt = (v) => iso(toDate(v));
  const w = [];
  for (const x of calc.dv) {
    if (dt(x.ngayYl) > dt(x.ngayKq)) w.push(`${x.name}: ngày y lệnh ${dt(x.ngayYl)} sau ngày KQ ${dt(x.ngayKq)}`);
    else if (ngay(dt(x.ngayYl)) !== ngay(dt(x.ngayKq))) w.push(`${x.name}: ngày y lệnh khác ngày KQ`);
    else if (dt(x.ngayKq) > h.dateOut) w.push(`${x.name}: ngày KQ ${dt(x.ngayKq)} sau ngày ra viện`);
    else if (dt(x.ngayYl) < h.dateInto) w.push(`${x.name}: ngày y lệnh trước ngày vào viện`);
  }
  const kcb = calc.dv.filter((x) => x.module === 'KCB');
  const kcb100 = kcb.find((x) => x.rate === 100);
  if (kcb100) for (const x of kcb.filter((k) => k.rate !== 100 && dt(k.ngayYl) < dt(kcb100.ngayYl))) w.push(`${x.name}: y lệnh trước công khám chuyên khoa đầu`);
  for (const x of calc.thuoc) {
    if (dt(x.ngayYl) > dt(x.ngayTt)) w.push(`${x.name}: ngày y lệnh sau ngày thanh toán`);
    else if (dt(x.ngayYl) < h.dateInto) w.push(`${x.name}: ngày y lệnh trước ngày vào viện`);
  }
  if (p.thuocSauKqCls && kcb.length === 1) {
    for (const x of calc.thuoc) {
      const cls = calc.dv.find((d) => d.groupCode !== 'KCB' && dt(d.ngayKq) > dt(x.ngayYl));
      if (cls) {
        w.push(`Thuốc có ngày y lệnh ${dt(x.ngayYl)} trước ngày KQ ${dt(cls.ngayKq)} của cận lâm sàng`);
        break;
      }
    }
  }
  if (w.length && !confirm) hoi.push(`${w.slice(0, 6).join('; ')}${w.length > 6 ? '…' : ''}. Tiếp tục lưu?`);
  // XML4 / XML5 (KiemTra_NoiDung_XML4_XML5) — tham số 59: phải có kết quả mới lưu
  const dvKeys = new Set(calc.dv.map((x) => `${x.code}|${x.suggestedId}`));
  const kq = b.kqCls.filter((k) => n(k.suggestedId) >= 1 && dvKeys.has(`${k.serviceCode}|${k.suggestedId}`));
  const xnChiSo = kq.filter((k) => k.module === 'XN' && (!k.maChiSo || !k.tenChiSo)).map((k) => `${k.serviceName} ${k.laboratoryName}`);
  if (xnChiSo.length && !confirm) hoi.push(`Xét nghiệm thiếu mã / tên chỉ số: ${xnChiSo.slice(0, 5).join(', ')}. Tiếp tục lưu?`);
  const chuaKq = [
    ...kq.filter((k) => k.module === 'XN' && !k.giaTri).map((k) => k.serviceName),
    ...kq.filter((k) => !['XN', 'KCB', 'PTTT'].includes(k.module) && !rtfText(k.moTaRtf).trim() && !rtfText(k.ketLuanRtf).trim()).map((k) => k.serviceName),
  ];
  if (chuaKq.length) {
    const msg = `Kết quả cận lâm sàng / xét nghiệm chưa có: ${[...new Set(chuaKq)].slice(0, 6).join(', ')}`;
    if (p.coKqMoiLuu) loi.push(msg);
    else if (!confirm) hoi.push(`${msg}. Tiếp tục lưu?`);
  }
  if (h.daCoBv01.length && !confirm) hoi.push('Bệnh nhân đã in BV01 trước đó. Tiếp tục?');
  return { loi, hoi };
}

/** Điền BS / mã CCHN như KiemTra_MaCCHN_MaThuocDVKT (BS trống → BS điều trị; CCHN theo Hospital_Staff). */
export function bv01Chuan(b, calc) {
  for (const x of [...calc.dv, ...calc.thuoc]) {
    if (!x.doctor) x.doctor = b.hdr.doctor;
    if (x.doctor in b.cchn) x.maCchn = b.cchn[x.doctor];
  }
  return calc;
}

/** Mã số lớn (>15 chữ số) giữ chuỗi để callSp gửi chính xác; nhỏ hơn → số. */
const idv = (v) => (s(v).length > 15 ? s(v) : n(v));
const toDate = (v) => (v instanceof Date ? v : v ? new Date(v) : null);

/** Xem trước (đọc): hồ sơ dựng + tiền + kết quả kiểm tra. */
export async function bv01Xem(r, { patientReceiveId, dateOut, boDv = [], boThuoc = [] }) {
  const b = await bv01Build(r, { patientReceiveId, dateOut });
  const c = bv01Chuan(b, bv01Tinh(b, { boDv, boThuoc }));
  const coIcd = !b.hdr.icd10 || (await r.q('SELECT TOP 1 1 AS x FROM Diagnosis WHERE DiagnosisCode = @c', { c: [sql.VarChar(20), b.hdr.icd10] })).length > 0;
  const v = bv01Validate(b, c, { coIcd });
  const dt = (d) => iso(toDate(d));
  return {
    hdr: b.hdr,
    dv: b.dv.map((x) => {
      const k = c.dv.find((z) => z.key === x.key);
      return { ...x, ngayYl: dt(x.ngayYl), ngayKq: dt(x.ngayKq), ngayTt: dt(x.ngayTt), ngayThYl: dt(x.ngayThYl), chon: !!k, amount: k?.amount ?? 0, bhytPay: k?.bhytPay ?? 0, patientPay: k?.patientPay ?? 0, maCchn: k?.maCchn ?? x.maCchn, doctor: k?.doctor ?? x.doctor };
    }),
    thuoc: b.thuoc.map((x) => {
      const k = c.thuoc.find((z) => z.key === x.key);
      return { ...x, ngayYl: dt(x.ngayYl), ngayTt: dt(x.ngayTt), chon: !!k, price: k?.price ?? x.price, amount: k?.amount ?? 0, bhytPay: k?.bhytPay ?? 0, patientPay: k?.patientPay ?? 0, lieuDung: lieuDung(x), maCchn: k?.maCchn ?? x.maCchn, doctor: k?.doctor ?? x.doctor };
    }),
    kqCls: b.kqCls.map((k) => ({ ...k, moTa: rtfText(k.moTaRtf), ketLuan: rtfText(k.ketLuanRtf), moTaRtf: undefined, ketLuanRtf: undefined })),
    dienBien: b.dienBien,
    tong: c.tong,
    kiemTra: v,
  };
}

/** Ghi BV01 (bản sao / server đã bật) — trong giao dịch của runWrite. */
export async function bv01Luu(ctx, body, { employeeCode }) {
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft');
  const r = txRunner(ctx);
  const b = await bv01Build(r, { patientReceiveId: body.patientReceiveId, dateOut: body.dateOut });
  const h = b.hdr;
  // Sửa trên màn hình (như form cho sửa): chỉ các ô hành chính / chẩn đoán, có kiểm tra
  const e = body.edit && typeof body.edit === 'object' ? body.edit : {};
  const str = (k, max) => (typeof e[k] === 'string' ? e[k].slice(0, max) : undefined);
  for (const [k, max] of [['symptoms', 4000], ['diagnosis', 4000], ['treatments', 200], ['advices', 200], ['icd10Name', 500], ['lyDoVv', 250]]) {
    const v = str(k, max);
    if (v !== undefined) h[k] = v;
  }
  if (typeof e.icd10 === 'string' && /^[A-Z][0-9A-Z.]{1,9}$/.test(e.icd10)) h.icd10 = e.icd10;
  if ([1, 2, 3, 4, 5, 6, 7].includes(Number(e.tackleCode))) h.tackleCode = Number(e.tackleCode);
  if ([1, 2, 3, 4, 5].includes(Number(e.kqdt))) h.kqdt = Number(e.kqdt);
  if ([1, 2, 3, 4].includes(Number(e.ttrv))) h.ttrv = Number(e.ttrv);
  if (/^[A-Z]{2}$/.test(s(body.shiftWork))) h.shiftWork = s(body.shiftWork);
  const boDv = Array.isArray(body.boDv) ? body.boDv.map(String) : [];
  const boThuoc = Array.isArray(body.boThuoc) ? body.boThuoc.map(String) : [];
  // Sửa giờ y lệnh / kết quả từng dòng (như sửa trên lưới của form)
  const gio = body.gio && typeof body.gio === 'object' ? body.gio : {};
  for (const x of [...b.dv, ...b.thuoc]) {
    const g = gio[x.key];
    if (!g) continue;
    if (DT.test(s(g.yl))) x.ngayYl = toDb(g.yl);
    if (DT.test(s(g.kq)) && 'ngayKq' in x) x.ngayKq = toDb(g.kq);
    if (DT.test(s(g.th)) && 'ngayThYl' in x) x.ngayThYl = toDb(g.th);
  }
  const c = bv01Chuan(b, bv01Tinh(b, { boDv, boThuoc }));
  const coIcd = (await r.q('SELECT TOP 1 1 AS x FROM Diagnosis WHERE DiagnosisCode = @c', { c: [sql.VarChar(20), h.icd10] })).length > 0;
  const v = bv01Validate(b, c, { confirm: !!body.confirm, coIcd });
  if (v.loi.length) return { saved: false, loi: v.loi };
  if (v.hoi.length) return { saved: false, needConfirm: v.hoi };

  const out = toDb(h.dateOut);
  const into = toDb(h.dateInto);
  const hdrIn = {
    ReportID: '',
    BHYTPay: c.tong.bhytTra,
    PatientPay: 0,
    Exemptions: 0,
    TotalAmount: c.tong.tongChiPhi,
    EmployeeCode: employeeCode,
    PatientCode: h.patientCode,
    TotalReal: 0,
    RateExemptions: 0,
    RateSurcharge: 0,
    TotalSurcharge: c.tong.phuThu,
    ShiftWork: h.shiftWork,
    DateInto: new Date(`${h.dateInto.slice(0, 10)}T00:00:00Z`),
    DateOut: out,
    DepartmentCode: h.departmentCode,
    Symptoms: h.symptoms,
    Advices: h.advices,
    Treatments: h.treatments,
    TackleCode: h.tackleCode,
    ICD10: '-1',
    ICD10More: h.kem.map((k) => k.rowId).join(','),
    DiagnosisCustom: h.diagnosis,
    AppointmentDate: h.appointmentDate,
    AppointmentContent: h.appointmentNote,
    Pulse: h.pulse,
    Temperature: h.temperature,
    BloodPressure: h.bloodPressure,
    BloodPressure1: h.bloodPressure1,
    Weight: h.weight,
    Hight: h.height,
    Breath: h.breath,
    Serial: h.serial,
    StartDate: h.cardFrom ? new Date(`${h.cardFrom}T00:00:00Z`) : null,
    EndDate: h.cardTo ? new Date(`${h.cardTo}T00:00:00Z`) : null,
    KCBBDCode: h.kcbbd,
    TraiTuyen: h.traiTuyen,
    Serial01: h.serial01,
    Serial02: h.serial02,
    ReferralPaper: h.chuyenVien,
    RateBHYT: h.rateBhyt + h.rateSyt,
    ObjectCode: 1,
    DateIntoEdit: into,
    MATNTT: h.tnttId,
    MATTRV: h.ttrv,
    IDTreatmentResults: h.kqdt,
    Capcuu: h.capCuu,
    TongBH: c.tong.tongBh,
    BNTraBH: c.tong.tongBh - c.tong.bhytTra,
    ICD10_Custom: h.icd10,
    ICD10Name_Custom: h.icd10Name,
    TotalSYTPay: c.tong.sytTra,
    RateBHYT_Pay: h.rateBhyt,
    Rate_SYT: h.rateSyt,
    CashierCode: s(body.cashierCode).trim() || employeeCode,
    PostingDate: out,
    PatientReceiveID: idv(h.patientReceiveId),
    EmployeeCodeDoctor: h.doctor,
    Ngay_BD_Du5Nam: h.ngayDu5Nam,
    EThnicID: h.ethnicId,
    CareerCode: h.careerCode,
    NationalityID: h.nationalityId,
    ProvincialCode: h.provincialCode,
    DistrictCode: h.districtCode,
    WardCode: h.wardCode,
    PatientAddress: h.address,
    MAKV: h.maKv,
    NgayMienCungCT: h.ngayMienCct,
    PostingDate_KB: new Date(`${h.ngayKbFull}Z`),
    Ma_NoiChuyenDi: '',
    Ma_QuyenLoi: h.maQuyenLoi,
    ICD10_KT: h.kem.map((k) => k.icd).join(';'),
    ReferenceCode: h.referenceCode,
    HS_KB: h.hsKb,
    ICD10Name_KT: h.kem.map((k) => k.name).join('^'),
    MA_DOITUONG_KCB: h.maDoiTuongKcb,
    MA_LOAI_KCB: h.maLoaiKcb,
    LY_DO_VV: h.lyDoVv.trimEnd(),
    EmployeeCodeDoctor_KL: h.doctorKl,
    EmployeeCode_TTDV: h.ttdv,
  };
  const ins = await callSp(ctx, 'proIUReportBHYT', hdrIn);
  const reportId = t(ins.output.RowIDResult);
  if (reportId === 'BV01') return { saved: false, loi: ['Bệnh nhân đã có BV01 trong ngày ra này'] };
  if (!RID.test(reportId)) throw new Error(`proIUReportBHYT không trả mã BV01 (${reportId || 'rỗng'})`);
  await callSp(ctx, 'proDel_ReportBHYTDetail_Follow_Repository', { ReportID: reportId });
  await callSp(ctx, 'proDel_ReportBHYTDetail', { ReportID: reportId });

  const duMuc = c.tong.tongBh >= b.p.under;
  // Công khám: phiếu chỉ định sớm nhất = 100%, công khám thứ 2–4 = 30%, thứ 5 = 10%, sau đó 0%
  const byYl = (a, z) => (toDate(a.ngayYl)?.getTime() || 0) - (toDate(z.ngayYl)?.getTime() || 0);
  const dvs = [...c.dv].sort(byYl);
  const kcb0 = dvs.filter((x) => x.module === 'KCB')[0];
  let ordinal = 2;
  let soKcb = 0;
  let nKq = 0;
  let nDb = 0;
  const rowId = () => `${out.toISOString().slice(2, 10).replace(/-/g, '')}${String(Date.now()).slice(-7)}${Math.floor(100 + Math.random() * 999899)}`;
  for (const x of dvs) {
    const d = {
      ReportID: reportId,
      PatientReceiveID: idv(h.patientReceiveId),
      PatientCode: h.patientCode,
      ServiceCode: x.code,
      ServicePrice: x.price,
      DisparityPrice: x.disparity,
      ObjectCode: x.objectCode,
      Quantity: x.qty,
      Amount: x.amount,
      BHYTPay: x.bhytPay,
      PatientPay: x.patientPay,
      Ordinal: ordinal,
      SalesPrice: x.price,
      DateOfIssues: '',
      Morning: null,
      Noon: null,
      Afternoon: null,
      Evening: null,
      Instruction: null,
      DoseOf: null,
      DoseOfPills: null,
      RowIDPrice: 0,
      ServiceCode_PK: x.codePk,
      SODKGP: null,
      SYTPay: x.sytPay,
      SuggestedID: idv(x.suggestedId),
      EmployeeCodeDoctor: x.doctor,
      MaCCHN: x.maCchn,
      Lieu_Dung_XML: null,
      Done: x.status,
      BanksAccountCode: x.banksAccountCode,
      BHYTPrice: x.bhytPrice,
      RateBHYT: x.rate === 0 ? 100 : x.rate,
      RateBHYT_DV_TH: 100,
      NGAY_YL: toDate(x.ngayYl),
      NGAY_TH_YL: toDate(x.ngayThYl),
      NGAY_KQ: toDate(x.ngayKq),
      NGAY_TT: toDate(x.ngayTt),
      DepartmentCode: x.dept,
      EmployeeCodeDoctor_CD: x.doctorCd,
      DepartmentCodeOrder: x.deptOrder,
      EmployeeCode_EKip: x.ekip,
      ServiceMenuID: x.menuId,
      MachineID: x.machineId,
      EmployeeCodeDoctor_DOCKQ: x.doctorDocKq,
    };
    if (x.module === 'KCB') {
      soKcb++;
      if (x.suggestedId === kcb0.suggestedId && x.code === kcb0.code) {
        d.RateBHYT = 100;
        d.Ordinal = 1;
      } else if (x.suggestedId !== kcb0.suggestedId && soKcb === 1) {
        d.RateBHYT = 30;
        d.Ordinal = 2;
      } else if (soKcb > 1 && soKcb < 5) d.RateBHYT = 30;
      else if (soKcb === 5) d.RateBHYT = 10;
      else d.RateBHYT = 0;
      const g7 = x.qty * x.bhytPrice * d.RateBHYT / 100;
      d.ServicePrice = g7;
      d.Amount = x.qty * g7;
      d.BHYTPay = duMuc ? d.Amount * h.rateBhyt / 100 : x.qty * g7;
      d.SYTPay = d.Amount * h.rateSyt / 100;
      d.PatientPay = d.Amount - d.BHYTPay - d.SYTPay;
    }
    ordinal++;
    await callSp(ctx, 'proIUReportBHYTDetail', d);
    // XML4: kết quả CLS / XN của dịch vụ; không có → XML5 diễn biến lâm sàng
    const kq = b.kqCls.filter((k) => k.serviceCode === x.code && k.suggestedId === x.suggestedId);
    let coKq = false;
    let ord = 1;
    for (const k of kq) {
      coKq = true;
      const moTa = rtfText(k.moTaRtf);
      const ketLuan = rtfText(k.ketLuanRtf);
      if (s(k.giaTri) || ketLuan) {
        await callSp(ctx, 'pro_Ins_ReportBHYTDetail_KetQuaCLS', {
          RowID: rowId(),
          ReportID: reportId,
          PatientReceiveID: idv(h.patientReceiveId),
          PatientCode: h.patientCode,
          ServiceCode: k.serviceCode,
          ServiceCode_9324: k.code9324,
          ObjectCode: k.objectCode,
          Ordinal: ord,
          RadiologyID: idv(k.radiologyId),
          SuggestedID: idv(k.suggestedId),
          MA_CHI_SO: k.maChiSo || null,
          TEN_CHI_SO: k.tenChiSo || null,
          GIA_TRI: k.giaTri || null,
          MA_MAY: k.maMay,
          MO_TA: moTa,
          KET_LUAN: ketLuan,
          MO_TA_RTF: x.module === 'CDHA' ? k.moTaRtf || null : null,
          KET_LUAN_RTF: x.module === 'CDHA' ? k.ketLuanRtf || null : null,
          NGAY_KQ: iso(toDate(x.ngayKqGoc)).replace(/[-T:]/g, ''),
          PostingDate: toDate(x.ngayKqGoc),
          ServiceModuleCode: k.module,
          LaboratoryName: k.laboratoryName,
          UnitValues: k.unitValues,
          ValuedFemale: k.valuedFemale,
          ValuedMale: k.valuedMale,
        });
        nKq++;
      }
      ord++;
    }
    if (coKq) continue;
    let ord3 = 1;
    for (const db of b.dienBien.filter((k) => k.serviceCode === x.code && k.suggestedId === x.suggestedId)) {
      const cut = (v) => (v.length > 1024 ? v.substring(1, 1025) : v);
      const rec = { dien: cut(db.dienBien), hoi: db.hoiChan, pt: cut(db.phauThuat) };
      if (rec.dien.trim() || rec.hoi.trim() || rec.pt.trim()) {
        await callSp(ctx, 'pro_Ins_ReportBHYTDetail_DienBienLamSang', {
          RowID: rowId(),
          ReportID: reportId,
          PatientReceiveID: idv(h.patientReceiveId),
          PatientCode: h.patientCode,
          Ordinal: ord3,
          DIEN_BIEN: rec.dien,
          HOI_CHAN: rec.hoi,
          PHAU_THUAT: rec.pt,
          PostingDate: toDate(x.ngayYl),
          NGAY_YL: iso(toDate(x.ngayYl)).replace(/[-T:]/g, ''),
          ServiceCode: db.serviceCode,
          SuggestedID: idv(db.suggestedId),
          _Type: db.type,
        });
        nDb++;
      }
      ord3++;
    }
  }
  const thuocs = [...c.thuoc].sort(byYl);
  for (const x of thuocs) {
    await callSp(ctx, 'proIUReportBHYTDetail', {
      ReportID: reportId,
      PatientReceiveID: idv(h.patientReceiveId),
      PatientCode: h.patientCode,
      ServiceCode: x.code,
      ServicePrice: x.price,
      DisparityPrice: 0,
      ObjectCode: x.objectCode,
      Quantity: x.qty,
      Amount: x.amount,
      BHYTPay: x.bhytPay,
      PatientPay: x.patientPay,
      Ordinal: ordinal,
      SalesPrice: x.salesPrice,
      BHYTPrice: x.bhytPrice,
      RateBHYT: x.rate === 0 ? 100 : x.rate,
      DateOfIssues: x.dateOfIssues,
      Morning: x.morning,
      Noon: x.noon,
      Afternoon: x.afternoon,
      Evening: x.evening,
      Instruction: x.instruction,
      DoseOf: '',
      DoseOfPills: '',
      RowIDPrice: idv(x.rowIdPrice),
      ServiceCode_PK: x.codePk,
      SODKGP: x.sodkgp,
      SYTPay: x.sytPay,
      EmployeeCodeDoctor: x.doctor,
      MaCCHN: x.maCchn,
      Lieu_Dung_XML: lieuDung(x),
      RateBHYT_DV_TH: x.rateDvTh === 0 ? 100 : x.rateDvTh,
      NGAY_YL: toDate(x.ngayYl),
      NGAY_KQ: out,
      NGAY_TT: toDate(x.ngayTt),
      DepartmentCode: x.dept,
      EmployeeCodeDoctor_CD: x.doctor,
      DepartmentCodeOrder: x.dept,
    });
    ordinal++;
  }
  if (b.p.capNhatTongTien) await callSp(ctx, 'proUpdReportBHYT_Total', { ReportID: reportId });
  await callSp(ctx, 'p_bhyt_Upd_ReportBHYT_CCHN_CD', { ReportID: reportId });
  await ctx.stmt('UpdPatientReceiveConfirmBV01ForReportID', { ConfirmBV01: [sql.Int, 1], ReportID: [sql.VarChar(25), reportId] });
  await callSp(ctx, 'p_ReportBHYT_Upd_SendFile_ReportID', { ReportID: reportId, SendFile: 1 });
  return { saved: true, reportId, dv: dvs.length, thuoc: thuocs.length, kqCls: nKq, dienBien: nDb, logRef: reportId };
}

/** Hủy duyệt BV01. */
export async function bv01Huy(ctx, body, { employeeCode }) {
  if (!employeeCode) throw new Error('Tài khoản chưa gắn mã nhân viên WinSoft');
  const reportId = t(body.reportId);
  if (!RID.test(reportId)) throw new Error('Thiếu mã BV01');
  const r = txRunner(ctx);
  const rep = (await r.q('SELECT ReportID, PatientReceiveID, PatientCode, SendFile, Cancel FROM ReportBHYT WHERE ReportID = @r', { r: [sql.VarChar(25), reportId] }))[0];
  if (!rep || n(rep.Cancel) === 1) return { saved: false, loi: ['Phiếu đã được hủy'] };
  const p = await params(r);
  if (n(rep.SendFile) === 2 && !p.nguoiHuyDaGui.includes(employeeCode))
    return { saved: false, loi: ['Hồ sơ đã gửi cổng giám định, tài khoản không có quyền hủy BV01 (tham số 525)'] };
  const dv = await r.sp('proView_PatientWaitingForService_BV01_QD130', {
    PatientReceiveID: [sql.VarChar(100), s(rep.PatientReceiveID)],
    PatientCode: [sql.VarChar(15), t(rep.PatientCode)],
    ReportID: [sql.VarChar(25), reportId],
    Done: [sql.Int, 1],
    WorkDate: [sql.Date, vnWallClock(new Date()).toISOString().slice(0, 10)],
  });
  for (const x of dv) {
    const o = await callSp(ctx, 'proBV01_Del_SuggestedServiceReceipt', {
      PatientReceiveID: idv(rep.PatientReceiveID),
      ReportID: reportId,
      ReceiptID: idv(x.SuggestedID),
      ServiceCode: t(x.ServiceCode),
    });
    if (n(o.output.ResultID) < 1) return { saved: false, loi: [`${t(x.ServiceName)} thêm từ BV01 đã thực hiện, vui lòng hủy kết quả trước khi hủy BV01`] };
  }
  const u = await callSp(ctx, 'proUpd_ReportBHYT', { ReportID: reportId, EmployeeCode: employeeCode });
  const kq = n(u.output.iresult);
  if (kq === -2) return { saved: false, loi: ['Hồ sơ đã gửi giám định, không được phép hủy'] };
  if (kq !== 1) return { saved: false, loi: ['Hủy không thành công'] };
  return { saved: true, reportId, logRef: reportId };
}
