# `frmDuocQG_LTDuocQG_ToaThuocBanLe` — DQG \| LT HĐ bán lẻ nhà thuốc

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS/frmDuocQG_LTDuocQG_ToaThuocBanLe.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT HĐ thuốc bán lẻ cơ sở GPP
- **Phân hệ kế hoạch:** Liên thông Đơn thuốc QG, Dược QG (GPP) · Luồng A · Mục 6.3 / 6.4 · GĐ A5
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ma_hoa_don | Mã hóa đơn | `ma_hoa_don` |
| col_ma_don_thuoc_quoc_gia | Mã đơn thuốc QG | `ma_don_thuoc_quoc_gia` |
| col_ngay_ban | Ngày bán | `ngay_ban` |
| col_ho_ten_nguoi_ban | Họ tên người bán | `ho_ten_nguoi_ban` |
| col_ho_ten_khach_hang | Họ tên khách hàng | `ho_ten_khach_hang` |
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
| colDetail_ma_don_thuoc_quoc_gia | Mã đơn thuốc QG | `ma_don_thuoc_quoc_gia` |
| colDetail_ItemCode | Item Code | `ItemCode` |
| colDetail_ma_thuoc | Mã thuốc dược QG | `ma_thuoc` |
| colDetail_ten_thuoc | Tên thuốc | `ten_thuoc` |
| colDetail_so_lo | Số lô | `so_lo` |
| colDetail_ngay_san_xuat | Ngày SX | `ngay_san_xuat` |
| colDetail_han_dung | Hạn dùng | `han_dung` |
| colDetail_don_vi_tinh | ĐVT | `don_vi_tinh` |
| colDetail_ham_luong | Hàm lượng | `ham_luong` |
| colDetail_so_luong | Số lượng | `so_luong` |
| colDetail_don_gia | Đ.Giá | `don_gia` |
| colDetail_thanh_tien | T.Tiền | `thanh_tien` |
| colDetail_ty_le_quy_doi | Tỷ lệ quy đổi | `ty_le_quy_doi` |
| colDetail_lieu_dung | Liều dùng | `lieu_dung` |
| colDetail_so_dang_ky | Số ĐK | `so_dang_ky` |
| colDetail_duong_dung | Đường dùng | `duong_dung` |
| colDetail_RowIDInventoryGumshoe | RowIDInventoryGumshoe | `RowIDInventoryGumshoe` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_SendDonThuoc | GridColumn | Gửi |  |  |  |
| col_DeleteDonThuoc | GridColumn | Xóa |  |  |  |
| labelControl4 | LabelControl | ~ |  | 145,10 | 8×13 |
| labelControl2 | LabelControl | Ngày : |  | 6,10 | 32×13 |
| butGetData | SimpleButton | Lấy dữ liệu |  | 323,5 | 82×24 |
| Properties |  | Đã gửi |  |  |  |
| btnDongBoDonThuoc | SimpleButton | Liên thông HĐ thuốc |  | 865,5 | 131×24 |