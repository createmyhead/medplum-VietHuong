/**
 * Mapper → XML QĐ 130 / QĐ 4750 (stub schema — TODO-VERIFY trước go-live).
 * Gói KCB gửi cổng: XML1–11 + XML13–15; XML0 = check-in; XML12 = GĐYK (ngoài gói KCB).
 */

export type Xml130Patient = {
  maBn?: string;
  hoTen: string;
  ngaySinh?: string;
  gioiTinh?: string;
  maThe?: string;
  maDkbd?: string;
  diaChi?: string;
};

export type Xml130ChiPhi = {
  maDichVu?: string;
  tenDichVu: string;
  soLuong: number;
  donGia: number;
  thanhTien: number;
  loai: 'thuoc' | 'dvkt' | 'vtyt' | 'kham';
};

export type Xml130Cls = {
  maChiSo: string;
  giaTri: string;
  donVi?: string;
};

export type Xml130OptionalDocs = {
  /** XML6 HIV */
  hiv?: { maBenhAn?: string; giaiDoan?: string };
  /** XML7 giấy ra viện */
  raVien?: { ngayRa?: string; tinhTrang?: string; huongDieuTri?: string };
  /** XML8 tóm tắt HSBA */
  tomTat?: { tomTat?: string };
  /** XML9 chứng sinh */
  chungSinh?: { ngaySinhCon?: string; gioiTinhCon?: string };
  /** XML10 nghỉ dưỡng thai */
  duongThai?: { soNgay?: number; tuNgay?: string; denNgay?: string };
  /** XML11 nghỉ hưởng BHXH */
  nghiBhxh?: { soNgay?: number; tuNgay?: string; denNgay?: string; lyDo?: string };
  /** XML12 giám định y khoa (không gửi trong gói KCB thường) */
  giamDinhYk?: { tyLeTt?: number; ketLuan?: string };
  /** XML13 chuyển tuyến */
  chuyenTuyen?: { maNoiDen?: string; lyDo?: string; maLoaiRv?: string };
  /** XML14 hẹn khám lại */
  henKham?: { ngayHen?: string; maDichVu?: string };
  /** XML15 lao */
  lao?: { giaiDoan?: string; phacDo?: string };
};

export type Xml130Input = {
  maLk: string;
  maCskcb: string;
  ngayVao?: string;
  ngayRa?: string;
  maBenh?: string;
  tenBenh?: string;
  /** Trạng thái check-in stub */
  trangThai?: string;
  patient: Xml130Patient;
  chiPhi: Xml130ChiPhi[];
  cls?: Xml130Cls[];
  dienBien?: string;
  t_tongchi?: number;
  t_bhtt?: number;
  t_bncct?: number;
  t_bntt?: number;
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

function stripXmlDecl(xml: string): string {
  return xml.replace(/^<\?xml[^?]+\?>\s*/i, '');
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

function buildXml1(input: Xml130Input): string {
  const tong = input.t_tongchi ?? input.chiPhi.reduce((s, c) => s + c.thanhTien, 0);
  return `<?xml version="1.0" encoding="UTF-8"?>
<TONG_HOP>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <MA_CSKCB>${esc(input.maCskcb)}</MA_CSKCB>
  <HO_TEN>${esc(input.patient.hoTen)}</HO_TEN>
  <NGAY_SINH>${esc(ymd(input.patient.ngaySinh).slice(0, 8))}</NGAY_SINH>
  <GIOI_TINH>${esc(input.patient.gioiTinh || '1')}</GIOI_TINH>
  <MA_THE>${esc(input.patient.maThe)}</MA_THE>
  <MA_DKBD>${esc(input.patient.maDkbd)}</MA_DKBD>
  <MA_BENH>${esc(input.maBenh)}</MA_BENH>
  <TEN_BENH>${esc(input.tenBenh)}</TEN_BENH>
  <NGAY_VAO>${esc(ymd(input.ngayVao))}</NGAY_VAO>
  <NGAY_RA>${esc(ymd(input.ngayRa))}</NGAY_RA>
  <T_TONGCHI>${tong}</T_TONGCHI>
  <T_BHTT>${input.t_bhtt ?? 0}</T_BHTT>
  <T_BNCCT>${input.t_bncct ?? 0}</T_BNCCT>
  <T_BNTT>${input.t_bntt ?? 0}</T_BNTT>
  <!-- stub XML1 — TODO-VERIFY -->
</TONG_HOP>`;
}

function buildXml2(input: Xml130Input): string {
  const rows = input.chiPhi
    .filter((c) => c.loai === 'thuoc')
    .map(
      (c, i) => `  <CHI_TIET>
    <STT>${i + 1}</STT>
    <MA_THUOC>${esc(c.maDichVu)}</MA_THUOC>
    <TEN_THUOC>${esc(c.tenDichVu)}</TEN_THUOC>
    <SO_LUONG>${c.soLuong}</SO_LUONG>
    <DON_GIA>${c.donGia}</DON_GIA>
    <THANH_TIEN>${c.thanhTien}</THANH_TIEN>
  </CHI_TIET>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<CHI_TIET_THUOC>
  <MA_LK>${esc(input.maLk)}</MA_LK>
${rows || '  <!-- không có thuốc -->'}
</CHI_TIET_THUOC>`;
}

function buildXml3(input: Xml130Input): string {
  const rows = input.chiPhi
    .filter((c) => c.loai === 'dvkt' || c.loai === 'kham' || c.loai === 'vtyt')
    .map(
      (c, i) => `  <CHI_TIET>
    <STT>${i + 1}</STT>
    <MA_DICH_VU>${esc(c.maDichVu)}</MA_DICH_VU>
    <TEN_DICH_VU>${esc(c.tenDichVu)}</TEN_DICH_VU>
    <SO_LUONG>${c.soLuong}</SO_LUONG>
    <DON_GIA>${c.donGia}</DON_GIA>
    <THANH_TIEN>${c.thanhTien}</THANH_TIEN>
  </CHI_TIET>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<CHI_TIET_DVKT>
  <MA_LK>${esc(input.maLk)}</MA_LK>
${rows || '  <!-- không có DVKT -->'}
</CHI_TIET_DVKT>`;
}

function buildXml4(input: Xml130Input): string {
  const rows = (input.cls || [])
    .map(
      (c, i) => `  <CHI_TIET>
    <STT>${i + 1}</STT>
    <MA_CHI_SO>${esc(c.maChiSo)}</MA_CHI_SO>
    <GIA_TRI>${esc(c.giaTri)}</GIA_TRI>
    <DON_VI>${esc(c.donVi)}</DON_VI>
  </CHI_TIET>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<CHI_TIET_CLS>
  <MA_LK>${esc(input.maLk)}</MA_LK>
${rows || '  <!-- không có chỉ số CLS -->'}
</CHI_TIET_CLS>`;
}

function buildXml5(input: Xml130Input): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<DIEN_BIEN_LAM_SANG>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <DIEN_BIEN>${esc(input.dienBien || '')}</DIEN_BIEN>
</DIEN_BIEN_LAM_SANG>`;
}

function buildXml6(input: Xml130Input): string {
  const h = input.optional?.hiv || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<HO_SO_HIV>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <MA_BENH_AN>${esc(h.maBenhAn)}</MA_BENH_AN>
  <GIAI_DOAN>${esc(h.giaiDoan)}</GIAI_DOAN>
  <!-- stub XML6 — TODO-VERIFY -->
</HO_SO_HIV>`;
}

function buildXml7(input: Xml130Input): string {
  const r = input.optional?.raVien || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_RA_VIEN>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <NGAY_RA>${esc(ymd(r.ngayRa || input.ngayRa))}</NGAY_RA>
  <TINH_TRANG>${esc(r.tinhTrang)}</TINH_TRANG>
  <HUONG_DIEU_TRI>${esc(r.huongDieuTri)}</HUONG_DIEU_TRI>
  <!-- stub XML7 — TODO-VERIFY -->
</GIAY_RA_VIEN>`;
}

function buildXml8(input: Xml130Input): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<TOM_TAT_HSBA>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <TOM_TAT>${esc(input.optional?.tomTat?.tomTat || input.dienBien)}</TOM_TAT>
  <!-- stub XML8 — TODO-VERIFY -->
</TOM_TAT_HSBA>`;
}

function buildXml9(input: Xml130Input): string {
  const c = input.optional?.chungSinh || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_CHUNG_SINH>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <NGAY_SINH_CON>${esc(ymd(c.ngaySinhCon))}</NGAY_SINH_CON>
  <GIOI_TINH_CON>${esc(c.gioiTinhCon)}</GIOI_TINH_CON>
  <!-- stub XML9 — TODO-VERIFY -->
</GIAY_CHUNG_SINH>`;
}

function buildXml10(input: Xml130Input): string {
  const d = input.optional?.duongThai || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<NGHI_DUONG_THAI>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_NGAY>${d.soNgay ?? ''}</SO_NGAY>
  <TU_NGAY>${esc(ymd(d.tuNgay))}</TU_NGAY>
  <DEN_NGAY>${esc(ymd(d.denNgay))}</DEN_NGAY>
  <!-- stub XML10 — TODO-VERIFY -->
</NGHI_DUONG_THAI>`;
}

function buildXml11(input: Xml130Input): string {
  const n = input.optional?.nghiBhxh || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<NGHI_HUONG_BHXH>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_NGAY>${n.soNgay ?? ''}</SO_NGAY>
  <TU_NGAY>${esc(ymd(n.tuNgay))}</TU_NGAY>
  <DEN_NGAY>${esc(ymd(n.denNgay))}</DEN_NGAY>
  <LY_DO>${esc(n.lyDo)}</LY_DO>
  <!-- stub XML11 — TODO-VERIFY -->
</NGHI_HUONG_BHXH>`;
}

function buildXml12(input: Xml130Input): string {
  const g = input.optional?.giamDinhYk || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAM_DINH_Y_KHOA>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <TY_LE_TT>${g.tyLeTt ?? ''}</TY_LE_TT>
  <KET_LUAN>${esc(g.ketLuan)}</KET_LUAN>
  <!-- stub XML12 — ngoài gói KCB thường — TODO-VERIFY -->
</GIAM_DINH_Y_KHOA>`;
}

function buildXml13(input: Xml130Input): string {
  const c = input.optional?.chuyenTuyen || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_CHUYEN_TUYEN>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <MA_NOI_DEN>${esc(c.maNoiDen)}</MA_NOI_DEN>
  <LY_DO>${esc(c.lyDo)}</LY_DO>
  <MA_LOAI_RV>${esc(c.maLoaiRv || '2')}</MA_LOAI_RV>
  <!-- stub XML13 — TODO-VERIFY -->
</GIAY_CHUYEN_TUYEN>`;
}

function buildXml14(input: Xml130Input): string {
  const h = input.optional?.henKham || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_HEN_KHAM>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <NGAY_HEN>${esc(ymd(h.ngayHen))}</NGAY_HEN>
  <MA_DICH_VU>${esc(h.maDichVu)}</MA_DICH_VU>
  <!-- stub XML14 — TODO-VERIFY -->
</GIAY_HEN_KHAM>`;
}

function buildXml15(input: Xml130Input): string {
  const l = input.optional?.lao || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<QUAN_LY_LAO>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <GIAI_DOAN>${esc(l.giaiDoan)}</GIAI_DOAN>
  <PHAC_DO>${esc(l.phacDo)}</PHAC_DO>
  <!-- stub XML15 — TODO-VERIFY -->
</QUAN_LY_LAO>`;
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
  if (input.optional?.chuyenTuyen && !input.optional.chuyenTuyen.maNoiDen) {
    issues.push({ level: 'error', path: 'XML13.MA_NOI_DEN', message: 'Chuyển tuyến thiếu mã nơi đến' });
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
 * Sinh bộ XML. Mặc định: XML1–5 + optional có dữ liệu (6–11,13–15).
 * XML0 khi `includeCheckIn`. XML12 chỉ khi `includeXml12` hoặc có `optional.giamDinhYk`.
 */
export function buildXml130(
  input: Xml130Input,
  opts: Xml130BuildOptions = {}
): Xml130BuildResult {
  const includeCheckIn = opts.includeCheckIn === true;
  const includeOptional = opts.includeOptional !== false;
  const opt = input.optional || {};

  const files: Xml130File[] = [];
  if (includeCheckIn) {
    pushFile(files, 'XML0', input.maLk, buildXml0CheckIn(input));
  }
  pushFile(files, 'XML1', input.maLk, buildXml1(input));
  pushFile(files, 'XML2', input.maLk, buildXml2(input));
  pushFile(files, 'XML3', input.maLk, buildXml3(input));
  pushFile(files, 'XML4', input.maLk, buildXml4(input));
  pushFile(files, 'XML5', input.maLk, buildXml5(input));

  if (includeOptional) {
    if (opt.hiv) pushFile(files, 'XML6', input.maLk, buildXml6(input));
    if (opt.raVien) pushFile(files, 'XML7', input.maLk, buildXml7(input));
    if (opt.tomTat) pushFile(files, 'XML8', input.maLk, buildXml8(input));
    if (opt.chungSinh) pushFile(files, 'XML9', input.maLk, buildXml9(input));
    if (opt.duongThai) pushFile(files, 'XML10', input.maLk, buildXml10(input));
    if (opt.nghiBhxh) pushFile(files, 'XML11', input.maLk, buildXml11(input));
    if (opt.chuyenTuyen) pushFile(files, 'XML13', input.maLk, buildXml13(input));
    if (opt.henKham) pushFile(files, 'XML14', input.maLk, buildXml14(input));
    if (opt.lao) pushFile(files, 'XML15', input.maLk, buildXml15(input));
  }

  if (opts.includeXml12 || opt.giamDinhYk) {
    pushFile(files, 'XML12', input.maLk, buildXml12(input));
  }

  const combinedXml = `<?xml version="1.0" encoding="UTF-8"?>
<HSGDBHYT MA_LK="${esc(input.maLk)}" MA_CSKCB="${esc(input.maCskcb)}">
${files.map((f) => `  <!-- ${f.name} -->\n${stripXmlDecl(f.xml)}`).join('\n')}
</HSGDBHYT>`;

  return { maLk: input.maLk, files, combinedXml };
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
