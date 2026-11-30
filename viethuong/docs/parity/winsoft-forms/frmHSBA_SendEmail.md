# `frmHSBA_SendEmail` — Gửi hồ sơ qua Email

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmHSBA_SendEmail.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Chăm sóc KH › Gửi hồ sơ qua Email
- **Phân hệ kế hoạch:** CSKH: SMS, email, người giới thiệu · Luồng A · Mục 5.14 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colEmail_Email | Email | `Email` |
| colEmail_SMTP | SMTP | `SMTP` |
| col_List_CreateDate | Ngày Vào | `CreateDate` |
| col_List_PatientName | Họ tên bệnh nhân | `PatientName` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_DiagnosisCode | C. Đoán Ban đầu | `DiagnosisCode` |
| col_List_DiagnosisNameIn | ICD10 Vào | `DiagnosisNameIn` |
| col_List_ObjectName | Đối Tượng | `ObjectName` |
| col_List_DiagnosisNameOut | ICD10 Ra | `DiagnosisNameOut` |
| col_List_ResultName | Xử Trí | `ResultsName` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_AdvicesOut | T.Trạng Ra Về | `AdvicesOut` |
| col_List_Chon | Chọn | `Chon` |
| col_List_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_List_EmployeeNameDoctor | BS Điều Trị | `EmployeeNameDoctor` |
| col_List_DepartmentName | Phòng Khám | `DepartmentName` |
| col_List_MaKhoa | MaKhoa | `MaKhoa` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Lọc Dữ Liệu |  | 0,0 | 880×487 |
| Properties |  | HS đã gửi |  |  |  |
| butUpload | SimpleButton | Gửi hồ sơ |  | 233,202 | 86×23 |
| labelControl2 | LabelControl | Loại Email : |  | 24,136 | 53×13 |
| labelControl1 | LabelControl | Email gửi : |  | 28,158 | 49×13 |
| labelControl3 | LabelControl | SMTP : |  | 44,180 | 33×13 |
| butReload | SimpleButton | Lấy số liệu |  | 234,104 | 85×23 |