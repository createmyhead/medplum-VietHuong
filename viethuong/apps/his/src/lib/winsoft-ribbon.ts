/**
 * Ribbon WinSoft e-Medical — thứ tự + submenu theo S3.
 * Ảnh: docs/parity/screenshots/WinSoft_Ribbon/
 */

export type RibbonSubItem = {
  label: string;
  path: string;
  /** Gợi ý WinSoft form */
  winsoft?: string;
};

export type RibbonModule = {
  id: string;
  label: string;
  /** Path mặc định khi click tab */
  path: string;
  /** Cần CHỌN PHÒNG trước khi vào */
  needsWorkStation?: boolean;
  workStationKind?: 'clinic' | 'lab' | 'imaging' | 'pharmacy' | 'procedure' | 'generic';
  moduleKey?: string;
  children?: RibbonSubItem[];
};

/** 13 tab chính WinSoft (trái → phải). */
export const WINSOFT_RIBBON: RibbonModule[] = [
  {
    id: 'tiep-nhan',
    label: 'Tiếp nhận',
    path: '/tiep-don',
    needsWorkStation: true,
    workStationKind: 'clinic',
    moduleKey: 'tiep-don',
    children: [
      { label: 'Nhận bệnh', path: '/tiep-don', winsoft: 'His_TiepDon' },
      { label: 'Thống kê ca tiếp nhận', path: '/bao-cao/luot-kham', winsoft: 'His_ThongKeTiepNhan' },
    ],
  },
  {
    id: 'kham-benh',
    label: 'Khám Bệnh',
    path: '/hang-doi',
    needsWorkStation: true,
    workStationKind: 'clinic',
    moduleKey: 'kham',
    children: [
      { label: 'Hàng đợi khám', path: '/hang-doi', winsoft: 'KB_HangDoi' },
      { label: 'Hồ sơ khám', path: '/kham', winsoft: 'KB_KhamBenh' },
    ],
  },
  {
    id: 'vien-phi',
    label: 'Viện phí',
    path: '/thu-ngan',
    moduleKey: 'thu-ngan',
    children: [
      { label: 'Thu tiền', path: '/thu-ngan', winsoft: 'VP_ThuTien' },
      { label: 'Báo cáo thu', path: '/bao-cao', winsoft: 'VP_BaoCao' },
      { label: 'Báo cáo viện phí (WinSoft)', path: '/vien-phi/bao-cao-winsoft', winsoft: 'VP_BaoCao' },
    ],
  },
  {
    id: 'pt-tt',
    label: 'PT - TT',
    path: '/pt-tt',
    needsWorkStation: true,
    workStationKind: 'procedure',
    moduleKey: 'pt-tt',
    children: [
      { label: 'T.Thuật - P.Thuật', path: '/pt-tt', winsoft: 'PT_ThuThuat' },
      { label: 'Danh mục', path: '/pt-tt/danh-muc', winsoft: 'PT_DanhMuc' },
    ],
  },
  {
    id: 'can-lam-sang',
    label: 'Cận lâm sàng',
    path: '/cls',
    needsWorkStation: true,
    workStationKind: 'imaging',
    moduleKey: 'cdha',
    children: [
      { label: 'Siêu âm', path: '/cls/sieu-am', winsoft: 'CDHA_SieuAm' },
      { label: 'Nội soi', path: '/cls/noi-soi', winsoft: 'CDHA_NoiSoi' },
      { label: 'X-Quang', path: '/cls/x-quang', winsoft: 'CDHA_XQuang' },
      { label: 'Điện Tim - TDCN', path: '/cls/dien-tim', winsoft: 'CDHA_DienTim' },
      { label: 'Đo mật độ xương', path: '/cls/mat-do-xuong', winsoft: 'CDHA_MatDoXuong' },
      { label: 'Danh mục', path: '/cls/danh-muc', winsoft: 'CDHA_DanhMuc' },
      { label: 'Worklist CĐHA', path: '/cls', winsoft: 'CDHA_Worklist' },
    ],
  },
  {
    id: 'xet-nghiem',
    label: 'Xét nghiệm',
    path: '/xn',
    needsWorkStation: true,
    workStationKind: 'lab',
    moduleKey: 'xn',
    children: [
      { label: 'Lấy mẫu - Trả kết quả XN', path: '/xn', winsoft: 'XN_LayMauTraKQ' },
      { label: 'Danh sách lấy mẫu - kết quả', path: '/xn/danh-sach', winsoft: 'XN_DSLayMau_KQ' },
      { label: 'Xuất VTTH xét nghiệm', path: '/xn/vtth', winsoft: 'XN_XuatVTTH' },
      { label: 'Danh mục', path: '/xn/danh-muc', winsoft: 'XN_DanhMuc' },
      { label: 'Báo cáo XN', path: '/xn/bao-cao', winsoft: 'XN_BaoCao' },
      { label: 'Connect máy', path: '/cls/connect', winsoft: 'Lab_MapMachine' },
    ],
  },
  {
    id: 'tiem-chung',
    label: 'Tiêm Chủng',
    path: '/tiem-chung',
    needsWorkStation: true,
    workStationKind: 'clinic',
    moduleKey: 'tiem-chung',
    children: [
      { label: 'Tiêm chủng', path: '/tiem-chung', winsoft: 'TC_TiemChung' },
      { label: 'Danh mục', path: '/tiem-chung/danh-muc', winsoft: 'TC_DanhMuc' },
    ],
  },
  {
    id: 'yhct-vltl',
    label: 'YHCT - VLTL',
    path: '/yhct-vltl',
    needsWorkStation: true,
    workStationKind: 'clinic',
    moduleKey: 'yhct-vltl',
    children: [
      { label: 'YHCT - VLTL', path: '/yhct-vltl', winsoft: 'YHCT_VLTL' },
      { label: 'Danh mục', path: '/yhct-vltl/danh-muc', winsoft: 'YHCT_DanhMuc' },
    ],
  },
  {
    id: 'duoc',
    label: 'Dược',
    path: '/duoc',
    needsWorkStation: true,
    workStationKind: 'pharmacy',
    moduleKey: 'duoc',
    children: [
      { label: 'Cấp thuốc', path: '/duoc', winsoft: 'Duoc_CapThuoc' },
      { label: 'Kho dược', path: '/duoc/kho', winsoft: 'Duoc_Kho' },
      { label: 'Nhập kho', path: '/duoc/nhap-kho', winsoft: 'subItem_NhapKho' },
      { label: 'Xuất chuyển kho', path: '/duoc/chuyen-kho', winsoft: 'subItem_ChuyenKho' },
      { label: 'Dự trù kho cấp / duyệt cấp', path: '/duoc/du-tru', winsoft: 'subItem_DuTruKhoNgay' },
      { label: 'Hoàn trả kho (lập / duyệt)', path: '/duoc/hoan-tra-kho', winsoft: 'subItem_hoantra_lapphieuhoantra' },
      { label: 'Hoàn trả NCC', path: '/duoc/hoan-tra-ncc', winsoft: 'subItem_HoanTraNCC' },
      { label: 'Xuất hao phí khoa phòng', path: '/duoc/xuat-hao-phi', winsoft: 'subItem_XuatHaoPhiKP' },
      { label: 'Xuất sử dụng nội bộ', path: '/duoc/xuat-noi-bo', winsoft: 'barItem_XuatDuocNoiBo' },
      { label: 'Xuất hủy', path: '/duoc/xuat-huy', winsoft: 'Duoc_XuatHuy' },
      { label: 'Kiểm kê / điều chỉnh tồn', path: '/duoc/kiem-ke', winsoft: 'subItem_Kho_DieuChinhTonKho' },
      { label: 'Thẻ kho', path: '/duoc/the-kho', winsoft: 'Duoc_TheKho' },
      { label: 'Bán lẻ', path: '/duoc/ban-le', winsoft: 'Duoc_BanLe' },
      { label: 'Báo cáo & tồn kho (WinSoft)', path: '/duoc/bao-cao-winsoft', winsoft: 'Duoc_BaoCao' },
    ],
  },
  {
    id: 'bao-cao',
    label: 'Báo cáo',
    path: '/bao-cao',
    moduleKey: 'bao-cao',
    children: [
      { label: 'Báo cáo tổng hợp', path: '/bao-cao', winsoft: 'BC_*' },
      { label: 'TK lượt khám', path: '/bao-cao/luot-kham', winsoft: 'BC_LuotKham' },
      { label: 'Báo cáo WinSoft — tổng hợp', path: '/bao-cao/winsoft/bao-cao', winsoft: 'BC_*' },
      { label: 'Báo cáo WinSoft — khám bệnh', path: '/bao-cao/winsoft/kham', winsoft: 'BC_*' },
      { label: 'Báo cáo WinSoft — CLS', path: '/bao-cao/winsoft/cls', winsoft: 'BC_*' },
      { label: 'Báo cáo WinSoft — BHYT', path: '/bao-cao/winsoft/bhyt', winsoft: 'BC_*' },
      { label: 'Báo cáo WinSoft — khác', path: '/bao-cao/winsoft/khac', winsoft: 'BC_*' },
      { label: 'Tất cả chức năng WinSoft (xem)', path: '/bao-cao/winsoft/all', winsoft: 'ALL' },
      { label: 'Mẫu in WinSoft (353 mẫu)', path: '/bao-cao/mau-in-winsoft', winsoft: 'rpt_*' },
    ],
  },
  {
    id: 'bhyt',
    label: 'BHYT',
    path: '/giam-dinh',
    moduleKey: 'giam-dinh',
    children: [
      { label: 'Kiểm duyệt BV01', path: '/giam-dinh', winsoft: 'ConfirmReportBV01_GDBH_130' },
      { label: 'BV01 WinSoft (xem)', path: '/giam-dinh/winsoft', winsoft: 'ConfirmReportBV01_GDBH_130' },
      { label: 'Gửi hồ sơ GĐ BHXH (xuất XML 130)', path: '/giam-dinh/xuat-xml', winsoft: 'GDBH_UploadALL_QD130' },
      { label: 'Danh mục BHYT', path: '/danh-muc/bhyt', winsoft: 'VP_DMDichVuBHYT' },
      { label: 'Báo cáo BHYT', path: '/giam-dinh/bao-cao', winsoft: 'BHYT_BaoCao' },
      { label: 'Đối soát tiền BHYT (HIS ↔ WinSoft)', path: '/giam-dinh/doi-soat', winsoft: 'Đối soát A4' },
    ],
  },
  {
    id: 'tien-ich',
    label: 'Tiện ích',
    path: '/tien-ich',
    moduleKey: 'tien-ich',
    children: [
      { label: 'Liên thông QG', path: '/lien-thong', winsoft: 'LT_*' },
      { label: 'Liên thông KSK (BYT / VNeID)', path: '/lien-thong/ksk', winsoft: 'KSK_LienThong' },
      { label: 'Lịch hẹn', path: '/lich-hen', winsoft: 'His_LichHen' },
      { label: 'CSKH', path: '/cskh', winsoft: 'CSKH' },
      { label: 'Mở rộng', path: '/mo-rong', winsoft: 'MoRong' },
      { label: 'Phân quyền', path: '/phan-quyen', winsoft: 'His_PhanQuyen' },
      { label: 'Cấu hình', path: '/cau-hinh/he-thong', winsoft: 'His_CauHinh' },
      { label: 'DB WinSoft', path: '/cau-hinh/winsoft-db', winsoft: 'DQ_SQL' },
      { label: 'Danh mục chung', path: '/danh-muc', winsoft: 'DM_*' },
      { label: 'Parity còn lại', path: '/parity', winsoft: 'Lớp1' },
    ],
  },
  {
    id: 'hsba',
    label: 'HSBA',
    path: '/hsba',
    moduleKey: 'hsba',
    children: [
      { label: 'Tra cứu HSBA', path: '/hsba', winsoft: 'HSBA_TraCuu' },
      { label: 'Tiện ích HSBA (gộp mã, đóng/mở)', path: '/hsba/tien-ich', winsoft: 'His_GopMaHSBA' },
      { label: 'Bệnh án điện tử (ký số)', path: '/hsba/benh-an-dt', winsoft: 'HSBA_HoSo' },
      { label: 'Đồng bộ HSBA', path: '/hsba/dong-bo', winsoft: 'HSBA_Synchronize' },
      { label: 'Ghép hồ sơ trùng', path: '/hsba/ghep-ho-so', winsoft: 'HSBA_Synchronize' },
    ],
  },
];

export function ribbonModuleFromPath(pathname: string): RibbonModule | null {
  // Match dài nhất trước (vd /xn trước /)
  let best: RibbonModule | null = null;
  let bestLen = -1;
  for (const m of WINSOFT_RIBBON) {
    const paths = [m.path, ...(m.children || []).map((c) => c.path)];
    for (const p of paths) {
      if (pathname === p || pathname.startsWith(p + '/') || (p !== '/' && pathname.startsWith(p))) {
        if (p.length > bestLen) {
          best = m;
          bestLen = p.length;
        }
      }
    }
  }
  // /cls/* → cận lâm sàng trừ /cls/connect có thể thuộc XN submenu
  if (pathname.startsWith('/cls') && !pathname.startsWith('/cls/connect')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'can-lam-sang') || best;
  }
  if (pathname.startsWith('/xn') || pathname.startsWith('/cls/connect')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'xet-nghiem') || best;
  }
  if (pathname.startsWith('/tiep-don')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'tiep-nhan') || best;
  }
  if (pathname.startsWith('/hang-doi') || pathname.startsWith('/kham')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'kham-benh') || best;
  }
  if (pathname.startsWith('/thu-ngan')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'vien-phi') || best;
  }
  if (pathname.startsWith('/giam-dinh')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'bhyt') || best;
  }
  if (pathname.startsWith('/duoc')) {
    return WINSOFT_RIBBON.find((m) => m.id === 'duoc') || best;
  }
  return best;
}
