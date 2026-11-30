# `frmVP_DoanhThuBSThucHien` — BC \| Thống kê số ca bác sĩ thực hiện

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_DoanhThuBSThucHien.cs` (loại `RibbonForm`)
- **Kích thước form:** 897×546
- **Mở từ menu:** Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê số ca bác sĩ thực hiện
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colType_TypeName | Bệnh nhân | `TypeName` |
| colType_RowID | RowID | `RowID` |
| colDT_ObjectCode | Mã | `ObjectCode` |
| colDT_ObjectName | Đối tượng | `ObjectName` |
| colDV_ServiceCode | Mã | `ServiceCode` |
| colDV_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| colDoctor_EmployeeCode | Mã bác sỹ | `EmployeeCode` |
| colDoctor_EmployeeName | Họ và Tên | `EmployeeName` |
| colService_ServiceGroupCode | Mã | `ServiceGroupCode` |
| colService_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colCate_ServiceCategoryCode | Mã loại | `ServiceCategoryCode` |
| colCate_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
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
| col_result_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_result_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_result_DateIn | Ngày vào | `DateIn` |
| col_result_EmployeeNameDoctor | BS Thực hiện | `EmployeeNameDoctor` |
| col_result_Quantity | SL | `Quantity` |
| col_result_Amount | T.Tiền | `Amount` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| val3 |  | Biểu Đồ CĐHA PIECHART |  |  |  |
| val3 |  | Biểu Đồ XN DOUGHCHART |  |  |  |
| mnoTitle | MemoEdit | THỐNG KÊ SỐ CA CHI TIẾT |  | 94,233 | 238×59 |
| mnoTitle | MemoEdit | THỐNG KÊ SỐ CA TỔNG HỢP |  | 94,233 | 238×59 |
| groupControl2 | GroupControl | Thông tin tìm kiếm |  | 0,0 | 897×546 |
| labelControl1 | LabelControl | Bệnh nhân : |  | 24,190 | 67×14 |
| Properties |  | Mẫu báo cáo tổng hợp số ca thực hiện |  |  |  |
| Properties |  | Mẫu báo cáo chi tiết |  |  |  |
| Properties |  | Thanh toán |  |  |  |
| pageReport | XtraTabPage | Báo cáo |  |  | 553×494 |
| pageBieuDo | XtraTabPage | Biểu đồ |  |  | 553×494 |
| btnPrintGrid | SimpleButton | In theo Grid |  | 228,373 | 89×30 |
| labelControl8 | LabelControl | Đối tượng: |  | 32,214 | 59×14 |
| labelControl3 | LabelControl | Nhóm dịch vụ: |  | 12,101 | 79×14 |
| butOK | SimpleButton | Xem số liệu |  | 70,373 | 96×30 |
| labelControl6 | LabelControl | Tiêu đề:  |  | 41,236 | 50×14 |
| labelControl19 | LabelControl | Bác sỹ: |  | 53,167 | 38×14 |
| butPrint | SimpleButton | In |  | 167,373 | 60×30 |
| labelControl7 | LabelControl | DV kỹ thuật: |  | 21,145 | 70×14 |
| labelControl4 | LabelControl | Loại dịch vụ: |  | 23,122 | 68×14 |