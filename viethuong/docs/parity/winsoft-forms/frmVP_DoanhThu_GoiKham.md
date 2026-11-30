# `frmVP_DoanhThu_GoiKham` —  VP \| Thống kê gói khám

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_DoanhThu_GoiKham.cs` (loại `RibbonForm`)
- **Kích thước form:** 1074×546
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống kê gói khám
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colTH_ServicePackageCode | Mã Gói | `ServicePackageCode` |
| colTH_ServicePackageName | Gói Khám | `ServicePackageName` |
| colTH_Amount | T. Tiền | `Amount` |
| colTH_Quanlity | Số lượt | `Quanlity` |
| colCT_CreateDate | Ngày Vào | `CreateDate` |
| colCT_ServicePackageName | Gói Khám | `ServicePackageName` |
| colCT_Amount | T. Tiền | `Amount` |
| colCT_PatientCode | Mã KH | `PatientCode` |
| colCT_PatientName | Tên KH | `PatientName` |
| colCT_PatientGender | Giới Tính | `PatientGender` |
| colCT_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| colCT_PatientMobile | Điện Thoại | `PatientMobile` |
| colGK_ServicePackageCode | Mã | `ServicePackageCode` |
| colGK_ServicePackageName | Gói Khám | `ServicePackageName` |
| col_result_PatientCode | Mã BN | `PatientCode` |
| col_result_PatientName | Họ và tên | `PatientName` |
| col_result_PatientAge | Tuổi | `PatientAge` |
| col_result_ObjectName | Đối tượng | `ObjectName` |
| col_result_PatientGenderName | Giới tính | `PatientGenderName` |
| col_result_ServiceName | Dịch vụ | `ServiceName` |
| col_result_ServicePrice | Giá | `ServicePrice` |
| col_result_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_result_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_result_ServiceGroupName | Nhóm dịch vụ | `ServiceGroupName` |
| col_result_WorkDate | Ngày | `WorkDate` |
| col_result_DepartmentName | Phòng thực hiện | `DepartmentName` |
| col_result_DepartmentNameOrder | Phòng chỉ định | `DepartmentNameOrder` |
| col_result_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_result_PatientAddress | Địa chỉ | `PatientAddress` |
| col_result_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_result_EmployeeNameOrder | BS Chỉ định | `EmployeeNameOrder` |
| col_result_Quantity | SL | `Quantity` |
| col_result_Amount_DisparityPrice | T.Tiền | `Amount_DisparityPrice` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông tin tìm kiếm |  | 0,0 | 1074×546 |
| pageReport_TH | XtraTabPage | Báo cáo TH |  |  | 1064×432 |
| pageReport_CT | XtraTabPage | Báo cáo CT |  |  | 1064×432 |
| butPrint | SimpleButton | In |  | 853,6 | 81×37 |
| Properties |  | Chưa T.Toán |  |  |  |
| btnPrintGrid | SimpleButton | Excel Grid |  | 752,6 | 100×37 |
| butOK | SimpleButton | Xem số liệu |  | 658,6 | 93×37 |
| labelControl3 | LabelControl | Gói khám: |  | 13,36 | 54×14 |