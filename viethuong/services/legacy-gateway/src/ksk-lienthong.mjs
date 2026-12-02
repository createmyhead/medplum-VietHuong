/**
 * Liên thông dữ liệu khám sức khỏe (KSK định kỳ) lên Trục dữ liệu / Cổng dữ liệu sức khỏe Bộ Y tế
 * — QĐ 1551/QĐ-BYT (31/5/2026) sửa đổi bởi QĐ 2062/QĐ-BYT (07/7/2026):
 *   Phụ lục 01: đặc tả trường dữ liệu phiếu KSK (3 nhóm tuổi: <6, 6–<18, ≥18)
 *   Phụ lục 02: bản tin đồng bộ — POST /api/auth/login → Bearer; POST /api/platform/data-sync/push
 *               headers service-type=100; body { header, data (file JSON/XML base64), signature }
 *               header: version, sender_id (mã CSKCB 13 số), receiver_id (TDLBYT), txn_type=sync_checkup,
 *                       msg_id, msg_type=101, data_type (json/base64 | xml/base64), send_datetime (epoch ms 13 số)
 *               signature = UPPER(RSASHA256( UPPER(SHA256(header)) + "." + UPPER(SHA256(data)), khóa riêng BYT cấp ))
 *
 * Nguồn: CSDL WinSoft (CHỈ SELECT) — health_MedicalRecordOutput_KSK + các bảng khám chuyên khoa health_*.
 *
 * AN TOÀN:
 *   - Mặc định KHÔNG gọi mạng (chạy thử: dựng + ký bản tin để xem). Chỉ gửi khi KSK_CONG_ENABLED=1 VÀ người dùng xác nhận.
 *   - Địa chỉ mặc định là SANDBOX (api-sandbox.emrhub.vn); production phải đặt KSK_CONG_BASE_URL rõ ràng.
 *   - Tài khoản / khóa đọc từ services/legacy-gateway/.env + .secrets (không commit, không ghi log).
 *
 * CHƯA XÁC NHẬN (cần đối chiếu bản PDF Phụ lục 02/03 QĐ 2062 hoặc hỏi Sở Y tế / TTTYQG):
 *   - Cấu trúc gốc file data (đang dùng JSON { HO_SO_KSK: [...] }, mỗi người 1 bản tin);
 *   - Mã danh mục DOI_TUONG / NGUON_CHI_TRA / MA_LOAI_KCB (đang lấy theo cấu hình, có giá trị mặc định);
 *   - Mã hóa chữ ký (đang để HEX in hoa — suy từ bước UPPER) và định dạng CKS_BENH_VIEN.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import sql from 'mssql';
import { birthDate } from './emr-sync.mjs';

export const KSK_BASE = (process.env.KSK_CONG_BASE_URL || 'https://api-sandbox.emrhub.vn').replace(/\/$/, '');
export const kskEnabled = () => process.env.KSK_CONG_ENABLED === '1';
const s = (v) => (v == null ? '' : String(v)).trim();

function siteEnv(code, key) {
  const prefixes = code === '75298' ? ['LEGACY_75298_', 'LEGACY_DQ_'] : [`LEGACY_${code}_`];
  for (const p of prefixes) {
    const v = process.env[`${p}${key}`];
    if (v != null && v !== '') return v;
  }
  return undefined;
}

/** Cấu hình liên thông KSK của 1 cơ sở. */
export function kskConfig(code) {
  return {
    senderId: siteEnv(code, 'KSK_SENDER_ID') || '', // mã CSKCB 13 số (GLN) do Cục QLKCB cấp
    user: siteEnv(code, 'KSK_USER'),
    pass: siteEnv(code, 'KSK_PASS'),
    keyPath: siteEnv(code, 'KSK_RSA_KEY'), // khóa riêng (PEM) trong cặp khóa Trục BYT cấp
    keyPass: siteEnv(code, 'KSK_RSA_KEY_PASS'),
    caKeyPath: siteEnv(code, 'SIGN_KEY'), // chứng thư số cơ sở (đã dùng cho BHYT) → CKS_BENH_VIEN
    caKeyPass: siteEnv(code, 'SIGN_KEY_PASS'),
    kskDb: siteEnv(code, 'KSK_DB') || process.env.KSK_DB || '',
    receiverId: process.env.KSK_RECEIVER_ID || 'TDLBYT',
    version: process.env.KSK_MSG_VERSION || '1.0',
    doiTuong: siteEnv(code, 'KSK_DOI_TUONG') || process.env.KSK_DOI_TUONG || 'KSK',
    nguonChiTra: siteEnv(code, 'KSK_NGUON_CHI_TRA') || process.env.KSK_NGUON_CHI_TRA || '2',
    maLoaiKcb: process.env.KSK_MA_LOAI_KCB || '01',
  };
}

export function kskStatus(code) {
  const c = kskConfig(code);
  let key = { configured: false };
  if (c.keyPath) {
    try {
      crypto.createPrivateKey({ key: fs.readFileSync(c.keyPath, 'utf8'), passphrase: c.keyPass });
      key = { configured: true };
    } catch (err) {
      key = { configured: false, error: `Không đọc được khóa: ${err.message}` };
    }
  }
  return {
    base: KSK_BASE,
    sandbox: /sandbox/.test(KSK_BASE),
    enabled: kskEnabled(),
    senderId: c.senderId || null,
    account: c.user ? c.user.replace(/.(?=.{3})/g, '*') : null,
    rsaKey: key,
    caKey: !!c.caKeyPath,
    defaults: { doiTuong: c.doiTuong, nguonChiTra: c.nguonChiTra, maLoaiKcb: c.maLoaiKcb },
  };
}

// ---------------------------------------------------------------- đọc WinSoft (chỉ SELECT)

const RANGE = 'CAST(pr.CreateDate AS date) BETWEEN @f AND @t';
/**
 * Kết quả KSK (phiếu kết luận + khám chuyên khoa) WinSoft lưu ở CSDL riêng (mặc định winsoftBase — ConnectDB_Base
 * của e.Medical), cùng server với iHIS. Lượt tiếp nhận / bệnh nhân lấy ở CSDL chính (cùng PatientReceiveID).
 */
const safeDb = (v) => (/^[A-Za-z0-9_]{1,64}$/.test(String(v || '')) ? String(v) : null);

/** Tìm CSDL chứa bảng KSK (health_MedicalRecordOutput_KSK) trên server — chỉ đọc catalog. */
export async function findKskDb(pool, preferred) {
  const cands = [safeDb(preferred), 'winsoftBase'].filter(Boolean);
  const dbs = ((await pool.request().query('SELECT name FROM sys.databases WHERE state = 0')).recordset || []).map((r) => r.name);
  for (const n of [...cands, ...dbs.filter((d) => !cands.includes(d))]) {
    if (!safeDb(n) || !dbs.includes(n)) continue;
    const r = await pool.request().query(`SELECT OBJECT_ID(N'[${n}].dbo.health_MedicalRecordOutput_KSK') AS id`);
    if (r.recordset?.[0]?.id) return n;
  }
  return null;
}

export async function readKsk(pool, { from, to, receiveIds, kskDb }) {
  const db = safeDb(kskDb);
  if (!db) throw new Error('Không thấy CSDL KSK (bảng health_MedicalRecordOutput_KSK) trên server — đặt LEGACY_<mã>_KSK_DB');
  const H = (t) => `[${db}].dbo.${t}`;
  const BASE_FROM = `FROM ${H('health_MedicalRecordOutput_KSK')} m INNER JOIN PatientReceive pr ON pr.PatientReceiveID = m.PatientReceiveID`;
  const ids = (receiveIds || []).map((x) => String(x)).filter((x) => /^\d+$/.test(x));
  const idCond = ids.length ? ` AND pr.PatientReceiveID IN (${ids.join(',')})` : '';
  const q = async (text) => {
    const rq = pool.request().input('f', sql.Date, from).input('t', sql.Date, to);
    return (await rq.query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; ${text}`)).recordset || [];
  };
  const warnings = [];
  const opt = async (name, text) => {
    try {
      return await q(text);
    } catch (err) {
      warnings.push(`${name}: ${err.message}`);
      return [];
    }
  };
  const W = `WHERE ${RANGE}${idCond}`;
  const base = await q(`SELECT m.PatientReceiveID, m.PatientCode, m.PostingDate, m.DateIn, m.HourIn, m.KL_KetLuan, m.KL_DeNghi,
        m.KL_PhanLoai_SK, m.KL_iSDuSucKhoe, m.KL_iSKhongDuSucKhoe, m.ICD10_Ma, m.ICD10_Name, m.TS_TheLuc_Loai, m.SoKSK,
        m.TS_CN_BanThan, m.TS_CN_PTTT, m.TS_CN_Thuoc, m.TS_GD_Cha, m.TS_GD_Me, m.TS_GD_Vo_Chong, m.TS_GD_Anh_Chi_Em, m.TS_GD_Khac,
        m.KL_PhanLoai_EmployeeCodeDoctor, pr.CreateDate, pr.Reason, pr.MA_LK,
        p.PatientName, p.PatientGender, p.PatientBirthday, p.PatientBirthyear, p.CMND, p.PatientMobile, p.PatientAddress
      ${BASE_FROM} INNER JOIN Patients p ON p.PatientCode = m.PatientCode ${W}
      ORDER BY pr.PatientReceiveID`);
  const [phanLoai, codes, doctors, vitals, noi, ngoai, mat, tmh, rhm, daLieu, phuKhoa, labs] = await Promise.all([
    opt('Danh mục phân loại', `SELECT ID, TenLoai FROM ${H('health_PhanLoai')}`),
    opt(
      'Mã dân tộc / nghề / địa bàn',
      `SELECT pr.PatientReceiveID, dt.EThnic_Code, nn.CareerCode_BHYT, w.WardCode_BHYT, w.ProvincialCode
         ${BASE_FROM} INNER JOIN Patients p ON p.PatientCode = m.PatientCode
         LEFT JOIN Catalog_EThnic dt ON dt.EThnicID = pr.EThnicID LEFT JOIN Career nn ON nn.CareerCode = pr.CareerCode
         LEFT JOIN Catalog_Ward w ON w.WardCode = p.WardCode ${W}`
    ),
    opt('Bác sĩ kết luận', `SELECT EmployeeCode, EmployeeName FROM ${H('health_Employee')}`),
    opt('Sinh hiệu KSK', `SELECT m.PatientReceiveID, m.Pulse, m.BloodPressure, m.BloodPressure1, m.Weight, m.Hight, m.BMI ${BASE_FROM} ${W}`),
    opt(
      'Khám nội',
      `SELECT k.PatientReceiveID, k.HoHap, k.TuanHoan, k.TieuHoa, k.TietNieu, k.NoiTiet, k.CoXuong, k.ThanKinh, k.TamThan,
              k.HoHapPL, k.TuanHoanPL, k.TieuHoaPL, k.TietNieuPL, k.NoiTietPL, k.CoXuongPL, k.ThanKinhPL, k.TamThanPL
         FROM ${H('health_NoiKhoa')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`
    ),
    opt('Khám ngoại', `SELECT k.PatientReceiveID, k.NgoaiKhoa, k.PhanLoai FROM ${H('health_NgoaiKhoa')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`),
    opt(
      'Khám mắt',
      `SELECT k.PatientReceiveID, k.MatPhai, k.MatTrai, k.GlassesMatPhai, k.GlassesMatTrai, k.BenhKhac, k.PhanLoai
         FROM ${H('health_Mat')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`
    ),
    opt(
      'Khám TMH',
      `SELECT k.PatientReceiveID, k.RightNoiThuong, k.RightNoiTham, k.LeftNoiThuong, k.LeftNoiTham, k.BenhKhac, k.PhanLoai
         FROM ${H('health_TaiMuiHong')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`
    ),
    opt(
      'Khám RHM',
      `SELECT k.PatientReceiveID, k.HamTren, k.HamDuoi, k.BenhKhac, k.PhanLoai
         FROM ${H('health_RangHamMat')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`
    ),
    opt('Khám da liễu', `SELECT k.PatientReceiveID, k.DaLieu, k.PhanLoai FROM ${H('health_DaLieu')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`),
    opt('Khám phụ khoa', `SELECT k.PatientReceiveID, k.PhuKhoa, k.PhanLoai FROM ${H('health_PhuKhoa')} k INNER JOIN PatientReceive pr ON pr.PatientReceiveID = k.PatientReceiveID ${W}`),
    opt(
      'Kết quả xét nghiệm',
      `SELECT le.PatientReceiveID, d.ServiceCode, d.LaboratoryName, d.ValuesEntry, d.UnitValues, d.Ma_ChiSoXN_CLS, le.Conclusion, d.STT
         FROM ServiceLaboratoryDetail d INNER JOIN ServiceLaboratoryEntry le ON le.RowID = d.RowIDLaboratoryEnTry
         INNER JOIN PatientReceive pr ON pr.PatientReceiveID = le.PatientReceiveID
         WHERE ${RANGE}${idCond} AND pr.PatientReceiveID IN (SELECT PatientReceiveID FROM ${H('health_MedicalRecordOutput_KSK')})`
    ),
  ]);
  return { base, phanLoai, codes, doctors, vitals, noi, ngoai, mat, tmh, rhm, daLieu, phuKhoa, labs, warnings };
}

// ---------------------------------------------------------------- ánh xạ → Phụ lục 01 (thuần, test được)

const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
/** "Loại II" / "II" / "2" → 2 */
export function loaiSo(name, id) {
  const t = s(name).toUpperCase();
  const m = /\b(V|IV|III|II|I)\b/.exec(t.replace(/LO[AẠ]I/g, ' '));
  if (m) return ROMAN[m[1]];
  const n = /(\d)/.exec(t);
  if (n) return Number(n[1]);
  const i = Number(id);
  return i >= 1 && i <= 5 ? i : undefined;
}
const pad = (n) => String(n).padStart(2, '0');
/** Date đọc từ SQL (giờ VN, mssql coi như UTC) → yyyyMMddHHmm */
export function ymdhm(d) {
  if (!d) return '';
  const t = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(t.getTime())) return '';
  return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}${pad(t.getUTCHours())}${pad(t.getUTCMinutes())}`;
}
function ngaySinh12(birthday, birthyear) {
  const b = birthDate(birthday, birthyear);
  if (!b) return '';
  return b.length === 4 ? `${b}00000000` : `${b.replace(/-/g, '')}0000`;
}
function tuoiTai(ns12, vao12) {
  if (ns12.length < 8 || vao12.length < 8) return undefined;
  const [y1, m1, d1] = [ns12.slice(0, 4), ns12.slice(4, 6), ns12.slice(6, 8)].map(Number);
  const [y2, m2, d2] = [vao12.slice(0, 4), vao12.slice(4, 6), vao12.slice(6, 8)].map(Number);
  let a = y2 - y1;
  if (m1 && (m2 < m1 || (m2 === m1 && d2 < d1))) a--;
  return a;
}
const join = (...v) => v.map(s).filter(Boolean).join('; ');
const by = (rows, id) => rows.find((r) => String(r.PatientReceiveID) === String(id)) || {};

export const REQUIRED = {
  C: ['HO_TEN', 'GIOI_TINH', 'NGAY_SINH', 'MA_DAN_TOC', 'SO_CCCD', 'DIA_CHI', 'MATINH_CU_TRU', 'MAXA_CU_TRU', 'MA_NGHE_NGHIEP', 'LY_DO_VV', 'MA_CSKCB', 'MA_GTIN_CSKCB', 'DOI_TUONG', 'NGUON_CHI_TRA', 'MA_LOAI_KCB', 'NGAY_VAO', 'PHAN_LOAI_SK'],
  B: ['HO_TEN', 'GIOI_TINH', 'NGAY_SINH', 'MA_DAN_TOC', 'SO_CCCD', 'DIA_CHI', 'MATINH_CU_TRU', 'MAXA_CU_TRU', 'LY_DO_VV', 'MA_CSKCB', 'MA_GTIN_CSKCB', 'DOI_TUONG', 'NGUON_CHI_TRA', 'MA_LOAI_KCB', 'NGAY_VAO', 'PHAN_LOAI_SK'],
};

/**
 * 1 lượt KSK WinSoft → bản ghi theo Phụ lục 01 (nhóm C: ≥18 tuổi; B: 6–<18; A: <6 — chưa hỗ trợ).
 * Trả { group, record, missing[], tuoi }.
 */
export function buildKskRecord(cs, cfg, data, row) {
  const id = row.PatientReceiveID;
  const pl = (v) => loaiSo(data.phanLoai.find((x) => String(x.ID) === String(v))?.TenLoai, v);
  const code = by(data.codes, id);
  const vt = by(data.vitals, id);
  const noi = by(data.noi, id);
  const ngoai = by(data.ngoai, id);
  const mat = by(data.mat, id);
  const tmh = by(data.tmh, id);
  const rhm = by(data.rhm, id);
  const da = by(data.daLieu, id);
  const pk = by(data.phuKhoa, id);
  const ns = ngaySinh12(row.PatientBirthday, row.PatientBirthyear);
  const vao = ymdhm(row.DateIn || row.CreateDate);
  const tuoi = tuoiTai(ns, vao);
  const group = tuoi == null ? 'C' : tuoi < 6 ? 'A' : tuoi < 18 ? 'B' : 'C';
  const g = Number(row.PatientGender);
  const bmi = s(vt.BMI) || (Number(vt.Weight) > 0 && Number(vt.Hight) > 0 ? (Number(vt.Weight) / (Number(vt.Hight) / 100) ** 2).toFixed(1) : '');
  const cls = data.labs
    .filter((l) => String(l.PatientReceiveID) === String(id) && s(l.ValuesEntry))
    .sort((a, b) => Number(a.STT || 0) - Number(b.STT || 0))
    .map((l) => ({
      MA_DICH_VU: s(l.ServiceCode),
      MA_CHI_SO: s(l.Ma_ChiSoXN_CLS) || s(l.LaboratoryName),
      TEN_CHI_SO: s(l.LaboratoryName),
      GIA_TRI: s(l.ValuesEntry),
      DON_VI_DO: s(l.UnitValues),
      MO_TA: '',
      KET_LUAN: s(l.Conclusion),
    }));
  const common = {
    HO_TEN: s(row.PatientName),
    GIOI_TINH: g === 1 ? 1 : g === 0 ? 2 : 3,
    NGAY_SINH: ns,
    MA_DAN_TOC: s(code.EThnic_Code),
    SO_CCCD: /^\d{9,12}$/.test(s(row.CMND)) ? s(row.CMND) : '',
    DIA_CHI: s(row.PatientAddress),
    MATINH_CU_TRU: s(code.ProvincialCode),
    MAXA_CU_TRU: s(code.WardCode_BHYT),
    DIEN_THOAI: s(row.PatientMobile),
    LY_DO_VV: s(row.Reason) || 'Khám sức khỏe định kỳ',
    MA_LK: s(row.MA_LK) || s(id),
    MA_CSKCB: cs,
    MA_GTIN_CSKCB: cfg.senderId,
    DOI_TUONG: cfg.doiTuong,
    NGUON_CHI_TRA: Number(cfg.nguonChiTra),
    MA_LOAI_KCB: cfg.maLoaiKcb,
    NGAY_VAO: vao,
    TSGD_MAC_BENH: join(row.TS_GD_Cha, row.TS_GD_Me, row.TS_GD_Vo_Chong, row.TS_GD_Anh_Chi_Em, row.TS_GD_Khac) ? 1 : 0,
    TSGD_MA_BENH: join(row.TS_GD_Cha, row.TS_GD_Me, row.TS_GD_Vo_Chong, row.TS_GD_Anh_Chi_Em, row.TS_GD_Khac),
    TSBT_MAC_BENH: s(row.TS_CN_BanThan) ? 1 : 0,
    TSBT_MA_BENH: s(row.TS_CN_BanThan),
    CHIEU_CAO: Number(vt.Hight) || undefined,
    CAN_NANG: s(vt.Weight),
    CHI_SO_BMI: bmi,
    MACH: s(vt.Pulse),
    HUYET_AP: s(vt.BloodPressure) ? `${s(vt.BloodPressure)}/${s(vt.BloodPressure1)}` : '',
    KHAM_THE_LUC_PL: pl(row.TS_TheLuc_Loai),
    KHONG_KINH_MAT_PHAI: s(mat.MatPhai),
    KHONG_KINH_MAT_TRAI: s(mat.MatTrai),
    CO_KINH_MAT_PHAI: s(mat.GlassesMatPhai),
    CO_KINH_MAT_TRAI: s(mat.GlassesMatTrai),
    BENH_KHAC_MAT: s(mat.BenhKhac),
    TAI_TRAI_NOI_THUONG: s(tmh.LeftNoiThuong),
    TAI_TRAI_NOI_THAM: s(tmh.LeftNoiTham),
    TAI_PHAI_NOI_THUONG: s(tmh.RightNoiThuong),
    TAI_PHAI_NOI_THAM: s(tmh.RightNoiTham),
    HAM_TREN: s(rhm.HamTren),
    HAM_DUOI: s(rhm.HamDuoi),
    PHAN_LOAI_SK: pl(row.KL_PhanLoai_SK),
    KET_LUAN_BENH: s(row.ICD10_Ma),
    CHI_TIET_CLS: cls,
  };
  let record;
  if (group === 'B') {
    record = {
      ...common,
      NHI_KHOA_TUAN_HOAN: s(noi.TuanHoan),
      NHI_KHOA_HO_HAP: s(noi.HoHap),
      NHI_KHOA_TIEU_HOA: s(noi.TieuHoa),
      NHI_KHOA_THAN_TN_SD: s(noi.TietNieu),
      NHI_KHOA_THAN_KINH: s(noi.ThanKinh),
      NHI_KHOA_TAM_THAN: s(noi.TamThan),
      NHI_KHOA_LAM_SANG_KHAC: join(ngoai.NgoaiKhoa, da.DaLieu),
      BENH_TAI_MUI_HONG: s(tmh.BenhKhac),
      BENH_RANG_HAM_MAT: s(rhm.BenhKhac),
      CAC_VAN_DE_SUC_KHOE: join(row.KL_KetLuan, row.KL_DeNghi),
    };
  } else {
    record = {
      ...common,
      MA_NGHE_NGHIEP: s(code.CareerCode_BHYT),
      TSBT_TEN_THUOC_LIEU_LUONG: s(row.TS_CN_Thuoc),
      NOI_KHOA_TUAN_HOAN: s(noi.TuanHoan),
      NOI_KHOA_TUAN_HOAN_PL: pl(noi.TuanHoanPL),
      NOI_KHOA_HO_HAP: s(noi.HoHap),
      NOI_KHOA_HO_HAP_PL: pl(noi.HoHapPL),
      NOI_KHOA_TIEU_HOA: s(noi.TieuHoa),
      NOI_KHOA_TIEU_HOA_PL: pl(noi.TieuHoaPL),
      NOI_KHOA_THAN_TN_SD: s(noi.TietNieu),
      NOI_KHOA_THAN_TN_SD_PL: pl(noi.TietNieuPL),
      NOI_KHOA_NOI_TIET: s(noi.NoiTiet),
      NOI_KHOA_NOI_TIET_PL: pl(noi.NoiTietPL),
      NOI_KHOA_CO_XUONG_KHOP: s(noi.CoXuong),
      NOI_KHOA_CO_XUONG_KHOP_PL: pl(noi.CoXuongPL),
      NOI_KHOA_THAN_KINH: s(noi.ThanKinh),
      NOI_KHOA_THAN_KINH_PL: pl(noi.ThanKinhPL),
      NOI_KHOA_TAM_THAN: s(noi.TamThan),
      NOI_KHOA_TAM_THAN_PL: pl(noi.TamThanPL),
      KET_QUA_KHAM_NGOAI_KHOA: s(ngoai.NgoaiKhoa),
      KHAM_NGOAI_KHOA_PL: pl(ngoai.PhanLoai),
      KET_QUA_KHAM_DA_LIEU: s(da.DaLieu),
      KHAM_DA_LIEU_PL: pl(da.PhanLoai),
      KET_QUA_KHAM_SAN_PHU_KHOA: s(pk.PhuKhoa),
      KHAM_SAN_PHU_KHOA_PL: pl(pk.PhanLoai),
      KHAM_MAT_PL: pl(mat.PhanLoai),
      BENH_KHAC_TAI_MUI_HONG: s(tmh.BenhKhac),
      KHAM_TAI_MUI_HONG_PL: pl(tmh.PhanLoai),
      BENH_KHAC_RANG_HAM_MAT: s(rhm.BenhKhac),
      KHAM_RANG_HAM_MAT_PL: pl(rhm.PhanLoai),
      CAC_BENH_TAT_NEU_CO: join(row.KL_KetLuan, row.KL_DeNghi),
    };
  }
  // bỏ trường rỗng (giữ 0)
  for (const k of Object.keys(record)) if (record[k] === '' || record[k] === undefined) delete record[k];
  const missing = group === 'A' ? ['Nhóm dưới 6 tuổi: dùng mẫu KSK trẻ em (chưa hỗ trợ)'] : REQUIRED[group].filter((k) => record[k] === undefined || record[k] === '');
  const doctor = s(data.doctors.find((d) => s(d.EmployeeCode) === s(row.KL_PhanLoai_EmployeeCodeDoctor))?.EmployeeName);
  return { group, tuoi, record, missing, doctor };
}

// ---------------------------------------------------------------- ký + bản tin (Phụ lục 02)

const sha256U = (t) => crypto.createHash('sha256').update(t, 'utf8').digest('hex').toUpperCase();
const minify = (t) => t.replace(/\s+/g, '');

function loadKey(path, passphrase) {
  return crypto.createPrivateKey({ key: fs.readFileSync(path, 'utf8'), passphrase });
}

/** CKS_BENH_VIEN: ký bản ghi bằng chứng thư số của cơ sở (base64 RSA-SHA256 trên JSON bản ghi, chưa gồm trường CKS). */
export function signRecord(record, caKey) {
  if (!caKey) return record;
  const body = JSON.stringify(record);
  const sig = crypto.sign('sha256', Buffer.from(body, 'utf8'), caKey).toString('base64');
  return { ...record, CKS_BENH_VIEN: sig };
}

export function buildEnvelope(cfg, records, rsaKey, now = Date.now()) {
  const file = { HO_SO_KSK: records };
  const data = Buffer.from(JSON.stringify(file), 'utf8').toString('base64');
  const d = new Date(now + 7 * 3600000);
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  const header = {
    version: cfg.version,
    sender_id: cfg.senderId,
    receiver_id: cfg.receiverId,
    txn_type: 'sync_checkup',
    msg_id: `${cfg.senderId}${ymd}${crypto.randomUUID().replace(/-/g, '')}`,
    msg_type: '101',
    data_type: 'json/base64',
    send_datetime: String(now),
  };
  const C = `${sha256U(minify(JSON.stringify(header)))}.${sha256U(minify(data))}`;
  const signature = rsaKey ? crypto.sign('sha256', Buffer.from(C, 'utf8'), rsaKey).toString('hex').toUpperCase() : '';
  return { header, data, signature, checksumInput: C };
}

/** Kiểm tra lại chữ ký bản tin bằng khóa công khai (tự kiểm trước khi gửi). */
export function verifyEnvelope(env, publicKey) {
  const C = `${sha256U(minify(JSON.stringify(env.header)))}.${sha256U(minify(env.data))}`;
  return crypto.verify('sha256', Buffer.from(C, 'utf8'), publicKey, Buffer.from(env.signature, 'hex'));
}

async function postJson(path, body, headers = {}) {
  const res = await fetch(`${KSK_BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: '*/*', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60000),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 500) };
  }
  if (!res.ok) throw new Error(`Trục BYT HTTP ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
  return json;
}

/**
 * Chuẩn bị (và nếu được phép thì gửi) dữ liệu KSK.
 * items: [{ receiveId, record }]  · confirm: người dùng đã xác nhận gửi thật
 */
export async function kskPush(code, items, { confirm } = {}) {
  const cfg = kskConfig(code);
  const errors = [];
  if (!cfg.senderId) errors.push(`Thiếu mã CSKCB 13 số (LEGACY_${code}_KSK_SENDER_ID)`);
  let rsaKey;
  let pubKey;
  if (cfg.keyPath) {
    try {
      rsaKey = loadKey(cfg.keyPath, cfg.keyPass);
      pubKey = crypto.createPublicKey(rsaKey);
    } catch (err) {
      errors.push(`Không đọc được khóa RSA Trục BYT: ${err.message}`);
    }
  } else errors.push(`Thiếu khóa RSA do Trục BYT cấp (LEGACY_${code}_KSK_RSA_KEY)`);
  let caKey;
  if (cfg.caKeyPath) {
    try {
      caKey = loadKey(cfg.caKeyPath, cfg.caKeyPass);
    } catch (err) {
      errors.push(`Không đọc được chứng thư số cơ sở: ${err.message}`);
    }
  } else errors.push(`Chưa có chứng thư số cơ sở để ký CKS_BENH_VIEN (LEGACY_${code}_SIGN_KEY)`);

  const messages = items.map((it) => {
    const env = buildEnvelope(cfg, [signRecord(it.record, caKey)], rsaKey);
    return { receiveId: it.receiveId, env, selfCheck: pubKey && env.signature ? verifyEnvelope(env, pubKey) : null };
  });
  const preview = messages.map((m) => ({
    receiveId: m.receiveId,
    header: m.env.header,
    dataBytes: m.env.data.length,
    signature: m.env.signature ? `${m.env.signature.slice(0, 24)}…` : '(chưa ký — thiếu khóa)',
    selfCheck: m.selfCheck,
  }));
  const dry = {
    dryRun: true,
    url: `${KSK_BASE}/api/platform/data-sync/push`,
    sandbox: /sandbox/.test(KSK_BASE),
    errors,
    preview,
    sample: messages[0] ? { header: messages[0].env.header, data: JSON.parse(Buffer.from(messages[0].env.data, 'base64').toString('utf8')) } : null,
  };
  if (!confirm || !kskEnabled()) {
    return { ...dry, message: kskEnabled() ? 'Chạy thử — chưa xác nhận gửi' : 'Chưa bật gửi thật (KSK_CONG_ENABLED=1) — không gọi mạng' };
  }
  if (errors.length) return { ...dry, error: errors.join(' · ') };
  if (!cfg.user || !cfg.pass) return { ...dry, error: `Thiếu tài khoản Trục BYT (LEGACY_${code}_KSK_USER / _KSK_PASS)` };
  const login = await postJson('/api/auth/login', { username: cfg.user, password: cfg.pass });
  const token = login?.data?.token;
  if (!token) return { ...dry, error: `Đăng nhập Trục BYT thất bại: ${login?.header?.res_code || JSON.stringify(login).slice(0, 200)}` };
  const results = [];
  for (const m of messages) {
    try {
      const r = await postJson('/api/platform/data-sync/push', { header: m.env.header, data: m.env.data, signature: m.env.signature }, {
        authorization: `Bearer ${token}`,
        'service-type': '100',
      });
      const resCode = r?.header?.res_code || r?.res_code;
      results.push({
        receiveId: m.receiveId,
        ok: /SUCCESS/.test(String(resCode || '')) && !/FAIL|INVALID|MISSING/.test(String(resCode || '')),
        resCode,
        resMsg: r?.header?.res_msg || r?.res_msg,
        txnId: r?.header?.txn_id || r?.txn_id,
        msgId: m.env.header.msg_id,
        detail: r?.data,
      });
    } catch (err) {
      results.push({ receiveId: m.receiveId, ok: false, error: err.message, msgId: m.env.header.msg_id });
    }
  }
  return { dryRun: false, url: dry.url, results };
}
