# `frmImmMenuTimes` — TC \| Lịch tiêm chủng

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmImmMenuTimes.cs` (loại `RibbonForm`)
- **Kích thước form:** 965×579
- **Mở từ menu:** Tiêm Chủng › Tiêm chủng - Thực hiện › Khai báo lịch tiêm chủng
- **Phân hệ kế hoạch:** Tiêm chủng · Luồng A · Mục 5.12 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Title | Tiêm chủng | `Title` |
| col_Note | Ghi chú | `Note` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_ServiceCode | Dịch vụ | `ServiceCode` |
| colRepService_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| colRepService_ServiceName | Dịch vụ | `ServiceName` |
| colRepService_ServiceCode | ServiceCode | `ServiceCode` |
| colRepService_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_TimesEntryID | TimesEntryID | `TimesEntryID` |
| col_Details_ServiceCode | Dịch vụ | `ServiceCode` |
| col_Details_DoseNoID | Mũi tiêm | `DoseNoID` |
| col_Details_DayTimes | Số ngày | `DayTimes` |
| col_Details_TimesDetailID | TimesDetailID | `TimesDetailID` |
| col_Details_DayTimesCome | Số ngày mũi tiêm tiếp theo | `DayTimesCome` |
| col_Details_Note | Ghi chú | `Note` |
| col_Details_Warning | Cảnh báo | `Warning` |
| colSer_ServiceName | Tiêm chủng | `ServiceName` |
| colSer_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| colSer_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| colSer_ServiceCode | ServiceCode | `ServiceCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtTitle | TextEdit | Tiêm chủng  |  | 73,25 | 352×20 |
| FindTextBox |  | \ |  |  |  |
| FindTextBox |  | \ |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| slipMain | SplitContainerControl | splitContainerControl1 |  | 0,0 | 965×579 |
| groupList | GroupControl | Thông tin lịch tiêm chủng |  | 0,0 | 522×579 |
| tabPage01 | XtraTabPage | Lịch tiêm chủng |  |  | 432×551 |
| butDelete | SimpleButton | Hủy |  | 239,4 | 75×26 |
| butEdit | SimpleButton | Sửa |  | 163,4 | 75×26 |
| butNew | SimpleButton | Mới |  | 5,4 | 78×26 |
| butSave | SimpleButton | Lưu |  | 84,4 | 78×26 |
| labelControl3 | LabelControl | Dịch vụ : |  | 23,6 | 47×13 |
| labelControl1 | LabelControl | Lịch tiêm : |  | 13,50 | 57×13 |
| labelControl9 | LabelControl | Tiêu đề : |  | 23,28 | 47×13 |