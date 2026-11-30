# `frmGDBH_DanhSachBenhNhanTachToaThuoc` — Danh sách bệnh nhân tách toa thuốc BV01

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_DanhSachBenhNhanTachToaThuoc.cs` (loại `RibbonForm`)
- **Kích thước form:** 1043×487
- **Mở từ menu:** BHYT › BHYT › Giám Định BHYT › Danh sách theo dõi tách BV01
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_search_DateInto | Ngày vào | `DateInto` |
| col_search_PostingDate | Ngày | `PostingDate` |
| col_search_ReportID | ReportID | `ReportID` |
| col_search_Done | Đóng HS | `Done` |
| col_search_DateOut | Ngày ra | `DateOut` |
| col_search_EmployeeName | User cập nhật | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_search_Edit | GridColumn | C.Nhập |  |  |  |
| Properties |  | Đóng HS |  |  |  |
| butSearchReciept | SimpleButton | Danh sách |  | 385,4 | 90×23 |
| lbFromDate | LabelControl | Ngày : |  | 4,9 | 32×13 |
| lbToDate | LabelControl | ~ |  | 167,9 | 8×13 |