# `frmDuocQG_LTDuocQG_PhieuNhap` — DQG \| LT Phiếu nhập nhà thuốc GPP

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS/frmDuocQG_LTDuocQG_PhieuNhap.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT Phiếu nhập từ cơ sở GPP
- **Phân hệ kế hoạch:** Liên thông Đơn thuốc QG, Dược QG (GPP) · Luồng A · Mục 6.3 / 6.4 · GĐ A5
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_rowid | rowid | `rowid` |
| col_ma_co_so | Mã cơ sở GPP | `ma_co_so` |
| col_ma_phieu | Mã phiếu nhập | `ma_phieu` |
| col_so_hoa_don | Số HĐ | `so_hoa_don` |
| col_loai_phieu_nhap | Loại phiếu nhập | `loai_phieu_nhap` |
| col_ghi_chu | Ghi chú | `ghi_chu` |
| col_ten_co_so_cung_cap | Nhà cung cấp | `ten_co_so_cung_cap` |
| col_ma_nha_cung_cap | ma_nha_cung_cap | `ma_nha_cung_cap` |
| col_ngay_nhap | Ngày nhập | `ngay_nhap` |
| colDepartmentCode | Mã KP | `DepartmentCode` |
| colDepartmentName | Khoa phòng | `DepartmentName` |
| gridColumn1 | Mã BN | `PatientCode` |
| gridColumn2 | Ngày | `PostingDate` |
| gridColumn3 | Họ tên | `PatientName` |
| gridColumn4 | Tuổi | `PatientAge` |
| gridColumn5 | Đối tượng | `ObjectName` |
| gridColumn6 | Giới tính | `PatientGenderName` |
| gridColumn7 | Địa chỉ | `PatientAddress` |
| gridColumn8 | Mã bệnh | `ICD10_Ma` |
| gridColumn9 | Tên bệnh | `ICD10_Ten` |
| gridColumn10 | Chọn | `Chon` |
| gridColumn11 | RowID_Medicines | `RowID_Medicines` |
| gridColumn12 | PatientReceiveID | `PatientReceiveID` |
| gridColumn13 | MedicalRecordCode | `MedicalRecordCode` |
| colDetail_ma_phieu | Mã phiếu | `ma_phieu` |
| colDetail_ItemCode | Item Code | `ItemCode` |
| colDetail_ma_thuoc | Mã thuốc dược QG | `ma_thuoc` |
| colDetail_ten_thuoc | Tên thuốc | `ten_thuoc` |
| colDetail_so_lo | Số lô | `so_lo` |
| colDetail_ngay_san_xuat | Ngày SX | `ngay_san_xuat` |
| colDetail_han_dung | Hạn dùng | `han_dung` |
| colDetail_don_vi_tinh | ĐVT | `don_vi_tinh` |
| colDetail_so_dklh | Số ĐK | `so_dklh` |
| colDetail_so_luong | Số lượng | `so_luong` |
| colDetail_don_gia | Đ.Giá | `don_gia` |
| colDetail_rowIDWarehousingDetail | RowIDInventoryGumshoe | `rowIDWarehousingDetail` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_SendPhieuNhap | GridColumn | Gửi |  |  |  |
| col_DeletePhieuNhap | GridColumn | Xóa |  |  |  |
| labelControl4 | LabelControl | ~ |  | 200,10 | 8×13 |
| labelControl2 | LabelControl | Phiếu nhập ngày: |  | 6,10 | 84×13 |
| butGetData | SimpleButton | Lấy dữ liệu |  | 378,5 | 82×24 |
| Properties |  | Đã gửi |  |  |  |
| btnDongBoDonThuoc | SimpleButton | Liên thông phiếu nhập |  | 851,5 | 145×24 |