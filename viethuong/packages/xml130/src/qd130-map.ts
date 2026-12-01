/**
 * Xml130Input (dữ liệu khám trên HIS mới) → Qd130HoSo (các dòng XML1–15 đúng trường QĐ 130).
 * Cách tính theo SP WinSoft p_130_xml1/2/3:
 *   THANH_TIEN_BV = SL × đơn giá; THANH_TIEN_BH = THANH_TIEN_BV × TYLE_TT_BH%;
 *   T_BHTT = THANH_TIEN_BH × MUC_HUONG%; T_BNCCT = THANH_TIEN_BH − T_BHTT; T_BNTT = THANH_TIEN_BV − THANH_TIEN_BH.
 *   XML1: tổng các dòng XML2 + XML3; T_THUOC = MA_NHOM 4–7; T_VTYT = MA_NHOM 10–11.
 * Ngày giờ: yyyyMMddHHmm theo giờ Việt Nam; ngày sinh yyyyMMdd0000; hạn thẻ yyyyMMdd.
 */
import type { Xml130ChiPhi, Xml130Input } from './index.ts';
import { MA_NHOM_THUOC, MA_NHOM_VTYT, type Qd130HoSo, type Qd130Row } from './qd130.ts';

const r2 = (n: number): number => Math.round(n * 100) / 100;

/** Giờ Việt Nam (UTC+7, không đổi giờ mùa hè). */
function vnParts(d: Date): { y: string; m: string; d: string; h: string; mi: string } {
  const t = new Date(d.getTime() + 7 * 3600_000);
  const p = (n: number): string => String(n).padStart(2, '0');
  return { y: String(t.getUTCFullYear()), m: p(t.getUTCMonth() + 1), d: p(t.getUTCDate()), h: p(t.getUTCHours()), mi: p(t.getUTCMinutes()) };
}

/** ISO có múi giờ → yyyyMMddHHmm giờ VN. Chuỗi đã là số (yyyyMMdd[HHmm]) → giữ, bù 0000. */
export function vn12(v?: string): string {
  if (!v) return '';
  const digits = v.replace(/\D/g, '');
  if (/^\d{8}(\d{4})?$/.test(v)) return digits.length === 8 ? `${digits}0000` : digits;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return digits.slice(0, 12);
  // Chỉ có ngày (yyyy-MM-dd) → không đổi múi giờ
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return `${digits}0000`;
  const p = vnParts(d);
  return `${p.y}${p.m}${p.d}${p.h}${p.mi}`;
}

export function vn8(v?: string): string {
  return vn12(v).slice(0, 8);
}

/** Ngày sinh: yyyyMMdd0000; chỉ có năm → yyyy00000000 (như WinSoft). */
export function ngaySinh12(v?: string): string {
  if (!v) return '';
  if (/^\d{4}$/.test(v)) return `${v}00000000`;
  return `${vn8(v.slice(0, 10))}0000`;
}

export function defaultMaNhom(c: Xml130ChiPhi): string {
  if (c.maNhom) return c.maNhom;
  if (c.loai === 'thuoc') return '4';
  if (c.loai === 'vtyt') return '10';
  if (c.loai === 'kham') return '13';
  return '';
}

type Line = {
  c: Xml130ChiPhi;
  maNhom: string;
  bv: number;
  bh: number;
  bhtt: number;
  bncct: number;
  bntt: number;
  tyle: number;
  muc: number;
};

function line(c: Xml130ChiPhi): Line {
  const tyle = c.tyLeTtBh ?? 100;
  const muc = c.mucHuong ?? 100;
  const bv = r2(c.thanhTien ?? c.soLuong * c.donGia);
  // DV thanh toán theo tỷ lệ (TYLE_TT_DV) và thuốc/VTYT theo tỷ lệ (TYLE_TT_BH) đều giảm phần BHYT
  const bh = r2((bv * tyle * (c.tyLeTtDv ?? 100)) / 10000);
  const bhtt = c.tBhtt != null ? r2(c.tBhtt) : r2((bh * muc) / 100);
  const bncct = c.tBncct != null ? r2(c.tBncct) : r2(bh - bhtt);
  return { c, maNhom: defaultMaNhom(c), bv, bh, bhtt, bncct, bntt: r2(bv - bh), tyle, muc };
}

export function hoSoFromInput(input: Xml130Input, opts: { namQt?: number; thangQt?: number; ngayTtoan?: string; maKhuVuc?: string } = {}): Qd130HoSo {
  const p = input.patient;
  const maLk = input.maLk;
  const ngayVao = vn12(input.ngayVao);
  const ngayRa = vn12(input.ngayRa || input.ngayVao);
  const lines = input.chiPhi.map(line);
  const thuoc = lines.filter((l) => l.c.loai === 'thuoc');
  const dv = lines.filter((l) => l.c.loai !== 'thuoc');

  const xml2: Qd130Row[] = thuoc.map((l, i) => ({
    MA_LK: maLk,
    STT: i + 1,
    MA_THUOC: l.c.maDichVu,
    MA_NHOM: l.maNhom,
    TEN_THUOC: l.c.tenDichVu,
    DON_VI_TINH: l.c.donViTinh,
    HAM_LUONG: l.c.hamLuong,
    DUONG_DUNG: l.c.duongDung,
    DANG_BAO_CHE: l.c.dangBaoChe,
    LIEU_DUNG: l.c.lieuDung,
    SO_DANG_KY: l.c.soDangKy,
    TT_THAU: l.c.ttThau,
    PHAM_VI: '1',
    TYLE_TT_BH: l.tyle,
    SO_LUONG: l.c.soLuong,
    DON_GIA: l.c.donGia,
    THANH_TIEN_BV: l.bv,
    THANH_TIEN_BH: l.bh,
    T_NGUONKHAC: 0,
    MUC_HUONG: l.muc,
    T_BNTT: l.bntt,
    T_BNCCT: l.bncct,
    T_BHTT: l.bhtt,
    MA_KHOA: l.c.maKhoa || input.maKhoa,
    MA_BAC_SI: l.c.maBacSi,
    NGAY_YL: vn12(l.c.ngayYl || input.ngayVao),
    NGAY_TH_YL: vn12(l.c.ngayYl || input.ngayVao),
    NGUON_CTRA: '1',
  }));

  const xml3: Qd130Row[] = dv.map((l, i) => ({
    MA_LK: maLk,
    STT: i + 1,
    MA_DICH_VU: l.c.loai === 'vtyt' ? '' : l.c.maDichVu,
    MA_VAT_TU: l.c.loai === 'vtyt' ? l.c.maDichVu : '',
    MA_NHOM: l.maNhom,
    TEN_VAT_TU: l.c.loai === 'vtyt' ? l.c.tenDichVu : '',
    TEN_DICH_VU: l.c.loai === 'vtyt' ? '' : l.c.tenDichVu,
    DON_VI_TINH: l.c.donViTinh,
    PHAM_VI: '1',
    SO_LUONG: l.c.soLuong,
    DON_GIA_BV: l.c.donGia,
    DON_GIA_BH: l.c.donGia,
    TT_THAU: l.c.loai === 'vtyt' ? l.c.ttThau : '',
    TYLE_TT_DV: l.c.tyLeTtDv ?? 100,
    TYLE_TT_BH: l.tyle,
    THANH_TIEN_BV: l.bv,
    THANH_TIEN_BH: l.bh,
    T_TRANTT: 0,
    MUC_HUONG: l.muc,
    T_NGUONKHAC: 0,
    T_BNTT: l.bntt,
    T_BNCCT: l.bncct,
    T_BHTT: l.bhtt,
    MA_KHOA: l.c.maKhoa || input.maKhoa,
    MA_BAC_SI: l.c.maBacSi,
    NGUOI_THUC_HIEN: l.c.maBacSi,
    MA_BENH: [input.maBenhChinh || input.maBenh, input.maBenhKt].filter(Boolean).join(';'),
    NGAY_YL: vn12(l.c.ngayYl || input.ngayVao),
    NGAY_TH_YL: vn12(l.c.ngayYl || input.ngayVao),
    NGAY_KQ: l.c.loai === 'kham' ? '' : vn12(l.c.ngayYl || input.ngayVao),
  }));

  const sum = (ls: Line[], k: keyof Line): number => r2(ls.reduce((a, l) => a + (l[k] as number), 0));
  const now = opts.ngayTtoan || new Date().toISOString();
  const vnNow = vn12(now);

  const xml1: Qd130Row = {
    MA_LK: maLk,
    STT: 1,
    MA_BN: p.maBn,
    HO_TEN: p.hoTen,
    SO_CCCD: p.soCccd,
    NGAY_SINH: ngaySinh12(p.ngaySinh),
    GIOI_TINH: p.gioiTinh || '3',
    MA_QUOCTICH: p.maQuocTich || '000',
    MA_DANTOC: p.maDanToc,
    MA_NGHE_NGHIEP: p.maNgheNghiep,
    DIA_CHI: p.diaChi,
    MATINH_CU_TRU: p.maTinhCuTru,
    MAHUYEN_CU_TRU: p.maHuyenCuTru,
    MAXA_CU_TRU: p.maXaCuTru,
    DIEN_THOAI: p.dienThoai,
    MA_THE_BHYT: p.maThe,
    MA_DKBD: (p.maDkbd || '').replace(/[-\s]/g, ''),
    GT_THE_TU: vn8(p.gtTheTu),
    GT_THE_DEN: vn8(p.gtTheDen),
    CHAN_DOAN_VAO: input.tenBenh,
    CHAN_DOAN_RV: input.tenBenh,
    MA_BENH_CHINH: input.maBenhChinh || input.maBenh,
    MA_BENH_KT: input.maBenhKt,
    MA_DOITUONG_KCB: input.maDoiTuongKcb || '1.1',
    MA_TAI_NAN: input.maTaiNan || '',
    NGAY_VAO: ngayVao,
    NGAY_RA: ngayRa,
    SO_NGAY_DTRI: String(input.soNgayDtri ?? 0),
    KET_QUA_DTRI: input.ketQuaDtri || '1',
    MA_LOAI_RV: '1',
    NGAY_TTOAN: vnNow,
    T_THUOC: sum(lines.filter((l) => l.c.loai === 'thuoc' && MA_NHOM_THUOC.includes(l.maNhom)), 'bv'),
    T_VTYT: sum(dv.filter((l) => MA_NHOM_VTYT.includes(l.maNhom)), 'bv'),
    T_TONGCHI_BV: sum(lines, 'bv'),
    T_TONGCHI_BH: sum(lines, 'bh'),
    T_BNTT: sum(lines, 'bntt'),
    T_BNCCT: sum(lines, 'bncct'),
    T_BHTT: sum(lines, 'bhtt'),
    T_NGUONKHAC: 0,
    T_BHTT_GDV: 0,
    NAM_QT: opts.namQt ?? Number(vnNow.slice(0, 4)),
    THANG_QT: opts.thangQt ?? Number(vnNow.slice(4, 6)),
    MA_LOAI_KCB: (input.maLoaiKcb || '01').padStart(2, '0'),
    MA_KHOA: input.maKhoa,
    MA_CSKCB: input.maCskcb,
    MA_KHUVUC: opts.maKhuVuc || '',
    MA_TTDV: input.maTtdv,
  };

  const xml4: Qd130Row[] = (input.cls || []).map((c, i) => ({
    MA_LK: maLk,
    STT: i + 1,
    MA_DICH_VU: c.maDichVu,
    MA_CHI_SO: c.maChiSo,
    TEN_CHI_SO: c.tenChiSo,
    GIA_TRI: c.giaTri,
    DON_VI_DO: c.donVi,
    MO_TA: c.moTa,
    KET_LUAN: c.ketLuan,
    NGAY_KQ: vn12(c.ngayKq),
    MA_BS_DOC_KQ: c.maBsDocKq,
  }));

  const dbRows = input.dienBienRows?.length
    ? input.dienBienRows
    : input.dienBien
      ? [{ dienBienLs: input.dienBien, thoiDiemDbls: input.ngayVao }]
      : [];
  const xml5: Qd130Row[] = dbRows.map((d, i) => ({
    MA_LK: maLk,
    STT: i + 1,
    DIEN_BIEN_LS: d.dienBienLs,
    GIAI_DOAN_BENH: d.giaiDoanBenh,
    HOI_CHAN: d.hoiChan,
    PHAU_THUAT: d.phauThuat,
    THOI_DIEM_DBLS: vn12(d.thoiDiemDbls),
    NGUOI_THUC_HIEN: d.nguoiThucHien,
  }));

  const o = input.optional || {};
  const tables: Qd130HoSo['tables'] = { XML1: [xml1], XML2: xml2, XML3: xml3, XML4: xml4, XML5: xml5 };
  if (o.nghiBhxh) {
    const n = o.nghiBhxh;
    tables.XML11 = [
      {
        MA_LK: maLk,
        SO_CT: n.soCt,
        SO_SERI: n.soSeri,
        SO_KCB: n.soKcb,
        DON_VI: n.donVi,
        MA_BHXH: n.maBhxh,
        MA_THE_BHYT: n.maTheBhyt || p.maThe,
        CHAN_DOAN_RV: n.chanDoanRv,
        PP_DIEUTRI: n.ppDieutri,
        SO_NGAY_NGHI: n.soNgayNghi,
        TU_NGAY: vn8(n.tuNgay),
        DEN_NGAY: vn8(n.denNgay),
        HO_TEN_CHA: n.hoTenCha,
        HO_TEN_ME: n.hoTenMe,
        MA_TTDV: n.maTtdv,
        MA_BS: n.maBs,
        NGAY_CT: vn8(n.ngayCt),
        MAU_SO: n.mauSo,
      },
    ];
  }
  if (o.chuyenTuyen) {
    const c = o.chuyenTuyen;
    tables.XML13 = [
      {
        MA_LK: maLk,
        SO_HOSO: c.soHoso,
        SO_CHUYENTUYEN: c.soChuyentuyen,
        GIAY_CHUYEN_TUYEN: c.giayChuyenTuyen,
        MA_CSKCB: c.maCskcb || input.maCskcb,
        MA_CSKCB_DI: c.maCskcbDi,
        MA_CSKCB_DEN: c.maCskcbDen,
        HO_TEN: c.hoTen || p.hoTen,
        NGAY_SINH: ngaySinh12(c.ngaySinh || p.ngaySinh),
        GIOI_TINH: c.gioiTinh || p.gioiTinh,
        MA_QUOCTICH: p.maQuocTich,
        MA_DANTOC: p.maDanToc,
        MA_NGHE_NGHIEP: p.maNgheNghiep,
        DIA_CHI: p.diaChi,
        MA_THE_BHYT: c.maTheBhyt || p.maThe,
        GT_THE_DEN: vn8(c.gtTheDen || p.gtTheDen),
        NGAY_VAO: vn12(c.ngayVao || input.ngayVao),
        NGAY_RA: vn12(c.ngayRa || input.ngayRa),
        DAU_HIEU_LS: c.dauHieuLs,
        CHAN_DOAN_RV: c.chanDoanRv,
        QT_BENHLY: c.qtBenhly,
        TOMTAT_KQ: c.tomtatKq,
        PP_DIEUTRI: c.ppDieutri,
        MA_BENH_CHINH: c.maBenhChinh || input.maBenhChinh,
        MA_BENH_KT: c.maBenhKt || input.maBenhKt,
        TINH_TRANG_CT: c.tinhTrangCt,
        MA_LOAI_RV: c.maLoaiRv,
        MA_LYDO_CT: c.maLydoCt,
        HUONG_DIEU_TRI: c.huongDieuTri,
        PHUONGTIEN_VC: c.phuongtienVc,
        HOTEN_NGUOI_HT: c.hotenNguoiHt,
        CHUCDANH_NGUOI_HT: c.chucdanhNguoiHt,
        MA_BAC_SI: c.maBacSi,
        MA_TTDV: c.maTtdv,
      },
    ];
  }
  if (o.henKham) {
    const h = o.henKham;
    tables.XML14 = [
      {
        MA_LK: maLk,
        SO_GIAYHEN_KL: h.soGiayhenKl,
        MA_CSKCB: h.maCskcb || input.maCskcb,
        HO_TEN: h.hoTen || p.hoTen,
        NGAY_SINH: ngaySinh12(p.ngaySinh),
        GIOI_TINH: p.gioiTinh,
        DIA_CHI: p.diaChi,
        MA_THE_BHYT: p.maThe,
        GT_THE_DEN: vn8(p.gtTheDen),
        NGAY_VAO: ngayVao,
        NGAY_RA: ngayRa,
        NGAY_HEN_KL: vn8(h.ngayHenKl),
        CHAN_DOAN_RV: h.chanDoanRv,
        MA_BENH_CHINH: h.maBenhChinh || input.maBenhChinh,
        MA_BENH_KT: h.maBenhKt || input.maBenhKt,
        MA_DOITUONG_KCB: input.maDoiTuongKcb || '1.1',
        MA_BAC_SI: h.maBacSi,
        MA_TTDV: h.maTtdv,
        NGAY_CT: vn8(h.ngayCt),
      },
    ];
  }
  if (o.raVien) {
    const r = o.raVien;
    tables.XML7 = [
      {
        MA_LK: maLk,
        SO_LUU_TRU: r.soLuuTru,
        MA_YTE: r.maYte,
        MA_KHOA_RV: r.maKhoaRv,
        NGAY_VAO: vn12(r.ngayVao || input.ngayVao),
        NGAY_RA: vn12(r.ngayRa || input.ngayRa),
        CHAN_DOAN_RV: r.chanDoanRv,
        PP_DIEUTRI: r.ppDieutri,
        GHI_CHU: r.ghiChu,
        MA_TTDV: r.maTtdv,
        MA_BS: r.maBs,
        TEN_BS: r.tenBs,
        NGAY_CT: vn8(r.ngayCt),
        SO_NGAY_NGHI: r.soNgayNghi,
      },
    ];
  }
  if (o.tomTat) {
    const t = o.tomTat;
    tables.XML8 = [
      {
        MA_LK: maLk,
        MA_LOAI_KCB: (t.maLoaiKcb || input.maLoaiKcb || '01').padStart(2, '0'),
        NGAY_VAO: ngayVao,
        NGAY_RA: ngayRa,
        CHAN_DOAN_VAO: t.chanDoanVao,
        CHAN_DOAN_RV: t.chanDoanRv,
        QT_BENHLY: t.qtBenhly,
        TOMTAT_KQ: t.tomtatKq,
        PP_DIEUTRI: t.ppDieutri,
        KET_QUA_DTRI: t.ketQuaDtri,
        MA_TTDV: t.maTtdv,
        NGAY_CT: vn8(t.ngayCt),
      },
    ];
  }
  return { maLk, tables };
}
