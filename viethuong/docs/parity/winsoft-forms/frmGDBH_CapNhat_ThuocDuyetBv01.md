# `frmGDBH_CapNhat_ThuocDuyetBv01` — BH \| Cập nhật hồ sơ duyệt BV01

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_CapNhat_ThuocDuyetBv01.cs` (loại `RibbonForm`)
- **Kích thước form:** 1043×487
- **Mở từ menu:** BHYT › BHYT › Giám Định BHYT › Cập nhật QL tồn thuốc duyệt BV01
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode_Done | Mã bệnh nhân | `PatientCode` |
| col_PatientName_Done | Tên bệnh nhân | `PatientName` |
| col_ItemCode | Mã Thuốc | `ItemCode` |
| col_ItemName | Thuốc - VTTH | `ItemName` |
| col_Active | Hoạt chất | `Active` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Quantity | Số lượng | `Quantity` |
| col_ReportID | Mã LK | `ReportID` |
| col_PostingDate | Ngày cập nhật | `PostingDate` |
| col_DateInto | Ngày vào | `DateInto` |
| col_DateOut | Ngày ra | `DateOut` |
| col_Amount | T.Tiền | `Amount` |
| col_NGAY_YL | NGAY_YL | `NGAY_YL` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butUpdate_GuiHS | SimpleButton | Cập nhật HS |  | 335,5 | 101×27 |
| butSearch | SimpleButton | Xem |  | 251,5 | 82×27 |
| labelControl2 | LabelControl | ~ |  | 144,9 | 9×16 |
| labelControl1 | LabelControl | Ngày: |  | 7,10 | 33×16 |