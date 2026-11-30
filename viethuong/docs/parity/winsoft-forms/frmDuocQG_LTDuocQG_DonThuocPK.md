# `frmDuocQG_LTDuocQG_DonThuocPK` — DQG \| LT Đơn thuốc KB

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS/frmDuocQG_LTDuocQG_DonThuocPK.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - LT Đơn thuốc KB
- **Phân hệ kế hoạch:** Liên thông Đơn thuốc QG, Dược QG (GPP) · Luồng A · Mục 6.3 / 6.4 · GĐ A5
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ma_don_thuoc_co_so_kcb | Mã đơn thuốc cơ sở | `ma_don_thuoc_co_so_kcb` |
| col_ma_co_so_kcb | Mã cơ sở KCB | `ma_co_so_kcb` |
| col_ten_co_so_kcb | Tên cơ sở KCB | `ten_co_so_kcb` |
| col_ma_khoa | Mã khoa | `ma_khoa` |
| col_ten_khoa | Tên khoa | `ten_khoa` |
| col_ma_benh_nhan | Mã BN | `ma_benh_nhan` |
| col_ho_ten | Họ tên | `ho_ten` |
| col_tuoi_benh_nhan | Tuổi | `tuoi` |
| col_gioi_tinh | Giới tính | `gioi_tinh` |
| col_can_nang | Cân nặng | `can_nang` |
| col_chieu_cao | Chiều cao | `chieu_cao` |
| col_dia_chi | Địa chỉ | `dia_chi` |
| col_ma_benh | Mã bệnh | `ma_benh` |
| col_ten_benh | Tên bệnh | `ten_benh` |
| col_ngay_ke_don | Ngày kê đơn | `ngay_ke_don` |
| col_id_vao_vien | id_vao_vien | `id_vao_vien` |
| col_ma_don_thuoc_quoc_gia | Mã đơn thuốc Dược QG | `ma_don_thuoc_quoc_gia` |
| col_DepartmentCode | DepartmentCode | `DepartmentCode` |
| gridColumn14 | Mã KP | `DepartmentCode` |
| gridColumn15 | Khoa phòng | `DepartmentName` |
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
| colDetail_ma_don_thuoc_co_so_kcb | Mã đơn thuốc cơ sở | `ma_don_thuoc_co_so_kcb` |
| colDetail_ItemCode | Item Code | `ItemCode` |
| colDetail_ma_thuoc | Mã thuốc dược QG | `ma_thuoc` |
| colDetail_ten_thuoc | Tên thuốc | `ten_thuoc` |
| colDetail_don_vi_tinh | ĐVT | `don_vi_tinh` |
| colDetail_ham_luong | Hàm lượng | `ham_luong` |
| colDetail_lieu_dung | Liều dùng | `lieu_dung` |
| colDetail_so_dang_ky | Số ĐK | `so_dang_ky` |
| colDetail_so_luong | Số lượng | `so_luong` |
| colDetail_duong_dung | Đường dùng | `duong_dung` |
| colDetail_RowIDInventoryGumshoe | RowIDInventoryGumshoe | `RowIDInventoryGumshoe` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_SendDonThuoc | GridColumn | Gửi |  |  |  |
| col_DeleteDonThuoc | GridColumn | Xóa |  |  |  |
| labelControl1 | LabelControl | Phòng khám: |  | 262,10 | 62×13 |
| labelControl4 | LabelControl | ~ |  | 145,10 | 8×13 |
| labelControl2 | LabelControl | Ngày : |  | 6,10 | 32×13 |
| butGetData | SimpleButton | Lấy dữ liệu |  | 623,5 | 82×24 |
| Properties |  | Đã gửi |  |  |  |
| btnDongBoDonThuoc | SimpleButton | Liên thông đơn thuốc |  | 865,5 | 131×24 |