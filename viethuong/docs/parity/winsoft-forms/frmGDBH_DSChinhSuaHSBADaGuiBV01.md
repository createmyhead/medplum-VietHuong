# `frmGDBH_DSChinhSuaHSBADaGuiBV01` — BHYT \| DS chỉnh sửa HSBA đã gửi BV01

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_DSChinhSuaHSBADaGuiBV01.cs` (loại `RibbonForm`)
- **Kích thước form:** 1043×487
- **Mở từ menu:** BHYT › Cập nhật thông tin BV01 › DS chỉnh sửa HSBA khi đã gửi BV01
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmBHYT_UploadHSGDBHYT_130`](frmBHYT_UploadHSGDBHYT_130.md)
- **Stored procedure (qua BLL/DAL):** `p_130_xml1`, `p_130_xml11`, `p_130_xml13`, `p_130_xml2`, `p_130_xml3`, `p_130_xml4`, `p_130_xml5`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode_Done | Mã bệnh nhân | `PatientCode` |
| col_PatientName_Done | Tên bệnh nhân | `PatientName` |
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
| col_ReportID | ReportID | `ReportID` |
| col_PostingDate | Ngày cập nhật | `PostingDate` |
| col_DateInto | Ngày vào | `DateInto` |
| col_DateOut | Ngày ra | `DateOut` |
| col_SendFile | HS Đã gửi | `SendFile` |
| col_ICD10_Custom | Mã ICD | `ICD10_Custom` |
| col_Rate_SYT | % SYT | `Rate_SYT` |
| col_RateBHYT_Pay | % BHYT | `RateBHYT_Pay` |
| col_TotalSYTPay | SYT Trả | `TotalSYTPay` |
| col_Symptoms | CĐ Ban đầu | `Symptoms` |
| col_ICD10_KT | ICD10 KT | `ICD10_KT` |
| col_DIEN_BIEN | Diễn biến bệnh | `DIEN_BIEN` |
| col_MA_LK | MA_LK | `MA_LK` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkDagui | CheckBox | Đã gửi |  | 227,9 | 58×17 |
| butSearch | SimpleButton | Xem |  | 292,6 | 61×21 |
| labelControl2 | LabelControl | ~ |  | 126,9 | 8×13 |
| labelControl1 | LabelControl | Ngày : |  | 7,10 | 32×13 |
| lbPath | LabelControl | Path xml : |  | 526,10 | 48×13 |
| btnClearPath | SimpleButton | ... |  | 979,7 | 26×20 |
| butPathSave | SimpleButton | ... |  | 953,7 | 26×20 |