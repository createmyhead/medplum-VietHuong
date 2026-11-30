# `frmGDBH_DanhSach` — BH \| Danh sách gửi giám định BHXH

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_DanhSach.cs` (loại `RibbonForm`)
- **Kích thước form:** 1043×487
- **Mở từ menu:** BHYT › BHYT › Giám Định BHYT › Danh sách In BV01 && Gửi GĐ BHXH
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmBHYT_UploadHSGDBHYT_130`](frmBHYT_UploadHSGDBHYT_130.md)
- **Stored procedure (qua BLL/DAL):** `p_130_xml1`, `p_130_xml11`, `p_130_xml13`, `p_130_xml2`, `p_130_xml3`, `p_130_xml4`, `p_130_xml5`, `p_view_ReportBH_List_Duyet`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_CreateDate | Ngày | `CreateDate` |
| col_search_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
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
| col_Ma_Ten_ICD10 | Mã ICD10 | `Ma_Ten_ICD10` |
| col_Ma_Ten_ICD10_KT | Mã ICD10 KT | `Ma_Ten_ICD10_KT` |
| col_Rate_SYT | % SYT | `Rate_SYT` |
| col_RateBHYT_Pay | % BHYT | `RateBHYT_Pay` |
| col_TotalSYTPay | SYT Trả | `TotalSYTPay` |
| col_MA_LK | MA_LK | `MA_LK` |
| col_TenKhoa | Khoa | `TenKhoa` |
| col_Ngay_KT_HS | Ngày KT HS | `Ngay_KT_HS` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| rdGiamDinh | RadioButton | Gửi GĐ |  | 449,8 | 59×17 |
| rdDaDuyet | RadioButton | Lưu BV, chưa gửi GĐ |  | 317,8 | 125×17 |
| rdChuaDuyet | RadioButton | Lưu BV01 |  | 232,8 | 70×17 |
| butExcel | SimpleButton | Excel |  | 581,6 | 58×20 |
| butSearch | SimpleButton | Xem |  | 520,6 | 61×20 |
| labelControl2 | LabelControl | ~ |  | 126,9 | 8×13 |
| labelControl1 | LabelControl | Ngày : |  | 7,10 | 32×13 |
| lbPath | LabelControl | Path xml: |  | 648,10 | 45×13 |
| btnClearPath | SimpleButton | ... |  | 973,7 | 26×20 |
| butPathSave | SimpleButton | ... |  | 947,7 | 26×20 |
| page_ChuaInBV01 | XtraTabPage | Danh sách Chưa InBV01 |  |  | 1037×458 |
| butSearchReciept | SimpleButton | Danh sách |  | 311,4 | 90×23 |
| lbFromDate | LabelControl | Ngày : |  | 4,9 | 32×13 |
| lbToDate | LabelControl | ~ |  | 167,9 | 8×13 |
| page_ChuaInBV02 | XtraTabPage | Đã In BV01 |  |  | 1037×458 |