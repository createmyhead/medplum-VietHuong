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
      { label: 'Nhật ký quét QR CCCD / BHYT', path: '/tiep-don/nhat-ky-qr', winsoft: 'His_KiemTra_QRCCCD' },
      { label: 'Kiểm tra thông tuyến BHYT', path: '/tiep-don/thong-tuyen', winsoft: 'His_KiemTraThongTuyenBHYT' },
      { label: 'Giữ / trả thẻ BHYT - CCCD', path: '/tiep-don/giu-the', winsoft: 'His_TraTheBHYT_CMND' },
      { label: 'Màn hình STT LCD 2 dãy số', path: '/lcd/2-day-so', winsoft: 'His_ManHinhSTT_LCD2DaySo' },
      { label: 'Thiết lập LCD 2 dãy số', path: '/lcd/2-day-so?setup=1', winsoft: 'His_ManHinhSTT_LCD2DaySo' },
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
      { label: 'Xuất tủ trực & vật tư BN', path: '/tu-truc?kho=tutruc-kham&nguon=kham', winsoft: 'KB_XuatThuocTuTruc_BN' },
      { label: 'Cấp STT kết luận', path: '/kham/stt-ket-luan', winsoft: 'KB_CapSTT_KL' },
      { label: 'Theo dõi sinh tồn', path: '/kham/sinh-ton', winsoft: 'His_TheoDoiSinhTon' },
      { label: 'Chuyển viện / giấy chuyển tuyến', path: '/giay-to/chuyen-tuyen', winsoft: 'His_ChuyenVien' },
      { label: 'Giấy nghỉ hưởng BHXH', path: '/giay-to/nghi-bhxh', winsoft: 'KB_InGiayNghiHuongBHXH' },
      { label: 'DS hồ sơ ngoại trú', path: '/bao-cao/kb/ho-so-ngoai-tru', winsoft: 'KB_InDanhSachHoSoNgoaiTru' },
      { label: 'Nhập Tiền Sử Bệnh - DHST KSK', path: '/ksk/ket-qua', winsoft: 'KSK_DanhSachKSK_TienSuBenh' },
      { label: 'DM Triệu chứng', path: '/danh-muc?kind=trieu-chung', winsoft: 'His_TrieuChung' },
      { label: 'DM Lời dặn', path: '/danh-muc?kind=loi-dan', winsoft: 'His_LoiDan' },
      { label: 'Toa mẫu', path: '/duoc/danh-muc/toa-mau', winsoft: 'Duoc_ToaMau' },
      { label: 'DHST mặc định', path: '/thiet-lap/dhst', winsoft: 'Config_DauHieuSinhTon' },
    ],
  },
  {
    id: 'vien-phi',
    label: 'Viện phí',
    path: '/thu-ngan',
    moduleKey: 'thu-ngan',
    children: [
      { label: 'Thu tiền', path: '/thu-ngan', winsoft: 'VP_ThuTien' },
      { label: 'Danh sách phiếu thu (hủy / xuất HĐ)', path: '/vien-phi/phieu-thu', winsoft: 'VP_DSPhieuThu' },
      { label: 'Hóa đơn', path: '/vien-phi/hoa-don', winsoft: 'NoInvoice' },
      { label: 'Sổ thu tổng hợp', path: '/vien-phi/so-thu', winsoft: 'VP_BaoCaoThuTien' },
      { label: 'Doanh số khoa - phòng', path: '/bao-cao/kb/doanh-so-khoa', winsoft: 'VP_DoanhSoKhoaPhong' },
      { label: 'Số ca bác sĩ thực hiện', path: '/bao-cao/kb/doanh-thu-bs', winsoft: 'VP_DoanhThuBSThucHien' },
      { label: 'Doanh thu theo dịch vụ', path: '/bao-cao/kb/doanh-thu-dv', winsoft: 'VP_DoanhThuTheoDV' },
      { label: 'Doanh số bác sĩ (khám + chỉ định)', path: '/bao-cao/kb/bs-chi-dinh', winsoft: 'VP_DoanhThuBSChiDinh' },
      { label: 'Bảng kê CP phát sinh hàng ngày', path: '/bao-cao/kb/cp-phat-sinh', winsoft: 'VP_BangKeTrongNgay' },
      { label: 'Báo cáo thu tạm ứng', path: '/bao-cao/kb/tam-ung', winsoft: 'VP_BangKeHDTamUng' },
      { label: 'Bảng kê hóa đơn nộp sổ', path: '/bao-cao/kb/hoa-don-ngay', winsoft: 'VP_BangKeHDNgay' },
      { label: 'Quyển sổ', path: '/vien-phi/quyen-so', winsoft: 'VP_QuyenSo' },
      { label: 'Khai báo ghi chú DVKT', path: '/vien-phi/ghi-chu-dvkt', winsoft: 'VP_KhaiBaoGhiChuDVKT' },
      { label: 'Xóa DVKT qua ngày chưa thực hiện', path: '/vien-phi/dv-qua-ngay', winsoft: 'His_DeleteDVKTKhongThucHien' },
      { label: 'Khai báo DVKT - giá viện phí', path: '/danh-muc/bhyt', winsoft: 'VP_DMDichVu' },
      { label: 'Khai báo gói dịch vụ', path: '/vien-phi/goi', winsoft: 'VP_DMGoi' },
      { label: 'Doanh thu gói dịch vụ', path: '/bao-cao/kb/doanh-thu-goi', winsoft: 'VP_DoanhThu_GoiKham' },
      { label: 'Chiết khấu BS thực hiện', path: '/bao-cao/chiet-khau/thuc-hien', winsoft: 'ConfirmDiscountDoctorDone' },
      { label: 'Chiết khấu BS chỉ định', path: '/bao-cao/chiet-khau/chi-dinh', winsoft: 'ConfirmDiscountDoctorPointed' },
      { label: 'Chiết khấu người giới thiệu', path: '/bao-cao/chiet-khau/gioi-thieu', winsoft: 'ConfirmDiscountIntro' },
      { label: 'Chiết khấu người gửi mẫu', path: '/bao-cao/chiet-khau/gui-mau', winsoft: 'ConfirmDiscount_NguoiGuiMau' },
      { label: 'Tỷ lệ chiết khấu', path: '/dmc/ck-ty-le', winsoft: 'ChietKhau_TyLe' },
      { label: 'DS người giới thiệu', path: '/dmc/nguoi-gioi-thieu', winsoft: 'His_NguoiGioiThieu' },
      { label: 'Thống kê khuyến mãi', path: '/bao-cao/kb/khuyen-mai', winsoft: 'KB_KhuyenMai' },
      { label: 'DS nhận GiftCode (Card)', path: '/uu-dai/gift-code', winsoft: 'His_DSUuDai_NhanGiftCode' },
      { label: 'Chuyển đổi đối tượng DVKT - Thuốc', path: '/vien-phi/chuyen-doi-doi-tuong', winsoft: 'ChuyenDoiDoiTuong_DVKT_Thuoc' },
      { label: 'Bảng kê CP DV - thuốc + VTYT mẫu kế toán', path: '/bao-cao/kb/bang-ke-ke-toan', winsoft: 'VP_BangKeChiPhiDV_TienKhamKeToan' },
      { label: 'Khai báo mã chỉ số CLS (QĐ 7603)', path: '/dmc/cls-ma-chi-so', winsoft: 'VP_KhaiBao_MaChiSo_CLS' },
      { label: 'Báo cáo thu', path: '/bao-cao', winsoft: 'VP_BaoCao' },
      { label: 'Khai báo viện phí (nhóm, loại, ưu đãi, giới hạn)', path: '/dmc', winsoft: 'VP_DM*' },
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
      { label: 'Sổ PTTT / cam đoan', path: '/bao-cao/kb/so-pttt', winsoft: 'PTTT_BCSoPTTT' },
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
      { label: 'Xuất VTTH CLS (tủ trực)', path: '/tu-truc?kho=tutruc-cls&nguon=cls', winsoft: 'HIS_KeToaThuocTuTruc_VTTH_CLS' },
      { label: 'CT Scanner', path: '/cls/doc-kq/ct', winsoft: 'Pacs_CTScanner' },
      { label: 'Đo mật độ xương (đọc KQ)', path: '/cls/doc-kq/dmdx', winsoft: 'Pacs_DoMatDoXuong' },
      { label: 'Đọc KQ siêu âm', path: '/cls/doc-kq/sieu-am', winsoft: 'Pacs_SieuAm' },
      { label: 'Đọc KQ X-Quang', path: '/cls/doc-kq/x-quang', winsoft: 'Pacs_XQuang' },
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
      { label: 'Xuất hóa chất / VTTH (tủ XN)', path: '/tu-truc?kho=tutruc-xn&nguon=xn', winsoft: 'Lab_XuatVTTH_HoaChat' },
      { label: 'Danh mục', path: '/xn/danh-muc', winsoft: 'XN_DanhMuc' },
      { label: 'Báo cáo XN', path: '/xn/bao-cao', winsoft: 'XN_BaoCao' },
      { label: 'Thống kê gửi mẫu XN', path: '/bao-cao/kb/gui-mau-xn', winsoft: 'Rpt_DSGuiMauXN' },
      { label: 'Thống kê doanh thu XN', path: '/bao-cao/kb/xn-doanh-thu', winsoft: 'XN_BC_ThongKeDoanhThu' },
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
      { label: 'Thực hiện tiêm / duyệt cấp vaccine', path: '/tiem-chung/thuc-hien', winsoft: 'TiemChung_ThucHien' },
      { label: 'DS hẹn tiêm chủng', path: '/bao-cao/kb/hen-tiem-chung', winsoft: 'KB_TKeDanhSachHenTiemChung' },
      { label: 'Tổng hợp tiêm chủng (BM04 YTTN)', path: '/bao-cao/kb/tiem-chung', winsoft: 'THTC' },
      { label: 'Tiêm vaccin theo nhóm tuổi', path: '/bao-cao/kb/tiem-vaccin', winsoft: 'TiemVaccin' },
      { label: 'Lịch tiêm chủng', path: '/dmc/lich-tiem', winsoft: 'ImmMenuTimes' },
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
      { label: 'Thực hiện YHCT', path: '/yhct-vltl/thuc-hien?loai=yhct', winsoft: 'YHCT_ThucHien' },
      { label: 'Thực hiện VLTL-PHCN', path: '/yhct-vltl/thuc-hien?loai=vltl', winsoft: 'VLTL_ThucHien_Old' },
      { label: 'PTTT YHCT', path: '/yhct-vltl/pttt?loai=yhct', winsoft: 'YHCT_PTTT' },
      { label: 'PTTT VLTL', path: '/yhct-vltl/pttt?loai=vltl', winsoft: 'VLTL_PTTT' },
      { label: 'DS BN đã thực hiện', path: '/bao-cao/kb/yhct-vltl-ds', winsoft: 'YHCT_VLTL_ThucHien_Orthers' },
      { label: 'Danh mục', path: '/yhct-vltl/danh-muc', winsoft: 'YHCT_DanhMuc' },
    ],
  },
  {
    id: 'ksk',
    label: 'Khám sức khỏe',
    path: '/ksk/hop-dong',
    moduleKey: 'ksk',
    children: [
      { label: 'Khai báo hợp đồng - Gói Khám', path: '/ksk/hop-dong', winsoft: 'KSK_HopDong' },
      { label: 'Nhập kết quả / duyệt HS KSK', path: '/ksk/ket-qua', winsoft: 'KSK_DuyetChiTietGoiDVNhanVien' },
      { label: 'KSK | Lấy mẫu - trả kết quả XN', path: '/ksk/xet-nghiem', winsoft: 'KSK_Lab_LayMau' },
      { label: 'KSK | BC Sổ Xét Nghiệm KSK', path: '/ksk/so-xn', winsoft: 'KSK_BC_SoXetNghiem' },
      { label: 'Tổng hợp kết quả CLS bệnh lý', path: '/ksk/tong-hop-cls', winsoft: 'KSK_BC_TongHopKQCLS_BenhLy' },
      { label: 'Danh sách gói khám KSK', path: '/ksk/goi', winsoft: 'KSK_DMGoiKSK' },
      { label: 'Chức vụ / phòng ban Cty KSK', path: '/ksk/danh-muc', winsoft: 'KSK_ChucVu' },
      { label: 'Danh sách công ty KSK', path: '/dmc/ksk-cong-ty', winsoft: 'KSK_Company' },
      { label: 'Thống kê chỉ định DV KSK (Sổ KSK)', path: '/ksk/thong-ke-dv', winsoft: 'KBSo_KSK_ThongKe_DVKSK' },
      { label: 'KSK - Bảng kê chi phí phát sinh chi tiết CLS', path: '/ksk/bao-cao/bang-ke', winsoft: 'KSK_BC_BangKe_ChiPhiPhatSinhHangNgay' },
      { label: 'KSK - DS nhân viên chỉ định thêm CLS', path: '/ksk/bao-cao/chi-dinh-them', winsoft: 'KSK_BC_DSNVChiDinhCLSThem' },
      { label: 'KSK - DS Nhân viên KSK tổng quát', path: '/ksk/bao-cao/tong-quat', winsoft: 'KSK_BC_DanhSachKSKTQ' },
      { label: 'KSK - DS Nhân viên chưa duyệt HS khám bệnh', path: '/ksk/bao-cao/chua-duyet', winsoft: 'KSK_BC_DSNhanVienChuaDuyetHSKham' },
      { label: 'KSK - Theo dõi công nợ KH', path: '/ksk/bao-cao/cong-no', winsoft: 'KSK_BC_TheoDoiCongNoKH' },
      { label: 'Liên thông KSK (BYT / VNeID)', path: '/lien-thong/ksk', winsoft: 'KSK_LienThong' },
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
      { label: 'Tủ trực: cơ số, xuất BN, bảng kê', path: '/tu-truc', winsoft: 'CoSoTuTruc' },
      { label: 'Xuất sử dụng nội bộ', path: '/duoc/xuat-noi-bo', winsoft: 'barItem_XuatDuocNoiBo' },
      { label: 'Xuất hủy', path: '/duoc/xuat-huy', winsoft: 'Duoc_XuatHuy' },
      { label: 'Kiểm kê / điều chỉnh tồn', path: '/duoc/kiem-ke', winsoft: 'subItem_Kho_DieuChinhTonKho' },
      { label: 'Thẻ kho', path: '/duoc/the-kho', winsoft: 'Duoc_TheKho' },
      { label: 'Bán lẻ', path: '/duoc/ban-le', winsoft: 'Duoc_BanLe' },
      { label: 'Kê toa bán lẻ', path: '/duoc/ke-toa-ban-le/tan-duoc', winsoft: 'Duoc_XuatBanLe_KeToa_PhieuThu' },
      { label: 'Kê toa đông y', path: '/duoc/ke-toa-ban-le/dong-y', winsoft: 'Duoc_XuatBanLe_KeToa_DongY_PhieuThu' },
      { label: 'DS toa bán lẻ / cập nhật thông tin toa', path: '/duoc/toa-ban-le', winsoft: 'Duoc_CapNhatToaThuocBanLe' },
      { label: 'Cập nhật lô, hạn dùng', path: '/duoc/lo-han', winsoft: 'Duoc_ShipmentDateEnd' },
      { label: 'Cập nhật phiếu nhập kho', path: '/duoc/cap-nhat-phieu-nhap', winsoft: 'UpdateInventory' },
      { label: 'Báo cáo & tồn kho (WinSoft)', path: '/duoc/bao-cao-winsoft', winsoft: 'Duoc_BaoCao' },
      { label: 'Danh mục Thuốc - VTYT', path: '/duoc/danh-muc/thuoc', winsoft: 'Duoc_DMThuoc_VTTH' },
      { label: 'Danh mục kho', path: '/duoc/danh-muc/kho', winsoft: 'Duoc_DanhMucKho' },
      { label: 'Toa mẫu', path: '/duoc/danh-muc/toa-mau', winsoft: 'Duoc_ToaMau' },
      { label: 'Chốt số liệu kho', path: '/duoc/chot-so-lieu', winsoft: 'Duoc_ChotSoLieuKhoChiTiet' },
      { label: 'P.Tích VEN/ABC (Dược lâm sàng)', path: '/duoc/lam-sang/abc', winsoft: 'PhanTichABC' },
      { label: 'Phân loại VEN / Generic / TT45', path: '/duoc/lam-sang/ven', winsoft: 'PhanTichVen' },
      { label: 'Báo cáo ADR', path: '/duoc/adr', winsoft: 'PatientsADR' },
      { label: 'Sai sót thuốc', path: '/duoc/sai-sot-thuoc', winsoft: 'PhanTichSST' },
      { label: 'Thống kê sổ nhập hàng', path: '/duoc/thong-ke/nhap-hang', winsoft: 'Duoc_ThongKeSoNhapHang' },
      { label: 'Thống kê thuốc sử dụng', path: '/duoc/thong-ke/su-dung', winsoft: 'BaoCao_ThongKeThuocSuDung' },
      { label: 'Xuất VTTH tủ trực', path: '/duoc/thong-ke/xuat-vtth', winsoft: 'Lab_DS_XuatVTTH_TuTruc' },
      { label: 'Xem tồn khả dụng (tồn treo)', path: '/duoc/bao-cao/ton-kha-dung', winsoft: 'Duoc_XemTonTreo' },
      { label: 'Tồn kho và hạn mức tối thiểu', path: '/duoc/bao-cao/ton-toi-thieu', winsoft: 'BaoCao_TonToiThieu' },
      { label: 'Báo cáo lãi suất', path: '/duoc/bao-cao/lai-suat', winsoft: 'Duoc_BaoCaoLaiSuat' },
      { label: 'NXT tổng hợp duyệt BV01', path: '/duoc/bao-cao/nxt-tong-hop', winsoft: 'BaoCao_NXT_TH_DuyetBV01' },
      { label: 'Toa duyệt không cấp phát', path: '/duoc/bao-cao/toa-khong-cap-phat', winsoft: 'Duoc_ThongKeToaDuyetKhongCapPhat' },
      { label: 'NXT chi tiết (theo lô)', path: '/duoc/bao-cao/nxt-chi-tiet', winsoft: 'BaoCao_NXT_CT' },
      { label: 'Xem hạn dùng - lô sản xuất', path: '/duoc/bao-cao/han-dung', winsoft: 'Baocao_DateEnd' },
      { label: 'Thuốc xuất chi tiết cho BN', path: '/duoc/bao-cao/xuat-toa-bn', winsoft: 'Duoc_BangKeChiTietThuoc' },
      { label: 'Thống kê thuốc bán lẻ', path: '/duoc/bao-cao/ban-le', winsoft: 'Duoc_BangKeThuocXB' },
      { label: 'Báo cáo thuốc kháng sinh', path: '/duoc/bao-cao/khang-sinh', winsoft: 'Duoc_BCThuocKhangSinh' },
      { label: 'Bảng kê phiếu kho (nhập / xuất)', path: '/duoc/bao-cao/phieu-kho', winsoft: 'THBangKeNhapXuatThuoc' },
      { label: 'Xuất hao phí khoa phòng', path: '/duoc/bao-cao/hao-phi-khoa', winsoft: 'Duoc_ThongKeThuocXuatHaoPhiKhoaPhong' },
      { label: 'ĐVT / đường dùng / HSX / NCC…', path: '/danh-muc?kind=don-vi-tinh', winsoft: 'His_DonViTinh' },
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
      { label: 'Thống kê BN khám (tái khám)', path: '/bao-cao/kb/luot-kham-bn', winsoft: 'BaoCao_TKeLuotKhamBenh' },
      { label: 'Thống kê bệnh tổng hợp', path: '/bao-cao/kb/thong-ke-bn-tong-hop', winsoft: 'BaoCao_ThongKeBenhNhan' },
      { label: 'Thống kê bệnh nhân (chi tiết)', path: '/bao-cao/kb/thong-ke-bn', winsoft: 'BaoCao_ThongKeBenhNhan' },
      { label: 'Thống kê chuyển tuyến', path: '/bao-cao/kb/chuyen-tuyen', winsoft: 'Rpt_DSChuyenVien' },
      { label: '7925 Thông tư 14/2013', path: '/bao-cao/kb/7925', winsoft: 'KB_BC_TK_KCB_7925_TT_142013' },
      { label: 'Theo dõi dấu hiệu sinh tồn', path: '/bao-cao/kb/dhst', winsoft: 'TheoDoiDauHieuSinhTon' },
      { label: 'Giấy tờ - biên bản (ra viện, hội chẩn…)', path: '/bao-cao/kb/giay-to', winsoft: 'KB_GiayXinRaVien' },
      { label: 'Sổ nghỉ hưởng BHXH', path: '/bao-cao/kb/so-nghi-bhxh', winsoft: 'BC_KB_SoNghiHuongBHXH' },
      { label: 'Thống kê bệnh theo ICD-10', path: '/bao-cao/kb/benh-theo-icd', winsoft: 'ThongKeTheoCa' },
      { label: 'Chi phí KCB theo ICD', path: '/bao-cao/kb/chi-phi-icd', winsoft: 'BC_BHYT_TKChiPhiKCB_ICD' },
      { label: 'BM03 hoạt động KCB - CLS', path: '/bao-cao/kb/bm03', winsoft: 'BM03_YTTN_HDKCB' },
      { label: 'BM06 bệnh truyền nhiễm', path: '/bao-cao/kb/bm06', winsoft: 'BM06_YTTN_BTN' },
      { label: 'BM04 tai nạn thương tích', path: '/bao-cao/kb/bm04', winsoft: 'BM04_YTTN_TNTT' },
      { label: 'BM05 sức khỏe sinh sản', path: '/bao-cao/kb/bm05', winsoft: 'BM05_YTTN_SKSS' },
      { label: 'Danh sách TNTT', path: '/bao-cao/kb/ds-tntt', winsoft: 'KB_TK_DanhsachTNTT' },
      { label: 'Sổ khám thai', path: '/bao-cao/kb/so-kham-thai', winsoft: 'KBSoKhamThai' },
      { label: 'Sổ đẻ', path: '/bao-cao/kb/so-de', winsoft: 'KBSoDe' },
      { label: 'Sổ phá thai', path: '/bao-cao/kb/so-pha-thai', winsoft: 'KBSoPhaThai' },
      { label: 'Thời gian làm việc BS', path: '/bao-cao/kb/tg-lam-viec', winsoft: 'KB_TK_ThoiGianLV_BS_KTV' },
      { label: 'Sổ phẫu thuật - thủ thuật', path: '/bao-cao/kb/so-pttt', winsoft: 'PTTT_BCSoPTTT' },
      { label: 'Thống kê cấp toa bác sĩ', path: '/bao-cao/kb/toa-bs', winsoft: 'ThongKeToaBS' },
      { label: 'Thống kê duyệt toa bác sĩ', path: '/bao-cao/kb/duyet-toa-bs', winsoft: 'ThongKeDuyetToaBS' },
      { label: 'Doanh thu ngày lên App', path: '/he-thong/doanh-thu-app', winsoft: 'App_LienThong_ThongKeDoanhThuNgay' },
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
      { label: 'Upload hồ sơ giám định (file XML)', path: '/giam-dinh/upload-file', winsoft: 'BHYT_UploadHSGDBHYT' },
      { label: 'Đồng bộ danh sách Check In', path: '/giam-dinh/check-in', winsoft: 'BHYT_QD130_DanhSach_CheckIn' },
      { label: 'Nhập file XML (xem / đối chiếu)', path: '/giam-dinh/nhap-xml', winsoft: 'His_ImportFileXML' },
      { label: 'Danh mục BHYT', path: '/danh-muc/bhyt', winsoft: 'VP_DMDichVuBHYT' },
      { label: 'DS chỉnh sửa HSBA đã gửi BV01', path: '/giam-dinh/nhat-ky/da-gui', winsoft: 'GDBH_DSChinhSuaHSBADaGuiBV01' },
      { label: 'DS DVKT chỉ định thêm từ duyệt BV01', path: '/giam-dinh/nhat-ky/dv-them', winsoft: 'BC_BHYT_BangKeDVThem_BV01' },
      { label: 'DS theo dõi tách toa BV01', path: '/giam-dinh/nhat-ky/tach-toa', winsoft: 'GDBH_DanhSachBenhNhanTachToaThuoc' },
      { label: 'Cập nhật thông tin BV01 (ngày vào - ra)', path: '/giam-dinh/nhat-ky/ngay-vao-ra', winsoft: 'ConfirmReportBV01_CapNhat_NgayVaoRa' },
      { label: 'Cập nhật QL tồn thuốc duyệt BV01', path: '/giam-dinh/thuoc-duyet', winsoft: 'GDBH_CapNhat_ThuocDuyetBv01' },
      { label: 'Mẫu TE (trẻ em < 6 tuổi)', path: '/bao-cao/kb/bhyt-te', winsoft: 'His_BC_Popupdate' },
      { label: 'DM đúng tuyến', path: '/dmc/bhyt-dung-tuyen', winsoft: 'His_DMDungTuyen' },
      { label: 'DM quyền lợi', path: '/dmc/bhyt-quyen-loi', winsoft: 'His_DMQuyenLoi' },
      { label: 'Nơi ĐK KCB ban đầu', path: '/dmc/bhyt-kcbbd', winsoft: 'His_KCBBD' },
      { label: 'Tỷ lệ thẻ BHYT', path: '/dmc/bhyt-ti-le', winsoft: 'His_TiLeBHYT' },
      { label: 'Giới hạn chi phí BHYT trả', path: '/dmc/bhyt-gioi-han', winsoft: 'His_ChiPhiBHYTTra' },
      { label: 'Nhóm viện phí BHYT', path: '/dmc/vp-nhom-bhyt', winsoft: 'VP_DMNhomBHYT' },
      { label: 'DM thuốc BHYT (BYT)', path: '/dmc/bhyt-thuoc', winsoft: 'Duoc_DMThuocBHYT' },
      { label: 'DM thuốc thầu BHYT', path: '/dmc/bhyt-thuoc-thau', winsoft: 'Duoc_DMThuoc_VTTH_BHYT' },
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
      { label: 'ĐTQG · LT đơn thuốc PK', path: '/lien-thong/qg/don-thuoc', winsoft: 'DonThuocQG_LTDonThuocPK' },
      { label: 'ĐTQG · LT đơn thuốc kê đơn', path: '/lien-thong/qg/don-thuoc-bs', winsoft: 'DonThuocQG_LTDonThuocPK_KeDon' },
      { label: 'DQG · LT đơn thuốc KB', path: '/lien-thong/qg/dqg-don-thuoc', winsoft: 'DuocQG_LTDuocQG_DonThuocPK' },
      { label: 'DQG · LT phiếu nhập GPP', path: '/lien-thong/qg/dqg-nhap', winsoft: 'DuocQG_LTDuocQG_PhieuNhap' },
      { label: 'DQG · LT phiếu xuất GPP', path: '/lien-thong/qg/dqg-xuat', winsoft: 'DuocQG_LTDuocQG_PhieuXuat' },
      { label: 'DQG · LT HĐ bán lẻ', path: '/lien-thong/qg/dqg-ban-le', winsoft: 'DuocQG_LTDuocQG_ToaThuocBanLe' },
      { label: 'Liên thông KSK (BYT / VNeID)', path: '/lien-thong/ksk', winsoft: 'KSK_LienThong' },
      { label: 'Cập nhật chi tiết điều trị / CLS', path: '/tien-ich/chi-tiet-dieu-tri', winsoft: 'KB_ChiTietDieuTriBN' },
      { label: 'In giấy chuyển tuyến', path: '/giay-to/chuyen-tuyen', winsoft: 'KB_InGiayChuyenTuyen' },
      { label: 'Cấp giấy nghỉ hưởng BHXH', path: '/giay-to/nghi-bhxh', winsoft: '_KB_InGiayNghiHuongBHXH' },
      { label: 'Lịch hẹn', path: '/lich-hen', winsoft: 'His_LichHen' },
      { label: 'CSKH', path: '/cskh', winsoft: 'CSKH' },
      { label: 'Gửi tin nhắn hẹn tái khám', path: '/cskh/sms-hen', winsoft: 'CSKHListSendSMS' },
      { label: 'DS bệnh nhân ĐK khám', path: '/cskh/ds-dang-ky', winsoft: 'CSKH_DSBenhNhanTiepNhan' },
      { label: 'Gửi hồ sơ qua Email', path: '/cskh/gui-ho-so', winsoft: 'HSBA_SendEmail' },
      { label: 'Lịch làm việc BS, ĐD, KTV', path: '/he-thong/lich-lam-viec', winsoft: 'His_SchedulesForDoctor' },
      { label: 'Mở rộng', path: '/mo-rong', winsoft: 'MoRong' },
      { label: 'Phân quyền', path: '/phan-quyen', winsoft: 'His_PhanQuyen' },
      { label: 'Cấu hình', path: '/cau-hinh/he-thong', winsoft: 'His_CauHinh' },
      { label: 'Kết nối hệ thống', path: '/he-thong/ket-noi', winsoft: 'His_Config' },
      { label: 'Sao lưu dữ liệu', path: '/he-thong/sao-luu', winsoft: 'BackupDatabase' },
      { label: 'Gửi mail', path: '/he-thong/email', winsoft: 'EntryEmail' },
      { label: 'Doanh thu ngày lên App', path: '/he-thong/doanh-thu-app', winsoft: 'App_LienThong_ThongKeDoanhThuNgay' },
      { label: 'Đổi mật khẩu', path: '/doi-mat-khau', winsoft: 'ChangePass' },
      { label: 'Thiết lập kết nối DB', path: '/cau-hinh/ket-noi-db', winsoft: 'His_Config (DB WinSoft + DB HSBA ĐT)' },
      { label: 'DB WinSoft', path: '/cau-hinh/winsoft-db', winsoft: 'DQ_SQL' },
      { label: 'Danh mục chung', path: '/danh-muc', winsoft: 'DM_*' },
      { label: 'Khai báo dùng chung (HIS mới)', path: '/dmc', winsoft: 'VP_DM*, His_DS*, Pacs_*, Lab_*, YHCT_*, VLTL_*' },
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
  if (pathname.startsWith('/thu-ngan') || pathname.startsWith('/vien-phi')) {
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
