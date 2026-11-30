# Cây menu WinSoft e.Medical (trích từ mã nguồn)

> Nguồn: `frmStartupMedical_CongTy` (ribbon chính). Mỗi mục: đường dẫn menu tiếng Việt → form được mở → tiêu đề tab. Thứ tự đúng như trên ribbon. Dùng làm **chuẩn bố cục menu** cho HIS mới (lớp 5 parity).

**319 mục menu**, 14 trang ribbon.


## Tiếp nhận

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| Tiếp nhận - Nhận bệnh | Nhận bệnh | [`frmHis_TiepDonBHYT_New_130_02Cap`](winsoft-forms/frmHis_TiepDonBHYT_New_130_02Cap.md) | His \| Tiếp đón |
| Tiếp nhận - Nhận bệnh | Thống kê ca tiếp nhận KCB | — |  |
| Tiếp nhận - Nhận bệnh | Hẹn Khám Bệnh | — |  |
| Tiếp nhận - Nhận bệnh › Hẹn Khám Bệnh | Quản Lý Lịch Hẹn | [`frmApp_LichHenKB`](winsoft-forms/frmApp_LichHenKB.md) | His \| Quản lý lịch hẹn |

## Khám Bệnh

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| Khám bệnh - Nghiệp vụ | Kh.Bệnh - P.Khám | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmHis_ManHinhSTT_LCD2DaySo`](winsoft-forms/frmHis_ManHinhSTT_LCD2DaySo.md), [`frmHoSoNgoaiTru_KB`](winsoft-forms/frmHoSoNgoaiTru_KB.md), [`frmHoSoNgoaiTru_MAT`](winsoft-forms/frmHoSoNgoaiTru_MAT.md), [`frmHoSoNgoaiTru_PhieuKham`](winsoft-forms/frmHoSoNgoaiTru_PhieuKham.md), [`frmHoSoNgoaiTru_RHM`](winsoft-forms/frmHoSoNgoaiTru_RHM.md), [`frmHoSoNgoaiTru_TMH`](winsoft-forms/frmHoSoNgoaiTru_TMH.md), [`frmHoSoNgoaiTru_YHCT`](winsoft-forms/frmHoSoNgoaiTru_YHCT.md) |  |
| Khám bệnh - Nghiệp vụ | Lưu Bệnh (Cấp cứu) | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmKB_PhongLuu`](winsoft-forms/frmKB_PhongLuu.md) | His \| Phòng Cấp Cứu |
| Khám bệnh - Nghiệp vụ | Truyền Dịch | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmKB_ThucHienTruyenDich`](winsoft-forms/frmKB_ThucHienTruyenDich.md) | KB \| Truyền Dịch |
| Khám bệnh - Nghiệp vụ | Hồ Sơ Bệnh Án Ngoại Trú | [`frmKB_InDanhSachHoSoNgoaiTru`](winsoft-forms/frmKB_InDanhSachHoSoNgoaiTru.md) | His \| Hồ sơ ngoại trú |
| Khám bệnh - Nghiệp vụ | Xuất thuốc tủ Trực && Vật Tư | [`frmKB_XuatThuocTuTruc_BN`](winsoft-forms/frmKB_XuatThuocTuTruc_BN.md) | His \| Xuất Tủ Trực && Vật Tư BN |
| Khám bệnh - Nghiệp vụ | Nhập Tiền Sử Bệnh - DHST KSK | [`frmKSK_DanhSachKSK_TienSuBenh`](winsoft-forms/frmKSK_DanhSachKSK_TienSuBenh.md) | KSK \| Nhập Tiền Sử Bệnh - DHST |
| Khám bệnh - Danh mục | Danh mục | — |  |
| Khám bệnh - Danh mục › Danh mục | Chẩn đoán bệnh chính ICD-10 | [`frmHis_ChanDoan`](winsoft-forms/frmHis_ChanDoan.md) | Chẩn đoán ICD-10 |
| Khám bệnh - Danh mục › Danh mục | Triệu chứng bệnh | [`frmHis_TrieuChung`](winsoft-forms/frmHis_TrieuChung.md) | Triệu chứng bệnh |
| Khám bệnh - Danh mục › Danh mục | Lời dặn | [`frmHis_LoiDan`](winsoft-forms/frmHis_LoiDan.md) | His \| Lời dặn |

## Viện phí

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| VP - Phiếu thu | Phiếu thu tiền | [`frmVP_ChonQuyenSo`](winsoft-forms/frmVP_ChonQuyenSo.md), [`frmVP_PhieuThuTien`](winsoft-forms/frmVP_PhieuThuTien.md) | VP \| Phiếu Thu Tiền |
| VP - Phiếu thu | Phiếu thu tạm ứng | [`frmVP_ChonQuyenSo`](winsoft-forms/frmVP_ChonQuyenSo.md), [`frmVP_PhieuThuTienTamUng`](winsoft-forms/frmVP_PhieuThuTienTamUng.md) | VP \| Thu tạm ứng |
| VP - Phiếu thu | Xuất HĐĐT | — |  |
| VP - Phiếu thu | Nhận trả thẻ BHYT | [`frmHis_GetSetCardBHYT`](winsoft-forms/frmHis_GetSetCardBHYT.md) | VP \| Nhận trả thẻ BHYT |
| VP - Danh mục | Danh mục | — |  |
| VP - Danh mục › Danh mục | Nhóm viện phí hệ thống | [`frmVP_DMNhomHeThong`](winsoft-forms/frmVP_DMNhomHeThong.md) | VP \| Nhóm Dịch Vụ Hệ Thống |
| VP - Danh mục › Danh mục | Khai báo nhóm chuyên khoa BYT | [`frmVP_DMNhomCK_BYT`](winsoft-forms/frmVP_DMNhomCK_BYT.md) | VP \| Nhóm chuyên khoa BYT |
| VP - Danh mục › Danh mục | Khai báo nhóm viện phí (PK) | [`frmVP_DMNhom`](winsoft-forms/frmVP_DMNhom.md) | VP \| Nhóm Dịch Vụ |
| VP - Danh mục › Danh mục | Khai báo loại viện phí | [`frmVP_DMLoai`](winsoft-forms/frmVP_DMLoai.md) | VP \| Loại Viện Phí |
| VP - Danh mục › Danh mục | Khai báo nhóm in | [`frmHis_DMNhomIn_Thuoc_VienPhi`](winsoft-forms/frmHis_DMNhomIn_Thuoc_VienPhi.md) | VP \| Khai báo nhóm in DVKT |
| VP - Danh mục › Danh mục | Khai báo dịch vụ kỹ thuật | [`frmVP_DMDichVu`](winsoft-forms/frmVP_DMDichVu.md) | VP \| Khai Báo Dịch Vụ Kỹ Thuật |
| VP - Danh mục › Danh mục | Khai báo giá dịch vụ kỹ thuật | [`frmVP_DMGia`](winsoft-forms/frmVP_DMGia.md) | VP \| Khai báo giá viện phí |
| VP - Danh mục › Danh mục | Khai báo gói dịch vụ kỹ thuật | [`frmVP_DMGoi`](winsoft-forms/frmVP_DMGoi.md) | VP \| Khai Báo Gói Dịch Vụ |
| VP - Danh mục › Danh mục | Đơn vị tính | [`frmHis_DonViTinh`](winsoft-forms/frmHis_DonViTinh.md) | VP \| Đơn vị tính |
| VP - Danh mục › Danh mục | Khai báo quyển sổ | [`frmVP_QuyenSo`](winsoft-forms/frmVP_QuyenSo.md) | VP \| Khai báo quyển sổ |
| VP - Danh mục › Danh mục | Khai báo giới hạn thời gian chỉ định DVKT | [`frmVP_GioiHanThoiGianChiDinh`](winsoft-forms/frmVP_GioiHanThoiGianChiDinh.md) | VP \| Khai báo giới hạn thời gian chỉ định DVKT |
| VP - Danh mục › Danh mục | Khai báo DVKT không cho phép chỉ định đồng thời | [`frmVP_GioiHanChiDinhCungDV`](winsoft-forms/frmVP_GioiHanChiDinhCungDV.md) | VP \| Khai báo giới hạn cấm chỉ định đồng thời |
| VP - Danh mục › Danh mục | Khai báo dịch vụ cảnh báo viết ghi chú trong chỉ định | [`frmVP_KhaiBaoGhiChuDVKT`](winsoft-forms/frmVP_KhaiBaoGhiChuDVKT.md) | VP \| Khai báo cảnh báo ghi chú chỉ định |
| VP - Danh mục › Danh mục | Khai báo DVKT bắt buộc có kết quả khi KQ điều trị Tử Vong | [`frmVP_KhaiBaoDVKTBatBuocKetQua`](winsoft-forms/frmVP_KhaiBaoDVKTBatBuocKetQua.md) | VP \| Khai báo DVKT bắt buộc có KQ khi HSBA Tử Vong |
| VP - Danh mục › Danh mục | Map danh mục DVKT với máy thực hiện cận lâm sàng | [`frmVP_MapDanhMucMayCLS`](winsoft-forms/frmVP_MapDanhMucMayCLS.md) | VP \| Khai báo máy thực hiện CLS |
| VP - Danh mục › Danh mục | Khai báo DVKT thực hiện phẫu thuật xuất XML5 | [`frmVP_KhaiBaoDVKT_PTTTXM5`](winsoft-forms/frmVP_KhaiBaoDVKT_PTTTXM5.md) | VP \| Khai báo DVKT PTTT xuất XML5 |
| VP - Danh mục › Danh mục | Khai báo thời gian thực hiện DVKT (PHCN, YHCT, CLS) | [`frmVP_KhaiBao_ThoiGianThucHienDVKT`](winsoft-forms/frmVP_KhaiBao_ThoiGianThucHienDVKT.md) | VP \| Khai báo thời gian thực hiện DVKT (YHCT, VLTL, CLS) |
| VP - Danh mục › Danh mục | Khai báo mã chỉ số CLS theo QĐ 7603/QĐ-BYT | [`frmVP_KhaiBao_MaChiSo_CLS`](winsoft-forms/frmVP_KhaiBao_MaChiSo_CLS.md) | VP \| Khai báo mã chỉ số CLS |

## PT- TT

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| PTTT  - Thực hiện | T.Thuật - P.Thuật | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPTTT_ThucHien`](winsoft-forms/frmPTTT_ThucHien.md) | T.Thuật - P.Thuật |
| PTTT - Danh mục | Danh mục | — |  |
| PTTT - Danh mục › Danh mục | Khai báo tường trình PT-TT | [`frmPTTT_MauTuongTrinhPTTT`](winsoft-forms/frmPTTT_MauTuongTrinhPTTT.md) | PT- TT \| Khai Báo Mẫu Tường Trình |
| PTTT - Danh mục › Danh mục | Khai báo Ekip PT-TT | [`frmPTTT_EkipPTTT`](winsoft-forms/frmPTTT_EkipPTTT.md) |  EKip PT-TT |

## Cận lâm sàng

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| CDHA - Thực hiện | Siêu âm | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_SieuAmGeneral`](winsoft-forms/frmPacs_SieuAmGeneral.md) |  |
| CDHA - Thực hiện | Nội soi | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_NoiSoiGeneral`](winsoft-forms/frmPacs_NoiSoiGeneral.md) |  |
| CDHA - Thực hiện | X-Quang | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_XQuang`](winsoft-forms/frmPacs_XQuang.md) | CĐHA \| X-Quang |
| CDHA - Thực hiện | CT Scanner | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_CTScanner`](winsoft-forms/frmPacs_CTScanner.md) | CĐHA \| CTScanner |
| CDHA - Thực hiện | MRI | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_MRI`](winsoft-forms/frmPacs_MRI.md) | CĐHA \| MRI |
| CDHA - Thực hiện | Điện Tim - TDCN | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_DienTim_TDCN`](winsoft-forms/frmPacs_DienTim_TDCN.md) | CĐHA \| Điện Tim |
| CDHA - Thực hiện | Đo mật độ xương | [`frmChonPhong_MayThucHien`](winsoft-forms/frmChonPhong_MayThucHien.md), [`frmPacs_DoMatDoXuong`](winsoft-forms/frmPacs_DoMatDoXuong.md) | CĐHA \| Đo mật độ xương |
| CDHA - Danh mục | Danh mục | — |  |
| CDHA - Danh mục › Danh mục | Mẫu mô tả kết quả | [`frmHis_MauMoTa`](winsoft-forms/frmHis_MauMoTa.md) | CLS \| Khai Báo Mẫu Mô Tả CĐHA |
| CDHA - Danh mục › Danh mục | Khai báo số lượng film chụp X-Quang | [`frmPacs_KhaiBaoSoLuongFilm`](winsoft-forms/frmPacs_KhaiBaoSoLuongFilm.md) | Khai báo số lượng film X-Quang |
| CDHA - Danh mục › Danh mục | Xuất VTTH | [`frmChonKho_Phong`](winsoft-forms/frmChonKho_Phong.md), [`frmLab_DS_XuatVTTH_TuTruc`](winsoft-forms/frmLab_DS_XuatVTTH_TuTruc.md) | CLS \| Xuất vật tư tiêu hao |

## Xét nghiệm

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| XN - Kết quả xét nghiệm | Lấy mẫu xét nghiệm | — |  |
| XN - Kết quả xét nghiệm | Trả kết quả xét nghiệm | — |  |
| XN - Kết quả xét nghiệm | Lấy mẫu - Trả kết quả XN | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmLab_LayMau_KetQua_New`](winsoft-forms/frmLab_LayMau_KetQua_New.md) | XN \| Lấy mẫu - Trả Kết Quả |
| XN - Kết quả xét nghiệm | Lập danh sách gửi mẫu xét nghiệm | [`frmLab_DSBenhNhanGuiMau`](winsoft-forms/frmLab_DSBenhNhanGuiMau.md) | XN \| DS Gửi mẫu xét nghiệm |
| XN - Kết quả xét nghiệm | Danh sách lấy mẫu - kết quả | [`frmLab_DanhSachLayMau_KQ`](winsoft-forms/frmLab_DanhSachLayMau_KQ.md) | XN \| Danh sách lấy mẫu - KQ |
| XN - Kết quả xét nghiệm | Xuất VTTH xét nghiệm | [`frmChonKho_Phong`](winsoft-forms/frmChonKho_Phong.md), [`frmLab_DS_XuatVTTH_TuTruc`](winsoft-forms/frmLab_DS_XuatVTTH_TuTruc.md) | XN \| Xuất vật tư tiêu hao |
| XN - Danh mục | Danh mục | — |  |
| XN - Danh mục › Danh mục | Khai báo kết quả xét nghiệm | [`frmLab_MauKQXN`](winsoft-forms/frmLab_MauKQXN.md) | XN \| Khai báo mô tả KQ XN |
| XN - Danh mục › Danh mục | Khai báo thông số xét nghiệm | [`frmLab_ThongSoXN`](winsoft-forms/frmLab_ThongSoXN.md) | XN \| Khai Báo Thông Số |
| XN - Danh mục › Danh mục | Khai báo đơn vị đo thông số | [`frmLab_DMDonViDo`](winsoft-forms/frmLab_DMDonViDo.md) | XN \| Khai Báo Đơn Vị Đo |
| XN - Danh mục › Danh mục | Khai báo hình thức mô tả xét nghiệm | [`frmLab_LoaiTraKetQuaXN`](winsoft-forms/frmLab_LoaiTraKetQuaXN.md) | XN \| Khai báo hình thức trả KQ XN |
| XN - Danh mục › Danh mục | DM - Nhóm Xét Nghiệm | — |  |
| XN - Danh mục › Danh mục | DM - Loại Xét Nghiệm | — |  |
| XN - Danh mục › Danh mục | Khai báo bộ thông số XN theo dịch vụ | [`frmLab_BoXetNghiem`](winsoft-forms/frmLab_BoXetNghiem.md) | XN \| Khai Báo Bộ Xét Nghiệm & DVKT |
| XN - Danh mục › Danh mục | Định mức hóa chất thực hiện DVKT | [`frmDuoc_DinhMucHoaChatXN`](winsoft-forms/frmDuoc_DinhMucHoaChatXN.md) | XN \| Định mức hóa chất theo DVKT |
| XN - Danh mục › Danh mục | Mẫu KQ đính kèm/ Tên ống mẫu theo loại XN | [`frmLabPatternAttach`](winsoft-forms/frmLabPatternAttach.md) | XN \| Khai báo Mẫu KQ XN đính kèm |
| XN - Danh mục › Danh mục | Khai báo ống đựng mẫu XN | [`frmLab_DMOngChuaMau`](winsoft-forms/frmLab_DMOngChuaMau.md) | XN \| Khai báo ống xét nghiệm mẫu |
| XN - Danh mục › Danh mục | Khai báo ống đựng mẫu theo dịch vụ xét nghiệm | [`frmLab_MapDichVu_OngMau`](winsoft-forms/frmLab_MapDichVu_OngMau.md) | XN-Map Ống XN Theo Dịch Vụ |
| XN - Danh mục › Danh mục | DM dùng chung Xét Nghiệm - QĐ_6061 | — |  |
| XN - Danh mục › Danh mục | DM nhóm xét nghiệm - QĐ_6061 | — |  |
| XN - Danh mục | Báo cáo XN | — |  |
| XN - Danh mục › Báo cáo XN | Thống kê doanh thu xét nhiệm | [`frmXN_BC_ThongKeDoanhThu`](winsoft-forms/frmXN_BC_ThongKeDoanhThu.md) | XN \| Thống kê doanh thu |
| XN - Danh mục › Báo cáo XN | Thống kê gửi mẫu xét nghiệm | [`frmRpt_DSGuiMauXN`](winsoft-forms/frmRpt_DSGuiMauXN.md) | XN \| Thống kê gửi mẫu xét nghiệm |

## Tiêm Chủng

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| Tiêm chủng - Thực hiện | Tiêm chủng | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmTiemChung_ThucHien`](winsoft-forms/frmTiemChung_ThucHien.md) | TC \| Tiêm Chủng |
| Tiêm chủng - Thực hiện | Khai báo lịch tiêm chủng | [`frmImmMenuTimes`](winsoft-forms/frmImmMenuTimes.md) | TC \| Lịch tiêm chủng |
| Tiêm chủng - Thực hiện | Báo cáo tiêm Vaccin | [`frm_THTC`](winsoft-forms/frm_THTC.md) | TC \| Báo Cáo Tiêm Chủng! |

## YHCT - VLTL

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| VLTL - Y học cổ truyền | Châm Cứu YHCT | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmYHCT_ThucHien`](winsoft-forms/frmYHCT_ThucHien.md) | YHCT \| Châm Cứu |
| VLTL - Y học cổ truyền | Tập Vật Lý Trị Liệu | [`frmChonphongkham`](winsoft-forms/frmChonphongkham.md), [`frmVLTL_ThucHien`](winsoft-forms/frmVLTL_ThucHien.md) | VLTL \| Thực Hiện |
| VLTL - Danh mục | Danh mục | — |  |
| VLTL - Danh mục › Danh mục | VLTL - Vùng điều trị - Vị Trí | [`frmVLTL_VungDieuTri_ViTri`](winsoft-forms/frmVLTL_VungDieuTri_ViTri.md) | Vùng Điều Trị - Vị Trí |
| VLTL - Danh mục › Danh mục | VLTL - Vùng điều trị - Bên | [`frmVLTL_VungDieuTri_Ben`](winsoft-forms/frmVLTL_VungDieuTri_Ben.md) | Vùng Điều Trị - Bên |
| VLTL - Danh mục › Danh mục | VLTL - Danh mục đơn vị đo | [`frmVLTL_DMCuongDo`](winsoft-forms/frmVLTL_DMCuongDo.md) | VLTL - DM Đơn Vị Đo |
| VLTL - Danh mục › Danh mục | VLTL - DM Thông Số Kỹ Thuật | [`frmVLTL_MapThongSoKT`](winsoft-forms/frmVLTL_MapThongSoKT.md) | VLTL - Khai báo thông số kỹ thuật |
| VLTL - Danh mục › Danh mục | YHCT - Danh mục vùng cơ thể | [`frmYHCT_DM_VungCoThe`](winsoft-forms/frmYHCT_DM_VungCoThe.md) | YHCT - Danh mục vùng cơ thể |
| VLTL - Danh mục › Danh mục | YHCT - Danh mục huyệt cơ thể | [`frmYHCT_DMHuyetCoThe`](winsoft-forms/frmYHCT_DMHuyetCoThe.md) | YHCT - Danh mục huyệt cơ thể |
| VLTL - Danh mục › Danh mục | YHCT - Map DVKT && phát đồ huyệt | [`frmYHCT_MapDVKT_PhacDoHuyet`](winsoft-forms/frmYHCT_MapDVKT_PhacDoHuyet.md) | YHCT - Map DVKT & Phác đồ huyệt |
| VLTL - Danh mục › Danh mục | Khai báo mẫu theo dõi DB tập | [`frmPTTT_MauTuongTrinhPTTT`](winsoft-forms/frmPTTT_MauTuongTrinhPTTT.md) | VLTL-YHCT \| Khai báo mẫu theo dõi DB tập |

## Khám sức khỏe

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| KSK - Thự hiện | Khai báo hợp đồng - Gói Khám | [`frmKSK_HopDong`](winsoft-forms/frmKSK_HopDong.md) | KSK - Tạo hợp đồng, gói khám |
| KSK - Thự hiện | Lấy mẫu xét nghiệm KSK | [`frmKSK_Lab_LayMau`](winsoft-forms/frmKSK_Lab_LayMau.md) | KSK \| Lấy mẫu xét nghiệm |
| KSK - Thự hiện | Trả KQ xét nghiệm KSK | [`frmKSK_Lab_KetQuaNew_Result`](winsoft-forms/frmKSK_Lab_KetQuaNew_Result.md) | KSK \| Trả kết quả xét nghiệm |
| KSK - Thự hiện | In trả kết quả HS KSK | [`frmKSK_InHoSoTraKetQua`](winsoft-forms/frmKSK_InHoSoTraKetQua.md) | KSK \| In hồ sơ trả kết quả KSK |
| KSK - Thự hiện | Danh mục | — |  |
| KSK - Thự hiện › Danh mục | Khai báo chức vụ nhân viên KSK | [`frmKSK_ChucVu`](winsoft-forms/frmKSK_ChucVu.md) | KSK - Khai báo chức vụ nhân viên |
| KSK - Thự hiện › Danh mục | Khai báo phòng ban Cty KSK | [`frmKSK_DMPhongNhanVienCongTy`](winsoft-forms/frmKSK_DMPhongNhanVienCongTy.md) | KSK - Khai báo phòng ban công ty |
| KSK - Thự hiện › Danh mục | Danh sách gói khám KSK | [`frmKSK_DMGoiKSK`](winsoft-forms/frmKSK_DMGoiKSK.md) | KSK \| Khai báo gói khám SK |
| KSK - Thự hiện | Đồng bộ DM HIS | [`frmKSK_DongBoHIS`](winsoft-forms/frmKSK_DongBoHIS.md) |  |
| KSK - Thự hiện | Báo cáo KSK | — |  |
| KSK - Thự hiện › Báo cáo KSK | KSK - Bảng kê chi phí phát sinh chi tiết CLS | [`frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay`](winsoft-forms/frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay.md) | KSK - Bảng kê chi phí phát sinh chi tiết CLS |
| KSK - Thự hiện › Báo cáo KSK | KSK - DS nhân viên chỉ định thêm CLS | [`frmKSK_BC_DSNVChiDinhCLSThem`](winsoft-forms/frmKSK_BC_DSNVChiDinhCLSThem.md) | KSK-BC DS Nhân viên chỉ định thêm CLS |
| KSK - Thự hiện › Báo cáo KSK | KSK - DS Nhân viên KSK tổng quát | [`frmKSK_BC_DanhSachKSKTQ`](winsoft-forms/frmKSK_BC_DanhSachKSKTQ.md) | KSK \| BC DS Nhân viên KSK tổng quát |
| KSK - Thự hiện › Báo cáo KSK | KSK - DS Nhân viên chưa duyệt HS khám bệnh | [`frmKSK_BC_DSNhanVienChuaDuyetHSKham`](winsoft-forms/frmKSK_BC_DSNhanVienChuaDuyetHSKham.md) | KSK \| DS Nhân viên chưa duyệt HS Khám |
| KSK - Thự hiện › Báo cáo KSK | KSK - Theo dõi công nợ KH | [`frmKSK_BC_TheoDoiCongNoKH`](winsoft-forms/frmKSK_BC_TheoDoiCongNoKH.md) | KSK \| BC Theo dõi công nợ KH |
| KSK - Thự hiện › Báo cáo KSK | KSK - Sổ trả kết quả xét nghiệm | [`frmKSK_BC_SoXetNghiem`](winsoft-forms/frmKSK_BC_SoXetNghiem.md) | KSK \| BC Sổ Xét Nghiệm KSK |

## Dược

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| Dược nhà thuốc | Nhà Thuốc | — |  |
| Dược nhà thuốc › Nhà Thuốc | Kê toa bán lẻ | [`frmChonKho_Multi`](winsoft-forms/frmChonKho_Multi.md), [`frmDuoc_XuatBanLe_KeToa`](winsoft-forms/frmDuoc_XuatBanLe_KeToa.md), [`frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu`](winsoft-forms/frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu.md), [`frmVP_ChonQuyenSo`](winsoft-forms/frmVP_ChonQuyenSo.md) | NT \| Kê toa đông y |
| Dược nhà thuốc › Nhà Thuốc | In phiếu thu nhà thuốc | [`frmChonKho`](winsoft-forms/frmChonKho.md), [`frmDuoc_XuatBanLe_PhieuThu`](winsoft-forms/frmDuoc_XuatBanLe_PhieuThu.md), [`frmVP_ChonQuyenSo`](winsoft-forms/frmVP_ChonQuyenSo.md) | NT \| Xuất kho & In phiếu thu |
| Dược nhà thuốc › Nhà Thuốc | Kê toa bán lẻ && Xuất phiếu thu | [`frmChonKho_Multi`](winsoft-forms/frmChonKho_Multi.md), [`frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu`](winsoft-forms/frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu.md), [`frmDuoc_XuatBanLe_KeToa_PhieuThu`](winsoft-forms/frmDuoc_XuatBanLe_KeToa_PhieuThu.md), [`frmVP_ChonQuyenSo`](winsoft-forms/frmVP_ChonQuyenSo.md) | NT \| Kê toa đông y |
| Dược nhà thuốc › Nhà Thuốc | Nhận hoàn trả toa bán lẻ nhà thuốc | [`frmDuoc_XuatBanLe_HoanTraThuoc`](winsoft-forms/frmDuoc_XuatBanLe_HoanTraThuoc.md) | NT \| Nhận Hoàn Trả Toa Nhà Thuốc |
| Dược nhà thuốc | Duyệt - Cấp phát thuốc | — |  |
| Dược nhà thuốc › Duyệt - Cấp phát thuốc | Duyệt toa cấp BHYT | [`frmChonKho`](winsoft-forms/frmChonKho.md), [`frmDuyetToaThuocBHYT`](winsoft-forms/frmDuyetToaThuocBHYT.md) | Dược \| Duyệt toa BHYT |
| Dược nhà thuốc › Duyệt - Cấp phát thuốc | Duyệt toa thuốc BHYT - DV | [`frmChonKho_Multi`](winsoft-forms/frmChonKho_Multi.md), [`frmDuyetToa_BHYT_DV_MultiKho`](winsoft-forms/frmDuyetToa_BHYT_DV_MultiKho.md) | Dược \| Duyệt toa BHYT - DV |
| Dược nhà thuốc › Duyệt - Cấp phát thuốc | Duyệt toa thuốc BHYT - DV - Đông Y | [`frmChonKho_Multi`](winsoft-forms/frmChonKho_Multi.md), [`frmDuyetToa_BHYT_DV_DongY_MultiKho`](winsoft-forms/frmDuyetToa_BHYT_DV_DongY_MultiKho.md) | Dược \| Duyệt toa Tây - Đông Y |
| Dược nhà thuốc › Duyệt - Cấp phát thuốc | Danh sách toa thuốc đã duyệt | [`frmDuoc_DanhSachDuyetThuoc`](winsoft-forms/frmDuoc_DanhSachDuyetThuoc.md) | Dược \| Danh sách toa thuốc đã duyệt |
| Dược nhà thuốc › Duyệt - Cấp phát thuốc | Đánh dấu đơn thuốc phát | [`frmChonKho`](winsoft-forms/frmChonKho.md), [`frmDuoc_CapPhatToa`](winsoft-forms/frmDuoc_CapPhatToa.md), [`frmDuoc_CapPhatToaDongY`](winsoft-forms/frmDuoc_CapPhatToaDongY.md), [`frmDuoc_CapPhatToa_TayY_DongY`](winsoft-forms/frmDuoc_CapPhatToa_TayY_DongY.md) | Dược \| Cấp Phát Toa Thuốc |
| Dược nhà thuốc | ADR/ Sai sót thuốc | — |  |
| Dược nhà thuốc › ADR/ Sai sót thuốc | ADR | [`frmPhanTichADR`](winsoft-forms/frmPhanTichADR.md) | Dược \| ADR |
| Dược nhà thuốc › ADR/ Sai sót thuốc | Sai sót thuốc | [`frmPhanTichSST`](winsoft-forms/frmPhanTichSST.md) | Dược \| Sai sót thuốc |
| Dược nhà thuốc | P.Tích VEN/ABC | — |  |
| Dược nhà thuốc › P.Tích VEN/ABC | Phân Tích ABC/VEN | [`frmCacPhanTichLienQuanABC`](winsoft-forms/frmCacPhanTichLienQuanABC.md) |  Phân tích ABC |
| Dược nhà thuốc › P.Tích VEN/ABC | Phân tích chỉ số | [`frmPhanTichChiSoGeneral`](winsoft-forms/frmPhanTichChiSoGeneral.md) |  Phân tích chỉ số |
| Dược nhà thuốc | Quản lý kho | — |  |
| Dược nhà thuốc › Quản lý kho | Nhập kho | [`frmDuoc_NhapKho`](winsoft-forms/frmDuoc_NhapKho.md) | Dược \| Nhập Kho |
| Dược nhà thuốc › Quản lý kho | Chuyển kho | [`frmDuoc_XuatChuyenKho`](winsoft-forms/frmDuoc_XuatChuyenKho.md) | Dược \| Xuất chuyển kho |
| Dược nhà thuốc › Quản lý kho | Hoàn trả kho | [`frmDuoc_HoanTraKhoChan`](winsoft-forms/frmDuoc_HoanTraKhoChan.md) | Dược \| Hoàn trả kho |
| Dược nhà thuốc › Quản lý kho | Hoàn trả nhà cung cấp | [`frmDuoc_HoanTraNCC`](winsoft-forms/frmDuoc_HoanTraNCC.md) | Dược \| Hoàn trả nhà cung cấp |
| Dược nhà thuốc › Quản lý kho | Dự trù - Lập phiếu lĩnh thuốc | [`frmDuoc_DuTruKhoCap`](winsoft-forms/frmDuoc_DuTruKhoCap.md) | Dược \| Dự trù lập phiếu lĩnh |
| Dược nhà thuốc › Quản lý kho | Dự trù - Duyệt cấp phiếu lĩnh | [`frmDuoc_DuTruKhoCapDuyet`](winsoft-forms/frmDuoc_DuTruKhoCapDuyet.md) | Dược \| Dự trù duyệt phiếu lĩnh |
| Dược nhà thuốc › Quản lý kho | Hoàn trả - Lập phiếu hoàn trả kho | [`frmDuoc_HoanTra_LapPhieuHT`](winsoft-forms/frmDuoc_HoanTra_LapPhieuHT.md) | Dược \| Hoàn trả lập phiếu HT |
| Dược nhà thuốc › Quản lý kho | Hoàn trả - Duyệt phiếu hoàn trả kho | [`frmDuoc_HoanTra_DuyetPhieuHT`](winsoft-forms/frmDuoc_HoanTra_DuyetPhieuHT.md) | Dược \| Hoàn trả duyệt phiếu HT |
| Dược nhà thuốc › Quản lý kho | Xuất hao phí khoa phòng | [`frmDuoc_XuatHaoPhiKhoaPhong`](winsoft-forms/frmDuoc_XuatHaoPhiKhoaPhong.md) | Dược \| Xuất hao phí khoa phòng |
| Dược nhà thuốc › Quản lý kho | Điều chỉnh số lượng kho | [`frmDuoc_DieuChinhSoLuongKho`](winsoft-forms/frmDuoc_DieuChinhSoLuongKho.md) | Dược \| Điều chỉnh số lượng kho |
| Dược nhà thuốc › Quản lý kho | Xem tồn khả dụng (tồn treo) | [`frmDuoc_XemTonTreo`](winsoft-forms/frmDuoc_XemTonTreo.md) | Dược \| Xem tồn khả dụng (tồn treo) |
| Dược nhà thuốc › Quản lý kho | Xuất dược nội bộ | [`frmDuoc_XuatSuDungNoiBo`](winsoft-forms/frmDuoc_XuatSuDungNoiBo.md) | Dược \| Xuất sử dụng nội bộ |
| Dược nhà thuốc | Cập nhật phiếu nhập | — |  |
| Dược nhà thuốc › Cập nhật phiếu nhập | Cập nhật phiếu nhập kho | [`frmUpdateInventory`](winsoft-forms/frmUpdateInventory.md) | Dược \| Cập nhật phiếu nhập kho |
| Dược nhà thuốc › Cập nhật phiếu nhập | Cập nhật lô, hạn dùng, ... | [`frmDuoc_ShipmentDateEnd`](winsoft-forms/frmDuoc_ShipmentDateEnd.md) | Dược \| Cập nhật số lô, hạn dùng |
| Dược nhà thuốc | Danh mục | — |  |
| Dược nhà thuốc › Danh mục | Danh mục ATC | [`frmDuoc_DMATC`](winsoft-forms/frmDuoc_DMATC.md) | Dược \| DM Hoạt chất |
| Dược nhà thuốc › Danh mục | Danh mục ATC - ICD | [`frmDuoc_ATC_ICD10`](winsoft-forms/frmDuoc_ATC_ICD10.md) | Dược \| DM ATC - ICD10  |
| Dược nhà thuốc › Danh mục | Đơn vị tính | [`frmHis_DonViTinh`](winsoft-forms/frmHis_DonViTinh.md) | Dược \| Đơn vị tính |
| Dược nhà thuốc › Danh mục | Đường dùng | [`frmDuoc_DMDuongDung`](winsoft-forms/frmDuoc_DMDuongDung.md) | Dược \| Đường dùng thuốc |
| Dược nhà thuốc › Danh mục | Cách dùng | [`frmDuoc_CachDung`](winsoft-forms/frmDuoc_CachDung.md) | Dược \| Cách dùng thuốc |
| Dược nhà thuốc › Danh mục | Hãng sản xuất | [`frmDuoc_HangSanXuat`](winsoft-forms/frmDuoc_HangSanXuat.md) | Dược \| Khai báo hãng sản xuất |
| Dược nhà thuốc › Danh mục | Nước sản xuất | [`frmDuoc_NuocSanXuat`](winsoft-forms/frmDuoc_NuocSanXuat.md) | Dược \| Nước sản xuất |
| Dược nhà thuốc › Danh mục | Nhà cung cấp | [`frmDuoc_NhaCungCap`](winsoft-forms/frmDuoc_NhaCungCap.md) | Dược \| Nhà cung cấp |
| Dược nhà thuốc › Danh mục | Phân nhóm | [`frmDuoc_PhanNhomThuoc`](winsoft-forms/frmDuoc_PhanNhomThuoc.md) |  Dược \| DM Nhóm Thuốc |
| Dược nhà thuốc › Danh mục | Phân loại | [`frmDuoc_PhanLoaiThuoc`](winsoft-forms/frmDuoc_PhanLoaiThuoc.md) | Dược \| Phân loại thuốc |
| Dược nhà thuốc › Danh mục | Thuốc && Vật tư y tế | [`frmDuoc_DMThuoc_VTTH`](winsoft-forms/frmDuoc_DMThuoc_VTTH.md) | Dược \| Danh mục Thuốc - VTYT |
| Dược nhà thuốc › Danh mục | Danh mục chuyên môn | [`frmDuoc_DMChuyenMon`](winsoft-forms/frmDuoc_DMChuyenMon.md) | Dược \| DM Chuyên môn |
| Dược nhà thuốc › Danh mục | Danh mục đơn vị thầu | [`frmDuoc_DanhMucDonViThau`](winsoft-forms/frmDuoc_DanhMucDonViThau.md) | Dược \| Danh mục đơn vị thầu |
| Dược nhà thuốc › Danh mục | Danh mục thuốc thầu BHYT | [`frmDuoc_DMThuoc_VTTH_BHYT`](winsoft-forms/frmDuoc_DMThuoc_VTTH_BHYT.md) | Dược \| DM Thuốc thầu BHYT |
| Dược nhà thuốc › Danh mục | Toa mẫu | [`frmDuoc_ToaMau`](winsoft-forms/frmDuoc_ToaMau.md) | Dược \| Khai báo toa mẫu |
| Dược nhà thuốc › Danh mục | Kho | [`frmDuoc_DanhMucKho`](winsoft-forms/frmDuoc_DanhMucKho.md) | Dược \| Khai báo danh mục kho |
| Dược nhà thuốc › Danh mục | Định mức cơ số tủ trực | [`frmCoSoTuTruc`](winsoft-forms/frmCoSoTuTruc.md) |  Cơ số tủ trực |
| Dược nhà thuốc › Danh mục | Khai báo nhóm in | [`frmHis_DMNhomIn_Thuoc_VienPhi`](winsoft-forms/frmHis_DMNhomIn_Thuoc_VienPhi.md) | Dược \| Khai báo nhóm in toa thuốc |

## Báo cáo

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| PageGroup_BCao01 | Hoạt động khám bệnh | — |  |
| PageGroup_BCao01 › Hoạt động khám bệnh | Thống kê bệnh nhân chuyển tuyến | [`frmRpt_DSChuyenVien`](winsoft-forms/frmRpt_DSChuyenVien.md) | Thống kê chuyển tuyến |
| PageGroup_BCao01 › Hoạt động khám bệnh | Thống kê bệnh tổng hợp | [`frmBaoCao_ThongKeBenhNhan`](winsoft-forms/frmBaoCao_ThongKeBenhNhan.md) | BC \| Thống kê khám bệnh |
| PageGroup_BCao01 › Hoạt động khám bệnh | Thống kê lượt khám bệnh | [`frmKBTKeSoLuongBenh`](winsoft-forms/frmKBTKeSoLuongBenh.md) | BC \| Thống kê lượt khám bệnh |
| PageGroup_BCao01 › Hoạt động khám bệnh | Danh sách bệnh nhân điều trị khám bệnh | [`frmRpt_KetQuaDieuTri`](winsoft-forms/frmRpt_KetQuaDieuTri.md) | BC \| DS Bệnh nhân điều trị KB |
| PageGroup_BCao01 › Hoạt động khám bệnh | Theo dõi dấu hiệu sinh tồn | [`frmTheoDoiDauHieuSinhTon`](winsoft-forms/frmTheoDoiDauHieuSinhTon.md) |  Dấu Hiệu Sinh Tồn |
| PageGroup_BCao01 › Hoạt động khám bệnh | Vụ điều trị | — |  |
| PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị | BM : 3/YTTN - Hoạt động KCB và CLS | [`frm_BM03_YTTN_HDKCB`](winsoft-forms/frm_BM03_YTTN_HDKCB.md) | BM03 \| Hoạt động KCB và CLS |
| PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị | BM : 4/YTTN - Tai nạn thương tích | [`frm_BM04_YTTN_TNTT`](winsoft-forms/frm_BM04_YTTN_TNTT.md) | BM04 \| Tai nạn thương tích |
| PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị | BM:  5/YTTN - Sức Khoẻ Sinh Sản | [`frm_BM05_YTTN_SKSS`](winsoft-forms/frm_BM05_YTTN_SKSS.md) | BM05 - SKSS |
| PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị | BM : 6/YTTN - Tình hình bệnh truyền nhiễm | [`frm_BM06_YTTN_BTN`](winsoft-forms/frm_BM06_YTTN_BTN.md) | BM06 \| Tình hình bệnh truyền nhiễm |
| PageGroup_BCao01 › Hoạt động khám bệnh | Thống kê danh sách khuyến mãi | [`frm_KB_KhuyenMai`](winsoft-forms/frm_KB_KhuyenMai.md) |  Thống kê khuyến mãi |
| PageGroup_BCao01 | Viện phí tài chính | — |  |
| PageGroup_BCao01 › Viện phí tài chính | Thống kê doanh thu tổng hợp | [`frmVP_ThongKeDoanhThuNgay`](winsoft-forms/frmVP_ThongKeDoanhThuNgay.md) | BC \| Thống kê doanh thu tổng hợp |
| PageGroup_BCao01 › Viện phí tài chính | Thống kê doanh thu chi tiết bệnh nhân | [`frmBaoCao_ThongKeDoanhThu`](winsoft-forms/frmBaoCao_ThongKeDoanhThu.md) | VP \| Thống kê doanh thu theo bệnh nhân |
| PageGroup_BCao01 › Viện phí tài chính | Bảng kê chi phí phát sinh hàng ngày | [`frmVP_BangKeTrongNgay`](winsoft-forms/frmVP_BangKeTrongNgay.md) | VP \| Bảng Kê CP phát sinh hàng ngày |
| PageGroup_BCao01 › Viện phí tài chính | Bảng kê hóa đơn nộp sổ hằng ngày | [`frmVP_BangKeHDNgay`](winsoft-forms/frmVP_BangKeHDNgay.md) | BC \| Bảng kê hóa đơn nộp sổ |
| PageGroup_BCao01 › Viện phí tài chính | Thống Kê Doanh số theo bác sĩ | [`frmVP_DoanhThuBS_KhamBenh_ChiDinh`](winsoft-forms/frmVP_DoanhThuBS_KhamBenh_ChiDinh.md) |  VP \| Thống kê doanh số Bác Sĩ |
| PageGroup_BCao01 › Viện phí tài chính | Thống Kê Doanh số theo Khoa - Phòng | [`frmVP_DoanhSoKhoaPhong`](winsoft-forms/frmVP_DoanhSoKhoaPhong.md) |  VP \| Thống kê doanh số khoa - phòng |
| PageGroup_BCao01 › Viện phí tài chính | Thống kê gói khám | [`frmVP_DoanhThu_GoiKham`](winsoft-forms/frmVP_DoanhThu_GoiKham.md) |  VP \| Thống kê gói khám |
| PageGroup_BCao01 › Viện phí tài chính | Báo cáo tạm ứng | [`frmVP_BangKeHDTamUng`](winsoft-forms/frmVP_BangKeHDTamUng.md) | Báo cáo thu tạm ứng |
| PageGroup_BCao01 › Viện phí tài chính | Thống Kê Doanh Thu Dịch Vụ - Thuốc Vật Tư Y Tế mẫu Kế Toán | [`frmVP_BangKeChiPhiDV_TienKhamKeToan`](winsoft-forms/frmVP_BangKeChiPhiDV_TienKhamKeToan.md) | VP \| Bảng Kê CP Dịch Vụ - Thuốc + Vật Tư Y Tế mẫu Kế Toán |
| PageGroup_BCao01 | Kho dược - nhà thuốc | — |  |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Nhập xuất tồn (Tổng hợp) | [`frmBaoCao_NXT_TH`](winsoft-forms/frmBaoCao_NXT_TH.md) | Dược \| BC nhập xuất tồn tổng hợp |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Nhập xuất tồn (Tổng hợp) duyệt BV01 | [`frmBaoCao_NXT_TH_DuyetBV01`](winsoft-forms/frmBaoCao_NXT_TH_DuyetBV01.md) | Dược \| Báo cáo nhập xuất tồn (tổng hợp) duyệt BV01 |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Nhập xuất tồn (Chi tiết) | [`frmBaoCao_NXT_CT`](winsoft-forms/frmBaoCao_NXT_CT.md) | Dược \| BC nhập xuất tồn chi tiết |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thẻ kho | [`frmTheKho`](winsoft-forms/frmTheKho.md) | Dược \| Thẻ kho |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Xem nhanh tồn kho và hạn mức tồn kho | [`frmBaoCao_TonToiThieu`](winsoft-forms/frmBaoCao_TonToiThieu.md) | Dược \| Xem nhanh tồn kho và hạn mức tồn |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Xem hạn dùng - lô sản xuất | [`frm_Baocao_DateEnd`](winsoft-forms/frm_Baocao_DateEnd.md) | Dược \| Xem hạn dùng - lô sản xuất |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê thuốc xuất chi tiết theo bệnh nhân | [`frmDuoc_BangKeChiTietThuoc`](winsoft-forms/frmDuoc_BangKeChiTietThuoc.md) | Dược \| BC TK thuốc xuất chi tiết cho bệnh nhân |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê thuốc xuất bán lẻ | [`frmDuoc_BangKeThuocXB`](winsoft-forms/frmDuoc_BangKeThuocXB.md) | Dược \| BC Thống kê thuốc bán lẻ |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê doanh thu thuốc bán lẻ | [`frmTKeBanThuoc`](winsoft-forms/frmTKeBanThuoc.md) | Dược \| BC Thống kê doanh thu thuốc bán lẻ |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê toa duyệt không cấp phát | [`frmDuoc_ThongKeToaDuyetKhongCapPhat`](winsoft-forms/frmDuoc_ThongKeToaDuyetKhongCapPhat.md) | Dược \| Thống Kê Toa Duyệt Không Cấp Phát |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Báo cáo lãi suất nhà thuốc | [`frmDuoc_BaoCaoLaiSuat`](winsoft-forms/frmDuoc_BaoCaoLaiSuat.md) | Dược \| Báo cáo lãi suất |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê xuất thuốc tủ trực | [`frmDuoc_BangKeThuocTuTruc`](winsoft-forms/frmDuoc_BangKeThuocTuTruc.md) | Dược \| BC Thống kê thuốc xuất tủ trực |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê thuốc nhập - xuất kho | [`frmTHBangKeNhapXuatThuoc`](winsoft-forms/frmTHBangKeNhapXuatThuoc.md) | BC \| Bảng kê nhập thuốc |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Báo cáo thuốc kháng sinh/ KSĐB | [`frmDuoc_BCThuocKhangSinh`](winsoft-forms/frmDuoc_BCThuocKhangSinh.md) | Dược \| Báo cáo thuốc kháng sinh/ KSĐB |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê thuốc xuất hao phí khoa phòng | [`frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong`](winsoft-forms/frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong.md) | BC \| Thống kê thuốc xuất hao phí khoa phòng |
| PageGroup_BCao01 › Kho dược - nhà thuốc | Thống kê sổ nhập hàng | [`frmDuoc_ThongKeSoNhapHang`](winsoft-forms/frmDuoc_ThongKeSoNhapHang.md) | Dược \| Thống kê sổ nhập hàng |
| PageGroup_BCao02 | Thống kê thuốc - dịch vụ | — |  |
| PageGroup_BCao02 › Thống kê thuốc - dịch vụ | Thống kê số ca bác sĩ chỉ định | [`frmVP_DoanhThuBSChiDinh`](winsoft-forms/frmVP_DoanhThuBSChiDinh.md) | BC \| Thống kê số ca bác sĩ chỉ định |
| PageGroup_BCao02 › Thống kê thuốc - dịch vụ | Thống kê số ca bác sĩ thực hiện | [`frmVP_DoanhThuBSThucHien`](winsoft-forms/frmVP_DoanhThuBSThucHien.md) | BC \| Thống kê số ca bác sĩ thực hiện |
| PageGroup_BCao02 › Thống kê thuốc - dịch vụ | Thống kê khám bệnh && dịch vụ theo ca | [`frmKB_PivotTKeTheoBSY`](winsoft-forms/frmKB_PivotTKeTheoBSY.md) | BC \| Thống kê bác sĩ thực hiện theo ca |
| PageGroup_BCao02 › Thống kê thuốc - dịch vụ | Thống kê khám bệnh && dịch vụ theo bác sỹ | [`frmKB_PivotTKeTheoBSY`](winsoft-forms/frmKB_PivotTKeTheoBSY.md) | BC \| Thống kê theo bác sỹ |
| PageGroup_BCao02 › Thống kê thuốc - dịch vụ | Thống kê toa thuốc theo bác sỹ | [`frmThongKeToaBS`](winsoft-forms/frmThongKeToaBS.md) | Thống kê cấp toa bác sĩ |
| PageGroup_BCao02 › Thống kê thuốc - dịch vụ | Thống kê duyệt toa bác sĩ bán lẻ | [`frmThongKeDuyetToaBS`](winsoft-forms/frmThongKeDuyetToaBS.md) | Thống kê duyệt toa bác sĩ |
| PageGroup_BCao04 | Chiết khấu bác sỹ | — |  |
| PageGroup_BCao04 › Chiết khấu bác sỹ | Chiết khấu bác sỹ giới thiệu | [`frmConfirmDiscountIntro`](winsoft-forms/frmConfirmDiscountIntro.md) | BC \| Chiết Khấu Người Giới Thiệu |
| PageGroup_BCao04 › Chiết khấu bác sỹ | Chiết khấu bác sỹ thực hiện khám bệnh, SA, PTTT, ... | [`frmConfirmDiscountDoctorDone`](winsoft-forms/frmConfirmDiscountDoctorDone.md) | BC \| Chiết Khấu Bác Sĩ Thực Hiện |
| PageGroup_BCao04 › Chiết khấu bác sỹ | Chiết khấu bác sỹ chỉ định | [`frmConfirmDiscountDoctorPointed`](winsoft-forms/frmConfirmDiscountDoctorPointed.md) | BC \| Chiết Khấu Bác Sĩ CĐ |
| PageGroup_BCao04 › Chiết khấu bác sỹ | Chiết khấu người gửi mẫu | [`frmConfirmDiscount_NguoiGuiMau`](winsoft-forms/frmConfirmDiscount_NguoiGuiMau.md) | BC \| Chiết Khấu Người Gửi Mẫu |
| PageGroup_BCao05 | Báo cáo BHYT | — |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 19 - VTYT | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 20 - Thuốc | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 21 - DVKT | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 79a - KCB | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 79a - Tổng Hợp | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 79a TH - TT 102/2018/BTC | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 80a | [`frmHis_BC_Popupdate_QTBHYT`](winsoft-forms/frmHis_BC_Popupdate_QTBHYT.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu TE | [`frmHis_BC_Popupdate`](winsoft-forms/frmHis_BC_Popupdate.md) |  |
| PageGroup_BCao05 › Báo cáo BHYT | Mẫu 19, 20, 21, 79a | [`frmBC_BHYT_19_20_21_79_80_TE`](winsoft-forms/frmBC_BHYT_19_20_21_79_80_TE.md) | BC \| BH Mẫu 19_20_21_79 |
| PageGroup_BCao05 › Báo cáo BHYT | Danh sách BN chỉ định DVKT từ kiểm duyệt BV01 | [`frmBC_BHYT_BangKeDVThem_BV01`](winsoft-forms/frmBC_BHYT_BangKeDVThem_BV01.md) | BHYT - Danh Sách DVKT Chỉ Định Từ Duyệt BV01 |
| PageGroup_BCao05 › Báo cáo BHYT | Thống kê chi phí KCB theo ICD | [`frmBC_BHYT_TKChiPhiKCB_ICD`](winsoft-forms/frmBC_BHYT_TKChiPhiKCB_ICD.md) | BC \| BH TK Chi Phí KCB ICD |
| PageGroup_BCao06 | Sổ báo cáo | — |  |
| PageGroup_BCao06 › Sổ báo cáo | Sổ khám bệnh (MS:01/BV - 01) | [`frmKBSoKhamBenh`](winsoft-forms/frmKBSoKhamBenh.md) | BC \| Sổ khám bệnh (MS:01/BV - 01) |
| PageGroup_BCao06 › Sổ báo cáo | Sổ xét nghiệm (MS:14/BV - 01) | [`frmKBSoXetNghiem`](winsoft-forms/frmKBSoXetNghiem.md) | BC \| Sổ xét nghiệm (MS:14/BV-01) |
| PageGroup_BCao06 › Sổ báo cáo | Sổ CĐHA (MS:16/BV - 01) | [`frmKBSoCDHA`](winsoft-forms/frmKBSoCDHA.md) | BC \| Sổ CĐHA (16/BV - 01) |
| PageGroup_BCao06 › Sổ báo cáo | Sổ thủ thuật (MS:12/BV-01) | [`frmKBSo_PhauThuat`](winsoft-forms/frmKBSo_PhauThuat.md) | BC \| Sổ TT-PT (MS: 12/BV-01) |
| PageGroup_BCao06 › Sổ báo cáo | Số khám thai | — | BC \| Sổ khám thai |
| PageGroup_BCao06 › Sổ báo cáo | Số phá thai | — | BC \| Sổ phá thai |
| PageGroup_BCao06 › Sổ báo cáo | Số sinh đẻ | [`frmKBSode`](winsoft-forms/frmKBSode.md) | BC \| Sổ đẻ |
| PageGroup_BCao06 › Sổ báo cáo | Sổ nghỉ việc hưởng BHXH (MS 07-GNO) | [`frmBC_KB_SoNghiHuongBHXH`](winsoft-forms/frmBC_KB_SoNghiHuongBHXH.md) | BC \| Sổ nghỉ hưởng BHXH (MS 07-GNO) |
| PageGroup_BCao06 › Sổ báo cáo | Báo cáo thống kê KCB theo thông tư 14/2013 | [`frmKB_BC_TK_KCB_TT_142013_New2020`](winsoft-forms/frmKB_BC_TK_KCB_TT_142013_New2020.md) | BC \| Khám bệnh theo TT 14/2013 |
| PageGroup_BCao06 › Sổ báo cáo | Thống kê danh sách TNTT | [`frmKB_TK_DanhsachTNTT`](winsoft-forms/frmKB_TK_DanhsachTNTT.md) | BC \| TK TNTT |
| PageGroup_BCao06 › Sổ báo cáo | Thống kê thời gian làm việc BS, KTV | [`frmKB_TK_ThoiGianLV_BS_KTV`](winsoft-forms/frmKB_TK_ThoiGianLV_BS_KTV.md) | BC \| TK Thời gian làm việc BS, KTV |
| PageGroup_BCao06 › Sổ báo cáo | Thống kê chỉ định dịch vụ KSK (Sổ KSK) | [`frmKBSo_KSK_ThongKe_DVKSK`](winsoft-forms/frmKBSo_KSK_ThongKe_DVKSK.md) | BC \| Thống kê DV KSK (Sổ KSK) |
| PageGroup_BCao07 | XN - CLS - PTTT | — |  |
| PageGroup_BCao07 | Báo cáo AppMobile | — |  |
| PageGroup_BCao07 › Báo cáo AppMobile | Liên thông báo cáo doanh thu ngày lên AppMobile | [`frmApp_LienThong_ThongKeDoanhThuNgay`](winsoft-forms/frmApp_LienThong_ThongKeDoanhThuNgay.md) | App \| Liên thông thống kê doanh thu tổng hợp |

## BHYT

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| BHYT | Giám Định BHYT | — |  |
| BHYT › Giám Định BHYT | Kiểm, duyệt mẫu BV | [`frmConfirmReportBV01_GDBH_130`](winsoft-forms/frmConfirmReportBV01_GDBH_130.md) | BH \| Kiểm Duyệt BV01 |
| BHYT › Giám Định BHYT | Đồng bộ danh sách Check In | [`frmBHYT_QD130_DanhSach_CheckIn`](winsoft-forms/frmBHYT_QD130_DanhSach_CheckIn.md) | BH \| Đồng bộ Bảng check-In |
| BHYT › Giám Định BHYT | Gửi hồ sơ GĐ BHXH | [`frmGDBH_UploadALL_QD130`](winsoft-forms/frmGDBH_UploadALL_QD130.md) | BH \| Kết xuất dữ liệu gửi GĐ_BHXH |
| BHYT › Giám Định BHYT | Danh sách In BV01 && Gửi GĐ BHXH | [`frmGDBH_DanhSach`](winsoft-forms/frmGDBH_DanhSach.md) | BH \| Danh sách gửi giám định BHXH |
| BHYT › Giám Định BHYT | Cập nhật BV01 gửi hồ sơ giám định | [`frmGDBH_CapNhatHSGuiGD`](winsoft-forms/frmGDBH_CapNhatHSGuiGD.md) | BH \| Cập nhật hồ sơ gửi GĐ BHYT |
| BHYT › Giám Định BHYT | Danh sách theo dõi tách BV01 | [`frmGDBH_DanhSachBenhNhanTachToaThuoc`](winsoft-forms/frmGDBH_DanhSachBenhNhanTachToaThuoc.md) | Danh sách bệnh nhân tách toa thuốc BV01 |
| BHYT › Giám Định BHYT | Cập nhật QL tồn thuốc duyệt BV01 | [`frmGDBH_CapNhat_ThuocDuyetBv01`](winsoft-forms/frmGDBH_CapNhat_ThuocDuyetBv01.md) | BH \| Cập nhật hồ sơ duyệt BV01 |
| Cập nhật thông tin BV01 | Cập nhật thông tin BV01 | [`frmConfirmReportBV01_CapNhat_NgayVaoRa`](winsoft-forms/frmConfirmReportBV01_CapNhat_NgayVaoRa.md) |  |
| Cập nhật thông tin BV01 | DS chỉnh sửa HSBA khi đã gửi BV01 | [`frmGDBH_DSChinhSuaHSBADaGuiBV01`](winsoft-forms/frmGDBH_DSChinhSuaHSBADaGuiBV01.md) | BHYT \| DS chỉnh sửa HSBA đã gửi BV01 |

## Tiện ích

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| Tiện ích - Nhóm 01 | Thông tin bệnh nhân | — |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Cập nhật thông tin hành chánh - chuyển phòng | [`frmHis_CapNhatThongTinBN`](winsoft-forms/frmHis_CapNhatThongTinBN.md) |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Cập nhật thông tin chi tiết cận lâm sàng | [`frmKB_ChiTietDieuTriBN`](winsoft-forms/frmKB_ChiTietDieuTriBN.md) |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Cấp STT đọc trả kết quả | [`frm_KB_CapSTT_KL`](winsoft-forms/frm_KB_CapSTT_KL.md) |  Cấp STT Đọc Kết Quả |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Cấp giấy nghỉ hưởng BHXH | [`frm_KB_InGiayNghiHuongBHXH`](winsoft-forms/frm_KB_InGiayNghiHuongBHXH.md) | His \| Cấp giấy nghỉ hưởng BHXH |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Chuyển đổi đối tượng DVKT - Thuốc, VTYT | [`frmChuyenDoiDoiTuong_DVKT_Thuoc`](winsoft-forms/frmChuyenDoiDoiTuong_DVKT_Thuoc.md) |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | In giấy chuyển tuyến | [`frmKB_InGiayChuyenTuyen`](winsoft-forms/frmKB_InGiayChuyenTuyen.md) | His \| In giấy chuyển tuyến |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Cập nhật trạng thái đóng HS Khám bệnh | [`frmKB_Huy_DongHS_DKKham`](winsoft-forms/frmKB_Huy_DongHS_DKKham.md) |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Hủy hồ sơ đăng ký khám bệnh | [`frmKB_Huy_HoSoDKKB`](winsoft-forms/frmKB_Huy_HoSoDKKB.md) |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Tóm tắt hồ sơ sức khỏe KCB cá nhân | [`frmKB_TomTatHSSKCaNhan`](winsoft-forms/frmKB_TomTatHSSKCaNhan.md) |  |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Danh sách bệnh nhân đóng HSBA tự động | [`frmKB_DSDongHSBA_ChuaThanhToanVP`](winsoft-forms/frmKB_DSDongHSBA_ChuaThanhToanVP.md) | Danh sách đóng HSBA chưa thanh toán viện phí |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | DS bệnh nhân điều trị && Đồng bộ web HSBA | [`frmRpt_DSDotDieuTri`](winsoft-forms/frmRpt_DSDotDieuTri.md) | His \| DS BN điều trị && Đồng bộ HSBA |
| Tiện ích - Nhóm 01 › Thông tin bệnh nhân | Gộp mã HSBA | [`frmHis_GopMaHSBA`](winsoft-forms/frmHis_GopMaHSBA.md) |  |
| Tiện ích - Nhóm 01 | Chăm sóc KH | — |  |
| Tiện ích - Nhóm 01 › Chăm sóc KH | Danh sách bệnh nhân ĐK Khám | [`frmCSKH_DSBenhNhanTiepNhan`](winsoft-forms/frmCSKH_DSBenhNhanTiepNhan.md) |  CSKH - Danh sách khách hàng đăng ký khám. |
| Tiện ích - Nhóm 01 › Chăm sóc KH | Gửi tin nhắn SMS | [`frmCSKHListSendSMS`](winsoft-forms/frmCSKHListSendSMS.md) |  CSKH - Gửi tin nhắn hẹn tái khám. |
| Tiện ích - Nhóm 01 › Chăm sóc KH | Gửi hồ sơ qua Email | [`frmHSBA_SendEmail`](winsoft-forms/frmHSBA_SendEmail.md) | Gửi hồ sơ qua Email |
| Tiện ích - Nhóm 03 | Phòng Khám | — |  |
| Tiện ích - Nhóm 03 › Phòng Khám | Danh mục khoa phòng | [`frmHis_DMKhoaphong`](winsoft-forms/frmHis_DMKhoaphong.md) | His \| Danh mục khoa phòng |
| Tiện ích - Nhóm 03 › Phòng Khám | Giới hạn chỉ định khoa phòng | [`frmHis_GioiHanPhong_Module`](winsoft-forms/frmHis_GioiHanPhong_Module.md) | His \| Giới hạn chỉ định khoa phòng |
| Tiện ích - Nhóm 03 › Phòng Khám | Tỷ lệ thẻ BHYT khám chữa bệnh | [`frmHis_TiLeBHYT`](winsoft-forms/frmHis_TiLeBHYT.md) | His \| Khai báo tỉ lệ thẻ BHYT |
| Tiện ích - Nhóm 03 › Phòng Khám | Mức giới hạn cơ quan BHYT chi trả | [`frmHis_ChiPhiBHYTTra`](winsoft-forms/frmHis_ChiPhiBHYTTra.md) | His \| Giới hạn chi phí BHYT trả |
| Tiện ích - Nhóm 03 › Phòng Khám | Nơi đăng ký KCB ban đầu (BHYT) | [`frmHis_KCBBD`](winsoft-forms/frmHis_KCBBD.md) | His \| Đăng ký KCB BĐ |
| Tiện ích - Nhóm 03 › Phòng Khám | Danh mục tai nạn thương tích | [`frmHis_DMTNTT`](winsoft-forms/frmHis_DMTNTT.md) | Tai nạn thương tích |
| Tiện ích - Nhóm 03 › Phòng Khám | DS Người giới thiệu | [`frmHis_NguoiGioiThieu`](winsoft-forms/frmHis_NguoiGioiThieu.md) | His \| DS Người giới thiệu |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo danh mục CCHN | [`frmHis_DanhMucCCHN`](winsoft-forms/frmHis_DanhMucCCHN.md) | His \| Khai báo CCHN |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo danh sách nhân viên CCHN | [`frmHis_Staff`](winsoft-forms/frmHis_Staff.md) | His \| Khai báo nhân viên CCHN |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo mẫu hồ sơ khám bệnh | [`frmMedicalPattern`](winsoft-forms/frmMedicalPattern.md) | His \| Khai báo mẫu hồ sơ khám bệnh |
| Tiện ích - Nhóm 03 › Phòng Khám | Danh mục thông tin gia đình | [`frmMenuRelationPatient`](winsoft-forms/frmMenuRelationPatient.md) | Thông tin gia đình |
| Tiện ích - Nhóm 03 › Phòng Khám | Danh mục máy XN, CĐHA, ... | [`frmPacs_DanhMucMay`](winsoft-forms/frmPacs_DanhMucMay.md) | Danh sách máy XN, CĐHA,.. |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo lịch làm việc Bác sĩ, ĐD, KVT, ... | [`frmHis_SchedulesForDoctor`](winsoft-forms/frmHis_SchedulesForDoctor.md) |  |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo lý do vào viện | [`frmHis_DSLyDoVaoVien`](winsoft-forms/frmHis_DSLyDoVaoVien.md) | His \| Khai báo lý do vào viện |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo chẩn đoán bệnh theo người dùng | [`frmHis_CDTheoPK`](winsoft-forms/frmHis_CDTheoPK.md) | His \| Khai báo CĐ bệnh theo người dùng |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo đối tượng ưu tiên KCB | [`frmHis_DSUuTien`](winsoft-forms/frmHis_DSUuTien.md) | His \| Đối tượng ưu tiên |
| Tiện ích - Nhóm 03 › Phòng Khám | Danh mục quyền lợi | [`frmHis_DMQuyenLoi`](winsoft-forms/frmHis_DMQuyenLoi.md) | Danh mục quyền lợi |
| Tiện ích - Nhóm 03 › Phòng Khám | Nghề nghiệp | [`frmHis_NgheNghiep`](winsoft-forms/frmHis_NgheNghiep.md) |  Nghề nghiệp |
| Tiện ích - Nhóm 03 › Phòng Khám | Dân tộc | [`frmHis_DanToc`](winsoft-forms/frmHis_DanToc.md) | His \| Dân tộc |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo T/T.Phố, Q/Huyện, P/Xã | — |  |
| Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã | Danh mục Tỉnh/T.Phố | [`frmHis_DMTinhThanh`](winsoft-forms/frmHis_DMTinhThanh.md) | Danh mục tỉnh/thành phố |
| Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã | Danh mục Quận/Huyện | [`frmHis_DMQuanHuyen`](winsoft-forms/frmHis_DMQuanHuyen.md) | Danh mục quận/huyện |
| Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã | Danh mục Phường/Xã | [`frmHis_DMPXa`](winsoft-forms/frmHis_DMPXa.md) | Danh mục phường/xã |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo viết tắt | [`frmHis_DMVietTat`](winsoft-forms/frmHis_DMVietTat.md) | Khai Báo Danh Mục Viết Tắt |
| Tiện ích - Nhóm 03 › Phòng Khám | Ưu đãi ( Khuyễn mãi) | — |  |
| Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) | Khai báo chương trình ưu đãi | [`frmHis_DSChuongTrinhKM`](winsoft-forms/frmHis_DSChuongTrinhKM.md) | His \| DM chương trình ưu đãi |
| Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) | Khai báo chi tiết chương trình ưu đãi | [`frmHis_DSChuongTrinhKMChiTiet`](winsoft-forms/frmHis_DSChuongTrinhKMChiTiet.md) | His \| Chi tiết chương trình Ưu đãi |
| Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) | Khai báo danh sách ưu đãi | [`frmHis_DSUuDaiTuSi`](winsoft-forms/frmHis_DSUuDaiTuSi.md) | His \| Danh sách ưu đãi |
| Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) | Khai báo danh sách nhận GiftCode (Card) | [`frmHis_DSUuDai_NhanGiftCode`](winsoft-forms/frmHis_DSUuDai_NhanGiftCode.md) | His \| Danh sách nhận gifCode(Card) |
| Tiện ích - Nhóm 03 › Phòng Khám | DS Người gửi mẫu | [`frmHis_NguoiGuiMau`](winsoft-forms/frmHis_NguoiGuiMau.md) | His \| DS Người gửi mẫu |
| Tiện ích - Nhóm 03 › Phòng Khám | Khai báo danh mục đúng tuyến | [`frmHis_DMDungTuyen`](winsoft-forms/frmHis_DMDungTuyen.md) | His \| Danh mục đúng tuyến |
| Tiện ích - Nhóm 03 › Phòng Khám | DM Quốc Tịch | [`frmHis_QuocTich`](winsoft-forms/frmHis_QuocTich.md) | His \| Danh mục Quốc Tịch |
| Tiện ích - Nhóm 03 › Phòng Khám | DM ICD10 YHCT | [`frmHis_DM_CDICD10_YHCT`](winsoft-forms/frmHis_DM_CDICD10_YHCT.md) | His \| DM ICD10 YHCT |
| Tiện ích - Nhóm 03 › Phòng Khám | DM ICD10 YHHĐ | [`frmHis_DM_CDICD10_YHHD`](winsoft-forms/frmHis_DM_CDICD10_YHHD.md) | His \| DM ICD10 YHHĐ |
| Tiện ích - Nhóm 03 | Quản trị hệ thống | — |  |
| Tiện ích - Nhóm 03 › Quản trị hệ thống | Cấu hình thông số hệ thống | [`frmHis_CauHinhHeThong`](winsoft-forms/frmHis_CauHinhHeThong.md) | His \| Cấu hình hệ thống |
| Tiện ích - Nhóm 03 › Quản trị hệ thống | Khai báo user và phân quyền | [`frmHis_PhanQuyen`](winsoft-forms/frmHis_PhanQuyen.md) | His \| Quản lý User |
| Tiện ích - Nhóm 03 › Quản trị hệ thống | Thông tin phòng khám (Công ty) | [`frmHis_ThongTinPK`](winsoft-forms/frmHis_ThongTinPK.md) | His \| Thông tin phòng khám |
| Tiện ích - Nhóm 04 | Quản lý dữ liệu | — |  |
| Tiện ích - Nhóm 04 › Quản lý dữ liệu | Sao lưu dữ liệu | [`frmBackupDatabase`](winsoft-forms/frmBackupDatabase.md) |  |
| Tiện ích - Nhóm 04 › Quản lý dữ liệu | Phục hồi dữ liệu | — |  |
| Tiện ích - Nhóm 04 | Kết nối dữ liệu chung quốc gia | — |  |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | Đơn Thuốc QG - Liên Thông | [`frmDonThuocQG_LTDonThuocPK`](winsoft-forms/frmDonThuocQG_LTDonThuocPK.md) | Đơn thuốc QG \| LT đơn thuốc PK |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | DQG - DM Thuốc liên thông | [`frmDuocQG_DMThuoc_KetNoiDuocQG`](winsoft-forms/frmDuocQG_DMThuoc_KetNoiDuocQG.md) | DQG \| DM Thuốc kết nối dược QG |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | DQG - Map DM Thuốc PK Với DM Thuốc DQG | [`frmDuocQG_Map_DMThuoc_DuocQG`](winsoft-forms/frmDuocQG_Map_DMThuoc_DuocQG.md) | DQG \| Map DM Thuốc PK & DM Dược QG |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | DQG - LT Đơn thuốc KB | [`frmDuocQG_LTDuocQG_DonThuocPK`](winsoft-forms/frmDuocQG_LTDuocQG_DonThuocPK.md) | DQG \| LT Đơn thuốc KB |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | DQG - LT HĐ thuốc bán lẻ cơ sở GPP | [`frmDuocQG_LTDuocQG_ToaThuocBanLe`](winsoft-forms/frmDuocQG_LTDuocQG_ToaThuocBanLe.md) | DQG \| LT HĐ bán lẻ nhà thuốc |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | DQG - LT Phiếu nhập từ cơ sở GPP | [`frmDuocQG_LTDuocQG_PhieuNhap`](winsoft-forms/frmDuocQG_LTDuocQG_PhieuNhap.md) | DQG \| LT Phiếu nhập nhà thuốc GPP |
| Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia | DQG - LT Phiếu xuất từ cơ sở GPP | [`frmDuocQG_LTDuocQG_PhieuXuat`](winsoft-forms/frmDuocQG_LTDuocQG_PhieuXuat.md) | DQG \| LT Phiếu xuất nhà thuốc GPP |
| Tiện ích - Nhóm 04 | Đổi mật khẩu | [`frmChangePass`](winsoft-forms/frmChangePass.md) |  |
| Tiện ích - Nhóm 04 | Đăng xuất | — |  |
| Tiện ích - Nhóm 04 | Thoát | — |  |
| Tiện ích - Nhóm 04 | Cập nhật eMed | — |  |

## HSBA

| Nhóm / menu con | Mục menu | Form mở | Tiêu đề tab |
|---|---|---|---|
| Tra cứu hồ sơ bệnh án | Hồ sơ khám bệnh (Online) | [`frmHSBA_Synchronize`](winsoft-forms/frmHSBA_Synchronize.md) | Upload HSBA Online |
| Tra cứu hồ sơ bệnh án | Tra cứu HSBA | [`frmHis_HSBA_TraCuu`](winsoft-forms/frmHis_HSBA_TraCuu.md) |  |