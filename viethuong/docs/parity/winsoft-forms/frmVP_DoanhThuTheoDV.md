# `frmVP_DoanhThuTheoDV` — Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_DoanhThuTheoDV.cs` (loại `RibbonForm`)
- **Kích thước form:** 897×546
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_result_PatientCode | Mã BN | `PatientCode` |
| col_result_PatientName | Họ và tên | `PatientName` |
| col_result_PatientAge | Tuổi | `PatientAge` |
| col_result_ObjectName | Đối tượng | `ObjectName` |
| col_result_PatientGenderName | Giới tính | `PatientGenderName` |
| col_result_ServiceName | Dịch vụ | `ServiceName` |
| col_result_ServicePrice | Giá | `ServicePrice` |
| col_result_DisparityPrice | Chênh lệch | `DisparityPrice` |
| col_result_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_result_ServiceGroupName | Nhóm dịch vụ | `ServiceGroupName` |
| col_result_WorkDate | Ngày | `WorkDate` |
| col_result_DepartmentName | Phòng thực hiện | `DepartmentName` |
| col_result_DepartmentNameOrder | Phòng chỉ định | `DepartmentNameOrder` |
| col_result_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_result_PatientAddress | Địa chỉ | `PatientAddress` |
| col_result_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_result_DateIn | Ngày vào | `DateIn` |
| col_result_DateOut | Ngày ra | `DateOut` |
| col_result_EmployeeNameOrder | User Chỉ định | `EmployeeNameOrder` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông tin tìm kiếm |  | 0,0 | 897×546 |
| xtraTabPage1 | XtraTabPage | Kết quả |  |  | 887×495 |
| btnPrintGrid | SimpleButton | In theo Grid |  | 196,102 | 100×26 |
| labelControl3 | LabelControl | Nhóm dịch vụ: |  | 8,79 | 68×13 |
| butOK | SimpleButton | Xem số liệu |  | 76,102 | 95×26 |