# `frmGDBH_CapNhatHSGuiGD` — BH \| Cập nhật hồ sơ gửi GĐ BHYT

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_CapNhatHSGuiGD.cs` (loại `RibbonForm`)
- **Kích thước form:** 1043×487
- **Mở từ menu:** BHYT › BHYT › Giám Định BHYT › Cập nhật BV01 gửi hồ sơ giám định
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_ReportBHYT_Upd_SendFile_ReportID`, `p_view_ReportBH_List_Duyet`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode_Done | Mã BN | `PatientCode` |
| col_PatientName_Done | Họ và tên | `PatientName` |
| col_TotalReal_Done | Thực thu | `TotalReal` |
| col_BHYTPay_Done | BHYT Trả | `BHYTPay` |
| col_PatientPay_Done | Thu phí | `PatientPay` |
| col_Exemptions_Done | Miễn giảm | `Exemptions` |
| col_ObjectName_Done | Đối tượng | `ObjectName` |
| col_EmployeeName | User in BV01 | `EmployeeName` |
| col_TotalSurcharge | Phụ thu | `TotalSurcharge` |
| col_RateExemptions | Tỉ lệ giảm | `RateExemptions` |
| col_RateSurcharge | Tỉ lệ phụ thu | `RateSurcharge` |
| col_TotalAmount | Tổng Cộng | `TotalAmount` |
| col_ReportID | R_ID | `ReportID` |
| col_PostingDate | Ngày cập nhật | `PostingDate` |
| col_DateInto | Ngày vào | `DateInto` |
| col_DateOut | Ngày ra | `DateOut` |
| col_SendFile | HS Đã gửi | `SendFile` |
| col_Ma_Ten_ICD10 | Mã ICD10 | `Ma_Ten_ICD10` |
| col_Rate_SYT | % SYT | `Rate_SYT` |
| col_RateBHYT_Pay | % BHYT | `RateBHYT_Pay` |
| col_TotalSYTPay | SYT Trả | `TotalSYTPay` |
| col_MA_LK | MA_LK | `MA_LK` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| rdGiamDinh | RadioButton | Gửi GĐ |  | 500,10 | 63×18 |
| rdDaDuyet | RadioButton | Lưu BV, chưa gửi GĐ |  | 349,10 | 141×18 |
| rdChuaDuyet | RadioButton | Lưu BV01 |  | 265,10 | 79×18 |
| butUpdate_GuiHS | SimpleButton | Cập nhật HS |  | 663,6 | 101×27 |
| butSearch | SimpleButton | Xem |  | 579,6 | 82×27 |
| labelControl2 | LabelControl | ~ |  | 144,9 | 9×16 |
| labelControl1 | LabelControl | Ngày: |  | 7,10 | 33×16 |
| butUpdate_HuyCapNhat | SimpleButton | Hủy HS gửi GĐ |  | 919,6 | 121×27 |