/**
 * XML QĐ 130 / QĐ 4750 — cấu trúc + trường theo WinSoft (qd130.ts, qd130-spec.ts). XML0 check-in vẫn là bản tạm.
 * Gói KCB gửi cổng: XML1–11 + XML13–15; XML0 = check-in; XML12 = GĐYK (ngoài gói KCB).
 */

import { buildGiamDinhHs, hoSoFiles, QD130_KCB_KINDS, type Qd130HoSo, type Qd130Kind } from './qd130.ts';
import { hoSoFromInput, vn12 } from './qd130-map.ts';

export * from './qd130.ts';
export { hoSoFromInput, vn12, vn8, ngaySinh12, defaultMaNhom } from './qd130-map.ts';

export type Xml130Patient = {
  maBn?: string;
  hoTen: string;
  ngaySinh?: string;
  gioiTinh?: string;
  maThe?: string;
  maDkbd?: string;
  diaChi?: string;
  /** WinSoft p_130_xml1 */
  soCccd?: string;
  dienThoai?: string;
  maQuocTich?: string;
  maDanToc?: string;
  maNgheNghiep?: string;
  maTinhCuTru?: string;
  maHuyenCuTru?: string;
  maXaCuTru?: string;
  gtTheTu?: string;
  gtTheDen?: string;
};

export type Xml130ChiPhi = {
  maDichVu?: string;
  tenDichVu: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
  loai: 'thuoc' | 'dvkt' | 'vtyt' | 'kham';
  /** WinSoft p_130_xml2/3 */
  donViTinh?: string;
  maBacSi?: string;
  maKhoa?: string;
  maNhom?: string;
  mucHuong?: number;
  tyLeTtBh?: number;
  /** TYLE_TT_DV (dịch vụ thanh toán theo tỷ lệ) */
  tyLeTtDv?: number;
  /** TT_THAU (thuốc, VTYT) */
  ttThau?: string;
  /** DANG_BAO_CHE (thuốc) */
  dangBaoChe?: string;
  tBhtt?: number;
  tBncct?: number;
  ngayYl?: string;
  duongDung?: string;
  lieuDung?: string;
  hamLuong?: string;
  soDangKy?: string;
};

/** WinSoft p_130_xml4 — kết quả CLS */
export type Xml130Cls = {
  maChiSo: string;
  giaTri: string;
  donVi?: string;
  maDichVu?: string;
  tenChiSo?: string;
  moTa?: string;
  ketLuan?: string;
  ngayKq?: string;
  maBsDocKq?: string;
};

/** WinSoft p_130_xml5 — diễn biến LS (nhiều dòng) */
export type Xml130DienBien = {
  dienBienLs?: string;
  giaiDoanBenh?: string;
  hoiChan?: string;
  phauThuat?: string;
  thoiDiemDbls?: string;
  nguoiThucHien?: string;
};

export type Xml130OptionalDocs = {
  /** XML6 HIV — schema p_130_xml6 (WinSoft stub trống, giữ đủ trường) */
  hiv?: {
    maTheBhyt?: string;
    soCccd?: string;
    ngayKdHiv?: string;
    giaiDoanLamSang?: string;
    maPhacDoDieuTri?: string;
    maBacPhacDo?: string;
    soNgayCapThuocArv?: string;
    maCskcb?: string;
  };
  /** XML7 giấy ra viện — p_130_xml7 */
  raVien?: {
    soLuuTru?: string;
    maYte?: string;
    maKhoaRv?: string;
    ngayVao?: string;
    ngayRa?: string;
    chanDoanRv?: string;
    ppDieutri?: string;
    ghiChu?: string;
    maTtdv?: string;
    maBs?: string;
    tenBs?: string;
    ngayCt?: string;
    soNgayNghi?: string;
  };
  /** XML8 tóm tắt HSBA — p_130_xml8 */
  tomTat?: {
    maLoaiKcb?: string;
    chanDoanVao?: string;
    chanDoanRv?: string;
    qtBenhly?: string;
    tomtatKq?: string;
    ppDieutri?: string;
    ketQuaDtri?: string;
    maTtdv?: string;
    ngayCt?: string;
  };
  /** XML9 chứng sinh — p_130_xml9 */
  chungSinh?: {
    hoTenNnd?: string;
    ngaySinhNnd?: string;
    soCccdNnd?: string;
    hoTenCon?: string;
    gioiTinhCon?: string;
    ngaySinhCon?: string;
    canNangCon?: string;
    soCon?: string;
    maTtdv?: string;
  };
  /** XML10 nghỉ dưỡng thai — p_130_xml10 */
  duongThai?: {
    soSeri?: string;
    soCt?: string;
    soNgay?: number | string;
    donVi?: string;
    chanDoanRv?: string;
    tuNgay?: string;
    denNgay?: string;
    maTtdv?: string;
    tenBs?: string;
    maBs?: string;
    ngayCt?: string;
  };
  /** XML11 nghỉ hưởng BHXH — p_130_xml11 (có dữ liệu thật) */
  nghiBhxh?: {
    soCt?: string;
    soSeri?: string;
    soKcb?: string;
    donVi?: string;
    maBhxh?: string;
    maTheBhyt?: string;
    chanDoanRv?: string;
    ppDieutri?: string;
    soNgayNghi?: number | string;
    tuNgay?: string;
    denNgay?: string;
    hoTenCha?: string;
    hoTenMe?: string;
    maTtdv?: string;
    maBs?: string;
    ngayCt?: string;
    mauSo?: string;
  };
  /** XML12 giám định y khoa — p_130_xml12 */
  giamDinhYk?: {
    nguoiChuTri?: string;
    chucVu?: string;
    ngayHop?: string;
    hoTen?: string;
    soBienBan?: string;
    tyleTtctMoi?: string | number;
    tongTyleTtct?: string | number;
    ketQuaKham?: string;
  };
  /** XML13 chuyển tuyến — p_130_xml13 */
  chuyenTuyen?: {
    soHoso?: string;
    soChuyentuyen?: string;
    giayChuyenTuyen?: string;
    maCskcb?: string;
    maCskcbDi?: string;
    maCskcbDen?: string;
    hoTen?: string;
    ngaySinh?: string;
    gioiTinh?: string;
    maTheBhyt?: string;
    gtTheDen?: string;
    ngayVao?: string;
    ngayRa?: string;
    dauHieuLs?: string;
    chanDoanRv?: string;
    qtBenhly?: string;
    tomtatKq?: string;
    ppDieutri?: string;
    maBenhChinh?: string;
    maBenhKt?: string;
    tinhTrangCt?: string;
    maLoaiRv?: string;
    maLydoCt?: string;
    huongDieuTri?: string;
    phuongtienVc?: string;
    hotenNguoiHt?: string;
    chucdanhNguoiHt?: string;
    maBacSi?: string;
    maTtdv?: string;
  };
  /** XML14 hẹn khám lại — p_130_xml14 */
  henKham?: {
    soGiayhenKl?: string;
    maCskcb?: string;
    hoTen?: string;
    ngayHenKl?: string;
    chanDoanRv?: string;
    maBenhChinh?: string;
    maBenhKt?: string;
    maBacSi?: string;
    maTtdv?: string;
    ngayCt?: string;
  };
  /** XML15 lao — p_130_xml15 */
  lao?: {
    stt?: string;
    maBn?: string;
    hoTen?: string;
    soCccd?: string;
    phanloaiLaoVitri?: string;
    phanloaiLaoTs?: string;
    phanloaiLaoHiv?: string;
    loaiDtriLao?: string;
    ngayBdDtriLao?: string;
    phacdoDtriLao?: string;
    ngayKtDtriLao?: string;
    ketQuaDtriLao?: string;
    maCskcb?: string;
  };
};

export type Xml130Input = {
  maLk: string;
  maCskcb: string;
  ngayVao?: string;
  ngayRa?: string;
  maBenh?: string;
  tenBenh?: string;
  /** WinSoft: MA_BENH_CHINH / MA_BENH_KT */
  maBenhChinh?: string;
  maBenhKt?: string;
  maKhoa?: string;
  maLoaiKcb?: string;
  /** MA_DOITUONG_KCB (DMDC đối tượng đến KBCB, vd 1.1); mặc định 1.1 */
  maDoiTuongKcb?: string;
  maTaiNan?: string;
  ketQuaDtri?: string;
  maTtdv?: string;
  soNgayDtri?: number;
  /** Trạng thái check-in stub */
  trangThai?: string;
  patient: Xml130Patient;
  chiPhi: Xml130ChiPhi[];
  cls?: Xml130Cls[];
  /** Chuỗi ngắn (tương thích cũ) hoặc nhiều dòng p_130_xml5 */
  dienBien?: string;
  dienBienRows?: Xml130DienBien[];
  t_tongchi?: number;
  t_bhtt?: number;
  t_bncct?: number;
  t_bntt?: number;
  t_thuoc?: number;
  t_vtyt?: number;
  t_nguonkhac?: number;
  optional?: Xml130OptionalDocs;
};

export type Xml130File = {
  /** XML0 | XML1 | … */
  table: string;
  name: string;
  xml: string;
};

export type Xml130BuildResult = {
  maLk: string;
  files: Xml130File[];
  combinedXml: string;
};

export type Xml130BuildOptions = {
  /** Luôn kèm XML0 check-in */
  includeCheckIn?: boolean;
  /** Kèm XML6–15 khi có dữ liệu optional (mặc định true) */
  includeOptional?: boolean;
  /** Buộc kèm XML12 (GĐYK) — mặc định false */
  includeXml12?: boolean;
};

function esc(s: string | undefined): string {
  return (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** yyyyMMddHHmmss hoặc yyyyMMdd */
export function ymd(iso?: string): string {
  if (!iso) return '';
  const digits = iso.replace(/[-:TZ.\s]/g, '');
  if (digits.length >= 14) return digits.slice(0, 14);
  if (digits.length >= 8) return digits.slice(0, 8);
  return digits;
}


export function buildXml0CheckIn(input: Xml130Input): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<CHECKIN>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <MA_CSKCB>${esc(input.maCskcb)}</MA_CSKCB>
  <MA_THE>${esc(input.patient.maThe)}</MA_THE>
  <HO_TEN>${esc(input.patient.hoTen)}</HO_TEN>
  <NGAY_VAO>${esc(ymd(input.ngayVao))}</NGAY_VAO>
  <TRANG_THAI>${esc(input.trangThai || '1')}</TRANG_THAI>
  <!-- stub XML0 check-in QĐ 130 — TODO-VERIFY -->
</CHECKIN>`;
}

export type ValidateIssue = { level: 'error' | 'warn'; path: string; message: string };

const ICD_RE = /^[A-Z]\d{2}(\.\d{1,2})?$/i;
const CSKCB_RE = /^\d{5}$/;
const MATHE_RE = /^[A-Z0-9]{10,15}$/i;

/** Validator trước gửi cổng (stub — mở rộng khi có schema thật). */
export function validateXml130Input(input: Xml130Input): ValidateIssue[] {
  const issues: ValidateIssue[] = [];
  if (!input.maLk?.trim()) issues.push({ level: 'error', path: 'MA_LK', message: 'Thiếu mã liên kết' });
  if (!input.maCskcb?.trim()) {
    issues.push({ level: 'error', path: 'MA_CSKCB', message: 'Thiếu mã CSKCB' });
  } else if (!CSKCB_RE.test(input.maCskcb.trim())) {
    issues.push({ level: 'warn', path: 'MA_CSKCB', message: 'Mã CSKCB thường 5 chữ số' });
  }
  if (!input.patient.hoTen?.trim()) {
    issues.push({ level: 'error', path: 'HO_TEN', message: 'Thiếu họ tên' });
  }
  if (!input.patient.maThe?.trim()) {
    issues.push({ level: 'error', path: 'MA_THE', message: 'Thiếu mã thẻ BHYT' });
  } else if (!MATHE_RE.test(input.patient.maThe.trim())) {
    issues.push({ level: 'warn', path: 'MA_THE', message: 'Định dạng mã thẻ bất thường (stub)' });
  }
  if (!input.maBenh?.trim()) {
    issues.push({ level: 'warn', path: 'MA_BENH', message: 'Chưa có ICD — nên bổ sung trước gửi' });
  } else if (!ICD_RE.test(input.maBenh.trim())) {
    issues.push({ level: 'warn', path: 'MA_BENH', message: 'ICD không khớp mẫu A00 / A00.0 (stub)' });
  }
  if (!input.ngayVao) {
    issues.push({ level: 'warn', path: 'NGAY_VAO', message: 'Thiếu ngày vào' });
  }
  if (!input.chiPhi.length) {
    issues.push({ level: 'warn', path: 'CHI_PHI', message: 'Chưa có dòng chi phí' });
  }
  const sumLines = input.chiPhi.reduce((s, c) => s + c.thanhTien, 0);
  if (input.t_tongchi != null && Math.abs(input.t_tongchi - sumLines) > 1) {
    issues.push({
      level: 'warn',
      path: 'T_TONGCHI',
      message: `T_TONGCHI (${input.t_tongchi}) lệch tổng dòng (${sumLines})`,
    });
  }
  const paid =
    (input.t_bhtt ?? 0) + (input.t_bncct ?? 0) + (input.t_bntt ?? 0);
  if (input.t_tongchi != null && Math.abs(paid - input.t_tongchi) > 1) {
    issues.push({
      level: 'warn',
      path: 'CHI_TRA',
      message: 'BHTT+BNCCT+BNTT không khớp T_TONGCHI',
    });
  }
  if (input.optional?.chuyenTuyen && !input.optional.chuyenTuyen.maCskcbDen) {
    issues.push({ level: 'error', path: 'XML13.MA_CSKCB_DEN', message: 'Chuyển tuyến thiếu mã CSKCB đến' });
  }
  return issues;
}

function pushFile(
  files: Xml130File[],
  table: string,
  maLk: string,
  xml: string
): void {
  files.push({ table, name: `${table}_${maLk}.xml`, xml });
}

/**
 * Sinh bộ hồ sơ giám định QĐ 130 cho 1 lượt khám (cấu trúc đúng như WinSoft gửi cổng BHXH):
 *  - files: XML0 (check-in, nếu yêu cầu) + các bảng XML1–15 có dữ liệu (XML1 luôn có)
 *  - combinedXml: gói GIAMDINHHS 1 hồ sơ (nội dung từng bảng mã hóa base64), chưa ký số
 *  - hoSo: dữ liệu dòng theo đúng tên trường (dùng cho lưới / kiểm tra / gộp nhiều hồ sơ)
 */
export function buildXml130(
  input: Xml130Input,
  opts: Xml130BuildOptions & { namQt?: number; thangQt?: number; ngayLap?: string } = {}
): Xml130BuildResult & { hoSo: Qd130HoSo } {
  const hoSo = hoSoFromInput(input, { namQt: opts.namQt, thangQt: opts.thangQt });
  if (opts.includeOptional === false) {
    for (const k of Object.keys(hoSo.tables) as Qd130Kind[]) {
      if (!['XML1', 'XML2', 'XML3', 'XML4', 'XML5'].includes(k)) delete hoSo.tables[k];
    }
  }
  const kinds: Qd130Kind[] = opts.includeXml12 ? [...QD130_KCB_KINDS, 'XML12'] : QD130_KCB_KINDS;
  const files: Xml130File[] = [];
  if (opts.includeCheckIn) pushFile(files, 'XML0', input.maLk, buildXml0CheckIn(input));
  for (const f of hoSoFiles(hoSo, kinds)) pushFile(files, f.loai, input.maLk, f.xml);
  const ngayLap = opts.ngayLap || vn12(new Date().toISOString()).slice(0, 8);
  const combinedXml = buildGiamDinhHs({ maCskcb: input.maCskcb, ngayLap, hoSo: [hoSo] });
  return { maLk: input.maLk, files, combinedXml, hoSo };
}

/** @deprecated dùng buildXml130 */
export function buildXml130Stub(maLk: string): { maLk: string; xml: string } {
  const r = buildXml130({
    maLk,
    maCskcb: '00000',
    patient: { hoTen: 'STUB' },
    chiPhi: [],
  });
  return { maLk, xml: r.combinedXml };
}

/** Tóm tắt báo cáo quyết toán stub từ danh sách tổng hợp. */
export type BhytReportRow = {
  maLk: string;
  hoTen: string;
  maThe?: string;
  maBenh?: string;
  t_tongchi: number;
  t_bhtt: number;
  t_bncct: number;
  t_bntt: number;
};

export type BhytReportSummary = {
  mau: '19' | '20' | '21' | '79a' | '80a' | 'BV01';
  period: string;
  maCskcb: string;
  soHoSo: number;
  tongChi: number;
  bhTt: number;
  bnCct: number;
  bnTt: number;
  rows: BhytReportRow[];
};

export function summarizeBhytReport(
  mau: BhytReportSummary['mau'],
  period: string,
  maCskcb: string,
  rows: BhytReportRow[]
): BhytReportSummary {
  return {
    mau,
    period,
    maCskcb,
    soHoSo: rows.length,
    tongChi: rows.reduce((s, r) => s + r.t_tongchi, 0),
    bhTt: rows.reduce((s, r) => s + r.t_bhtt, 0),
    bnCct: rows.reduce((s, r) => s + r.t_bncct, 0),
    bnTt: rows.reduce((s, r) => s + r.t_bntt, 0),
    rows,
  };
}
