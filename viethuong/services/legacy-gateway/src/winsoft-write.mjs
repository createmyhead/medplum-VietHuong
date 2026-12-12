/**
 * Đường GHI có kiểm soát vào DB WinSoft (docs/decisions/db-winsoft-hsba.md §5).
 *
 * - Chỉ gọi stored procedure WinSoft trong danh sách WRITE_SPS — giống phần mềm WinSoft (eClinicDAL) gọi —
 *   không INSERT/UPDATE thẳng bảng, không tạo bảng/SP. Chặn chung của gateway (sp-guard) giữ nguyên.
 * - Chỉ ghi khi nguồn của cơ sở là BẢN SAO trong Docker; server thật của cơ sở chỉ khi người dùng đồng ý riêng
 *   và bật theo cơ sở: WINSOFT_WRITE_LIVE=75461,75298 (mặc định trống = không cơ sở nào).
 * - Một nghiệp vụ = một giao dịch SQL. mode 'rollback' = chạy thật trong giao dịch rồi hoàn tác (thử trên bản sao).
 * - Tham số đối chiếu sys.parameters của SP trên DB đang nối; khóa lạ → lỗi, không ghi.
 * - Nhật ký JSONL (không ghi giá trị tham số — có thông tin cá nhân).
 */
import fs from 'node:fs';
import path from 'node:path';
import sql from 'mssql';
import { fileURLToPath } from 'node:url';

/** SP được phép ghi, theo phân hệ (mở thêm khi chuyển phân hệ). */
export const WRITE_SPS = {
  'tiep-don': [
    'pro_GetPatientCode',
    'pro_Ins_Patients',
    'pro_UpdPatients',
    'pro_Ins_PatientReceive',
    'pro_InsPatientWaiting',
    'p_PatientReceive_Upd_CCCD',
    'p_PatientReceive_Upd_HinhThuc_KCB_QD130',
    'pro_Ins_BHYT',
    // Chỉ định công khám; SP tự gọi pro_InsPatientWaiting (đưa vào hàng đợi phòng khám)
    'pro_Ins_SuggestedServiceReceipt',
  ],
  // Lưu phiếu khám — frmHoSoNgoaiTru_PhieuKham.SaveMedical (không có p_MedicalRecord_upd_isHenTK: SP đó cập nhật cả bảng)
  kham: [
    'pro_Ins_MedicalRecord',
    'pro_UpdPatients',
    'p_MedicalRecord_Upd_Ngay_YL_TH_KQ',
    'p_PatientReceive_Upd_MA_LOAI_KCB',
    'p_MedicalRecord_Upd_ICD10KT_RV_Full',
    'pro_Ins_SurviveSign',
    'pro_Ins_PatientAppointment',
    'proIU_MedicalRecordOutput_KB',
    'p_MedicalRecord_Upd_TimeOut_HSBA',
  ],
  // Chỉ định DV/CLS — frmKB_ChiDinhDichVu.butSave_Click
  'chi-dinh': ['pro_Ins_SuggestedServiceReceipt'],
  // Kê toa — frmHoSoNgoaiTru_PhieuKham.SaveMedicalPrescriptionDetail
  toa: ['p_MedicalDetail_SubQuantity', 'proIU_MedicalPrescriptionGeneral', 'pro_Ins_MedicalPrescriptionDetail'],
  // Viện phí — frmVP_PhieuThuTien (thu tiền / hoàn trả)
  'thu-tien': ['pro_Ins_BanksAccount', 'pro_Ins_BanksAccountDetail', 'pro_Ins_BanksAccountDetail_Item'],
  'huy-thu': ['pro_Del_BanksAccount'],
  // Dược — duyệt toa (2 SP đầu chỉ đọc, gọi trong cùng giao dịch như form; proView_CheckQuantityRealTime tự sửa AmountExport lô lệch)
  'duyet-toa': [
    'proCheck_Exists_MedicinesForPatients_For_RowIDGeneral',
    'p_MedicinesForPatients_Wait_Browse_Detail_View',
    'proView_CheckQuantityRealTime',
    'pro_Ins_MedicinesForPatients',
    'pro_Ins_MedicinesForPatientsDetail',
  ],
  'huy-duyet-toa': ['pro_Del_MedicinesForPatients'],
  'chuyen-kho': ['proView_CheckQuantityRealTime', 'pro_Ins_ExportWarehousing', 'pro_Ins_ExportWarehousingDetail', 'pro_Ins_InventoryGeneral'],
  'huy-chuyen-kho': ['pro_Del_ExportWarehousing'],
  'nhap-kho': ['pro_Ins_Warehousing', 'pro_Ins_WarehousingDetail'],
  'nhap-kho-cap-nhat': ['pro_Ins_InventoryGumshoe'],
  'huy-nhap-kho': ['pro_Del_WarehousingDetail'],
  'cls-kq': ['p_RadiologyEntry_CheckExists_TimeFinish', 'pro_Ins_ServiceRadiologyEntry', 'p_RadiologyEntry_Upd_PostingDate_BD'],
  'huy-cls-kq': ['pro_Del_ServiceRadiologyEntry'],
  // Xét nghiệm — frmLab_LayMau_KetQua_New (lấy mẫu → trả KQ; hủy KQ / hủy mẫu)
  'xn-lay-mau': ['pro_Ins_ServiceLaboratoryEntry', 'pro_Ins_ServiceLaboratoryDetail', 'pro_Upd_SuggestedServiceReceipt', 'proIU_ServiceLab_STTMau'],
  'xn-tra-kq': ['pro_Ins_ServiceLaboratoryEntry', 'p_his_UpdSuggested_Date_EmployeeDoctor_TH', 'pro_Ins_ServiceLaboratoryDetail', 'pro_Upd_SuggestedServiceReceipt'],
  'xn-huy': [
    'pro_Ins_ServiceLaboratoryDetail',
    'pro_Ins_ServiceLaboratoryEntry',
    'p_his_UpdSuggested_Date_EmployeeDoctor_TH',
    'pro_Upd_SuggestedServiceReceipt',
    'pLab_Del_ServiceLaboratory_Print',
    'p_ServiceLaboratoryEntry_Detail_Del_By_LaEnTryID',
  ],
  // BHYT — Kiểm, duyệt mẫu BV01 (frmConfirmReportBV01_GDBH_130): lưu / hủy duyệt
  'bv01-luu': [
    'proIUReportBHYT',
    'proDel_ReportBHYTDetail_Follow_Repository',
    'proDel_ReportBHYTDetail',
    'proIUReportBHYTDetail',
    'pro_Ins_ReportBHYTDetail_KetQuaCLS',
    'pro_Ins_ReportBHYTDetail_DienBienLamSang',
    'proUpdReportBHYT_Total',
    'p_bhyt_Upd_ReportBHYT_CCHN_CD',
    'p_ReportBHYT_Upd_SendFile_ReportID',
  ],
  'bv01-huy': ['proBV01_Del_SuggestedServiceReceipt', 'proUpd_ReportBHYT'],
};

/**
 * Câu lệnh WinSoft không có SP tương ứng — chép nguyên văn từ DAL WinSoft (chỉ đổi {0}/{1} thành tham số).
 * Chỉ dùng khi WinSoft cũng ghi bằng đúng câu này; không thêm câu tự viết.
 */
export const WINSOFT_STMTS = {
  // PatientReceive_DAL.UpdPatientReceiveConfirmBV01ForReportID — gọi sau khi lưu BV01 (đánh dấu lượt khám đã duyệt BV01)
  UpdPatientReceiveConfirmBV01ForReportID:
    'update PatientReceive set ConfirmBV01=@ConfirmBV01 where PatientReceiveID in(select distinct r1.PatientReceiveID from ReportBHYT r inner join ReportBHYTDetail r1 on r.ReportID=r1.ReportID where r.ReportID=@ReportID and r.Cancel=0)',
};
const ALL_SPS = new Set(Object.values(WRITE_SPS).flat());

const LOG_DIR = () =>
  process.env.EMR_TARGET_DIR || fileURLToPath(new URL('../../../.data/legacy-gateway/', import.meta.url));

export function liveWriteSites(env = process.env) {
  return String(env.WINSOFT_WRITE_LIVE || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Có được ghi vào DB WinSoft của cơ sở này không. isCopy: nguồn là bản sao trong Docker. */
export function writeAllowed(code, isCopy, env = process.env) {
  if (isCopy) return { ok: true, source: 'copy' };
  if (liveWriteSites(env).includes(code)) return { ok: true, source: 'live' };
  return {
    ok: false,
    error:
      `Cơ sở ${code} đang nối server WinSoft thật — HIS mới chưa được ghi vào server thật (chỉ ghi bản sao trong Docker). ` +
      `Muốn ghi server thật cần người dùng đồng ý riêng rồi bật WINSOFT_WRITE_LIVE=${code}.`,
  };
}

/** Kiểm tra server có đúng là bản sao Docker không. Trả lý do nếu KHÔNG phải (null = đúng bản sao). */
export function copyServerProblem(info) {
  const edition = String(info?.edition || '');
  const version = String(info?.version || '');
  if (!(/Linux/i.test(version) && /Developer/i.test(edition))) {
    return `Server không giống bản sao WinSoft trong Docker (cần SQL Server Linux bản Developer; đang là: ${edition || '?'}) — dừng, không ghi.`;
  }
  // Bản sao chép dữ liệu (không restore từ .bak) mất IDENTITY/DEFAULT — SP WinSoft sẽ lỗi hoặc ghi sai.
  if (info?.identityCols !== undefined && Number(info.identityCols) === 0) {
    return 'Bản sao này không có cột IDENTITY nào (chép dữ liệu, không phải restore từ file .bak) — SP WinSoft cần đủ cấu trúc. Hãy restore từ .bak rồi trỏ kết nối sang bản đó.';
  }
  return null;
}

/**
 * Bản sao WinSoft ở máy khác (vd. máy dev chạy Docker, nối qua Tailscale): khai báo rõ host:port
 * WINSOFT_COPY_HOSTS=100.76.189.71:14361 — vẫn bị kiểm tra Linux/Developer trước khi ghi.
 */
export function declaredCopyHosts(env = process.env) {
  return String(env.WINSOFT_COPY_HOSTS || '')
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

/** Kiểu mssql theo sys.types. */
export function sqlType(t) {
  const n = String(t.type || '').toLowerCase();
  const len = Number(t.maxLength);
  const chars = (unicode) => {
    const l = len === -1 ? sql.MAX : unicode ? len / 2 : len;
    return l;
  };
  switch (n) {
    case 'varchar':
      return sql.VarChar(chars(false));
    case 'nvarchar':
      return sql.NVarChar(chars(true));
    case 'char':
      return sql.Char(chars(false));
    case 'nchar':
      return sql.NChar(chars(true));
    case 'int':
      return sql.Int;
    case 'smallint':
      return sql.SmallInt;
    case 'tinyint':
      return sql.TinyInt;
    case 'bigint':
      return sql.BigInt;
    case 'bit':
      return sql.Bit;
    case 'decimal':
    case 'numeric':
      return sql.Decimal(Number(t.precision) || 18, Number(t.scale) || 0);
    case 'money':
      return sql.Money;
    case 'float':
      return sql.Float;
    case 'datetime':
      return sql.DateTime;
    case 'smalldatetime':
      return sql.SmallDateTime;
    case 'date':
      return sql.Date;
    case 'datetime2':
      return sql.DateTime2;
    case 'image':
      return sql.Image;
    case 'varbinary':
      return sql.VarBinary(len === -1 ? sql.MAX : len);
    case 'ntext':
      return sql.NText;
    case 'text':
      return sql.Text;
    default:
      throw new Error(`Kiểu tham số chưa hỗ trợ: ${n}`);
  }
}

/**
 * Tham số có giá trị mặc định khai trong đầu SP (`@X int = -1`). sys.parameters không cho biết điều này
 * với SP viết bằng T-SQL (has_default_value luôn 0) → đọc từ OBJECT_DEFINITION.
 */
export function parseSpDefaults(def) {
  const text = String(def || '').replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const m = /\b(?:proc|procedure)\s+[^\s(]+\s*\(?([\s\S]*?)\)?\s*\bas\b/i.exec(text);
  const out = new Set();
  if (!m) return out;
  for (const part of m[1].split(/,(?![^()]*\))/)) {
    const p = /@(\w+)[^=]*=/.exec(part);
    if (p) out.add(p[1].toLowerCase());
  }
  return out;
}

/** Giá trị như model WinSoft (eClinicModel *Inf) khi trường không gán: chuỗi "" · số 0 · bit false · ảnh/ngày NULL. */
export function winsoftZero(t) {
  const n = String(t.type || '').toLowerCase();
  if (/char|text/.test(n)) return '';
  if (n === 'bit') return false;
  if (/int|decimal|numeric|money|float|real/.test(n)) return 0;
  return null;
}

/**
 * Gọi 1 SP trong danh sách. values: { TenThamSo: giá trị } (không có @). Khóa không phải tham số của SP → lỗi.
 * Tham số không truyền: SP có khai mặc định → để SP dùng mặc định; không có → giá trị như model WinSoft (winsoftZero).
 */
export async function callSp(ctx, name, values = {}) {
  if (!ALL_SPS.has(name)) throw new Error(`SP ${name} không nằm trong danh sách được ghi`);
  const params = await ctx.spParams(name);
  if (!params.length && Object.keys(values).length) throw new Error(`Không thấy SP ${name} (hoặc SP không có tham số) trên DB này`);
  const byName = new Map(params.map((p) => [p.name.replace(/^@/, '').toLowerCase(), p]));
  for (const k of Object.keys(values)) {
    if (!byName.has(k.toLowerCase())) throw new Error(`SP ${name} không có tham số @${k}`);
  }
  const lower = Object.fromEntries(Object.entries(values).map(([k, v]) => [k.toLowerCase(), v]));
  const defaults = ctx.spDefaults ? await ctx.spDefaults(name) : new Set();
  const inputs = [];
  const outputs = [];
  for (const p of params) {
    const key = p.name.replace(/^@/, '');
    const v = lower[key.toLowerCase()];
    if (p.isOutput) outputs.push({ name: key, type: p });
    else if (v !== undefined) {
      // decimal/numeric > 15 chữ số (vd RowID_General 19 số): mssql đi qua JS number → làm tròn. Gửi chuỗi số dạng varchar,
      // SQL Server tự đổi sang numeric chính xác.
      const big = /^(decimal|numeric)$/i.test(String(p.type)) && typeof v === 'string' && /^-?\d{16,38}$/.test(v);
      // Chuỗi dài hơn khai báo: SQL Server cắt ngầm khi WinSoft (ADO.NET) gọi SP; tedious thì báo lỗi TDS → cắt như SQL Server.
      const max = Number(p.maxLength);
      const cap = /^n(var)?char$/i.test(String(p.type)) ? max / 2 : /^(var)?char$/i.test(String(p.type)) ? max : -1;
      const val = typeof v === 'string' && cap > 0 && v.length > cap ? v.slice(0, cap) : v;
      inputs.push({ name: key, type: big ? { ...p, type: 'varchar', maxLength: 40 } : p, value: val });
    }
    else if (!defaults.has(key.toLowerCase())) inputs.push({ name: key, type: p, value: winsoftZero(p) });
  }
  ctx.calls?.push(name);
  return ctx.exec(name, inputs, outputs);
}

/** ctx thật từ giao dịch mssql. */
export function txContext(tx) {
  const cache = new Map();
  return {
    calls: [],
    async spParams(name) {
      if (cache.has(name)) return cache.get(name);
      const r = await new sql.Request(tx).input('n', sql.NVarChar(256), name).query(`
        SELECT p.name, t.name AS type, p.max_length AS maxLength, p.precision, p.scale, p.is_output AS isOutput
        FROM sys.parameters p JOIN sys.types t ON t.user_type_id = p.user_type_id
        WHERE p.object_id = OBJECT_ID(@n) ORDER BY p.parameter_id`);
      cache.set(name, r.recordset);
      return r.recordset;
    },
    async spDefaults(name) {
      const k = `def:${name}`;
      if (cache.has(k)) return cache.get(k);
      const r = await new sql.Request(tx).input('n', sql.NVarChar(256), name).query('SELECT OBJECT_DEFINITION(OBJECT_ID(@n)) AS d');
      const s = parseSpDefaults(r.recordset[0]?.d);
      cache.set(k, s);
      return s;
    },
    /** Request đọc trong cùng giao dịch (SP xem / SELECT của WinSoft). */
    request: () => new sql.Request(tx),
    /** Câu lệnh WinSoft trong WINSOFT_STMTS (không nhận câu khác). */
    async stmt(name, params = {}) {
      const text = WINSOFT_STMTS[name];
      if (!text) throw new Error(`Câu lệnh ${name} không nằm trong danh sách WinSoft`);
      const req = new sql.Request(tx);
      for (const [k, [type, v]] of Object.entries(params)) req.input(k, type, v);
      this.calls?.push(`stmt:${name}`);
      return (await req.query(text)).rowsAffected?.[0] ?? 0;
    },
    async exec(name, inputs, outputs) {
      const req = new sql.Request(tx);
      for (const i of inputs) req.input(i.name, sqlType(i.type), i.value);
      for (const o of outputs) req.output(o.name, sqlType(o.type));
      const r = await req.execute(name);
      return { output: r.output || {}, recordset: r.recordset || [], returnValue: r.returnValue };
    },
    async query(text, params = {}) {
      const req = new sql.Request(tx);
      for (const [k, [type, v]] of Object.entries(params)) req.input(k, type, v);
      return (await req.query(text)).recordset;
    },
    /** Như query nhưng mỗi dòng là mảng theo thứ tự cột (SP WinSoft đọc theo chỉ số cột, có cột trùng tên). */
    async queryRows(text, params = {}) {
      const req = new sql.Request(tx);
      req.arrayRowMode = true;
      for (const [k, [type, v]] of Object.entries(params)) req.input(k, type, v);
      return (await req.query(text)).recordset;
    },
  };
}

export function writeLog(entry) {
  try {
    fs.mkdirSync(LOG_DIR(), { recursive: true });
    fs.appendFileSync(path.join(LOG_DIR(), 'winsoft-write.log.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n', { mode: 0o600 });
  } catch (err) {
    console.warn(`[winsoft-write] không ghi được nhật ký: ${err.message}`);
  }
}

/**
 * Chạy 1 nghiệp vụ ghi trong giao dịch. connect(): mở pool GHI (không readOnlyIntent).
 * fn(ctx) → kết quả. mode 'commit' | 'rollback'.
 */
export async function runWrite({ code, isCopy, by, op, mode = 'commit', connect, fn, env = process.env, makeCtx = txContext }) {
  const allow = writeAllowed(code, isCopy, env);
  if (!allow.ok) return { ok: false, status: 403, error: allow.error };
  const started = Date.now();
  const pool = await connect();
  const tx = pool.transaction ? pool.transaction() : new sql.Transaction(pool);
  let ctx;
  try {
    await tx.begin(sql.ISOLATION_LEVEL.READ_COMMITTED);
    ctx = makeCtx(tx);
    // Bản sao: xác nhận đúng là SQL Server trong Docker (Linux, bản Developer) trước khi ghi —
    // server WinSoft thật của cơ sở là SQL Server 2016 trên Windows.
    if (allow.source === 'copy') {
      const info = (await ctx.query(
        "SELECT CAST(SERVERPROPERTY('Edition') AS nvarchar(128)) AS edition, @@VERSION AS version, (SELECT COUNT(*) FROM sys.identity_columns ic JOIN sys.tables t ON t.object_id = ic.object_id) AS identityCols",
        {}
      ))[0];
      const why = copyServerProblem(info);
      if (why) throw new Error(why);
    }
    const result = await fn(ctx);
    // saved:false (bị chặn / cần xác nhận / SP báo lỗi giữa chừng) → hoàn tác cả giao dịch, không để ghi dở
    if (mode === 'rollback' || result?.saved === false) await tx.rollback();
    else await tx.commit();
    writeLog({ by, code, source: allow.source, op, mode, ok: true, sps: ctx.calls, ms: Date.now() - started, ref: result?.logRef });
    return { ok: true, mode, source: allow.source, ms: Date.now() - started, ...result };
  } catch (err) {
    try {
      await tx.rollback();
    } catch {
      /* đã hoàn tác / chưa bắt đầu */
    }
    writeLog({ by, code, source: allow.source, op, mode, ok: false, sps: ctx?.calls, error: err.message, ms: Date.now() - started });
    return { ok: false, status: 400, error: err.message || String(err) };
  } finally {
    await pool.close?.().catch?.(() => {});
  }
}

/** Cấu hình pool GHI từ cấu hình đọc (bỏ readOnlyIntent, timeout dài hơn). */
export function writeConfig(readConfig) {
  return {
    ...readConfig,
    options: { ...readConfig.options, readOnlyIntent: false, requestTimeout: 30000 },
    pool: { max: 1, min: 0, idleTimeoutMillis: 1000 },
  };
}
