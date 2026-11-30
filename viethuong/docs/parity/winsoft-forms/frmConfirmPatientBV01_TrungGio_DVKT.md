# `frmConfirmPatientBV01_TrungGio_DVKT` — DS BỆNH NHÂN CÓ NGÀY, GIỜ THỰC HIỆN TRÙNG VỚI BN ĐANG LƯU

- **Tiêu đề gốc trong mã:** DS BỆNH NHÂN CÓ NGÀY, GIỜ THỰC HIỆN TRÙNG VỚI BN ĐANG LƯU
- **File nguồn:** `e.Medical/winHIS.Entry/frmConfirmPatientBV01_TrungGio_DVKT.cs` (loại `XtraForm`)
- **Kích thước form:** 1207×658
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Họ Tên | `PatientName` |
| col_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_ServiceName | DVKT | `ServiceName` |
| col_NGAY_YL | Ngay_YLenh | `NGAY_YL` |
| col_NGAY_KQ | Ngay_KQ | `NGAY_KQ` |
| col_DateInto | Ngay_VV | `DateInto` |
| col_DateOut | Ngay_RV | `DateOut` |
| col_MaDK_BHYT | Mã AX | `MaDK_BHYT` |
| col_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_EmployeeNameDoctor | Người TH | `EmployeeNameDoctor` |
| col_EmployeeNameDoctor_DOCKQ | Người Đọc KQ | `EmployeeNameDoctor_DOCKQ` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnThoat_Edit_HS | SimpleButton | Thoát && chỉnh sửa |  | 932,3 | 143×28 |
| labelControl8 | LabelControl | Ngày, giờ thực hiện trùng với những bệnh nhân đã được lập trước đó |  | 6,7 | 511×21 |
| btnThoat_Save_HS | SimpleButton | Thoát && lưu HS |  | 1078,3 | 121×28 |