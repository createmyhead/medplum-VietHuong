# `frmVP_BangKeHDNgay` — BC \| Bảng kê hóa đơn nộp sổ

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_BangKeHDNgay.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Bảng kê hóa đơn nộp sổ hằng ngày
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmPopupCancelServiceDetail`](frmPopupCancelServiceDetail.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_ReportDailyInvoice`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colResult_PatientName | Họ và tên | `PatientName` |
| colResult_PatientCode | Mã BN | `PatientCode` |
| colResult_PostingDate | Ngày | `PostingDate` |
| colResult_PatientGenderName | Giới tính | `PatientGenderName` |
| colResult_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colResult_ObjectName | Đối tượng | `ObjectName` |
| colResult_NoInvoice | Số HĐ | `NoInvoice` |
| colResult_ShiftWork | Ca | `ShiftWork` |
| colResult_EmployeeName | Người thu | `EmployeeName` |
| colResult_CashierName | Thu ngân | `CashierName` |
| colResult_EmployeeNameCancel | Người hủy | `EmployeeNameCancel` |
| colResult_CancelDate | Ngày hủy | `CancelDate` |
| colResult_BanksAccountCode | BanksAccountCode | `BanksAccountCode` |
| colResult_ReasonCancel | Lý do hủy | `ReasonCancel` |
| colResult_NoteBookName | Quyển sổ | `NoteBookName` |
| colResult_ReferenceCode | gridColumn1 | `ReferenceCode` |
| colResult_TotalBHYTPay | Tổng BHYT | `TotalBHYTPay` |
| colResult_BHYTPay | BHYT Trả | `BHYTPay` |
| colResult_TotalSYTPay | SYT Trả | `TotalSYTPay` |
| colResult_DichVu | Thu Phí | `DichVu` |
| colResult_TotalSurcharge | Phụ Thu | `TotalSurcharge` |
| colResult_Exemptions | Miễn giảm | `Exemptions` |
| colResult_TotalAmount | Thành tiền | `TotalAmount` |
| colResult_TotalPromotions | Ưu đãi | `TotalPromotions` |
| colResult_TotalPatientPay | Hoàn Ứng | `TotalPatientPay` |
| colResult_TotalReal | Thực thu | `TotalReal` |
| colResult_PatientPay | BN Đồng Chi Trả | `PatientPay` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Bảng kê doanh thu ngày |  | 0,0 | 801×469 |
| Properties |  | Chi phí nhà thuốc |  |  |  |
| labelControl2 | LabelControl | Tiêu đề báo cáo |  | 6,77 | 76×13 |
| Properties |  | Hóa đơn hủy |  |  |  |
| butPrintGrid | SimpleButton | In Grid |  | 228,141 | 68×37 |
| btnExcel | SimpleButton | In báo cáo |  | 145,141 | 81×37 |
| butOK | SimpleButton | Lấy số liệu |  | 61,141 | 82×37 |