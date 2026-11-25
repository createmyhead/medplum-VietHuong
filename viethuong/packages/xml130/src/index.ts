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
  const p = input.patient;
  const thuoc =
    input.t_thuoc ??
    input.chiPhi.filter((c) => c.loai === 'thuoc').reduce((s, c) => s + c.thanhTien, 0);
  const vtyt =
    input.t_vtyt ??
    input.chiPhi.filter((c) => c.loai === 'vtyt').reduce((s, c) => s + c.thanhTien, 0);
  // Trường theo p_130_xml1 (WinSoft Định Quán)
  return `<?xml version="1.0" encoding="UTF-8"?>
<TONG_HOP>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <STT>1</STT>
  <MA_BN>${esc(p.maBn)}</MA_BN>
  <HO_TEN>${esc(p.hoTen)}</HO_TEN>
  <SO_CCCD>${esc(p.soCccd)}</SO_CCCD>
  <NGAY_SINH>${esc(ymd(p.ngaySinh).slice(0, 8))}</NGAY_SINH>
  <GIOI_TINH>${esc(p.gioiTinh || '1')}</GIOI_TINH>
  <NHOM_MAU></NHOM_MAU>
  <MA_QUOCTICH>${esc(p.maQuocTich || '00')}</MA_QUOCTICH>
  <MA_DANTOC>${esc(p.maDanToc)}</MA_DANTOC>
  <MA_NGHE_NGHIEP>${esc(p.maNgheNghiep)}</MA_NGHE_NGHIEP>
  <DIA_CHI>${esc(p.diaChi)}</DIA_CHI>
  <MATINH_CU_TRU>${esc(p.maTinhCuTru)}</MATINH_CU_TRU>
  <MAHUYEN_CU_TRU>${esc(p.maHuyenCuTru)}</MAHUYEN_CU_TRU>
  <MAXA_CU_TRU>${esc(p.maXaCuTru)}</MAXA_CU_TRU>
  <DIEN_THOAI>${esc(p.dienThoai)}</DIEN_THOAI>
  <MA_THE_BHYT>${esc(p.maThe)}</MA_THE_BHYT>
  <MA_DKBD>${esc(p.maDkbd)}</MA_DKBD>
  <GT_THE_TU>${esc(ymd(p.gtTheTu).slice(0, 8))}</GT_THE_TU>
  <GT_THE_DEN>${esc(ymd(p.gtTheDen).slice(0, 8))}</GT_THE_DEN>
  <MA_CSKCB>${esc(input.maCskcb)}</MA_CSKCB>
  <MA_BENH>${esc(input.maBenh)}</MA_BENH>
  <MA_BENH_CHINH>${esc(input.maBenhChinh || input.maBenh)}</MA_BENH_CHINH>
  <MA_BENH_KT>${esc(input.maBenhKt)}</MA_BENH_KT>
  <TEN_BENH>${esc(input.tenBenh)}</TEN_BENH>
  <MA_KHOA>${esc(input.maKhoa)}</MA_KHOA>
  <MA_LOAI_KCB>${esc(input.maLoaiKcb || '1')}</MA_LOAI_KCB>
  <MA_TAI_NAN>${esc(input.maTaiNan || '0')}</MA_TAI_NAN>
  <NGAY_VAO>${esc(ymd(input.ngayVao))}</NGAY_VAO>
  <NGAY_RA>${esc(ymd(input.ngayRa))}</NGAY_RA>
  <SO_NGAY_DTRI>${input.soNgayDtri ?? 1}</SO_NGAY_DTRI>
  <KET_QUA_DTRI>${esc(input.ketQuaDtri || '1')}</KET_QUA_DTRI>
  <MA_TTDV>${esc(input.maTtdv)}</MA_TTDV>
  <T_TONGCHI_BV>${tong}</T_TONGCHI_BV>
  <T_TONGCHI_BH>${tong}</T_TONGCHI_BH>
  <T_BHTT>${input.t_bhtt ?? 0}</T_BHTT>
  <T_BNCCT>${input.t_bncct ?? 0}</T_BNCCT>
  <T_BNTT>${input.t_bntt ?? 0}</T_BNTT>
  <T_THUOC>${thuoc}</T_THUOC>
  <T_VTYT>${vtyt}</T_VTYT>
  <T_NGUONKHAC>${input.t_nguonkhac ?? 0}</T_NGUONKHAC>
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
    <DON_VI_TINH>${esc(c.donViTinh)}</DON_VI_TINH>
    <HAM_LUONG>${esc(c.hamLuong)}</HAM_LUONG>
    <DUONG_DUNG>${esc(c.duongDung)}</DUONG_DUNG>
    <LIEU_DUNG>${esc(c.lieuDung)}</LIEU_DUNG>
    <SO_DANG_KY>${esc(c.soDangKy)}</SO_DANG_KY>
    <SO_LUONG>${c.soLuong}</SO_LUONG>
    <DON_GIA>${c.donGia}</DON_GIA>
    <THANH_TIEN_BV>${c.thanhTien}</THANH_TIEN_BV>
    <THANH_TIEN_BH>${c.thanhTien}</THANH_TIEN_BH>
    <TYLE_TT_BH>${c.tyLeTtBh ?? 100}</TYLE_TT_BH>
    <MUC_HUONG>${c.mucHuong ?? 100}</MUC_HUONG>
    <T_BHTT>${c.tBhtt ?? c.thanhTien}</T_BHTT>
    <T_BNCCT>${c.tBncct ?? 0}</T_BNCCT>
    <MA_BAC_SI>${esc(c.maBacSi)}</MA_BAC_SI>
    <MA_KHOA>${esc(c.maKhoa)}</MA_KHOA>
    <MA_NHOM>${esc(c.maNhom)}</MA_NHOM>
    <NGAY_YL>${esc(ymd(c.ngayYl || input.ngayVao))}</NGAY_YL>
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
    <MA_VAT_TU>${c.loai === 'vtyt' ? esc(c.maDichVu) : ''}</MA_VAT_TU>
    <TEN_DICH_VU>${esc(c.tenDichVu)}</TEN_DICH_VU>
    <DON_VI_TINH>${esc(c.donViTinh)}</DON_VI_TINH>
    <SO_LUONG>${c.soLuong}</SO_LUONG>
    <DON_GIA_BV>${c.donGia}</DON_GIA_BV>
    <DON_GIA_BH>${c.donGia}</DON_GIA_BH>
    <THANH_TIEN_BV>${c.thanhTien}</THANH_TIEN_BV>
    <THANH_TIEN_BH>${c.thanhTien}</THANH_TIEN_BH>
    <TYLE_TT_BH>${c.tyLeTtBh ?? 100}</TYLE_TT_BH>
    <MUC_HUONG>${c.mucHuong ?? 100}</MUC_HUONG>
    <T_BHTT>${c.tBhtt ?? c.thanhTien}</T_BHTT>
    <T_BNCCT>${c.tBncct ?? 0}</T_BNCCT>
    <MA_BAC_SI>${esc(c.maBacSi)}</MA_BAC_SI>
    <MA_KHOA>${esc(c.maKhoa)}</MA_KHOA>
    <MA_NHOM>${esc(c.maNhom)}</MA_NHOM>
    <NGAY_YL>${esc(ymd(c.ngayYl || input.ngayVao))}</NGAY_YL>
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
    <MA_LK>${esc(input.maLk)}</MA_LK>
    <STT>${i + 1}</STT>
    <MA_DICH_VU>${esc(c.maDichVu)}</MA_DICH_VU>
    <MA_CHI_SO>${esc(c.maChiSo)}</MA_CHI_SO>
    <TEN_CHI_SO>${esc(c.tenChiSo)}</TEN_CHI_SO>
    <GIA_TRI>${esc(c.giaTri)}</GIA_TRI>
    <DON_VI_DO>${esc(c.donVi)}</DON_VI_DO>
    <MO_TA>${esc(c.moTa)}</MO_TA>
    <KET_LUAN>${esc(c.ketLuan)}</KET_LUAN>
    <NGAY_KQ>${esc(ymd(c.ngayKq))}</NGAY_KQ>
    <MA_BS_DOC_KQ>${esc(c.maBsDocKq)}</MA_BS_DOC_KQ>
    <DU_PHONG></DU_PHONG>
  </CHI_TIET>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<CHI_TIET_CLS>
${rows || `  <CHI_TIET>
    <MA_LK>${esc(input.maLk)}</MA_LK>
  </CHI_TIET>`}
</CHI_TIET_CLS>`;
}

function buildXml5(input: Xml130Input): string {
  const rowsSrc =
    input.dienBienRows && input.dienBienRows.length > 0
      ? input.dienBienRows
      : input.dienBien
        ? [{ dienBienLs: input.dienBien }]
        : [];
  const rows = rowsSrc
    .map(
      (r, i) => `  <CHI_TIET>
    <MA_LK>${esc(input.maLk)}</MA_LK>
    <STT>${i + 1}</STT>
    <DIEN_BIEN_LS>${esc(r.dienBienLs)}</DIEN_BIEN_LS>
    <GIAI_DOAN_BENH>${esc(r.giaiDoanBenh)}</GIAI_DOAN_BENH>
    <HOI_CHAN>${esc(r.hoiChan)}</HOI_CHAN>
    <PHAU_THUAT>${esc(r.phauThuat)}</PHAU_THUAT>
    <THOI_DIEM_DBLS>${esc(ymd(r.thoiDiemDbls))}</THOI_DIEM_DBLS>
    <NGUOI_THUC_HIEN>${esc(r.nguoiThucHien)}</NGUOI_THUC_HIEN>
    <DU_PHONG></DU_PHONG>
  </CHI_TIET>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<DIEN_BIEN_LAM_SANG>
${rows || `  <CHI_TIET>
    <MA_LK>${esc(input.maLk)}</MA_LK>
  </CHI_TIET>`}
</DIEN_BIEN_LAM_SANG>`;
}

function buildXml6(input: Xml130Input): string {
  const h = input.optional?.hiv || {};
  const p = input.patient;
  return `<?xml version="1.0" encoding="UTF-8"?>
<HO_SO_HIV>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <MA_THE_BHYT>${esc(h.maTheBhyt || p.maThe)}</MA_THE_BHYT>
  <SO_CCCD>${esc(h.soCccd || p.soCccd)}</SO_CCCD>
  <NGAY_SINH>${esc(ymd(p.ngaySinh))}</NGAY_SINH>
  <GIOI_TINH>${esc(p.gioiTinh)}</GIOI_TINH>
  <DIA_CHI>${esc(p.diaChi)}</DIA_CHI>
  <NGAYKD_HIV>${esc(ymd(h.ngayKdHiv))}</NGAYKD_HIV>
  <GIAI_DOAN_LAM_SANG>${esc(h.giaiDoanLamSang)}</GIAI_DOAN_LAM_SANG>
  <MA_PHAC_DO_DIEU_TRI>${esc(h.maPhacDoDieuTri)}</MA_PHAC_DO_DIEU_TRI>
  <MA_BAC_PHAC_DO>${esc(h.maBacPhacDo)}</MA_BAC_PHAC_DO>
  <SO_NGAY_CAP_THUOC_ARV>${esc(h.soNgayCapThuocArv)}</SO_NGAY_CAP_THUOC_ARV>
  <MA_CSKCB>${esc(h.maCskcb || input.maCskcb)}</MA_CSKCB>
  <DU_PHONG></DU_PHONG>
</HO_SO_HIV>`;
}

function buildXml7(input: Xml130Input): string {
  const r = input.optional?.raVien || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_RA_VIEN>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_LUU_TRU>${esc(r.soLuuTru)}</SO_LUU_TRU>
  <MA_YTE>${esc(r.maYte)}</MA_YTE>
  <MA_KHOA_RV>${esc(r.maKhoaRv || input.maKhoa)}</MA_KHOA_RV>
  <NGAY_VAO>${esc(ymd(r.ngayVao || input.ngayVao))}</NGAY_VAO>
  <NGAY_RA>${esc(ymd(r.ngayRa || input.ngayRa))}</NGAY_RA>
  <CHAN_DOAN_RV>${esc(r.chanDoanRv || input.tenBenh)}</CHAN_DOAN_RV>
  <PP_DIEUTRI>${esc(r.ppDieutri)}</PP_DIEUTRI>
  <GHI_CHU>${esc(r.ghiChu)}</GHI_CHU>
  <MA_TTDV>${esc(r.maTtdv || input.maTtdv)}</MA_TTDV>
  <MA_BS>${esc(r.maBs)}</MA_BS>
  <TEN_BS>${esc(r.tenBs)}</TEN_BS>
  <NGAY_CT>${esc(ymd(r.ngayCt || input.ngayRa))}</NGAY_CT>
  <SO_NGAY_NGHI>${esc(r.soNgayNghi)}</SO_NGAY_NGHI>
  <DU_PHONG></DU_PHONG>
</GIAY_RA_VIEN>`;
}

function buildXml8(input: Xml130Input): string {
  const t = input.optional?.tomTat || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<TOM_TAT_HSBA>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <MA_LOAI_KCB>${esc(t.maLoaiKcb || input.maLoaiKcb)}</MA_LOAI_KCB>
  <NGAY_VAO>${esc(ymd(input.ngayVao))}</NGAY_VAO>
  <NGAY_RA>${esc(ymd(input.ngayRa))}</NGAY_RA>
  <CHAN_DOAN_VAO>${esc(t.chanDoanVao)}</CHAN_DOAN_VAO>
  <CHAN_DOAN_RV>${esc(t.chanDoanRv || input.tenBenh)}</CHAN_DOAN_RV>
  <QT_BENHLY>${esc(t.qtBenhly || input.dienBien)}</QT_BENHLY>
  <TOMTAT_KQ>${esc(t.tomtatKq)}</TOMTAT_KQ>
  <PP_DIEUTRI>${esc(t.ppDieutri)}</PP_DIEUTRI>
  <KET_QUA_DTRI>${esc(t.ketQuaDtri || input.ketQuaDtri)}</KET_QUA_DTRI>
  <MA_TTDV>${esc(t.maTtdv || input.maTtdv)}</MA_TTDV>
  <NGAY_CT>${esc(ymd(t.ngayCt || input.ngayRa))}</NGAY_CT>
  <DU_PHONG></DU_PHONG>
</TOM_TAT_HSBA>`;
}

function buildXml9(input: Xml130Input): string {
  const c = input.optional?.chungSinh || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_CHUNG_SINH>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <HO_TEN_NND>${esc(c.hoTenNnd || input.patient.hoTen)}</HO_TEN_NND>
  <NGAYSINH_NND>${esc(ymd(c.ngaySinhNnd || input.patient.ngaySinh))}</NGAYSINH_NND>
  <SO_CCCD_NND>${esc(c.soCccdNnd || input.patient.soCccd)}</SO_CCCD_NND>
  <HO_TEN_CON>${esc(c.hoTenCon)}</HO_TEN_CON>
  <GIOI_TINH_CON>${esc(c.gioiTinhCon)}</GIOI_TINH_CON>
  <NGAY_SINH_CON>${esc(ymd(c.ngaySinhCon))}</NGAY_SINH_CON>
  <CAN_NANG_CON>${esc(c.canNangCon)}</CAN_NANG_CON>
  <SO_CON>${esc(c.soCon)}</SO_CON>
  <MA_TTDV>${esc(c.maTtdv || input.maTtdv)}</MA_TTDV>
  <DU_PHONG></DU_PHONG>
</GIAY_CHUNG_SINH>`;
}

function buildXml10(input: Xml130Input): string {
  const d = input.optional?.duongThai || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<NGHI_DUONG_THAI>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_SERI>${esc(d.soSeri)}</SO_SERI>
  <SO_CT>${esc(d.soCt)}</SO_CT>
  <SO_NGAY>${d.soNgay ?? ''}</SO_NGAY>
  <DON_VI>${esc(d.donVi)}</DON_VI>
  <CHAN_DOAN_RV>${esc(d.chanDoanRv || input.tenBenh)}</CHAN_DOAN_RV>
  <TU_NGAY>${esc(ymd(d.tuNgay))}</TU_NGAY>
  <DEN_NGAY>${esc(ymd(d.denNgay))}</DEN_NGAY>
  <MA_TTDV>${esc(d.maTtdv || input.maTtdv)}</MA_TTDV>
  <TEN_BS>${esc(d.tenBs)}</TEN_BS>
  <MA_BS>${esc(d.maBs)}</MA_BS>
  <NGAY_CT>${esc(ymd(d.ngayCt))}</NGAY_CT>
  <DU_PHONG></DU_PHONG>
</NGHI_DUONG_THAI>`;
}

function buildXml11(input: Xml130Input): string {
  const n = input.optional?.nghiBhxh || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<NGHI_HUONG_BHXH>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_CT>${esc(n.soCt)}</SO_CT>
  <SO_SERI>${esc(n.soSeri)}</SO_SERI>
  <SO_KCB>${esc(n.soKcb || input.patient.maBn)}</SO_KCB>
  <DON_VI>${esc(n.donVi)}</DON_VI>
  <MA_BHXH>${esc(n.maBhxh)}</MA_BHXH>
  <MA_THE_BHYT>${esc(n.maTheBhyt || input.patient.maThe)}</MA_THE_BHYT>
  <CHAN_DOAN_RV>${esc(n.chanDoanRv || input.tenBenh)}</CHAN_DOAN_RV>
  <PP_DIEUTRI>${esc(n.ppDieutri)}</PP_DIEUTRI>
  <SO_NGAY_NGHI>${n.soNgayNghi ?? ''}</SO_NGAY_NGHI>
  <TU_NGAY>${esc(ymd(n.tuNgay))}</TU_NGAY>
  <DEN_NGAY>${esc(ymd(n.denNgay))}</DEN_NGAY>
  <HO_TEN_CHA>${esc(n.hoTenCha)}</HO_TEN_CHA>
  <HO_TEN_ME>${esc(n.hoTenMe)}</HO_TEN_ME>
  <MA_TTDV>${esc(n.maTtdv || input.maTtdv)}</MA_TTDV>
  <MA_BS>${esc(n.maBs)}</MA_BS>
  <NGAY_CT>${esc(ymd(n.ngayCt))}</NGAY_CT>
  <MAU_SO>${esc(n.mauSo || 'CT07')}</MAU_SO>
  <DU_PHONG></DU_PHONG>
</NGHI_HUONG_BHXH>`;
}

function buildXml12(input: Xml130Input): string {
  const g = input.optional?.giamDinhYk || {};
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAM_DINH_Y_KHOA>
  <NGUOI_CHU_TRI>${esc(g.nguoiChuTri)}</NGUOI_CHU_TRI>
  <CHUC_VU>${esc(g.chucVu)}</CHUC_VU>
  <NGAY_HOP>${esc(ymd(g.ngayHop))}</NGAY_HOP>
  <HO_TEN>${esc(g.hoTen || input.patient.hoTen)}</HO_TEN>
  <SO_BIEN_BAN>${esc(g.soBienBan)}</SO_BIEN_BAN>
  <TYLE_TTCT_MOI>${g.tyleTtctMoi ?? ''}</TYLE_TTCT_MOI>
  <TONG_TYLE_TTCT>${g.tongTyleTtct ?? ''}</TONG_TYLE_TTCT>
  <KET_QUA_KHAM>${esc(g.ketQuaKham)}</KET_QUA_KHAM>
  <DU_PHONG></DU_PHONG>
</GIAM_DINH_Y_KHOA>`;
}

function buildXml13(input: Xml130Input): string {
  const c = input.optional?.chuyenTuyen || {};
  const p = input.patient;
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_CHUYEN_TUYEN>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_HOSO>${esc(c.soHoso || p.maBn)}</SO_HOSO>
  <SO_CHUYENTUYEN>${esc(c.soChuyentuyen)}</SO_CHUYENTUYEN>
  <GIAY_CHUYEN_TUYEN>${esc(c.giayChuyenTuyen)}</GIAY_CHUYEN_TUYEN>
  <MA_CSKCB>${esc(c.maCskcb || input.maCskcb)}</MA_CSKCB>
  <MA_CSKCB_DI>${esc(c.maCskcbDi)}</MA_CSKCB_DI>
  <MA_CSKCB_DEN>${esc(c.maCskcbDen)}</MA_CSKCB_DEN>
  <HO_TEN>${esc(c.hoTen || p.hoTen)}</HO_TEN>
  <NGAY_SINH>${esc(ymd(c.ngaySinh || p.ngaySinh))}</NGAY_SINH>
  <GIOI_TINH>${esc(c.gioiTinh || p.gioiTinh)}</GIOI_TINH>
  <MA_THE_BHYT>${esc(c.maTheBhyt || p.maThe)}</MA_THE_BHYT>
  <GT_THE_DEN>${esc(ymd(c.gtTheDen || p.gtTheDen))}</GT_THE_DEN>
  <NGAY_VAO>${esc(ymd(c.ngayVao || input.ngayVao))}</NGAY_VAO>
  <NGAY_RA>${esc(ymd(c.ngayRa || input.ngayRa))}</NGAY_RA>
  <DAU_HIEU_LS>${esc(c.dauHieuLs)}</DAU_HIEU_LS>
  <CHAN_DOAN_RV>${esc(c.chanDoanRv || input.tenBenh)}</CHAN_DOAN_RV>
  <QT_BENHLY>${esc(c.qtBenhly || input.dienBien)}</QT_BENHLY>
  <TOMTAT_KQ>${esc(c.tomtatKq)}</TOMTAT_KQ>
  <PP_DIEUTRI>${esc(c.ppDieutri)}</PP_DIEUTRI>
  <MA_BENH_CHINH>${esc(c.maBenhChinh || input.maBenhChinh || input.maBenh)}</MA_BENH_CHINH>
  <MA_BENH_KT>${esc(c.maBenhKt || input.maBenhKt)}</MA_BENH_KT>
  <TINH_TRANG_CT>${esc(c.tinhTrangCt)}</TINH_TRANG_CT>
  <MA_LOAI_RV>${esc(c.maLoaiRv || '2')}</MA_LOAI_RV>
  <MA_LYDO_CT>${esc(c.maLydoCt)}</MA_LYDO_CT>
  <HUONG_DIEU_TRI>${esc(c.huongDieuTri)}</HUONG_DIEU_TRI>
  <PHUONGTIEN_VC>${esc(c.phuongtienVc)}</PHUONGTIEN_VC>
  <HOTEN_NGUOI_HT>${esc(c.hotenNguoiHt)}</HOTEN_NGUOI_HT>
  <CHUCDANH_NGUOI_HT>${esc(c.chucdanhNguoiHt)}</CHUCDANH_NGUOI_HT>
  <MA_BAC_SI>${esc(c.maBacSi)}</MA_BAC_SI>
  <MA_TTDV>${esc(c.maTtdv || input.maTtdv)}</MA_TTDV>
  <DU_PHONG></DU_PHONG>
</GIAY_CHUYEN_TUYEN>`;
}

function buildXml14(input: Xml130Input): string {
  const h = input.optional?.henKham || {};
  const p = input.patient;
  return `<?xml version="1.0" encoding="UTF-8"?>
<GIAY_HEN_KHAM>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <SO_GIAYHEN_KL>${esc(h.soGiayhenKl)}</SO_GIAYHEN_KL>
  <MA_CSKCB>${esc(h.maCskcb || input.maCskcb)}</MA_CSKCB>
  <HO_TEN>${esc(h.hoTen || p.hoTen)}</HO_TEN>
  <NGAY_SINH>${esc(ymd(p.ngaySinh))}</NGAY_SINH>
  <GIOI_TINH>${esc(p.gioiTinh)}</GIOI_TINH>
  <DIA_CHI>${esc(p.diaChi)}</DIA_CHI>
  <MA_THE_BHYT>${esc(p.maThe)}</MA_THE_BHYT>
  <GT_THE_DEN>${esc(ymd(p.gtTheDen))}</GT_THE_DEN>
  <NGAY_VAO>${esc(ymd(input.ngayVao))}</NGAY_VAO>
  <NGAY_RA>${esc(ymd(input.ngayRa))}</NGAY_RA>
  <NGAY_HEN_KL>${esc(ymd(h.ngayHenKl))}</NGAY_HEN_KL>
  <CHAN_DOAN_RV>${esc(h.chanDoanRv || input.tenBenh)}</CHAN_DOAN_RV>
  <MA_BENH_CHINH>${esc(h.maBenhChinh || input.maBenhChinh || input.maBenh)}</MA_BENH_CHINH>
  <MA_BENH_KT>${esc(h.maBenhKt || input.maBenhKt)}</MA_BENH_KT>
  <MA_BAC_SI>${esc(h.maBacSi)}</MA_BAC_SI>
  <MA_TTDV>${esc(h.maTtdv || input.maTtdv)}</MA_TTDV>
  <NGAY_CT>${esc(ymd(h.ngayCt))}</NGAY_CT>
  <DU_PHONG></DU_PHONG>
</GIAY_HEN_KHAM>`;
}

function buildXml15(input: Xml130Input): string {
  const l = input.optional?.lao || {};
  const p = input.patient;
  return `<?xml version="1.0" encoding="UTF-8"?>
<QUAN_LY_LAO>
  <MA_LK>${esc(input.maLk)}</MA_LK>
  <STT>${esc(l.stt || '1')}</STT>
  <MA_BN>${esc(l.maBn || p.maBn)}</MA_BN>
  <HO_TEN>${esc(l.hoTen || p.hoTen)}</HO_TEN>
  <SO_CCCD>${esc(l.soCccd || p.soCccd)}</SO_CCCD>
  <PHANLOAI_LAO_VITRI>${esc(l.phanloaiLaoVitri)}</PHANLOAI_LAO_VITRI>
  <PHANLOAI_LAO_TS>${esc(l.phanloaiLaoTs)}</PHANLOAI_LAO_TS>
  <PHANLOAI_LAO_HIV>${esc(l.phanloaiLaoHiv)}</PHANLOAI_LAO_HIV>
  <LOAI_DTRI_LAO>${esc(l.loaiDtriLao)}</LOAI_DTRI_LAO>
  <NGAYBD_DTRI_LAO>${esc(ymd(l.ngayBdDtriLao))}</NGAYBD_DTRI_LAO>
  <PHACDO_DTRI_LAO>${esc(l.phacdoDtriLao)}</PHACDO_DTRI_LAO>
  <NGAYKT_DTRI_LAO>${esc(ymd(l.ngayKtDtriLao))}</NGAYKT_DTRI_LAO>
  <KET_QUA_DTRI_LAO>${esc(l.ketQuaDtriLao)}</KET_QUA_DTRI_LAO>
  <MA_CSKCB>${esc(l.maCskcb || input.maCskcb)}</MA_CSKCB>
  <DU_PHONG></DU_PHONG>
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
