# `frmKB_DSDongHSBA_ChuaThanhToanVP` — Danh sách đóng HSBA chưa thanh toán viện phí

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_DSDongHSBA_ChuaThanhToanVP.cs` (loại `RibbonForm`)
- **Kích thước form:** 1155×487
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Danh sách bệnh nhân đóng HSBA tự động
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | ID BN | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_EmployeeNameDoctor | Bác sỹ điều trị | `EmployeeNameDoctor` |
| col_DepartmentName | Phòng điều trị | `DepartmentName` |
| col_ServiceName | Công khám | `ServiceName` |
| col_WorkDate | Ngày Khám | `WorkDate` |
| col_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butOK | SimpleButton | Lấy số liệu |  | 361,5 | 81×23 |
| labelControl1 | LabelControl | ~ |  | 143,10 | 8×13 |
| labelControl2 | LabelControl | Ngày : |  | 3,10 | 32×13 |
| Properties |  | Đã thanh toán |  |  |  |