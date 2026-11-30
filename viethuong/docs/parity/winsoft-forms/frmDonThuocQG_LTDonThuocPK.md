# `frmDonThuocQG_LTDonThuocPK` — Đơn thuốc QG \| LT đơn thuốc PK

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS/frmDonThuocQG_LTDonThuocPK.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › Đơn Thuốc QG - Liên Thông
- **Phân hệ kế hoạch:** Liên thông Đơn thuốc QG, Dược QG (GPP) · Luồng A · Mục 6.3 / 6.4 · GĐ A5
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_DTQG_SEND_DONTHUOC_CT_IU`, `p_DTQG_SEND_DONTHUOC_IU`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_loai_don_thuoc | Loại đơn thuốc | `loai_don_thuoc` |
| col_ma_don_thuoc | Mã đơn thuốc | `ma_don_thuoc` |
| col_ho_ten_benh_nhan | Họ và tên | `ho_ten_benh_nhan` |
| col_ngay_sinh_benh_nhan | Ngày sinh | `ngay_sinh_benh_nhan` |
| col_ma_dinh_danh_y_te | Mã định danh | `ma_dinh_danh_y_te` |
| col_ma_dinh_danh_cong_dan | Số CCCD | `ma_dinh_danh_cong_dan` |
| col_can_nang | Cân nặng | `can_nang` |
| col_gioi_tinh | Giới tính | `gioi_tinh` |
| col_ma_so_bao_hiem_y_te | Số thẻ BHYT | `ma_so_bao_hiem_y_te` |
| col_thong_tin_nguoi_giam_ho | Người giám hộ | `thong_tin_nguoi_giam_ho` |
| col_dia_chi | Địa chỉ | `dia_chi` |
| col_chan_doan | Chẩn đoán | `chan_doan` |
| col_luu_y | Lưu ý | `luu_y` |
| col_hinh_thuc_dieu_tri | Hình thức điều trị | `hinh_thuc_dieu_tri` |
| col_dot_dung_thuoc | Đợt dùng thuốc | `dot_dung_thuoc` |
| col_loi_dan | Lời dặn | `loi_dan` |
| col_so_dien_thoai_nguoi_kham_benh | Số ĐT | `so_dien_thoai_nguoi_kham_benh` |
| col_ngay_tai_kham | Số ngày TK | `ngay_tai_kham` |
| col_ngay_gio_ke_don | Ngày kê đơn | `ngay_gio_ke_don` |
| col_signature | Chữ ký | `signature` |
| col_ma_lt_bacsi | Mã BS LT | `ma_lt_bacsi` |
| col_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_id_vao_vien | id_vao_vien | `id_vao_vien` |
| col_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_ma_lt_cskcb | ma_lt_cskcb | `ma_lt_cskcb` |
| col_ma_lt_matkhau | ma_lt_matkhau | `ma_lt_matkhau` |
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
| colDetail_biet_duoc | Biệt dược | `biet_duoc` |
| colDetail_ten_thuoc | Tên thuốc | `ten_thuoc` |
| colDetail_don_vi_tinh | ĐVT | `don_vi_tinh` |
| colDetail_so_luong | Số lượng | `so_luong` |
| colDetail_cach_dung | Cách dùng | `cach_dung` |
| colDetail_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colDetail_RowID_General | RowID_General | `RowID_General` |
| colDetail_ObjectCode | ObjectCode | `ObjectCode` |
| colDetail_ObjectName | Đối Tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_SendDonThuoc | GridColumn | Gửi |  |  |  |
| col_DeleteDonThuoc | GridColumn | Xóa |  |  |  |
| labelControl4 | LabelControl | ~ |  | 145,10 | 8×13 |
| labelControl2 | LabelControl | Ngày: |  | 6,10 | 29×13 |
| butGetData | SimpleButton | Lấy dữ liệu |  | 529,4 | 97×24 |
| labelControl1 | LabelControl | Đối tượng: |  | 263,9 | 59×14 |
| Properties |  | Đã gửi |  |  |  |
| btnDongBoDonThuoc | SimpleButton | LT Đ.Thuốc QG |  | 870,5 | 126×24 |