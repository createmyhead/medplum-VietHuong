# `frmPhanTichADR` — Dược \| ADR

- **Tiêu đề gốc trong mã:** Các phân tích liên quan ABC
- **File nguồn:** `e.Medical/winHIS.ADR_SST/frmPhanTichADR.cs` (loại `XtraForm`)
- **Kích thước form:** 1111×516
- **Mở từ menu:** Dược › Dược nhà thuốc › ADR/ Sai sót thuốc › ADR
- **Phân hệ kế hoạch:** Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN · Luồng A · Mục 5.16 · GĐ A6
- **Mở các form:** [`frmPatientDetail`](frmPatientDetail.md), [`frmPatientsADR`](frmPatientsADR.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_th_MasoBaoCao | Mã số | `MasoBaoCao` |
| col_th_NgayBaoCao | Ngày báo cáo | `NgayBaoCao` |
| col_th_TenDonVi | Nơi báo cáo | `NoiBaoCao` |
| col_th_NguoiBaoCao | Người báo cáo | `NguoiBaoCao` |
| col_th_NgheNghiep | Nghề nghiệp | `NgheNghiep` |
| col_th_SoDienThoai | Số điện thoại | `SoDienThoai` |
| col_th_DangBaoCao | Dạng báo cáo | `DangBaoCao` |
| col_th_Id | Id | `Id` |
| col_bn_HoTen | Họ tên | `HoTen` |
| col_bn_NgaySinh | Ngày sinh | `NgaySinh` |
| col_bn_GioiTinh | Giới tính | `GioiTinh` |
| col_bn_CanNang | Cân nặng | `CanNang` |
| col_bn_NgayXuatHienPhanUng | Ngày xuất hiện phản ứng | `NgayXuatHienPhanUng` |
| col_bn_MoTaBieuHien | Mô tả biểu hiện ARD | `MoTaBieuHien` |
| col_bn_Id | Id | `Id` |
| col_xh_XuatHienPhanUngLai_Co | Có | `XuatHienPhanUngLai_Co` |
| col_xh_XuatHienPhanUngLai_Khong | Không | `XuatHienPhanUngLai_Khong` |
| col_xh_XuatHienPhanUngLai_KoTaiSuDung | Không tái sử dụng | `XuatHienPhanUngLai_KoTaiSuDung` |
| col_xh_XuatHienPhanUngLai_KoCoThongTin | Không có thông tin | `XuatHienPhanUngLai_KoCoThongTin` |
| col_ngung_CaiThienKhiNgung_Co | Có | `CaiThienKhiNgung_Co` |
| col_ngung_CaiThienKhiNgung_Khong | Không | `CaiThienKhiNgung_Khong` |
| col_th_CaiThienKhiNgung_KoNgung | Không ngừng/giảm liều | `CaiThienKhiNgung_KoNgung` |
| col_ngung_CaiThienKhiNgung_KoCoThongTin | Không có thông tin | `CaiThienKhiNgung_KoCoThongTin` |
| col_thuoc_ThuocNghiADR | Thuốc nghi ARD | `ThuocNghiADR` |
| col_thuoc_MaATC | Phân loại mã ATC | `RowID` |
| col_thuoc_TenThuoc | Tên thuốc | `TenThuoc` |
| col_thuoc_DangBaoChe | Dạng bào chế | `DangBaoChe` |
| col_thuoc_NhaSanXuat | Nhà sx | `NhaSanXuat` |
| col_thuoc_SoLo | Số lô | `SoLo` |
| col_thuoc_LieuDung1Lan | Liều dùng/lần | `LieuDung1Lan` |
| col_thuoc_SoLanDung1Ngay | Số lần dùng/ngày | `SoLanDung1Ngay` |
| col_thuoc_DuongDung | Đường dùng | `DuongDung` |
| col_thuoc_NgayDT_BatDau | Ngày ĐT bắt đầu | `NgayDT_BatDau` |
| col_thuoc_NgayDT_KetThuc | Ngày ĐT kết thúc | `NgayDT_KetThuc` |
| col_thuoc_LyDoDungThuoc | Lý do dùng thuốc | `LyDoDungThuoc` |
| col_thuoc_Id | Id | `Id` |
| col_th_STT | STT | `STT` |
| col_th_KhoaPhong | Tháng | `Thang` |
| col_th_TruongHop | Số lượng báo cáo | `SoLuong` |
| col_th_Tyle | Tỷ lệ (%) | `TyLe` |
| col_sex_STT | STT | `STT` |
| col_sex_GioiTinh | Giới tính | `GioiTinh` |
| col_sex_SoLuong | Số lượng | `SoLuong` |
| col_sex_TyLe | Tỷ lệ (%) | `TyLe` |
| gridColumn1 | STT | `STT` |
| col_th_Tuoi | Tuổi | `Tuoi` |
| col_th_SoLuong | Số lượng | `SoLuong` |
| gridColumn2 | Tỷ lệ (%) | `TyLe` |
| col_atc_STT | STT | `STT` |
| col_atc_MaATC | Mã phân loại ATC | `PhanLoai` |
| col_atc_NhomThuoc | Nhóm thuốc | `NhomThuoc` |
| col_atc_SoLuong | Số lượng | `SoLuong` |
| col_atc_TyLe | Tỷ lệ (%) | `TyLe` |
| gridColumn3 | STT | `STT` |
| col_th_DuongDung | Đường dùng | `DuongDung` |
| gridColumn4 | Số lượng | `SoLuong` |
| gridColumn5 | Tỷ lệ (%) | `TyLe` |
| col_nn_STT | STT | `STT` |
| col_nn_TenThuoc | Tên thuốc | `TenThuoc` |
| col_nn_SoLuong | Số lượng | `SoLuong` |
| col_nn_TyLe | Tỷ lệ (%) | `TyLe` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtNhanXet01 | MemoEdit | Số lượng báo cáo ARD ghi nhận ít nhất vào tháng  |  | 66,4 | 810×50 |
| txtNhanXetTuoi02 | MemoEdit | Nhận thấy, ADR thường được ghi nhận nhiều nhất ở nhóm đối tượng  |  | 69,4 | 805×50 |
| txtNhanXetGioiTinh02 | MemoEdit | Nhận thấy, ADR thường được ghi nhận nhiều nhất ở giới  |  | 69,4 | 805×50 |
| tabPage01 | XtraTabPage | Phiếu |  |  | 884×510 |
| tabPage_Phieu | XtraTabPage | Danh sách phiếu |  |  | 874×478 |
| btnDelete | SimpleButton | Xóa |  | 799,6 | 69×23 |
| btnAddNew | SimpleButton | Thêm |  | 519,6 | 69×23 |
| btnEdit | SimpleButton | Sửa |  | 589,6 | 69×23 |
| btnSave | SimpleButton | Lưu |  | 659,6 | 69×23 |
| btnCancel | SimpleButton | Bỏ qua |  | 729,6 | 69×23 |
| labelControl7 | LabelControl | Dạng b.cáo : |  | 638,52 | 62×13 |
| labelControl3 | LabelControl | Đơn vị báo cáo : |  | 12,52 | 79×13 |
| labelControl6 | LabelControl | Số điện thoại : |  | 386,52 | 69×13 |
| labelControl9 | LabelControl | * Thông Tin Người Báo Cáo |  | 386,4 | 158×16 |
| labelControl8 | LabelControl | * Thông Tin Phiếu |  | 6,4 | 105×16 |
| labelControl5 | LabelControl | Nghề nghiệp : |  | 633,29 | 67×13 |
| labelControl1 | LabelControl | Mã số báo cáo : |  | 15,29 | 76×13 |
| labelControl4 | LabelControl | Họ tên : |  | 416,29 | 39×13 |
| labelControl2 | LabelControl | Ngày nhập : |  | 211,29 | 59×13 |
| tabPage_ChiTietPhieu | XtraTabPage | Chi tiết phiếu |  |  | 874×478 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,35 | 874×443 |
| groupControl1 | GroupControl | groupControl1 |  | 0,0 | 874×35 |
| btnBnCancel | SimpleButton | Bỏ qua |  | 785,6 | 84×23 |
| btnBnSave | SimpleButton | Lưu |  | 700,6 | 84×23 |
| btnAddBN | SimpleButton | Thêm bệnh nhân |  | 7,6 | 123×23 |
| btnAddFromExcel | SimpleButton | Thêm Bệnh nhân ARD từ excel |  | 131,6 | 193×23 |
| tabPage02 | XtraTabPage | Số lượng báo cáo theo tháng |  |  | 884×510 |
| label1 | Label | Nhận xét: |  | 1,6 | 55×13 |
| btnPrintExcel_01 | SimpleButton | In Excel |  | 559,3 | 75×24 |
| btnReport_01 | SimpleButton | Xuất báo cáo |  | 455,3 | 103×24 |
| labelControl11 | LabelControl | Từ ngày : |  | 8,8 | 47×13 |
| btnView_01 | SimpleButton | Xem |  | 385,3 | 69×24 |
| labelControl10 | LabelControl | Đến ngày : |  | 187,8 | 54×13 |
| tabPage03 | XtraTabPage | Thông tin bệnh nhân |  |  | 884×510 |
| label3 | Label | Nhận xét: |  | 5,6 | 55×13 |
| label2 | Label | Nhận xét: |  | 5,5 | 55×13 |
| btnPrintExcel02 | SimpleButton | In Excel |  | 532,6 | 75×24 |
| btnReport02 | SimpleButton | Xuất báo cáo |  | 428,6 | 103×24 |
| labelControl13 | LabelControl | Từ ngày : |  | 11,11 | 47×13 |
| btnView02 | SimpleButton | Xem |  | 358,6 | 69×24 |
| labelControl12 | LabelControl | Đến ngày : |  | 183,11 | 54×13 |
| tabPage04 | XtraTabPage | Thông tin về thuốc gây nghi ngờ ADR |  |  | 884×510 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainer_03 | SplitContainerControl | splitContainerControl2 |  | 2,2 | 880×506 |
| label5 | Label | Nhận xét: |  | 5,5 | 55×13 |
| label4 | Label | Nhận xét: |  | 4,9 | 55×13 |
| btnReport03 | SimpleButton | Xuất báo cáo |  | 393,6 | 103×24 |
| labelControl15 | LabelControl | Từ ngày : |  | 5,11 | 47×13 |
| btnView03 | SimpleButton | Xem |  | 323,6 | 69×24 |
| labelControl14 | LabelControl | đến ngày : |  | 160,11 | 52×13 |
| tabPage05 | XtraTabPage | Tổng kết phản ứng có hại của thuốc |  |  | 884×510 |
| ExportWord | SimpleButton | Xuất file Word |  | 150,68 | 111×24 |
| label7 | Label | Từ ngày : |  | 14,16 | 54×13 |
| label8 | Label | Đến ngày : |  | 8,46 | 61×13 |