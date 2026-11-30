# Đặc tả form WinSoft (trích từ mã nguồn)

> Mỗi file mô tả 1 form: tiêu đề, menu mở ra, form con, stored procedure, cột lưới, nhãn/nút với vị trí và kích thước. Dùng để làm **bố cục giống WinSoft** và lần ra **quy tắc nghiệp vụ** (đọc SP tương ứng).

**821 form.** Chưa phân loại phân hệ: 3.

| Form | Tiêu đề | Phân hệ | Menu |
|---|---|---|---|
| [`AsfForm`](AsfForm.md) | AsfForm | (chưa phân loại) |  |
| [`UscThumbnailImage`](UscThumbnailImage.md) |  | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmApp_ChiTietHenKB`](frmApp_ChiTietHenKB.md) |  | Hẹn khám, đặt lịch online, app |  |
| [`frmApp_ChiTietHenKB_CreateControl`](frmApp_ChiTietHenKB_CreateControl.md) |  | Thành phần giao diện / test (không phải chức năng) |  |
| [`frmApp_LichHenKB`](frmApp_LichHenKB.md) | His \| Quản lý lịch hẹn | Hẹn khám, đặt lịch online, app | Tiếp nhận › Tiếp nhận - Nhận bệnh › Hẹn Khám Bệnh › Quản Lý Lịch Hẹn |
| [`frmApp_LienThong_ThongKeDoanhThuNgay`](frmApp_LienThong_ThongKeDoanhThuNgay.md) | App \| Liên thông thống kê doanh thu tổng hợp | App quản lý, tiện ích khác | Báo cáo › PageGroup_BCao07 › Báo cáo AppMobile › Liên thông báo cáo doanh thu ngày lên AppMobile |
| [`frmBC_BHYT_19_20_21_79_80_TE`](frmBC_BHYT_19_20_21_79_80_TE.md) | BC \| BH Mẫu 19_20_21_79 | BHYT, giám định, XML 130 | Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 19, 20, 21, 79a |
| [`frmBC_BHYT_BangKeDVThem_BV01`](frmBC_BHYT_BangKeDVThem_BV01.md) | BHYT - Danh Sách DVKT Chỉ Định Từ Duyệt BV01 | BHYT, giám định, XML 130 | Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Danh sách BN chỉ định DVKT từ kiểm duyệt BV01 |
| [`frmBC_BHYT_TKChiPhiKCB_ICD`](frmBC_BHYT_TKChiPhiKCB_ICD.md) | BC \| BH TK Chi Phí KCB ICD | BHYT, giám định, XML 130 | Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Thống kê chi phí KCB theo ICD |
| [`frmBC_DMDC_BenhTruyenNhiem`](frmBC_DMDC_BenhTruyenNhiem.md) | Map ICD10 THEO BỆNH TRUYỀN NHIỄM | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB |  |
| [`frmBC_KB_SoNghiHuongBHXH`](frmBC_KB_SoNghiHuongBHXH.md) | BC \| Sổ nghỉ hưởng BHXH (MS 07-GNO) | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ nghỉ việc hưởng BHXH (MS 07-GNO) |
| [`frmBHYT_ChiTietKQCLS`](frmBHYT_ChiTietKQCLS.md) | CHI TIẾT KẾT QUẢ CẬN LÂM SÀNG | BHYT, giám định, XML 130 |  |
| [`frmBHYT_ChiTietKQXN`](frmBHYT_ChiTietKQXN.md) | CHI TIẾT KẾT QUẢ XÉT NGHIỆM | BHYT, giám định, XML 130 |  |
| [`frmBHYT_DienBienLamSang`](frmBHYT_DienBienLamSang.md) | DIỄN BIẾN LÂM SÀNG | BHYT, giám định, XML 130 |  |
| [`frmBHYT_QD130_DanhSach_CheckIn`](frmBHYT_QD130_DanhSach_CheckIn.md) | BH \| Đồng bộ Bảng check-In | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Đồng bộ danh sách Check In |
| [`frmBHYT_UploadHSGDBHYT`](frmBHYT_UploadHSGDBHYT.md) | Upload Hồ Sơ Giám Định BHYT | BHYT, giám định, XML 130 |  |
| [`frmBHYT_UploadHSGDBHYT_130`](frmBHYT_UploadHSGDBHYT_130.md) | File XML Hồ Sơ GĐ BHYT Theo QĐ3176 | BHYT, giám định, XML 130 |  |
| [`frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID`](frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID.md) | Xuất File Chi Tiết Từng Hồ Sơ theo QĐ4750 -> QĐ3176 | BHYT, giám định, XML 130 |  |
| [`frmBackupDatabase`](frmBackupDatabase.md) | Sao lưu dữ liệu | Cấu hình hệ thống, sao lưu, mẫu in | Tiện ích › Tiện ích - Nhóm 04 › Quản lý dữ liệu › Sao lưu dữ liệu |
| [`frmBaoCao_NXT_CT`](frmBaoCao_NXT_CT.md) | Dược \| BC nhập xuất tồn chi tiết | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Nhập xuất tồn (Chi tiết) |
| [`frmBaoCao_NXT_TH`](frmBaoCao_NXT_TH.md) | Dược \| BC nhập xuất tồn tổng hợp | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Nhập xuất tồn (Tổng hợp) |
| [`frmBaoCao_NXT_TH_DuyetBV01`](frmBaoCao_NXT_TH_DuyetBV01.md) | Dược \| Báo cáo nhập xuất tồn (tổng hợp) duyệt BV01 | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Nhập xuất tồn (Tổng hợp) duyệt BV01 |
| [`frmBaoCao_TKeLuotKhamBenh`](frmBaoCao_TKeLuotKhamBenh.md) | Báo cáo & Thống kê bệnh nhân khám chữa bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmBaoCao_ThongKeBenhNhan`](frmBaoCao_ThongKeBenhNhan.md) | BC \| Thống kê khám bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê bệnh tổng hợp |
| [`frmBaoCao_ThongKeDoanhThu`](frmBaoCao_ThongKeDoanhThu.md) | VP \| Thống kê doanh thu theo bệnh nhân | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống kê doanh thu chi tiết bệnh nhân |
| [`frmBaoCao_ThongKeThuocSuDung`](frmBaoCao_ThongKeThuocSuDung.md) | Báo cáo & Thống kê tình hình sử dụng thuốc. | Dược, kho, nhà thuốc |  |
| [`frmBaoCao_TonToiThieu`](frmBaoCao_TonToiThieu.md) | Dược \| Xem nhanh tồn kho và hạn mức tồn | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Xem nhanh tồn kho và hạn mức tồn kho |
| [`frmCSKHListSendSMS`](frmCSKHListSendSMS.md) |  CSKH - Gửi tin nhắn hẹn tái khám. | CSKH: SMS, email, người giới thiệu | Tiện ích › Tiện ích - Nhóm 01 › Chăm sóc KH › Gửi tin nhắn SMS |
| [`frmCSKH_DSBenhNhanTiepNhan`](frmCSKH_DSBenhNhanTiepNhan.md) |  CSKH - Danh sách khách hàng đăng ký khám. | CSKH: SMS, email, người giới thiệu | Tiện ích › Tiện ích - Nhóm 01 › Chăm sóc KH › Danh sách bệnh nhân ĐK Khám |
| [`frmCacPhanTichLienQuanABC`](frmCacPhanTichLienQuanABC.md) |  Phân tích ABC | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | Dược › Dược nhà thuốc › P.Tích VEN/ABC › Phân Tích ABC/VEN |
| [`frmCapTure`](frmCapTure.md) | Chụp Hình Ảnh | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmCaptureDocument`](frmCaptureDocument.md) | Chụp Văn Bản Đính Kèm | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmCapturePatient`](frmCapturePatient.md) | Chụp Ảnh Đại Diện Bệnh Nhân | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmChangePass`](frmChangePass.md) | Đổi mật khẩu | Đăng nhập, người dùng, phân quyền | Tiện ích › Tiện ích - Nhóm 04 › Đổi mật khẩu |
| [`frmChonKho`](frmChonKho.md) | NT \| Xuất kho & In phiếu thu | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › In phiếu thu nhà thuốc; Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Duyệt toa c |
| [`frmChonKho_Multi`](frmChonKho_Multi.md) | NT \| Kê toa đông y | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ; Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ && Xuất phiếu thu;  |
| [`frmChonKho_Phong`](frmChonKho_Phong.md) | CLS \| Xuất vật tư tiêu hao | Dược, kho, nhà thuốc | Cận lâm sàng › CDHA - Danh mục › Danh mục › Xuất VTTH; Xét nghiệm › XN - Kết quả xét nghiệm › Xuất VTTH xét nghiệm |
| [`frmChonLoaiXN`](frmChonLoaiXN.md) | Chọn phòng khám. | Xét nghiệm (dùng chung cho B) |  |
| [`frmChonPhong_MayThucHien`](frmChonPhong_MayThucHien.md) | T.Thuật - P.Thuật | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | PT- TT › PTTT  - Thực hiện › T.Thuật - P.Thuật; Cận lâm sàng › CDHA - Thực hiện › Siêu âm; Cận lâm sàng › CDHA - Thực hi |
| [`frmChonphongkham`](frmChonphongkham.md) | Kh.Bệnh - P.Khám | Tiếp đón, STT, LCD | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám; Khám Bệnh › Khám bệnh - Nghiệp vụ › Lưu Bệnh (Cấp cứu); Khám Bệnh  |
| [`frmChuyenDoiDoiTuong_DVKT_Thuoc`](frmChuyenDoiDoiTuong_DVKT_Thuoc.md) | Chuyển đổi đối tượng DVKT - Thuốc, VTYT | Chỉ định dịch vụ kỹ thuật | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Chuyển đổi đối tượng DVKT - Thuốc, VTYT |
| [`frmCoSoTuTruc`](frmCoSoTuTruc.md) |  Cơ số tủ trực | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Định mức cơ số tủ trực |
| [`frmConfig_DauHieuSinhTon`](frmConfig_DauHieuSinhTon.md) | frmConfig_DauHieuSinhTon | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmConfirmDiscountDoctorDone`](frmConfirmDiscountDoctorDone.md) | BC \| Chiết Khấu Bác Sĩ Thực Hiện | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu bác sỹ thực hiện khám bệnh, SA, PTTT, ... |
| [`frmConfirmDiscountDoctorPointed`](frmConfirmDiscountDoctorPointed.md) | BC \| Chiết Khấu Bác Sĩ CĐ | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu bác sỹ chỉ định |
| [`frmConfirmDiscountIntro`](frmConfirmDiscountIntro.md) | BC \| Chiết Khấu Người Giới Thiệu | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu bác sỹ giới thiệu |
| [`frmConfirmDiscount_NguoiGuiMau`](frmConfirmDiscount_NguoiGuiMau.md) | BC \| Chiết Khấu Người Gửi Mẫu | Xét nghiệm (dùng chung cho B) | Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu người gửi mẫu |
| [`frmConfirmPatientBV01_KhamBenh_130`](frmConfirmPatientBV01_KhamBenh_130.md) | BV01 \| IN BV01 KHOA KHÁM BỆNH | BHYT, giám định, XML 130 |  |
| [`frmConfirmPatientBV01_KhamBenh_130_DaInBV01`](frmConfirmPatientBV01_KhamBenh_130_DaInBV01.md) | BV01 \| DANH SÁCH LƯU BV01 KHOA KHÁM BỆNH | BHYT, giám định, XML 130 |  |
| [`frmConfirmPatientBV01_TrungGio_DVKT`](frmConfirmPatientBV01_TrungGio_DVKT.md) | DS BỆNH NHÂN CÓ NGÀY, GIỜ THỰC HIỆN TRÙNG VỚI BN ĐANG LƯU | BHYT, giám định, XML 130 |  |
| [`frmConfirmPatientBV01_VP_130`](frmConfirmPatientBV01_VP_130.md) | BV01 \| IN BV01 VIỆN PHÍ | BHYT, giám định, XML 130 |  |
| [`frmConfirmReportBV01_CapNhat_NgayVaoRa`](frmConfirmReportBV01_CapNhat_NgayVaoRa.md) | Cập nhật thông tin BV01 | BHYT, giám định, XML 130 | BHYT › Cập nhật thông tin BV01 › Cập nhật thông tin BV01 |
| [`frmConfirmReportBV01_GDBH_130`](frmConfirmReportBV01_GDBH_130.md) | BH \| Kiểm Duyệt BV01 | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Kiểm, duyệt mẫu BV |
| [`frmDDDonViTinh`](frmDDDonViTinh.md) | Danh mục đơn vị đo | Dược, kho, nhà thuốc |  |
| [`frmDelPhieu`](frmDelPhieu.md) | frmDelPhieu | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmDiUngThuoc`](frmDiUngThuoc.md) | Xem hình ảnh cận lâm sàn | Kê toa thuốc |  |
| [`frmDonThuocQG_LTDonThuocPK`](frmDonThuocQG_LTDonThuocPK.md) | Đơn thuốc QG \| LT đơn thuốc PK | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › Đơn Thuốc QG - Liên Thông |
| [`frmDonThuocQG_LTDonThuocPK_KeDon`](frmDonThuocQG_LTDonThuocPK_KeDon.md) | ĐTQG \| LIÊN THÔNG ĐƠN THUỐC KÊ ĐƠN | Liên thông Đơn thuốc QG, Dược QG (GPP) |  |
| [`frmDuocQG_DMThuoc_KetNoiDuocQG`](frmDuocQG_DMThuoc_KetNoiDuocQG.md) | DQG \| DM Thuốc kết nối dược QG | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - DM Thuốc liên thông |
| [`frmDuocQG_LTDuocQG_DonThuocPK`](frmDuocQG_LTDuocQG_DonThuocPK.md) | DQG \| LT Đơn thuốc KB | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT Đơn thuốc KB |
| [`frmDuocQG_LTDuocQG_PhieuNhap`](frmDuocQG_LTDuocQG_PhieuNhap.md) | DQG \| LT Phiếu nhập nhà thuốc GPP | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT Phiếu nhập từ cơ sở GPP |
| [`frmDuocQG_LTDuocQG_PhieuXuat`](frmDuocQG_LTDuocQG_PhieuXuat.md) | DQG \| LT Phiếu xuất nhà thuốc GPP | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT Phiếu xuất từ cơ sở GPP |
| [`frmDuocQG_LTDuocQG_ToaThuocBanLe`](frmDuocQG_LTDuocQG_ToaThuocBanLe.md) | DQG \| LT HĐ bán lẻ nhà thuốc | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT HĐ thuốc bán lẻ cơ sở GPP |
| [`frmDuocQG_Map_DMThuoc_DuocQG`](frmDuocQG_Map_DMThuoc_DuocQG.md) | DQG \| Map DM Thuốc PK & DM Dược QG | Liên thông Đơn thuốc QG, Dược QG (GPP) | Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - Map DM Thuốc PK Với DM Thuốc DQG |
| [`frmDuoc_ATC_ICD10`](frmDuoc_ATC_ICD10.md) | Dược \| DM ATC - ICD10  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | Dược › Dược nhà thuốc › Danh mục › Danh mục ATC - ICD |
| [`frmDuoc_BCThuocKhangSinh`](frmDuoc_BCThuocKhangSinh.md) | Dược \| Báo cáo thuốc kháng sinh/ KSĐB | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Báo cáo thuốc kháng sinh/ KSĐB |
| [`frmDuoc_BangKeChiTietThuoc`](frmDuoc_BangKeChiTietThuoc.md) | Dược \| BC TK thuốc xuất chi tiết cho bệnh nhân | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc xuất chi tiết theo bệnh nhân |
| [`frmDuoc_BangKeThuocTuTruc`](frmDuoc_BangKeThuocTuTruc.md) | Dược \| BC Thống kê thuốc xuất tủ trực | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê xuất thuốc tủ trực |
| [`frmDuoc_BangKeThuocXB`](frmDuoc_BangKeThuocXB.md) | Dược \| BC Thống kê thuốc bán lẻ | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc xuất bán lẻ |
| [`frmDuoc_BaoCaoLaiSuat`](frmDuoc_BaoCaoLaiSuat.md) | Dược \| Báo cáo lãi suất | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Báo cáo lãi suất nhà thuốc |
| [`frmDuoc_CachDung`](frmDuoc_CachDung.md) | Dược \| Cách dùng thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Cách dùng |
| [`frmDuoc_CapNhatToaThuocBanLe`](frmDuoc_CapNhatToaThuocBanLe.md) | Cập Nhật Thông Tin Toa Xuất Bán Lẻ | Dược, kho, nhà thuốc |  |
| [`frmDuoc_CapPhatToa`](frmDuoc_CapPhatToa.md) | Dược \| Cấp Phát Toa Thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Đánh dấu đơn thuốc phát |
| [`frmDuoc_CapPhatToaDongY`](frmDuoc_CapPhatToaDongY.md) | Dược \| Cấp Phát Toa Thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Đánh dấu đơn thuốc phát |
| [`frmDuoc_CapPhatToa_TayY_DongY`](frmDuoc_CapPhatToa_TayY_DongY.md) | Dược \| Cấp Phát Toa Thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Đánh dấu đơn thuốc phát |
| [`frmDuoc_ChotSoLieuKho`](frmDuoc_ChotSoLieuKho.md) | Chốt Số Liệu - Chuyển Tồn Kho | Dược, kho, nhà thuốc |  |
| [`frmDuoc_ChotSoLieuKhoChiTiet`](frmDuoc_ChotSoLieuKhoChiTiet.md) | Chi tiết số liệu chuyển tồn đầu kì | Dược, kho, nhà thuốc |  |
| [`frmDuoc_DMATC`](frmDuoc_DMATC.md) | Dược \| DM Hoạt chất | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | Dược › Dược nhà thuốc › Danh mục › Danh mục ATC |
| [`frmDuoc_DMChuyenMon`](frmDuoc_DMChuyenMon.md) | Dược \| DM Chuyên môn | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Danh mục chuyên môn |
| [`frmDuoc_DMDuongDung`](frmDuoc_DMDuongDung.md) | Dược \| Đường dùng thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Đường dùng |
| [`frmDuoc_DMThuocBHYT`](frmDuoc_DMThuocBHYT.md) | Danh mục nhóm viện phí | BHYT, giám định, XML 130 |  |
| [`frmDuoc_DMThuoc_VTTH`](frmDuoc_DMThuoc_VTTH.md) | Dược \| Danh mục Thuốc - VTYT | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Thuốc && Vật tư y tế |
| [`frmDuoc_DMThuoc_VTTH_BHYT`](frmDuoc_DMThuoc_VTTH_BHYT.md) | Dược \| DM Thuốc thầu BHYT | BHYT, giám định, XML 130 | Dược › Dược nhà thuốc › Danh mục › Danh mục thuốc thầu BHYT |
| [`frmDuoc_DanhMucDonViThau`](frmDuoc_DanhMucDonViThau.md) | Dược \| Danh mục đơn vị thầu | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Danh mục đơn vị thầu |
| [`frmDuoc_DanhMucKho`](frmDuoc_DanhMucKho.md) | Dược \| Khai báo danh mục kho | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Kho |
| [`frmDuoc_DanhSachDuyetThuoc`](frmDuoc_DanhSachDuyetThuoc.md) | Dược \| Danh sách toa thuốc đã duyệt | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Danh sách toa thuốc đã duyệt |
| [`frmDuoc_DieuChinhSoLuongKho`](frmDuoc_DieuChinhSoLuongKho.md) | Dược \| Điều chỉnh số lượng kho | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Điều chỉnh số lượng kho |
| [`frmDuoc_DinhMucHoaChatXN`](frmDuoc_DinhMucHoaChatXN.md) | XN \| Định mức hóa chất theo DVKT | Dược, kho, nhà thuốc | Xét nghiệm › XN - Danh mục › Danh mục › Định mức hóa chất thực hiện DVKT |
| [`frmDuoc_DuTruKhoCap`](frmDuoc_DuTruKhoCap.md) | Dược \| Dự trù lập phiếu lĩnh | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Dự trù - Lập phiếu lĩnh thuốc |
| [`frmDuoc_DuTruKhoCapDuyet`](frmDuoc_DuTruKhoCapDuyet.md) | Dược \| Dự trù duyệt phiếu lĩnh | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Dự trù - Duyệt cấp phiếu lĩnh |
| [`frmDuoc_HangSanXuat`](frmDuoc_HangSanXuat.md) | Dược \| Khai báo hãng sản xuất | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Hãng sản xuất |
| [`frmDuoc_HoanTraKhoChan`](frmDuoc_HoanTraKhoChan.md) | Dược \| Hoàn trả kho | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả kho |
| [`frmDuoc_HoanTraNCC`](frmDuoc_HoanTraNCC.md) | Dược \| Hoàn trả nhà cung cấp | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả nhà cung cấp |
| [`frmDuoc_HoanTra_DuyetPhieuHT`](frmDuoc_HoanTra_DuyetPhieuHT.md) | Dược \| Hoàn trả duyệt phiếu HT | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả - Duyệt phiếu hoàn trả kho |
| [`frmDuoc_HoanTra_LapPhieuHT`](frmDuoc_HoanTra_LapPhieuHT.md) | Dược \| Hoàn trả lập phiếu HT | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả - Lập phiếu hoàn trả kho |
| [`frmDuoc_KiemKeKho_ChuyenTon`](frmDuoc_KiemKeKho_ChuyenTon.md) | Báo cáo nhập xuất tồn kho | Dược, kho, nhà thuốc |  |
| [`frmDuoc_NhaCungCap`](frmDuoc_NhaCungCap.md) | Dược \| Nhà cung cấp | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Nhà cung cấp |
| [`frmDuoc_NhapKho`](frmDuoc_NhapKho.md) | Dược \| Nhập Kho | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Nhập kho |
| [`frmDuoc_NuocSanXuat`](frmDuoc_NuocSanXuat.md) | Dược \| Nước sản xuất | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Nước sản xuất |
| [`frmDuoc_PhanLoaiThuoc`](frmDuoc_PhanLoaiThuoc.md) | Dược \| Phân loại thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Phân loại |
| [`frmDuoc_PhanNhomThuoc`](frmDuoc_PhanNhomThuoc.md) |  Dược \| DM Nhóm Thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Phân nhóm |
| [`frmDuoc_ShipmentDateEnd`](frmDuoc_ShipmentDateEnd.md) | Dược \| Cập nhật số lô, hạn dùng | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Cập nhật phiếu nhập › Cập nhật lô, hạn dùng, ... |
| [`frmDuoc_TTHoatChat`](frmDuoc_TTHoatChat.md) | Tương tác hoạt chất thuốc | Dược, kho, nhà thuốc |  |
| [`frmDuoc_TheKhoChiTiet`](frmDuoc_TheKhoChiTiet.md) | CHI TIẾT THẺ KHO | Dược, kho, nhà thuốc |  |
| [`frmDuoc_ThongKeSoNhapHang`](frmDuoc_ThongKeSoNhapHang.md) | Dược \| Thống kê sổ nhập hàng | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê sổ nhập hàng |
| [`frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong`](frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong.md) | BC \| Thống kê thuốc xuất hao phí khoa phòng | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc xuất hao phí khoa phòng |
| [`frmDuoc_ThongKeToaDuyetKhongCapPhat`](frmDuoc_ThongKeToaDuyetKhongCapPhat.md) | Dược \| Thống Kê Toa Duyệt Không Cấp Phát | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê toa duyệt không cấp phát |
| [`frmDuoc_ToaMau`](frmDuoc_ToaMau.md) | Dược \| Khai báo toa mẫu | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Danh mục › Toa mẫu |
| [`frmDuoc_XemTonTreo`](frmDuoc_XemTonTreo.md) | Dược \| Xem tồn khả dụng (tồn treo) | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Xem tồn khả dụng (tồn treo) |
| [`frmDuoc_XuatBanLe_HoanTraThuoc`](frmDuoc_XuatBanLe_HoanTraThuoc.md) | NT \| Nhận Hoàn Trả Toa Nhà Thuốc | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › Nhận hoàn trả toa bán lẻ nhà thuốc |
| [`frmDuoc_XuatBanLe_KeToa`](frmDuoc_XuatBanLe_KeToa.md) | NT \| Kê toa đông y | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ |
| [`frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu`](frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu.md) | NT \| Kê toa đông y | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ; Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ && Xuất phiếu thu |
| [`frmDuoc_XuatBanLe_KeToa_PhieuThu`](frmDuoc_XuatBanLe_KeToa_PhieuThu.md) | NT \| Kê toa đông y | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ && Xuất phiếu thu |
| [`frmDuoc_XuatBanLe_PhieuThu`](frmDuoc_XuatBanLe_PhieuThu.md) | NT \| Xuất kho & In phiếu thu | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Nhà Thuốc › In phiếu thu nhà thuốc |
| [`frmDuoc_XuatChuyenKho`](frmDuoc_XuatChuyenKho.md) | Dược \| Xuất chuyển kho | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Chuyển kho |
| [`frmDuoc_XuatHaoPhiKhoaPhong`](frmDuoc_XuatHaoPhiKhoaPhong.md) | Dược \| Xuất hao phí khoa phòng | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Xuất hao phí khoa phòng |
| [`frmDuoc_XuatSuDungNoiBo`](frmDuoc_XuatSuDungNoiBo.md) | Dược \| Xuất sử dụng nội bộ | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Quản lý kho › Xuất dược nội bộ |
| [`frmDuyetCapTiemChung`](frmDuyetCapTiemChung.md) | Phát thuốc | Tiêm chủng |  |
| [`frmDuyetToaThuocBHYT`](frmDuyetToaThuocBHYT.md) | Dược \| Duyệt toa BHYT | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Duyệt toa cấp BHYT |
| [`frmDuyetToaThuocDongY`](frmDuyetToaThuocDongY.md) | Phát thuốc | Dược, kho, nhà thuốc |  |
| [`frmDuyetToa_BHYT_DV_DongY_MultiKho`](frmDuyetToa_BHYT_DV_DongY_MultiKho.md) | Dược \| Duyệt toa Tây - Đông Y | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Duyệt toa thuốc BHYT - DV - Đông Y |
| [`frmDuyetToa_BHYT_DV_MultiKho`](frmDuyetToa_BHYT_DV_MultiKho.md) | Dược \| Duyệt toa BHYT - DV | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Duyệt toa thuốc BHYT - DV |
| [`frmEntryEmail`](frmEntryEmail.md) | Thông tin | CSKH: SMS, email, người giới thiệu |  |
| [`frmExcelPathName`](frmExcelPathName.md) | Đường dẫn lưu trữ | Thành phần giao diện / test (không phải chức năng) |  |
| [`frmExcelTest`](frmExcelTest.md) | Báo cáo & Thống kê bệnh nhân khám chữa bệnh | Thành phần giao diện / test (không phải chức năng) |  |
| [`frmGDBH_CapNhatHSGuiGD`](frmGDBH_CapNhatHSGuiGD.md) | BH \| Cập nhật hồ sơ gửi GĐ BHYT | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Cập nhật BV01 gửi hồ sơ giám định |
| [`frmGDBH_CapNhat_ThuocDuyetBv01`](frmGDBH_CapNhat_ThuocDuyetBv01.md) | BH \| Cập nhật hồ sơ duyệt BV01 | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Cập nhật QL tồn thuốc duyệt BV01 |
| [`frmGDBH_DSChinhSuaHSBADaGuiBV01`](frmGDBH_DSChinhSuaHSBADaGuiBV01.md) | BHYT \| DS chỉnh sửa HSBA đã gửi BV01 | BHYT, giám định, XML 130 | BHYT › Cập nhật thông tin BV01 › DS chỉnh sửa HSBA khi đã gửi BV01 |
| [`frmGDBH_DanhSach`](frmGDBH_DanhSach.md) | BH \| Danh sách gửi giám định BHXH | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Danh sách In BV01 && Gửi GĐ BHXH |
| [`frmGDBH_DanhSachBenhNhanTachToaThuoc`](frmGDBH_DanhSachBenhNhanTachToaThuoc.md) | Danh sách bệnh nhân tách toa thuốc BV01 | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Danh sách theo dõi tách BV01 |
| [`frmGDBH_UploadALL`](frmGDBH_UploadALL.md) | Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám | BHYT, giám định, XML 130 |  |
| [`frmGDBH_UploadALL_QD130`](frmGDBH_UploadALL_QD130.md) | BH \| Kết xuất dữ liệu gửi GĐ_BHXH | BHYT, giám định, XML 130 | BHYT › BHYT › Giám Định BHYT › Gửi hồ sơ GĐ BHXH |
| [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md) | Xuất thuốc & VTYT tiêu hao cho bệnh nhân | Kê toa thuốc |  |
| [`frmHIS_KeToaThuocTuTruc_VTTH_CLS`](frmHIS_KeToaThuocTuTruc_VTTH_CLS.md) | Xuất thuốc & VTYT tiêu hao cho bệnh nhân | Kê toa thuốc |  |
| [`frmHIS_XemChiTietAnh`](frmHIS_XemChiTietAnh.md) | Thông tin chi tiết của bệnh nhân | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmHSBA_SendEmail`](frmHSBA_SendEmail.md) | Gửi hồ sơ qua Email | CSKH: SMS, email, người giới thiệu | Tiện ích › Tiện ích - Nhóm 01 › Chăm sóc KH › Gửi hồ sơ qua Email |
| [`frmHSBA_Synchronize`](frmHSBA_Synchronize.md) | Upload HSBA Online | Đồng bộ HSBA cloud (Medplum thay thế) | HSBA › Tra cứu hồ sơ bệnh án › Hồ sơ khám bệnh (Online) |
| [`frmHis_BC_Popupdate`](frmHis_BC_Popupdate.md) | Mẫu TE | BHYT, giám định, XML 130 | Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu TE |
| [`frmHis_BC_Popupdate_QTBHYT`](frmHis_BC_Popupdate_QTBHYT.md) | Mẫu 19 - VTYT | BHYT, giám định, XML 130 | Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 19 - VTYT; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 20 - Thuốc; B |
| [`frmHis_CDTheoPK`](frmHis_CDTheoPK.md) | His \| Khai báo CĐ bệnh theo người dùng | Chỉ định dịch vụ kỹ thuật | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo chẩn đoán bệnh theo người dùng |
| [`frmHis_CapNhatThongTinBN`](frmHis_CapNhatThongTinBN.md) | Cập nhật thông tin hành chánh - chuyển phòng | Tiếp đón, STT, LCD | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cập nhật thông tin hành chánh - chuyển phòng |
| [`frmHis_CapSTTKL_Kham`](frmHis_CapSTTKL_Kham.md) | CẤP STT QUAY LẠI PHÒNG BÁC SỸ KẾT LUẬN KHÁM BỆNH | Tiếp đón, STT, LCD |  |
| [`frmHis_CauHinhHeThong`](frmHis_CauHinhHeThong.md) | His \| Cấu hình hệ thống | Cấu hình hệ thống, sao lưu, mẫu in | Tiện ích › Tiện ích - Nhóm 03 › Quản trị hệ thống › Cấu hình thông số hệ thống |
| [`frmHis_ChanDoan`](frmHis_ChanDoan.md) | Chẩn đoán ICD-10 | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Danh mục › Danh mục › Chẩn đoán bệnh chính ICD-10 |
| [`frmHis_ChiPhiBHYTTra`](frmHis_ChiPhiBHYTTra.md) | His \| Giới hạn chi phí BHYT trả | BHYT, giám định, XML 130 | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Mức giới hạn cơ quan BHYT chi trả |
| [`frmHis_ChiTietUuDai`](frmHis_ChiTietUuDai.md) | Chọn phòng khám. | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md) | Chọn Bác Sĩ Làm Việc | Hẹn khám, đặt lịch online, app |  |
| [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md) | THÔNG TIN CHUYỂN CƠ SỞ KHÁM BỆNH, CHỮA BỆNH | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong |  |
| [`frmHis_Config`](frmHis_Config.md) | eMedical \| Y TẾ ĐIỆN TỬ | Cấu hình hệ thống, sao lưu, mẫu in |  |
| [`frmHis_DMDonVi_CapGiayNghiHuongBHXH`](frmHis_DMDonVi_CapGiayNghiHuongBHXH.md) | Danh Mục Đơn Vị Cấp Giấy Nghỉ Hưởng BHXH | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong |  |
| [`frmHis_DMDungTuyen`](frmHis_DMDungTuyen.md) | His \| Danh mục đúng tuyến | BHYT, giám định, XML 130 | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo danh mục đúng tuyến |
| [`frmHis_DMKhoaphong`](frmHis_DMKhoaphong.md) | His \| Danh mục khoa phòng | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục khoa phòng |
| [`frmHis_DMKhoaphongBHYT`](frmHis_DMKhoaphongBHYT.md) | Khai báo danh mục lời dặn bệnh | BHYT, giám định, XML 130 |  |
| [`frmHis_DMNhomIn_Thuoc_VienPhi`](frmHis_DMNhomIn_Thuoc_VienPhi.md) | VP \| Khai báo nhóm in DVKT | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo nhóm in; Dược › Dược nhà thuốc › Danh mục › Khai báo nhóm in |
| [`frmHis_DMPXa`](frmHis_DMPXa.md) | Danh mục phường/xã | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã › Danh mục Phường/Xã |
| [`frmHis_DMQuanHuyen`](frmHis_DMQuanHuyen.md) | Danh mục quận/huyện | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã › Danh mục Quận/Huyện |
| [`frmHis_DMQuyenLoi`](frmHis_DMQuyenLoi.md) | Danh mục quyền lợi | BHYT, giám định, XML 130 | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục quyền lợi |
| [`frmHis_DMTNTT`](frmHis_DMTNTT.md) | Tai nạn thương tích | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục tai nạn thương tích |
| [`frmHis_DMTinhThanh`](frmHis_DMTinhThanh.md) | Danh mục tỉnh/thành phố | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã › Danh mục Tỉnh/T.Phố |
| [`frmHis_DMVietTat`](frmHis_DMVietTat.md) | Khai Báo Danh Mục Viết Tắt | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo viết tắt |
| [`frmHis_DM_CDICD10_YHCT`](frmHis_DM_CDICD10_YHCT.md) | His \| DM ICD10 YHCT | PTTT, VLTL/PHCN, YHCT, RHM | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DM ICD10 YHCT |
| [`frmHis_DM_CDICD10_YHHD`](frmHis_DM_CDICD10_YHHD.md) | His \| DM ICD10 YHHĐ | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DM ICD10 YHHĐ |
| [`frmHis_DSChuongTrinhKM`](frmHis_DSChuongTrinhKM.md) | His \| DM chương trình ưu đãi | Viện phí, thu ngân, ưu đãi, hóa đơn | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo chương trình ưu đãi |
| [`frmHis_DSChuongTrinhKMChiTiet`](frmHis_DSChuongTrinhKMChiTiet.md) | His \| Chi tiết chương trình Ưu đãi | Viện phí, thu ngân, ưu đãi, hóa đơn | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo chi tiết chương trình ưu đãi |
| [`frmHis_DSLyDoVaoVien`](frmHis_DSLyDoVaoVien.md) | His \| Khai báo lý do vào viện | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo lý do vào viện |
| [`frmHis_DSUuDaiTuSi`](frmHis_DSUuDaiTuSi.md) | His \| Danh sách ưu đãi | Viện phí, thu ngân, ưu đãi, hóa đơn | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo danh sách ưu đãi |
| [`frmHis_DSUuDai_NhanGiftCode`](frmHis_DSUuDai_NhanGiftCode.md) | His \| Danh sách nhận gifCode(Card) | Viện phí, thu ngân, ưu đãi, hóa đơn | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo danh sách nhận GiftCode (Card) |
| [`frmHis_DSUuTien`](frmHis_DSUuTien.md) | His \| Đối tượng ưu tiên | Tiếp đón, STT, LCD | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo đối tượng ưu tiên KCB |
| [`frmHis_DanToc`](frmHis_DanToc.md) | His \| Dân tộc | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Dân tộc |
| [`frmHis_DanhMucCCHN`](frmHis_DanhMucCCHN.md) | His \| Khai báo CCHN | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo danh mục CCHN |
| [`frmHis_DeleteDVKTKhongThucHien`](frmHis_DeleteDVKTKhongThucHien.md) | Danh sách dịch vụ xóa qua ngày chưa thực hiện | Chỉ định dịch vụ kỹ thuật |  |
| [`frmHis_DoiTuong`](frmHis_DoiTuong.md) | Danh sách phòng khám | Tiếp đón, STT, LCD |  |
| [`frmHis_DonViTinh`](frmHis_DonViTinh.md) | VP \| Đơn vị tính | Danh mục dùng chung | Viện phí › VP - Danh mục › Danh mục › Đơn vị tính; Dược › Dược nhà thuốc › Danh mục › Đơn vị tính |
| [`frmHis_GetSetCardBHYT`](frmHis_GetSetCardBHYT.md) | VP \| Nhận trả thẻ BHYT | Tiếp đón, STT, LCD | Viện phí › VP - Phiếu thu › Nhận trả thẻ BHYT |
| [`frmHis_GioiHanPhong_Module`](frmHis_GioiHanPhong_Module.md) | His \| Giới hạn chỉ định khoa phòng | Đăng nhập, người dùng, phân quyền | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Giới hạn chỉ định khoa phòng |
| [`frmHis_GopMaHSBA`](frmHis_GopMaHSBA.md) | Gộp mã HSBA | Tiếp đón, STT, LCD | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Gộp mã HSBA |
| [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md) | HỒ SƠ KHÁM BỆNH | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHis_HSBA_TraCuu`](frmHis_HSBA_TraCuu.md) | Tra cứu HSBA | Khám bệnh, hồ sơ ngoại trú, thống kê khám | HSBA › Tra cứu hồ sơ bệnh án › Tra cứu HSBA |
| [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md) | Dữ liệu file excel | Danh mục dùng chung |  |
| [`frmHis_ImportFileXML`](frmHis_ImportFileXML.md) | Dữ liệu file excel | BHYT, giám định, XML 130 |  |
| [`frmHis_KB_ChuyenKhoaKB`](frmHis_KB_ChuyenKhoaKB.md) | Chọn phòng khám. | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md) | Chọn phòng khám. | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md) | Chọn phòng khám. | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHis_KCBBD`](frmHis_KCBBD.md) | His \| Đăng ký KCB BĐ | BHYT, giám định, XML 130 | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Nơi đăng ký KCB ban đầu (BHYT) |
| [`frmHis_KiemTraThongTuyenBHYT`](frmHis_KiemTraThongTuyenBHYT.md) | KIỂM TRA THÔNG TUYẾN THẺ BHYT | BHYT, giám định, XML 130 |  |
| [`frmHis_KiemTra_QRCCCD`](frmHis_KiemTra_QRCCCD.md) | CHECK QR CCCD | Tiếp đón, STT, LCD |  |
| [`frmHis_LimitForService`](frmHis_LimitForService.md) | Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi... | Chỉ định dịch vụ kỹ thuật |  |
| [`frmHis_Login`](frmHis_Login.md) | Đăng nhập | Đăng nhập, người dùng, phân quyền |  |
| [`frmHis_LoiDan`](frmHis_LoiDan.md) | His \| Lời dặn | Kê toa thuốc | Khám Bệnh › Khám bệnh - Danh mục › Danh mục › Lời dặn |
| [`frmHis_ManHinhSTT_LCD`](frmHis_ManHinhSTT_LCD.md) | CHỜ KHÁM BỆNH | Tiếp đón, STT, LCD |  |
| [`frmHis_ManHinhSTT_LCD2DaySo`](frmHis_ManHinhSTT_LCD2DaySo.md) | Kh.Bệnh - P.Khám | Tiếp đón, STT, LCD | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmHis_MauMoTa`](frmHis_MauMoTa.md) | CLS \| Khai Báo Mẫu Mô Tả CĐHA | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Danh mục › Danh mục › Mẫu mô tả kết quả |
| [`frmHis_MenuHIS`](frmHis_MenuHIS.md) | MENU CHỨC NĂNG HIS ÁP DỤNG CHO PHÒNG KHÁM | Đăng nhập, người dùng, phân quyền |  |
| [`frmHis_NgheNghiep`](frmHis_NgheNghiep.md) |  Nghề nghiệp | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Nghề nghiệp |
| [`frmHis_NguoiGioiThieu`](frmHis_NguoiGioiThieu.md) | His \| DS Người giới thiệu | CSKH: SMS, email, người giới thiệu | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DS Người giới thiệu |
| [`frmHis_NguoiGuiMau`](frmHis_NguoiGuiMau.md) | His \| DS Người gửi mẫu | Xét nghiệm (dùng chung cho B) | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DS Người gửi mẫu |
| [`frmHis_PhanQuyen`](frmHis_PhanQuyen.md) | His \| Quản lý User | Đăng nhập, người dùng, phân quyền | Tiện ích › Tiện ích - Nhóm 03 › Quản trị hệ thống › Khai báo user và phân quyền |
| [`frmHis_QuetBHYT_CCCD`](frmHis_QuetBHYT_CCCD.md) | Đường dẫn lưu trữ | Tiếp đón, STT, LCD |  |
| [`frmHis_QuocTich`](frmHis_QuocTich.md) | His \| Danh mục Quốc Tịch | Danh mục dùng chung | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DM Quốc Tịch |
| [`frmHis_SchedulesForDoctor`](frmHis_SchedulesForDoctor.md) | Khai báo lịch làm việc Bác sĩ, ĐD, KVT, ... | Hẹn khám, đặt lịch online, app | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo lịch làm việc Bác sĩ, ĐD, KVT, ... |
| [`frmHis_Staff`](frmHis_Staff.md) | His \| Khai báo nhân viên CCHN | Đăng nhập, người dùng, phân quyền | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo danh sách nhân viên CCHN |
| [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md) | THEO DÕI DẤU HIỆU SINH TỒN | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHis_ThongTinPK`](frmHis_ThongTinPK.md) | His \| Thông tin phòng khám | Cấu hình hệ thống, sao lưu, mẫu in | Tiện ích › Tiện ích - Nhóm 03 › Quản trị hệ thống › Thông tin phòng khám (Công ty) |
| [`frmHis_TiLeBHYT`](frmHis_TiLeBHYT.md) | His \| Khai báo tỉ lệ thẻ BHYT | BHYT, giám định, XML 130 | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Tỷ lệ thẻ BHYT khám chữa bệnh |
| [`frmHis_TiepDonBHYT_New_130_02Cap`](frmHis_TiepDonBHYT_New_130_02Cap.md) | His \| Tiếp đón | Tiếp đón, STT, LCD | Tiếp nhận › Tiếp nhận - Nhận bệnh › Nhận bệnh |
| [`frmHis_TraTheBHYT_CMND`](frmHis_TraTheBHYT_CMND.md) | frmHis_TraTheBHYT_CMND | Tiếp đón, STT, LCD |  |
| [`frmHis_TrieuChung`](frmHis_TrieuChung.md) | Triệu chứng bệnh | Danh mục dùng chung | Khám Bệnh › Khám bệnh - Danh mục › Danh mục › Triệu chứng bệnh |
| [`frmHis_ViTriNhanVien`](frmHis_ViTriNhanVien.md) | Danh mục nhóm viện phí | Đăng nhập, người dùng, phân quyền |  |
| [`frmHis_ViewDeptOfPatient`](frmHis_ViewDeptOfPatient.md) | Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHis_ViewHistorySerialBHYT`](frmHis_ViewHistorySerialBHYT.md) | Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân | BHYT, giám định, XML 130 |  |
| [`frmHis_ViewXacNhan_NhanGiftCode`](frmHis_ViewXacNhan_NhanGiftCode.md) | Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmHis_View_DSHenKhamBenhOnline`](frmHis_View_DSHenKhamBenhOnline.md) | eMedPro - DANH SÁCH KHÁCH HÀNG ĐĂNG KÝ HẸN ONLINE | Hẹn khám, đặt lịch online, app |  |
| [`frmHis_XemToaThuocCu`](frmHis_XemToaThuocCu.md) | LS - ĐƠN THUỐC | Kê toa thuốc |  |
| [`frmHis_XemToaThuocCu_YHCT`](frmHis_XemToaThuocCu_YHCT.md) | Toa thuốc cũ | Kê toa thuốc |  |
| [`frmHoSoNgoaiTru_DieuChinh_KB`](frmHoSoNgoaiTru_DieuChinh_KB.md) | BỆNH ÁN NGOẠI TRÚ CHUNG | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHoSoNgoaiTru_DieuChinh_MAT`](frmHoSoNgoaiTru_DieuChinh_MAT.md) | HỒ SƠ NGOẠI TRÚ - KHOA MẮT | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHoSoNgoaiTru_DieuChinh_RHM`](frmHoSoNgoaiTru_DieuChinh_RHM.md) | HỒ SƠ NGOẠI TRÚ RHM | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHoSoNgoaiTru_DieuChinh_TMH`](frmHoSoNgoaiTru_DieuChinh_TMH.md) | HỒ SƠ NGOẠI TRÚ TAI MŨI HỌNG | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md) | frmHoSoNgoaiTru_FileHoSo | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmHoSoNgoaiTru_KB`](frmHoSoNgoaiTru_KB.md) | Kh.Bệnh - P.Khám | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmHoSoNgoaiTru_KSK_CTy`](frmHoSoNgoaiTru_KSK_CTy.md) | PHIẾU KHÁM SỨC KHỎE ĐỊNH KỲ | Khám sức khỏe |  |
| [`frmHoSoNgoaiTru_MAT`](frmHoSoNgoaiTru_MAT.md) | Kh.Bệnh - P.Khám | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmHoSoNgoaiTru_PhieuKham`](frmHoSoNgoaiTru_PhieuKham.md) | Kh.Bệnh - P.Khám | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmHoSoNgoaiTru_RHM`](frmHoSoNgoaiTru_RHM.md) | Kh.Bệnh - P.Khám | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmHoSoNgoaiTru_TMH`](frmHoSoNgoaiTru_TMH.md) | Kh.Bệnh - P.Khám | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmHoSoNgoaiTru_YHCT`](frmHoSoNgoaiTru_YHCT.md) | Kh.Bệnh - P.Khám | PTTT, VLTL/PHCN, YHCT, RHM | Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám |
| [`frmImmMenuTimes`](frmImmMenuTimes.md) | TC \| Lịch tiêm chủng | Tiêm chủng | Tiêm Chủng › Tiêm chủng - Thực hiện › Khai báo lịch tiêm chủng |
| [`frmKBSoCDHA`](frmKBSoCDHA.md) | BC \| Sổ CĐHA (16/BV - 01) | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ CĐHA (MS:16/BV - 01) |
| [`frmKBSoDe`](frmKBSoDe.md) | Sổ Đẻ | Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) |  |
| [`frmKBSoKhamBenh`](frmKBSoKhamBenh.md) | BC \| Sổ khám bệnh (MS:01/BV - 01) | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ khám bệnh (MS:01/BV - 01) |
| [`frmKBSoKhamThai`](frmKBSoKhamThai.md) | Thống kê doanh thu nhà thuốc | Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) |  |
| [`frmKBSoPhaThai`](frmKBSoPhaThai.md) | Thống kê doanh thu nhà thuốc | Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) |  |
| [`frmKBSoXetNghiem`](frmKBSoXetNghiem.md) | BC \| Sổ xét nghiệm (MS:14/BV-01) | Xét nghiệm (dùng chung cho B) | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ xét nghiệm (MS:14/BV - 01) |
| [`frmKBSo_KSK_ThongKe_DVKSK`](frmKBSo_KSK_ThongKe_DVKSK.md) | BC \| Thống kê DV KSK (Sổ KSK) | Khám sức khỏe | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Thống kê chỉ định dịch vụ KSK (Sổ KSK) |
| [`frmKBSo_PhauThuat`](frmKBSo_PhauThuat.md) | BC \| Sổ TT-PT (MS: 12/BV-01) | PTTT, VLTL/PHCN, YHCT, RHM | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ thủ thuật (MS:12/BV-01) |
| [`frmKBSode`](frmKBSode.md) | BC \| Sổ đẻ | Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Số sinh đẻ |
| [`frmKBTKeSoLuongBenh`](frmKBTKeSoLuongBenh.md) | BC \| Thống kê lượt khám bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê lượt khám bệnh |
| [`frmKB_BC_TK_KCB_7925_TT_142013`](frmKB_BC_TK_KCB_7925_TT_142013.md) | 7925 Thông tư 142013 | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB |  |
| [`frmKB_BC_TK_KCB_TT_142013_New2020`](frmKB_BC_TK_KCB_TT_142013_New2020.md) | BC \| Khám bệnh theo TT 14/2013 | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Báo cáo thống kê KCB theo thông tư 14/2013 |
| [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md) | Biên Bản Hội Chẩn | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong |  |
| [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md) | Biên Bản Tử Vong | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong |  |
| [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md) | Chỉ định dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...) | Chỉ định dịch vụ kỹ thuật |  |
| [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md) | Chỉ định hẹn dịch vụ [kỹ thuật] (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...) | Chỉ định dịch vụ kỹ thuật |  |
| [`frmKB_ChiDinhDichVu_KSK_CDThem`](frmKB_ChiDinhDichVu_KSK_CDThem.md) | Chỉ định dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...) | Khám sức khỏe |  |
| [`frmKB_ChiDinhDichVu_Truoc`](frmKB_ChiDinhDichVu_Truoc.md) | Chỉ Định Kỹ Thuật Cho Lần Thực Hiện Tiếp Theo Trong Đợt Điều Trị | Chỉ định dịch vụ kỹ thuật |  |
| [`frmKB_ChiDinhDichVu_UuDai`](frmKB_ChiDinhDichVu_UuDai.md) | Chỉ định ưu đãi dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...) | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmKB_ChiTietDieuTriBN`](frmKB_ChiTietDieuTriBN.md) | Cập nhật thông tin chi tiết cận lâm sàng | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cập nhật thông tin chi tiết cận lâm sàng |
| [`frmKB_DSDongHSBA_ChuaThanhToanVP`](frmKB_DSDongHSBA_ChuaThanhToanVP.md) | Danh sách đóng HSBA chưa thanh toán viện phí | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Danh sách bệnh nhân đóng HSBA tự động |
| [`frmKB_DiUng`](frmKB_DiUng.md) | Dị ứng thuốc, hoạt chất, .... của bệnh nhân | Kê toa thuốc |  |
| [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md) | KB - TÓM TẮT HSBA | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md) | Giấy xuất viện | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong |  |
| [`frmKB_Huy_DongHS_DKKham`](frmKB_Huy_DongHS_DKKham.md) | Cập nhật trạng thái đóng HS Khám bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cập nhật trạng thái đóng HS Khám bệnh |
| [`frmKB_Huy_HoSoDKKB`](frmKB_Huy_HoSoDKKB.md) | Hủy hồ sơ đăng ký khám bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Hủy hồ sơ đăng ký khám bệnh |
| [`frmKB_InDanhSachHoSoNgoaiTru`](frmKB_InDanhSachHoSoNgoaiTru.md) | His \| Hồ sơ ngoại trú | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Hồ Sơ Bệnh Án Ngoại Trú |
| [`frmKB_InGiayChuyenTuyen`](frmKB_InGiayChuyenTuyen.md) | His \| In giấy chuyển tuyến | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › In giấy chuyển tuyến |
| [`frmKB_KeToaThuoc`](frmKB_KeToaThuoc.md) | KÊ ĐƠN THUỐC VỀ | Kê toa thuốc |  |
| [`frmKB_KeToaThuoc_DongY`](frmKB_KeToaThuoc_DongY.md) | ĐƠN ĐÔNG Y | Kê toa thuốc |  |
| [`frmKB_KeToaThuoc_MuaNgoai`](frmKB_KeToaThuoc_MuaNgoai.md) | KÊ TOA THUỐC MUA NGOÀI | Kê toa thuốc |  |
| [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md) | KÊ ĐƠN THUỐC  | Kê toa thuốc |  |
| [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md) | LẬP PHIẾU CHĂM SÓC | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_PhieuChamSoc_AllowDate_YHCT_PHCN`](frmKB_PhieuChamSoc_AllowDate_YHCT_PHCN.md) | LẬP PHIẾU CHĂM SÓC | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md) | LẬP PHIẾU THEO DÕI ĐIỀU TRỊ | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_PhieuDieuTri_AllowDate_YHCT_PHCN`](frmKB_PhieuDieuTri_AllowDate_YHCT_PHCN.md) | LẬP PHIẾU THEO DÕI ĐIỀU TRỊ | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmKB_PhieuDieuTri_DSDaNhap`](frmKB_PhieuDieuTri_DSDaNhap.md) | Toa thuốc cũ | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_PhieuLuongGia_PHCN`](frmKB_PhieuLuongGia_PHCN.md) | PHCN - PHIẾU LƯỢNG GIÁ | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmKB_PhieuPhanUngThuoc`](frmKB_PhieuPhanUngThuoc.md) | Phiếu Thử Phản Ứng Thuốc | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md) | LẬP PHIẾU THEO DÕI TRUYỀN DỊCH | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_PhongLuu`](frmKB_PhongLuu.md) | His \| Phòng Cấp Cứu | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Lưu Bệnh (Cấp cứu) |
| [`frmKB_PivotTKeTheoBSY`](frmKB_PivotTKeTheoBSY.md) | BC \| Thống kê bác sĩ thực hiện theo ca | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê khám bệnh && dịch vụ theo ca; Báo cáo › PageGroup_BCao0 |
| [`frmKB_RelationPatient`](frmKB_RelationPatient.md) | Tiền sử bệnh bản thân và gia đình | CSKH: SMS, email, người giới thiệu |  |
| [`frmKB_SendSMSContent`](frmKB_SendSMSContent.md) | Gửi Tin Nhắn Hẹn Khám Bệnh | CSKH: SMS, email, người giới thiệu |  |
| [`frmKB_ShowHistoryReceive`](frmKB_ShowHistoryReceive.md) | Chọn phòng khám. | Tiếp đón, STT, LCD |  |
| [`frmKB_TK_DanhsachTNTT`](frmKB_TK_DanhsachTNTT.md) | BC \| TK TNTT | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Thống kê danh sách TNTT |
| [`frmKB_TK_ThoiGianLV_BS_KTV`](frmKB_TK_ThoiGianLV_BS_KTV.md) | BC \| TK Thời gian làm việc BS, KTV | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Thống kê thời gian làm việc BS, KTV |
| [`frmKB_TKeDanhSachHenTiemChung`](frmKB_TKeDanhSachHenTiemChung.md) | Thống kê doanh thu nhà thuốc | Tiêm chủng |  |
| [`frmKB_ThongTinTNTT`](frmKB_ThongTinTNTT.md) | THÔNG TIN TAI NẠN THƯƠNG TÍCH | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB |  |
| [`frmKB_ThucHienTruyenDich`](frmKB_ThucHienTruyenDich.md) | KB \| Truyền Dịch | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Khám Bệnh › Khám bệnh - Nghiệp vụ › Truyền Dịch |
| [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md) | Toa Thuốc Không Kê Đơn | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong |  |
| [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md) | Tóm tắt hồ sơ sức khỏe KCB cá nhân | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Tóm tắt hồ sơ sức khỏe KCB cá nhân |
| [`frmKB_VLTL_XemThongSoKyThuat`](frmKB_VLTL_XemThongSoKyThuat.md) | Chi tiết thông số kỹ thuật tập Vật Lý Trị Liệu | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmKB_ViewChiTiet_ICD10_ICD10KT`](frmKB_ViewChiTiet_ICD10_ICD10KT.md) | Chẩn đoán ICD10 | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_ViewContent`](frmKB_ViewContent.md) | Lý do hủy. | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmKB_XuatThuocTuTruc_BN`](frmKB_XuatThuocTuTruc_BN.md) | His \| Xuất Tủ Trực && Vật Tư BN | Kê toa thuốc | Khám Bệnh › Khám bệnh - Nghiệp vụ › Xuất thuốc tủ Trực && Vật Tư |
| [`frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay`](frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay.md) | KSK - Bảng kê chi phí phát sinh chi tiết CLS | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - Bảng kê chi phí phát sinh chi tiết CLS |
| [`frmKSK_BC_DSNVChiDinhCLSThem`](frmKSK_BC_DSNVChiDinhCLSThem.md) | KSK-BC DS Nhân viên chỉ định thêm CLS | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - DS nhân viên chỉ định thêm CLS |
| [`frmKSK_BC_DSNhanVienChuaDuyetHSKham`](frmKSK_BC_DSNhanVienChuaDuyetHSKham.md) | KSK \| DS Nhân viên chưa duyệt HS Khám | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - DS Nhân viên chưa duyệt HS khám bệnh |
| [`frmKSK_BC_DanhSachKSKTQ`](frmKSK_BC_DanhSachKSKTQ.md) | KSK \| BC DS Nhân viên KSK tổng quát | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - DS Nhân viên KSK tổng quát |
| [`frmKSK_BC_SoXetNghiem`](frmKSK_BC_SoXetNghiem.md) | KSK \| BC Sổ Xét Nghiệm KSK | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - Sổ trả kết quả xét nghiệm |
| [`frmKSK_BC_TheoDoiCongNoKH`](frmKSK_BC_TheoDoiCongNoKH.md) | KSK \| BC Theo dõi công nợ KH | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - Theo dõi công nợ KH |
| [`frmKSK_BC_TongHopKQCLS_BenhLy`](frmKSK_BC_TongHopKQCLS_BenhLy.md) | Tổng hợp kết quả cận lâm sàng | Khám sức khỏe |  |
| [`frmKSK_ChucVu`](frmKSK_ChucVu.md) | KSK - Khai báo chức vụ nhân viên | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Danh mục › Khai báo chức vụ nhân viên KSK |
| [`frmKSK_Company`](frmKSK_Company.md) | Danh Sách Công Ty Khám Sức Khỏe | Khám sức khỏe |  |
| [`frmKSK_DMGoiKSK`](frmKSK_DMGoiKSK.md) | KSK \| Khai báo gói khám SK | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Danh mục › Danh sách gói khám KSK |
| [`frmKSK_DMPhongNhanVienCongTy`](frmKSK_DMPhongNhanVienCongTy.md) | KSK - Khai báo phòng ban công ty | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Danh mục › Khai báo phòng ban Cty KSK |
| [`frmKSK_DMPhongThucHien_DVKT`](frmKSK_DMPhongThucHien_DVKT.md) | Quản lý chức vụ và phòng ban | Khám sức khỏe |  |
| [`frmKSK_DanhSachHopDong`](frmKSK_DanhSachHopDong.md) | Danh Sách HĐ | Khám sức khỏe |  |
| [`frmKSK_DanhSachKSK_TienSuBenh`](frmKSK_DanhSachKSK_TienSuBenh.md) | KSK \| Nhập Tiền Sử Bệnh - DHST | Khám sức khỏe | Khám Bệnh › Khám bệnh - Nghiệp vụ › Nhập Tiền Sử Bệnh - DHST KSK |
| [`frmKSK_DongBoHIS`](frmKSK_DongBoHIS.md) | Đồng bộ DM HIS | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Đồng bộ DM HIS |
| [`frmKSK_DuyetChiTietGoiDVNhanVien`](frmKSK_DuyetChiTietGoiDVNhanVien.md) | Khai Báo Chi Tiết Gói Nhân Viên | Khám sức khỏe |  |
| [`frmKSK_DuyetHS_KSK_NhanVien`](frmKSK_DuyetHS_KSK_NhanVien.md) | DUYỆT CHI TIẾT GÓI KHÁM SỨC KHỎE CÔNG TY | Khám sức khỏe |  |
| [`frmKSK_HopDong`](frmKSK_HopDong.md) | KSK - Tạo hợp đồng, gói khám | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Khai báo hợp đồng - Gói Khám |
| [`frmKSK_InHoSoTraKetQua`](frmKSK_InHoSoTraKetQua.md) | KSK \| In hồ sơ trả kết quả KSK | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › In trả kết quả HS KSK |
| [`frmKSK_Lab_DiaglogKetQuaXNHistory`](frmKSK_Lab_DiaglogKetQuaXNHistory.md) | Kết quả xét nghiệm cũ | Khám sức khỏe |  |
| [`frmKSK_Lab_KetQuaNew_Result`](frmKSK_Lab_KetQuaNew_Result.md) | KSK \| Trả kết quả xét nghiệm | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Trả KQ xét nghiệm KSK |
| [`frmKSK_Lab_LayMau`](frmKSK_Lab_LayMau.md) | KSK \| Lấy mẫu xét nghiệm | Khám sức khỏe | Khám sức khỏe › KSK - Thự hiện › Lấy mẫu xét nghiệm KSK |
| [`frmKSK_Lab_TemplateResult`](frmKSK_Lab_TemplateResult.md) | KẾT QUẢ XÉT NGHIỆM:  | Khám sức khỏe |  |
| [`frmKSK_NhapTienSuBenhChiTiet`](frmKSK_NhapTienSuBenhChiTiet.md) | KHÁM SỨC KHỎE - TIỀN SỬ BỆNH | Khám sức khỏe |  |
| [`frmKSK_PayContract`](frmKSK_PayContract.md) | Chi tiết các đợt thanh toán | Khám sức khỏe |  |
| [`frmKSK_ThemMoiNhanVien_FileExcel`](frmKSK_ThemMoiNhanVien_FileExcel.md) | Nhập danh sách nhân viên từ file Excel | Khám sức khỏe |  |
| [`frmLabPatternAttach`](frmLabPatternAttach.md) | XN \| Khai báo Mẫu KQ XN đính kèm | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Mẫu KQ đính kèm/ Tên ống mẫu theo loại XN |
| [`frmLab_BoXetNghiem`](frmLab_BoXetNghiem.md) | XN \| Khai Báo Bộ Xét Nghiệm & DVKT | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo bộ thông số XN theo dịch vụ |
| [`frmLab_DMDonViDo`](frmLab_DMDonViDo.md) | XN \| Khai Báo Đơn Vị Đo | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo đơn vị đo thông số |
| [`frmLab_DMOngChuaMau`](frmLab_DMOngChuaMau.md) | XN \| Khai báo ống xét nghiệm mẫu | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo ống đựng mẫu XN |
| [`frmLab_DSBenhNhanGuiMau`](frmLab_DSBenhNhanGuiMau.md) | XN \| DS Gửi mẫu xét nghiệm | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Kết quả xét nghiệm › Lập danh sách gửi mẫu xét nghiệm |
| [`frmLab_DS_XuatVTTH_TuTruc`](frmLab_DS_XuatVTTH_TuTruc.md) | CLS \| Xuất vật tư tiêu hao | Xét nghiệm (dùng chung cho B) | Cận lâm sàng › CDHA - Danh mục › Danh mục › Xuất VTTH; Xét nghiệm › XN - Kết quả xét nghiệm › Xuất VTTH xét nghiệm |
| [`frmLab_DanhSachLayMau_KQ`](frmLab_DanhSachLayMau_KQ.md) | XN \| Danh sách lấy mẫu - KQ | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Kết quả xét nghiệm › Danh sách lấy mẫu - kết quả |
| [`frmLab_DiaglogKetQuaXNHistory`](frmLab_DiaglogKetQuaXNHistory.md) | LỊCH SỬ -  KẾT QUẢ XÉT NGHIỆM | Xét nghiệm (dùng chung cho B) |  |
| [`frmLab_HenTraKetQua`](frmLab_HenTraKetQua.md) | Hẹn Trả Kết Quả Xét Nghiệm | Xét nghiệm (dùng chung cho B) |  |
| [`frmLab_LayMau_KetQua_New`](frmLab_LayMau_KetQua_New.md) | XN \| Lấy mẫu - Trả Kết Quả | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Kết quả xét nghiệm › Lấy mẫu - Trả kết quả XN |
| [`frmLab_LoaiTraKetQuaXN`](frmLab_LoaiTraKetQuaXN.md) | XN \| Khai báo hình thức trả KQ XN | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo hình thức mô tả xét nghiệm |
| [`frmLab_MapDichVu_OngMau`](frmLab_MapDichVu_OngMau.md) | XN-Map Ống XN Theo Dịch Vụ | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo ống đựng mẫu theo dịch vụ xét nghiệm |
| [`frmLab_MapMachine`](frmLab_MapMachine.md) | Khai báo loại viện phí | Xét nghiệm (dùng chung cho B) |  |
| [`frmLab_MauKQXN`](frmLab_MauKQXN.md) | XN \| Khai báo mô tả KQ XN | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo kết quả xét nghiệm |
| [`frmLab_PopLabResult`](frmLab_PopLabResult.md) | KẾT QUẢ XÉT NGHIỆM:  | Xét nghiệm (dùng chung cho B) |  |
| [`frmLab_ThongSoXN`](frmLab_ThongSoXN.md) | XN \| Khai Báo Thông Số | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Danh mục › Khai báo thông số xét nghiệm |
| [`frmLab_XuatVTTH_HoaChat`](frmLab_XuatVTTH_HoaChat.md) | Phát thuốc | Xét nghiệm (dùng chung cho B) |  |
| [`frmLyDoHuyPhieuThu`](frmLyDoHuyPhieuThu.md) | Lý do hủy. | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmMedicalPattern`](frmMedicalPattern.md) | His \| Khai báo mẫu hồ sơ khám bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo mẫu hồ sơ khám bệnh |
| [`frmMenuRelationPatient`](frmMenuRelationPatient.md) | Thông tin gia đình | CSKH: SMS, email, người giới thiệu | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục thông tin gia đình |
| [`frmNoInvoice`](frmNoInvoice.md) | Xuất hóa đơn | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmPL_KeToaThuoc`](frmPL_KeToaThuoc.md) | KÊ TOA THUỐC | Kê toa thuốc |  |
| [`frmPTABCVENbyChungLoai`](frmPTABCVENbyChungLoai.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPTABCVENbyValue`](frmPTABCVENbyValue.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPTABCbyChungLoai`](frmPTABCbyChungLoai.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPTABCbyValue`](frmPTABCbyValue.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPTTT_DMLoai`](frmPTTT_DMLoai.md) | Khai báo danh mục lời dặn bệnh | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmPTTT_EkipPTTT`](frmPTTT_EkipPTTT.md) |  EKip PT-TT | PTTT, VLTL/PHCN, YHCT, RHM | PT- TT › PTTT - Danh mục › Danh mục › Khai báo Ekip PT-TT |
| [`frmPTTT_MauTuongTrinhPTTT`](frmPTTT_MauTuongTrinhPTTT.md) | PT- TT \| Khai Báo Mẫu Tường Trình | PTTT, VLTL/PHCN, YHCT, RHM | PT- TT › PTTT - Danh mục › Danh mục › Khai báo tường trình PT-TT; YHCT - VLTL › VLTL - Danh mục › Danh mục › Khai báo mẫ |
| [`frmPTTT_ThucHien`](frmPTTT_ThucHien.md) | T.Thuật - P.Thuật | PTTT, VLTL/PHCN, YHCT, RHM | PT- TT › PTTT  - Thực hiện › T.Thuật - P.Thuật |
| [`frmPacs_CTScanner`](frmPacs_CTScanner.md) | CĐHA \| CTScanner | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › CT Scanner |
| [`frmPacs_DanhMucMay`](frmPacs_DanhMucMay.md) | Danh sách máy XN, CĐHA,.. | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục máy XN, CĐHA, ... |
| [`frmPacs_DienTim_TDCN`](frmPacs_DienTim_TDCN.md) | CĐHA \| Điện Tim | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › Điện Tim - TDCN |
| [`frmPacs_DoMatDoXuong`](frmPacs_DoMatDoXuong.md) | CĐHA \| Đo mật độ xương | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › Đo mật độ xương |
| [`frmPacs_KhaiBaoSoLuongFilm`](frmPacs_KhaiBaoSoLuongFilm.md) | Khai báo số lượng film X-Quang | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Danh mục › Danh mục › Khai báo số lượng film chụp X-Quang |
| [`frmPacs_MRI`](frmPacs_MRI.md) | CĐHA \| MRI | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › MRI |
| [`frmPacs_NoiSoiGeneral`](frmPacs_NoiSoiGeneral.md) | Nội soi | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › Nội soi |
| [`frmPacs_OpenFileSave`](frmPacs_OpenFileSave.md) | Chọn file hình ảnh CLS | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmPacs_SieuAmGeneral`](frmPacs_SieuAmGeneral.md) | Siêu âm | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › Siêu âm |
| [`frmPacs_XQuang`](frmPacs_XQuang.md) | CĐHA \| X-Quang | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | Cận lâm sàng › CDHA - Thực hiện › X-Quang |
| [`frmPacs_XQuang_Browser`](frmPacs_XQuang_Browser.md) | Xem - Thực hiện dịch vụ CLS, thăm dò chức năng | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmPatientDetail`](frmPatientDetail.md) | Nhập ADR | Tiếp đón, STT, LCD |  |
| [`frmPatientsADR`](frmPatientsADR.md) | frmPatients | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTich`](frmPhanTich.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichABC`](frmPhanTichABC.md) | a | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichADR`](frmPhanTichADR.md) | Dược \| ADR | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | Dược › Dược nhà thuốc › ADR/ Sai sót thuốc › ADR |
| [`frmPhanTichATC`](frmPhanTichATC.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichChiSoGeneral`](frmPhanTichChiSoGeneral.md) |  Phân tích chỉ số | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | Dược › Dược nhà thuốc › P.Tích VEN/ABC › Phân tích chỉ số |
| [`frmPhanTichChiSoKeDon`](frmPhanTichChiSoKeDon.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichChiSoSuDungTrongBenhVien`](frmPhanTichChiSoSuDungTrongBenhVien.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichChiSoSuDungTrongBenhVienTungNgay`](frmPhanTichChiSoSuDungTrongBenhVienTungNgay.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichChiSoToanDien`](frmPhanTichChiSoToanDien.md) | frmPhanTichChiSoToanDien | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichMaTranABCVEN`](frmPhanTichMaTranABCVEN.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichNABC`](frmPhanTichNABC.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichSST`](frmPhanTichSST.md) | Dược \| Sai sót thuốc | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | Dược › Dược nhà thuốc › ADR/ Sai sót thuốc › Sai sót thuốc |
| [`frmPhanTichTyLeSuDungThuocNoiVaNgoai`](frmPhanTichTyLeSuDungThuocNoiVaNgoai.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichTyLeSuDungThuocNoiVaNgoaiByValue`](frmPhanTichTyLeSuDungThuocNoiVaNgoaiByValue.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichVENbyChungLoai`](frmPhanTichVENbyChungLoai.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichVenByTime`](frmPhanTichVenByTime.md) | Phân Tích Ven | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPhanTichVenbyValue`](frmPhanTichVenbyValue.md) |  | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN |  |
| [`frmPopupCancelServiceDetail`](frmPopupCancelServiceDetail.md) | Chi tiết bảng kê thu viện phí | Chỉ định dịch vụ kỹ thuật |  |
| [`frmReportEditGeneral`](frmReportEditGeneral.md) | XEM NỘI DUNG TRƯỚC KHI IN | Cấu hình hệ thống, sao lưu, mẫu in |  |
| [`frmRpt_DSChuyenVien`](frmRpt_DSChuyenVien.md) | Thống kê chuyển tuyến | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê bệnh nhân chuyển tuyến |
| [`frmRpt_DSDotDieuTri`](frmRpt_DSDotDieuTri.md) | His \| DS BN điều trị && Đồng bộ HSBA | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › DS bệnh nhân điều trị && Đồng bộ web HSBA |
| [`frmRpt_DSGuiMauXN`](frmRpt_DSGuiMauXN.md) | XN \| Thống kê gửi mẫu xét nghiệm | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Báo cáo XN › Thống kê gửi mẫu xét nghiệm |
| [`frmRpt_KetQuaDieuTri`](frmRpt_KetQuaDieuTri.md) | BC \| DS Bệnh nhân điều trị KB | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Danh sách bệnh nhân điều trị khám bệnh |
| [`frmStartupMedical_CongTy`](frmStartupMedical_CongTy.md) | e-Medical \| QUẢN LÝ PHÒNG KHÁM ĐA KHOA | Khám sức khỏe |  |
| [`frmTHBangKeNhapXuatThuoc`](frmTHBangKeNhapXuatThuoc.md) | BC \| Bảng kê nhập thuốc | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc nhập - xuất kho |
| [`frmTKeBanThuoc`](frmTKeBanThuoc.md) | Dược \| BC Thống kê doanh thu thuốc bán lẻ | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê doanh thu thuốc bán lẻ |
| [`frmTestControl`](frmTestControl.md) | frmTestControl | Thành phần giao diện / test (không phải chức năng) |  |
| [`frmTheEndReceive`](frmTheEndReceive.md) | Đổi mật khẩu | Thành phần giao diện / test (không phải chức năng) |  |
| [`frmTheKho`](frmTheKho.md) | Dược \| Thẻ kho | Dược, kho, nhà thuốc | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thẻ kho |
| [`frmTheoDoiDauHieuSinhTon`](frmTheoDoiDauHieuSinhTon.md) |  Dấu Hiệu Sinh Tồn | Khám bệnh, hồ sơ ngoại trú, thống kê khám | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Theo dõi dấu hiệu sinh tồn |
| [`frmThongKeDuyetToaBS`](frmThongKeDuyetToaBS.md) | Thống kê duyệt toa bác sĩ | Kê toa thuốc | Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê duyệt toa bác sĩ bán lẻ |
| [`frmThongKeTheoCa`](frmThongKeTheoCa.md) | Thống Kê Bệnh Theo Ca Khám Bệnh | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frmThongKeToaBS`](frmThongKeToaBS.md) | Thống kê cấp toa bác sĩ | Kê toa thuốc | Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê toa thuốc theo bác sỹ |
| [`frmTiemChung_ThucHien`](frmTiemChung_ThucHien.md) | TC \| Tiêm Chủng | Tiêm chủng | Tiêm Chủng › Tiêm chủng - Thực hiện › Tiêm chủng |
| [`frmToaBacSiPK`](frmToaBacSiPK.md) | DANH SÁCH TOA THUỐC BÁC SĨ PHÒNG KHÁM | Kê toa thuốc |  |
| [`frmUpdateInventory`](frmUpdateInventory.md) | Dược \| Cập nhật phiếu nhập kho | Dược, kho, nhà thuốc | Dược › Dược nhà thuốc › Cập nhật phiếu nhập › Cập nhật phiếu nhập kho |
| [`frmVLTL_DMCuongDo`](frmVLTL_DMCuongDo.md) | VLTL - DM Đơn Vị Đo | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › VLTL - Danh mục đơn vị đo |
| [`frmVLTL_MapThongSoKT`](frmVLTL_MapThongSoKT.md) | VLTL - Khai báo thông số kỹ thuật | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › VLTL - DM Thông Số Kỹ Thuật |
| [`frmVLTL_PTTT`](frmVLTL_PTTT.md) | Phẫu Thuật - Thủ Thuật | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmVLTL_ThucHien`](frmVLTL_ThucHien.md) | VLTL \| Thực Hiện | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Y học cổ truyền › Tập Vật Lý Trị Liệu |
| [`frmVLTL_ThucHien_Old`](frmVLTL_ThucHien_Old.md) | Thực hiện tập Vật Lý Trị Liệu | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmVLTL_VungDieuTri_Ben`](frmVLTL_VungDieuTri_Ben.md) | Vùng Điều Trị - Bên | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › VLTL - Vùng điều trị - Bên |
| [`frmVLTL_VungDieuTri_ViTri`](frmVLTL_VungDieuTri_ViTri.md) | Vùng Điều Trị - Vị Trí | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › VLTL - Vùng điều trị - Vị Trí |
| [`frmVP_BangKeChiPhiDV_TienKhamKeToan`](frmVP_BangKeChiPhiDV_TienKhamKeToan.md) | VP \| Bảng Kê CP Dịch Vụ - Thuốc + Vật Tư Y Tế mẫu Kế Toán | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống Kê Doanh Thu Dịch Vụ - Thuốc Vật Tư Y Tế mẫu Kế Toán |
| [`frmVP_BangKeHDNgay`](frmVP_BangKeHDNgay.md) | BC \| Bảng kê hóa đơn nộp sổ | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Bảng kê hóa đơn nộp sổ hằng ngày |
| [`frmVP_BangKeHDTamUng`](frmVP_BangKeHDTamUng.md) | Báo cáo thu tạm ứng | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Báo cáo tạm ứng |
| [`frmVP_BangKeTrongNgay`](frmVP_BangKeTrongNgay.md) | VP \| Bảng Kê CP phát sinh hàng ngày | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Bảng kê chi phí phát sinh hàng ngày |
| [`frmVP_ChonQuyenSo`](frmVP_ChonQuyenSo.md) | VP \| Phiếu Thu Tiền | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Phiếu thu › Phiếu thu tiền; Viện phí › VP - Phiếu thu › Phiếu thu tạm ứng; Dược › Dược nhà thuốc › Nhà T |
| [`frmVP_DMDichVu`](frmVP_DMDichVu.md) | VP \| Khai Báo Dịch Vụ Kỹ Thuật | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo dịch vụ kỹ thuật |
| [`frmVP_DMDichVuBHYT`](frmVP_DMDichVuBHYT.md) | Khai báo công khám - giá viện phí | BHYT, giám định, XML 130 |  |
| [`frmVP_DMGia`](frmVP_DMGia.md) | VP \| Khai báo giá viện phí | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo giá dịch vụ kỹ thuật |
| [`frmVP_DMGoi`](frmVP_DMGoi.md) | VP \| Khai Báo Gói Dịch Vụ | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo gói dịch vụ kỹ thuật |
| [`frmVP_DMLoai`](frmVP_DMLoai.md) | VP \| Loại Viện Phí | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo loại viện phí |
| [`frmVP_DMNhom`](frmVP_DMNhom.md) | VP \| Nhóm Dịch Vụ | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo nhóm viện phí (PK) |
| [`frmVP_DMNhomBHYT`](frmVP_DMNhomBHYT.md) | Danh mục nhóm viện phí | BHYT, giám định, XML 130 |  |
| [`frmVP_DMNhomCK_BYT`](frmVP_DMNhomCK_BYT.md) | VP \| Nhóm chuyên khoa BYT | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo nhóm chuyên khoa BYT |
| [`frmVP_DMNhomHeThong`](frmVP_DMNhomHeThong.md) | VP \| Nhóm Dịch Vụ Hệ Thống | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Nhóm viện phí hệ thống |
| [`frmVP_DoanhSoKhoaPhong`](frmVP_DoanhSoKhoaPhong.md) |  VP \| Thống kê doanh số khoa - phòng | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống Kê Doanh số theo Khoa - Phòng |
| [`frmVP_DoanhThuBSChiDinh`](frmVP_DoanhThuBSChiDinh.md) | BC \| Thống kê số ca bác sĩ chỉ định | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê số ca bác sĩ chỉ định |
| [`frmVP_DoanhThuBSThucHien`](frmVP_DoanhThuBSThucHien.md) | BC \| Thống kê số ca bác sĩ thực hiện | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê số ca bác sĩ thực hiện |
| [`frmVP_DoanhThuBS_KhamBenh_ChiDinh`](frmVP_DoanhThuBS_KhamBenh_ChiDinh.md) |  VP \| Thống kê doanh số Bác Sĩ | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống Kê Doanh số theo bác sĩ |
| [`frmVP_DoanhThuTheoDV`](frmVP_DoanhThuTheoDV.md) | Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmVP_DoanhThu_GoiKham`](frmVP_DoanhThu_GoiKham.md) |  VP \| Thống kê gói khám | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống kê gói khám |
| [`frmVP_GioiHanChiDinhCungDV`](frmVP_GioiHanChiDinhCungDV.md) | VP \| Khai báo giới hạn cấm chỉ định đồng thời | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo DVKT không cho phép chỉ định đồng thời |
| [`frmVP_GioiHanThoiGianChiDinh`](frmVP_GioiHanThoiGianChiDinh.md) | VP \| Khai báo giới hạn thời gian chỉ định DVKT | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo giới hạn thời gian chỉ định DVKT |
| [`frmVP_KhaiBaoDVKTBatBuocKetQua`](frmVP_KhaiBaoDVKTBatBuocKetQua.md) | VP \| Khai báo DVKT bắt buộc có KQ khi HSBA Tử Vong | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo DVKT bắt buộc có kết quả khi KQ điều trị Tử Vong |
| [`frmVP_KhaiBaoDVKT_PTTTXM5`](frmVP_KhaiBaoDVKT_PTTTXM5.md) | VP \| Khai báo DVKT PTTT xuất XML5 | PTTT, VLTL/PHCN, YHCT, RHM | Viện phí › VP - Danh mục › Danh mục › Khai báo DVKT thực hiện phẫu thuật xuất XML5 |
| [`frmVP_KhaiBaoGhiChuDVKT`](frmVP_KhaiBaoGhiChuDVKT.md) | VP \| Khai báo cảnh báo ghi chú chỉ định | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo dịch vụ cảnh báo viết ghi chú trong chỉ định |
| [`frmVP_KhaiBao_MaChiSo_CLS`](frmVP_KhaiBao_MaChiSo_CLS.md) | VP \| Khai báo mã chỉ số CLS | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo mã chỉ số CLS theo QĐ 7603/QĐ-BYT |
| [`frmVP_KhaiBao_ThoiGianThucHienDVKT`](frmVP_KhaiBao_ThoiGianThucHienDVKT.md) | VP \| Khai báo thời gian thực hiện DVKT (YHCT, VLTL, CLS) | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo thời gian thực hiện DVKT (PHCN, YHCT, CLS) |
| [`frmVP_MapChiTietDVKT_KhuyenMai`](frmVP_MapChiTietDVKT_KhuyenMai.md) | Chi Tiết Khuyến Mãi Dịch Vụ Kỹ Thuật | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmVP_MapDVThanhToanDot`](frmVP_MapDVThanhToanDot.md) | Danh Sách Dịch Vụ Thanh Toán Theo Đợt | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmVP_MapDanhMucMayCLS`](frmVP_MapDanhMucMayCLS.md) | VP \| Khai báo máy thực hiện CLS | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Map danh mục DVKT với máy thực hiện cận lâm sàng |
| [`frmVP_PhieuGiuXe`](frmVP_PhieuGiuXe.md) | Phiếu giữ xe miễn phí | App quản lý, tiện ích khác |  |
| [`frmVP_PhieuThuTien`](frmVP_PhieuThuTien.md) | VP \| Phiếu Thu Tiền | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Phiếu thu › Phiếu thu tiền |
| [`frmVP_PhieuThuTienTamUng`](frmVP_PhieuThuTienTamUng.md) | VP \| Thu tạm ứng | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Phiếu thu › Phiếu thu tạm ứng |
| [`frmVP_PhieuThuTien_KT`](frmVP_PhieuThuTien_KT.md) | Phiếu thu tiền viện phí (Công khám, Dịch vụ & Toa thuốc) | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmVP_QuyenSo`](frmVP_QuyenSo.md) | VP \| Khai báo quyển sổ | Viện phí, thu ngân, ưu đãi, hóa đơn | Viện phí › VP - Danh mục › Danh mục › Khai báo quyển sổ |
| [`frmVP_ThongKeDoanhThuNgay`](frmVP_ThongKeDoanhThuNgay.md) | BC \| Thống kê doanh thu tổng hợp | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống kê doanh thu tổng hợp |
| [`frmVP_ThongKeDoanhThuTheoUser`](frmVP_ThongKeDoanhThuTheoUser.md) | Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmVP_TinhTien`](frmVP_TinhTien.md) | Tính Tiền | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmVP_VTTHKemTheo`](frmVP_VTTHKemTheo.md) | Đính kèm thuốc, vật tư tiêu hao, vật tư y tế, .... | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`frmViewImage`](frmViewImage.md) | Hình Ảnh | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmViewImage_Edit`](frmViewImage_Edit.md) | Chỉnh Sửa Ảnh | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`frmVungRang`](frmVungRang.md) | Mô tả vùng răng | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmXN_BC_ThongKeDoanhThu`](frmXN_BC_ThongKeDoanhThu.md) | XN \| Thống kê doanh thu | Xét nghiệm (dùng chung cho B) | Xét nghiệm › XN - Danh mục › Báo cáo XN › Thống kê doanh thu xét nhiệm |
| [`frmYHCT_DMHuyetCoThe`](frmYHCT_DMHuyetCoThe.md) | YHCT - Danh mục huyệt cơ thể | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › YHCT - Danh mục huyệt cơ thể |
| [`frmYHCT_DM_VungCoThe`](frmYHCT_DM_VungCoThe.md) | YHCT - Danh mục vùng cơ thể | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › YHCT - Danh mục vùng cơ thể |
| [`frmYHCT_MapDVKT_PhacDoHuyet`](frmYHCT_MapDVKT_PhacDoHuyet.md) | YHCT - Map DVKT & Phác đồ huyệt | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Danh mục › Danh mục › YHCT - Map DVKT && phát đồ huyệt |
| [`frmYHCT_PTTT`](frmYHCT_PTTT.md) | Phẫu Thuật - Thủ Thuật | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmYHCT_ThucHien`](frmYHCT_ThucHien.md) | YHCT \| Châm Cứu | PTTT, VLTL/PHCN, YHCT, RHM | YHCT - VLTL › VLTL - Y học cổ truyền › Châm Cứu YHCT |
| [`frmYHCT_VLTL_ThucHien_Orthers`](frmYHCT_VLTL_ThucHien_Orthers.md) | DANH SÁCH BỆNH NHÂN ĐÃ THỰC HIỆN | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frmYHCT_View_PhacDoHuyet`](frmYHCT_View_PhacDoHuyet.md) | Phác Đồ Điều Trị  YHCT | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`frm_BM03_YTTN_HDKCB`](frm_BM03_YTTN_HDKCB.md) | BM03 \| Hoạt động KCB và CLS | Báo cáo (theo phân hệ nguồn) | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM : 3/YTTN - Hoạt động KCB và CLS |
| [`frm_BM04_YTTN`](frm_BM04_YTTN.md) | Tình hình tiêm chủng | (chưa phân loại) |  |
| [`frm_BM04_YTTN_TNTT`](frm_BM04_YTTN_TNTT.md) | BM04 \| Tai nạn thương tích | Báo cáo (theo phân hệ nguồn) | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM : 4/YTTN - Tai nạn thương tích |
| [`frm_BM05_YTTN_MauKhaiBao`](frm_BM05_YTTN_MauKhaiBao.md) | Map DVKT Theo Các Hạng Mục BC SKSS (BM05_YTTN) | (chưa phân loại) |  |
| [`frm_BM05_YTTN_SKSS`](frm_BM05_YTTN_SKSS.md) | BM05 - SKSS | Báo cáo (theo phân hệ nguồn) | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM:  5/YTTN - Sức Khoẻ Sinh Sản |
| [`frm_BM06_YTTN_BTN`](frm_BM06_YTTN_BTN.md) | BM06 \| Tình hình bệnh truyền nhiễm | Báo cáo (theo phân hệ nguồn) | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM : 6/YTTN - Tình hình bệnh truyền nhiễm |
| [`frm_Baocao_DateEnd`](frm_Baocao_DateEnd.md) | Dược \| Xem hạn dùng - lô sản xuất | Báo cáo (theo phân hệ nguồn) | Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Xem hạn dùng - lô sản xuất |
| [`frm_KB_CapSTT_KL`](frm_KB_CapSTT_KL.md) |  Cấp STT Đọc Kết Quả | Danh mục, cấu hình, tiện ích | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cấp STT đọc trả kết quả |
| [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md) | GIẤY CHỨNG NHẬN THƯƠNG TÍCH | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frm_KB_InGiayNghiHuongBHXH`](frm_KB_InGiayNghiHuongBHXH.md) | His \| Cấp giấy nghỉ hưởng BHXH | Danh mục, cấu hình, tiện ích | Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cấp giấy nghỉ hưởng BHXH |
| [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md) | GIẤY CHỨNG NHẬN NGHỈ VIỆC HƯỞNG BHXH | Khám bệnh, hồ sơ ngoại trú, thống kê khám |  |
| [`frm_KB_KhuyenMai`](frm_KB_KhuyenMai.md) |  Thống kê khuyến mãi | Viện phí, thu ngân, ưu đãi, hóa đơn | Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê danh sách khuyến mãi |
| [`frm_THTC`](frm_THTC.md) | TC \| Báo Cáo Tiêm Chủng! | Tiêm chủng | Tiêm Chủng › Tiêm chủng - Thực hiện › Báo cáo tiêm Vaccin |
| [`frm_TiemVaccin`](frm_TiemVaccin.md) | Tiêm vaccin dịch vụ ngoài CT.TCMR quốc gia | Tiêm chủng |  |
| [`rptADR_InfoPatient`](rptADR_InfoPatient.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptADR_NghiNgoThuoc`](rptADR_NghiNgoThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptADR_PhanUngCoHaiCuaThuoc`](rptADR_PhanUngCoHaiCuaThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptARD_SLBC`](rptARD_SLBC.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_KB_SoNghiHuongBHXH`](rptBC_KB_SoNghiHuongBHXH.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_KB_SoNghiHuongBHXH_CauTrucFile`](rptBC_KB_SoNghiHuongBHXH_CauTrucFile.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_KCB_7925_TT142013`](rptBC_KCB_7925_TT142013.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_KCB_TT142013_New2020`](rptBC_KCB_TT142013_New2020.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_ThongKeChiPhi_KCB_ICD`](rptBC_ThongKeChiPhi_KCB_ICD.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_ThongKeChiPhi_KCB_ICD_BV_Hang03`](rptBC_ThongKeChiPhi_KCB_ICD_BV_Hang03.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_ThongKeDoanhThhu_DVKT`](rptBC_ThongKeDoanhThhu_DVKT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptBC_ThongKeDoanhThhu_DVKT_CT`](rptBC_ThongKeDoanhThhu_DVKT_CT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_BV01_DienTim_TDCNA4`](rptCLS_BV01_DienTim_TDCNA4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_BV01_DienTim_TDCNA4Rotate`](rptCLS_BV01_DienTim_TDCNA4Rotate.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_BV01_NoisoiA4`](rptCLS_BV01_NoisoiA4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_BV01_SieuamA4`](rptCLS_BV01_SieuamA4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_BV01_SieuamA4Rotate`](rptCLS_BV01_SieuamA4Rotate.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_BV01_XQuangA4`](rptCLS_BV01_XQuangA4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_BV01_XQuangA5`](rptCLS_BV01_XQuangA5.md) |  | BHYT, giám định, XML 130 |  |
| [`rptCLS_CTScanner`](rptCLS_CTScanner.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_DienTim_TDCNA4`](rptCLS_DienTim_TDCNA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_DienTim_TDCNA4Rotate`](rptCLS_DienTim_TDCNA4Rotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_DienTim_TDCNA5`](rptCLS_DienTim_TDCNA5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_MRI`](rptCLS_MRI.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_MRI_InNhan`](rptCLS_MRI_InNhan.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_MatDoXuongA4`](rptCLS_MatDoXuongA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_MatDoXuongA5`](rptCLS_MatDoXuongA5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_MatDoXuongRotate`](rptCLS_MatDoXuongRotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_NoisoiA4`](rptCLS_NoisoiA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_NoisoiA4Rotate`](rptCLS_NoisoiA4Rotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_NoisoiA5`](rptCLS_NoisoiA5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_NoisoiCoTuCung_A4`](rptCLS_NoisoiCoTuCung_A4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuAm_HinhA4`](rptCLS_SieuAm_HinhA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuAm_Hinh_GiayNhiet`](rptCLS_SieuAm_Hinh_GiayNhiet.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA4`](rptCLS_SieuamA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA4Rotate`](rptCLS_SieuamA4Rotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA4Rotate_3D`](rptCLS_SieuamA4Rotate_3D.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA4Rotate_3D_HinhAnh`](rptCLS_SieuamA4Rotate_3D_HinhAnh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA4_3D`](rptCLS_SieuamA4_3D.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA4_3D_HinhAnh`](rptCLS_SieuamA4_3D_HinhAnh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SieuamA5`](rptCLS_SieuamA5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_SoCDHA`](rptCLS_SoCDHA.md) |  | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`rptCLS_TT29_SoCDHA`](rptCLS_TT29_SoCDHA.md) |  | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`rptCLS_TruyenDichA4`](rptCLS_TruyenDichA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_TruyenDichA5`](rptCLS_TruyenDichA5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_TruyenDichRotate`](rptCLS_TruyenDichRotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_XQuang`](rptCLS_XQuang.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_XQuangA5`](rptCLS_XQuangA5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptCLS_XQuangRotate`](rptCLS_XQuangRotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptChidinhBV01`](rptChidinhBV01.md) |  | BHYT, giám định, XML 130 |  |
| [`rptChidinhBV01_A4`](rptChidinhBV01_A4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptChiphidieutriCC`](rptChiphidieutriCC.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptDMChanDoan`](rptDMChanDoan.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptDMDichVuGia`](rptDMDichVuGia.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptDMKhoaPhong`](rptDMKhoaPhong.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDMNgheNghiep`](rptDMNgheNghiep.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptDanhSachTiepNhan`](rptDanhSachTiepNhan.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptDuoc_BCLaiSuatNhaThuoc`](rptDuoc_BCLaiSuatNhaThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BCLaiSuatNhaThuocTH`](rptDuoc_BCLaiSuatNhaThuocTH.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BCSuDungThuocKhangSinh`](rptDuoc_BCSuDungThuocKhangSinh.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BC_TKChiTietThuocTheoBN`](rptDuoc_BC_TKChiTietThuocTheoBN.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BC_TKThuocBNKhongNhan_CT`](rptDuoc_BC_TKThuocBNKhongNhan_CT.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BC_TKThuocBNKhongNhan_TH`](rptDuoc_BC_TKThuocBNKhongNhan_TH.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BC_TKTongHopThuocTheoBN`](rptDuoc_BC_TKTongHopThuocTheoBN.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BangKeNhapThuoc`](rptDuoc_BangKeNhapThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BangKeThuocXuatHaoPhiKP`](rptDuoc_BangKeThuocXuatHaoPhiKP.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BangKeXBThuoc`](rptDuoc_BangKeXBThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BangKeXBThuoc_TH`](rptDuoc_BangKeXBThuoc_TH.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_BangKeXuatThuoc`](rptDuoc_BangKeXuatThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_DMThuoc`](rptDuoc_DMThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_DMThuoc_Barcode90x15mm`](rptDuoc_DMThuoc_Barcode90x15mm.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_DieuChinhSoLuongKho`](rptDuoc_DieuChinhSoLuongKho.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_DuTruKhoCapTheoNgay`](rptDuoc_DuTruKhoCapTheoNgay.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_DuTruKhoCapTheoNgayDuyet`](rptDuoc_DuTruKhoCapTheoNgayDuyet.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_HoanTra_DuyetPhieuHT`](rptDuoc_HoanTra_DuyetPhieuHT.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_HoanTra_LapPhieuHT`](rptDuoc_HoanTra_LapPhieuHT.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_NhapXuatTonCT`](rptDuoc_NhapXuatTonCT.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_NhapXuatTonCT_HoaDon`](rptDuoc_NhapXuatTonCT_HoaDon.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_NhapXuatTonCT_XuatCacKho`](rptDuoc_NhapXuatTonCT_XuatCacKho.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_NhapXuatTonCT_XuatCacKho_SGBM`](rptDuoc_NhapXuatTonCT_XuatCacKho_SGBM.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_NhapXuatTonTH_DuyetBV01`](rptDuoc_NhapXuatTonTH_DuyetBV01.md) |  | BHYT, giám định, XML 130 |  |
| [`rptDuoc_NhapXuatTonTH_DuyetBV01_MauBH`](rptDuoc_NhapXuatTonTH_DuyetBV01_MauBH.md) |  | BHYT, giám định, XML 130 |  |
| [`rptDuoc_ThongKeSoNhapKho`](rptDuoc_ThongKeSoNhapKho.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_ThongKeSoNhapKho_MauKeToan`](rptDuoc_ThongKeSoNhapKho_MauKeToan.md) |  | Dược, kho, nhà thuốc |  |
| [`rptDuoc_XuatNoBoi_PhieuXuat`](rptDuoc_XuatNoBoi_PhieuXuat.md) |  | Dược, kho, nhà thuốc |  |
| [`rptHSBA_Toathuoc`](rptHSBA_Toathuoc.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptHSBA_Toathuoc_MuaNgoai`](rptHSBA_Toathuoc_MuaNgoai.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptHinhThucSST`](rptHinhThucSST.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptHoSoKhamBenh`](rptHoSoKhamBenh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_BanCamKet`](rptKB_BanCamKet.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_BangKeChiphidieutri`](rptKB_BangKeChiphidieutri.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_BarCode`](rptKB_BarCode.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_BarCode_BHYT`](rptKB_BarCode_BHYT.md) |  | BHYT, giám định, XML 130 |  |
| [`rptKB_BienBanHoiChan`](rptKB_BienBanHoiChan.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_BienBanTuVong`](rptKB_BienBanTuVong.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_CamDoanPTTT`](rptKB_CamDoanPTTT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_CamDoanPTTTA5`](rptKB_CamDoanPTTTA5.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_ChiDinhCLS_A4`](rptKB_ChiDinhCLS_A4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A4_Hen`](rptKB_ChiDinhCLS_A4_Hen.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A4_NonePrice`](rptKB_ChiDinhCLS_A4_NonePrice.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A4_Truoc`](rptKB_ChiDinhCLS_A4_Truoc.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5`](rptKB_ChiDinhCLS_A5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_BHYT`](rptKB_ChiDinhCLS_A5_BHYT.md) |  | BHYT, giám định, XML 130 |  |
| [`rptKB_ChiDinhCLS_A5_GoiKham`](rptKB_ChiDinhCLS_A5_GoiKham.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_Hen`](rptKB_ChiDinhCLS_A5_Hen.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_NonePrice`](rptKB_ChiDinhCLS_A5_NonePrice.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_TiepNhan`](rptKB_ChiDinhCLS_A5_TiepNhan.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_TiepNhan_GoiKham`](rptKB_ChiDinhCLS_A5_TiepNhan_GoiKham.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_Truoc`](rptKB_ChiDinhCLS_A5_Truoc.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_A5_Truoc_Group`](rptKB_ChiDinhCLS_A5_Truoc_Group.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_Blank_A5`](rptKB_ChiDinhCLS_Blank_A5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_GiayXacNhanThucHienA4Rotate`](rptKB_ChiDinhCLS_GiayXacNhanThucHienA4Rotate.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_GiayXacNhanThucHienA4Rotate_QD3730`](rptKB_ChiDinhCLS_GiayXacNhanThucHienA4Rotate_QD3730.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_GiayXacNhanThucHienA4_QD3730`](rptKB_ChiDinhCLS_GiayXacNhanThucHienA4_QD3730.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_GiayXacNhanThucHienA4_QD3730_MauPP_ThucHien`](rptKB_ChiDinhCLS_GiayXacNhanThucHienA4_QD3730_MauPP_ThucHien.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_NhomDoiTuong_A5`](rptKB_ChiDinhCLS_NhomDoiTuong_A5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_NhomIn_A5`](rptKB_ChiDinhCLS_NhomIn_A5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ChiDinhCLS_XacNhanPhuThu`](rptKB_ChiDinhCLS_XacNhanPhuThu.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_DanhSachSMS`](rptKB_DanhSachSMS.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_GiayCV_A4`](rptKB_GiayCV_A4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_GiayCV_A4_OLD`](rptKB_GiayCV_A4_OLD.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_GiayChungNhanThuongTichBD`](rptKB_GiayChungNhanThuongTichBD.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_GiayXinRaVien`](rptKB_GiayXinRaVien.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoKhamBenh_CD_PHCN`](rptKB_HoSoKhamBenh_CD_PHCN.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoKhamBenh_VaoVien_TT32`](rptKB_HoSoKhamBenh_VaoVien_TT32.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoNgoaiTru_KB_TT32`](rptKB_HoSoNgoaiTru_KB_TT32.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoNgoaiTru_MAT_TT32`](rptKB_HoSoNgoaiTru_MAT_TT32.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoNgoaiTru_PHCN_TT32`](rptKB_HoSoNgoaiTru_PHCN_TT32.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoNgoaiTru_RHM_TT32`](rptKB_HoSoNgoaiTru_RHM_TT32.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoNgoaiTru_TMH_TT32`](rptKB_HoSoNgoaiTru_TMH_TT32.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoNgoaiTru_YHCTTr01`](rptKB_HoSoNgoaiTru_YHCTTr01.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_HoSoNgoaiTru_YHCTTr02`](rptKB_HoSoNgoaiTru_YHCTTr02.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_HoSoNgoaiTru_YHCTTr03`](rptKB_HoSoNgoaiTru_YHCTTr03.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_HoSoNgoaiTru_YHCTTr04`](rptKB_HoSoNgoaiTru_YHCTTr04.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_HoSoTomTatKhamBenh`](rptKB_HoSoTomTatKhamBenh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoTomTat_HSBA`](rptKB_HoSoTomTat_HSBA.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_HoSoTomTat_KSK_CaNhan`](rptKB_HoSoTomTat_KSK_CaNhan.md) |  | Khám sức khỏe |  |
| [`rptKB_InGiayNghiHuongBHXH_Lien01`](rptKB_InGiayNghiHuongBHXH_Lien01.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_InGiayNghiHuongBHXH_Lien02`](rptKB_InGiayNghiHuongBHXH_Lien02.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_PhieuChamSoc`](rptKB_PhieuChamSoc.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_PhieuChamSoc_YHCT`](rptKB_PhieuChamSoc_YHCT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_PhieuCongKhaiThuoc`](rptKB_PhieuCongKhaiThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptKB_PhieuCongKhai_DVKT`](rptKB_PhieuCongKhai_DVKT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_PhieuCongKhai_DVKT_Thuoc`](rptKB_PhieuCongKhai_DVKT_Thuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptKB_PhieuCongKhai_PTTT`](rptKB_PhieuCongKhai_PTTT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_PhieuDieuTri`](rptKB_PhieuDieuTri.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_PhieuDieuTri_YHCT`](rptKB_PhieuDieuTri_YHCT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptKB_PhieuHenKhamBenh`](rptKB_PhieuHenKhamBenh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_PhieuLuongGia`](rptKB_PhieuLuongGia.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_PhieuPhanUngThuoc`](rptKB_PhieuPhanUngThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptKB_PhieuTheoDoiTruyenDich`](rptKB_PhieuTheoDoiTruyenDich.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_STTCard`](rptKB_STTCard.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_STTCard_KL`](rptKB_STTCard_KL.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_STT_KB`](rptKB_STT_KB.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_STT_KB_A5`](rptKB_STT_KB_A5.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_SoKhamBenh`](rptKB_SoKhamBenh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_TKDS_TNTT`](rptKB_TKDS_TNTT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_TT29_SoKhamBenh`](rptKB_TT29_SoKhamBenh.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_TheoDoiChucNangSong`](rptKB_TheoDoiChucNangSong.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ToKhaiYTe_Covid19`](rptKB_ToKhaiYTe_Covid19.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc`](rptKB_Toathuoc.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_ToathuocBlank`](rptKB_ToathuocBlank.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc_A4`](rptKB_Toathuoc_A4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc_DichVu`](rptKB_Toathuoc_DichVu.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc_DichVu_A4_DSBacSi`](rptKB_Toathuoc_DichVu_A4_DSBacSi.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc_DongY`](rptKB_Toathuoc_DongY.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc_DungTaiCho`](rptKB_Toathuoc_DungTaiCho.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKB_Toathuoc_KhoaMat`](rptKB_Toathuoc_KhoaMat.md) |  | Dược, kho, nhà thuốc |  |
| [`rptKB_Toathuoc_MuaNgoai`](rptKB_Toathuoc_MuaNgoai.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptKSK_BC_DanhSachNhanKSK_CDThemCLS`](rptKSK_BC_DanhSachNhanKSK_CDThemCLS.md) |  | Khám sức khỏe |  |
| [`rptKSK_BC_DanhSachNhanKSK_TQ`](rptKSK_BC_DanhSachNhanKSK_TQ.md) |  | Khám sức khỏe |  |
| [`rptKSK_BC_TheoDoiCongNoKH`](rptKSK_BC_TheoDoiCongNoKH.md) |  | Khám sức khỏe |  |
| [`rptKSK_ChiDinhCLS_A5`](rptKSK_ChiDinhCLS_A5.md) |  | Khám sức khỏe |  |
| [`rptKSK_HoSoKham_01`](rptKSK_HoSoKham_01.md) |  | Khám sức khỏe |  |
| [`rptKSK_HoSoKham_02`](rptKSK_HoSoKham_02.md) |  | Khám sức khỏe |  |
| [`rptKSK_HoSoKham_03`](rptKSK_HoSoKham_03.md) |  | Khám sức khỏe |  |
| [`rptKSK_XN_KQ_General`](rptKSK_XN_KQ_General.md) |  | Khám sức khỏe |  |
| [`rptKSK_XN_KQ_General_A5`](rptKSK_XN_KQ_General_A5.md) |  | Khám sức khỏe |  |
| [`rptKSK_XN_KQ_General_Group_ServiceCategory`](rptKSK_XN_KQ_General_Group_ServiceCategory.md) |  | Khám sức khỏe |  |
| [`rptKSK_XN_KQ_General_Group_ServiceCategory_A5`](rptKSK_XN_KQ_General_Group_ServiceCategory_A5.md) |  | Khám sức khỏe |  |
| [`rptKSK_XN_KQ_Template`](rptKSK_XN_KQ_Template.md) |  | Khám sức khỏe |  |
| [`rptKetQuaDieuTri`](rptKetQuaDieuTri.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptMauBV01`](rptMauBV01.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm`](rptMauBV01Confirm.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_A4`](rptMauBV01Confirm_A4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_A4_New`](rptMauBV01Confirm_A4_New.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_A4_New_QD697_BYT`](rptMauBV01Confirm_A4_New_QD697_BYT.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_A5`](rptMauBV01Confirm_A5.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_A5_New`](rptMauBV01Confirm_A5_New.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_A5_New_QD697_BYT`](rptMauBV01Confirm_A5_New_QD697_BYT.md) |  | BHYT, giám định, XML 130 |  |
| [`rptMauBV01Confirm_ThuPhi`](rptMauBV01Confirm_ThuPhi.md) |  | BHYT, giám định, XML 130 |  |
| [`rptNhapKho`](rptNhapKho.md) |  | Dược, kho, nhà thuốc |  |
| [`rptPTTT_BCSoPTTT`](rptPTTT_BCSoPTTT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptPT_TuongTrinhA4`](rptPT_TuongTrinhA4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptPhanLoaiSST`](rptPhanLoaiSST.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptPhanTichATC`](rptPhanTichATC.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptPhauThuThuatVTTH`](rptPhauThuThuatVTTH.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptPhauThuThuatVTTH_A4`](rptPhauThuThuatVTTH_A4.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptPhieuThuGiayA4`](rptPhieuThuGiayA4.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptSSTKhoaPhong`](rptSSTKhoaPhong.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTC_PhieuSangLocTruocTiem`](rptTC_PhieuSangLocTruocTiem.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptTC_PhieuSangLocTruocTiem_Duoi_01Thang`](rptTC_PhieuSangLocTruocTiem_Duoi_01Thang.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptTD_VTTH`](rptTD_VTTH.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptTH_InvoiceA5`](rptTH_InvoiceA5.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptTH_NhaThuocHDGiayNhiet`](rptTH_NhaThuocHDGiayNhiet.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_NhaThuocHD_HoanTra_A5`](rptTH_NhaThuocHD_HoanTra_A5.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_NhaThuocHD_HoanTra_GiayNhiet`](rptTH_NhaThuocHD_HoanTra_GiayNhiet.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_NhaThuocToaThuocGiayNhiet`](rptTH_NhaThuocToaThuocGiayNhiet.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ThuocTuTruc`](rptTH_ThuocTuTruc.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ThuocTuTrucThuPhi`](rptTH_ThuocTuTrucThuPhi.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuocBanLeA4`](rptTH_ToaThuocBanLeA4.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuocBanLeHoaDonA4`](rptTH_ToaThuocBanLeHoaDonA4.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuocHDBanLeA5`](rptTH_ToaThuocHDBanLeA5.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuocHDBanLeA5_HuyPhieu`](rptTH_ToaThuocHDBanLeA5_HuyPhieu.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuocMuaNgoai`](rptTH_ToaThuocMuaNgoai.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuoc_CapPhat`](rptTH_ToaThuoc_CapPhat.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuoc_CapPhatA5`](rptTH_ToaThuoc_CapPhatA5.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuoc_CapPhat_HDSD`](rptTH_ToaThuoc_CapPhat_HDSD.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuoc_CapPhat_PhieuXuat`](rptTH_ToaThuoc_CapPhat_PhieuXuat.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToaThuoc_CapPhat_PhieuXuat_BH_DV`](rptTH_ToaThuoc_CapPhat_PhieuXuat_BH_DV.md) |  | Dược, kho, nhà thuốc |  |
| [`rptTH_ToathuocBV01`](rptTH_ToathuocBV01.md) |  | BHYT, giám định, XML 130 |  |
| [`rptTH_XuatKho_HPKP`](rptTH_XuatKho_HPKP.md) |  | Dược, kho, nhà thuốc |  |
| [`rptThongKeAABC`](rptThongKeAABC.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptThongKeMaTran`](rptThongKeMaTran.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptThongKeNBAC`](rptThongKeNBAC.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptThongKeVEN`](rptThongKeVEN.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptTiemChung`](rptTiemChung.md) |  | Tiêm chủng |  |
| [`rptTiemChungDuyetCap`](rptTiemChungDuyetCap.md) |  | Tiêm chủng |  |
| [`rptTiemChungVTTH`](rptTiemChungVTTH.md) |  | Tiêm chủng |  |
| [`rptTiemChung_PhieuChiDinh`](rptTiemChung_PhieuChiDinh.md) |  | Tiêm chủng |  |
| [`rptToaThuocBanLeA5`](rptToaThuocBanLeA5.md) |  | Dược, kho, nhà thuốc |  |
| [`rptToaThuocBanLeHoaDon`](rptToaThuocBanLeHoaDon.md) |  | Dược, kho, nhà thuốc |  |
| [`rptToaThuocBanLeHoaDonA5`](rptToaThuocBanLeHoaDonA5.md) |  | Dược, kho, nhà thuốc |  |
| [`rptToaThuocMuaNgoaiCC`](rptToaThuocMuaNgoaiCC.md) |  | Dược, kho, nhà thuốc |  |
| [`rptToaThuocMuaNgoai_A4`](rptToaThuocMuaNgoai_A4.md) |  | Dược, kho, nhà thuốc |  |
| [`rptToathuocBV01_A4`](rptToathuocBV01_A4.md) |  | BHYT, giám định, XML 130 |  |
| [`rptTongKetADR`](rptTongKetADR.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptTongKetSST`](rptTongKetSST.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rptVLTL_GiayXacNhanThucHienA5`](rptVLTL_GiayXacNhanThucHienA5.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTDienPhanA4`](rptVLTL_KTDienPhanA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTDienXungA4`](rptVLTL_KTDienXungA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTKeoCotSongA4`](rptVLTL_KTKeoCotSongA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTSieuAmDieuTriA4`](rptVLTL_KTSieuAmDieuTriA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTTuTruongA4`](rptVLTL_KTTuTruongA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTXoaBopBangMayA4`](rptVLTL_KTXoaBopBangMayA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_KTXoaBopBangTayA4`](rptVLTL_KTXoaBopBangTayA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_PTTT_TuongTrinhA4`](rptVLTL_PTTT_TuongTrinhA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_PTTT_TuongTrinhA4_DVKT`](rptVLTL_PTTT_TuongTrinhA4_DVKT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVLTL_TheoDoiThoiGianThucHienA4Rotate`](rptVLTL_TheoDoiThoiGianThucHienA4Rotate.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptVP_BangKeDoanhSo_THNgay`](rptVP_BangKeDoanhSo_THNgay.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_DanhMucGoi`](rptVP_DanhMucGoi.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_InvoiceA5`](rptVP_InvoiceA5.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PTTamUngA5`](rptVP_PTTamUngA5.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuHoanTraGiayA5`](rptVP_PhieuHoanTraGiayA5.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayA4Total`](rptVP_PhieuThuGiayA4Total.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayA4Total_NhomDV`](rptVP_PhieuThuGiayA4Total_NhomDV.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayA5`](rptVP_PhieuThuGiayA5.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayA5Total`](rptVP_PhieuThuGiayA5Total.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayA5Total_NhomDV`](rptVP_PhieuThuGiayA5Total_NhomDV.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayNhiet`](rptVP_PhieuThuGiayNhiet.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayNhietGroup`](rptVP_PhieuThuGiayNhietGroup.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayNhiet_PThu`](rptVP_PhieuThuGiayNhiet_PThu.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_PhieuThuGiayNhiet_STTKham`](rptVP_PhieuThuGiayNhiet_STTKham.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_TK_BacSiChiDinh`](rptVP_TK_BacSiChiDinh.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_TK_BacSiChiDinhTH`](rptVP_TK_BacSiChiDinhTH.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_TK_BacSiThucHien`](rptVP_TK_BacSiThucHien.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_TK_BacSiThucHienTH`](rptVP_TK_BacSiThucHienTH.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_TU_BangKeHD`](rptVP_TU_BangKeHD.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeDoanhSoBacSiChiDinhTHNhom`](rptVP_ThongKeDoanhSoBacSiChiDinhTHNhom.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeDoanhSoBacSi_ChiTietBN`](rptVP_ThongKeDoanhSoBacSi_ChiTietBN.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeDoanhSoBacSi_ChiTietDVKT`](rptVP_ThongKeDoanhSoBacSi_ChiTietDVKT.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeDoanhSoKhoaPhongTHNhom`](rptVP_ThongKeDoanhSoKhoaPhongTHNhom.md) |  | Dược, kho, nhà thuốc |  |
| [`rptVP_ThongKeDoanhThu_TheoUser`](rptVP_ThongKeDoanhThu_TheoUser.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeDoanhThu_TheoUser_ChiTiet`](rptVP_ThongKeDoanhThu_TheoUser_ChiTiet.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeGoiKham_CT`](rptVP_ThongKeGoiKham_CT.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptVP_ThongKeGoiKham_TH`](rptVP_ThongKeGoiKham_TH.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rptXN_BV01_General`](rptXN_BV01_General.md) |  | BHYT, giám định, XML 130 |  |
| [`rptXN_BV01_KQTemplate`](rptXN_BV01_KQTemplate.md) |  | BHYT, giám định, XML 130 |  |
| [`rptXN_DanhSachGuiMauXN`](rptXN_DanhSachGuiMauXN.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_General`](rptXN_General.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_General_A5`](rptXN_General_A5.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_General_Chart_HH`](rptXN_General_Chart_HH.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_General_Group_ServiceCategory`](rptXN_General_Group_ServiceCategory.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_General_Group_ServiceCategory_A5`](rptXN_General_Group_ServiceCategory_A5.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_General_KQTienSu`](rptXN_General_KQTienSu.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_HenTraKQ`](rptXN_HenTraKQ.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_HenTraKQA5`](rptXN_HenTraKQA5.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_InNhan`](rptXN_InNhan.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_KQTemplate_Codid19`](rptXN_KQTemplate_Codid19.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_SoXetNghiem`](rptXN_SoXetNghiem.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXN_VTTH`](rptXN_VTTH.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptXuatKho`](rptXuatKho.md) |  | Dược, kho, nhà thuốc |  |
| [`rptXuatKhoTraNCC`](rptXuatKhoTraNCC.md) |  | Dược, kho, nhà thuốc |  |
| [`rptYHCT_GiayXacNhanThucHienA5`](rptYHCT_GiayXacNhanThucHienA5.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptYHCT_PTTT_TuongTrinhA4`](rptYHCT_PTTT_TuongTrinhA4.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptYHCT_PTTT_TuongTrinhA4_DVKT`](rptYHCT_PTTT_TuongTrinhA4_DVKT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptYHCT_PhieuXacNhanThucHien_Mau_PHCN`](rptYHCT_PhieuXacNhanThucHien_Mau_PHCN.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptYHCT_PhieuXacNhanThucHien_Mau_YHCT`](rptYHCT_PhieuXacNhanThucHien_Mau_YHCT.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rptYHCT_TheoDoiThoiGianThucHienA4Rotate`](rptYHCT_TheoDoiThoiGianThucHienA4Rotate.md) |  | PTTT, VLTL/PHCN, YHCT, RHM |  |
| [`rpt_BM03_YTTN_HDKCB`](rpt_BM03_YTTN_HDKCB.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM04_YTTN_TNTT`](rpt_BM04_YTTN_TNTT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM05_YTTN_SKSS`](rpt_BM05_YTTN_SKSS.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM19`](rpt_BM19.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM19_FileXML`](rpt_BM19_FileXML.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM20`](rpt_BM20.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM20_3360`](rpt_BM20_3360.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM20_CongGD`](rpt_BM20_CongGD.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM20_FileXML`](rpt_BM20_FileXML.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM20_NoneGroup_KCBBD`](rpt_BM20_NoneGroup_KCBBD.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM21`](rpt_BM21.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM21_3360`](rpt_BM21_3360.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM21_CV285_2019`](rpt_BM21_CV285_2019.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM21_CV285_NoneGroup_KCBBD`](rpt_BM21_CV285_NoneGroup_KCBBD.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM21_FileXML`](rpt_BM21_FileXML.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM21_FileXML_CV285_2019`](rpt_BM21_FileXML_CV285_2019.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM6_YTTN_DBTN`](rpt_BM6_YTTN_DBTN.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM79aHD_CT`](rpt_BM79aHD_CT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM79aHD_CT_RutGon`](rpt_BM79aHD_CT_RutGon.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM79aHD_TH`](rpt_BM79aHD_TH.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM79aHD_TH_TT102_2018`](rpt_BM79aHD_TH_TT102_2018.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM79aHD_TH_TT102_2018_CT`](rpt_BM79aHD_TH_TT102_2018_CT.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM79a_FileXML`](rpt_BM79a_FileXML.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BM80a`](rpt_BM80a.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_BMTE`](rpt_BMTE.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_KB_BangKeToaThuocBacSi`](rpt_KB_BangKeToaThuocBacSi.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_KB_BangKeToaThuocBacSiCT`](rpt_KB_BangKeToaThuocBacSiCT.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_KB_PhaThai`](rpt_KB_PhaThai.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_KB_SoDe`](rpt_KB_SoDe.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_KB_SoKhamThai`](rpt_KB_SoKhamThai.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_NhapXuatTonTH`](rpt_NhapXuatTonTH.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_THTC`](rpt_THTC.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`rpt_Thuoc_BBKiemKeHoaChat`](rpt_Thuoc_BBKiemKeHoaChat.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BBKiemKeThuoc`](rpt_Thuoc_BBKiemKeThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BBKiemKeVTYTTH`](rpt_Thuoc_BBKiemKeVTYTTH.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BBThanhLy`](rpt_Thuoc_BBThanhLy.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BBXacNhanMHV`](rpt_Thuoc_BBXacNhanMHV.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BCLaiSuat`](rpt_Thuoc_BCLaiSuat.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BCSuDungHoaChat`](rpt_Thuoc_BCSuDungHoaChat.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BCSuDungThuoc`](rpt_Thuoc_BCSuDungThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_BCSuDungVTYTTH`](rpt_Thuoc_BCSuDungVTYTTH.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_DuTruThuoc`](rpt_Thuoc_DuTruThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_PhieuLinhHoaChat`](rpt_Thuoc_PhieuLinhHoaChat.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_PhieuLinhThuoc`](rpt_Thuoc_PhieuLinhThuoc.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_PhieuLinhVTYTTH`](rpt_Thuoc_PhieuLinhVTYTTH.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_PhieuTraTHCVTYT`](rpt_Thuoc_PhieuTraTHCVTYT.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_Thuoc_TheKho`](rpt_Thuoc_TheKho.md) |  | Dược, kho, nhà thuốc |  |
| [`rpt_TiemVaccin`](rpt_TiemVaccin.md) |  | Tiêm chủng |  |
| [`rpt_VP_BacSiChiDinh`](rpt_VP_BacSiChiDinh.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_BangKeHD`](rpt_VP_BangKeHD.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_DiscountForIntro`](rpt_VP_DiscountForIntro.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_Invoice`](rpt_VP_Invoice.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_InvoiceGeneral`](rpt_VP_InvoiceGeneral.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_TKeDoanhThuCT`](rpt_VP_TKeDoanhThuCT.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_TKeDoanhThuTH`](rpt_VP_TKeDoanhThuTH.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_ThongKeDoanhThuNgay`](rpt_VP_ThongKeDoanhThuNgay.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_VP_ThongKeDoanhThuNgayDetail`](rpt_VP_ThongKeDoanhThuNgayDetail.md) |  | Viện phí, thu ngân, ưu đãi, hóa đơn |  |
| [`rpt_XN_KQTemplate`](rpt_XN_KQTemplate.md) |  | Xét nghiệm (dùng chung cho B) |  |
| [`rptxn_bc_danhsach_bn_guimau`](rptxn_bc_danhsach_bn_guimau.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`view_ChartCDHA_01`](view_ChartCDHA_01.md) |  | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) |  |
| [`view_DauSinhTon`](view_DauSinhTon.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`view_KB_ListPatientReceiveDetail`](view_KB_ListPatientReceiveDetail.md) |  | Báo cáo (theo phân hệ nguồn) |  |
| [`view_KB_ListPatientReceiveDetailGroup`](view_KB_ListPatientReceiveDetailGroup.md) |  | Báo cáo (theo phân hệ nguồn) |  |