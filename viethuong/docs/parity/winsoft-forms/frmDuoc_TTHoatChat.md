# `frmDuoc_TTHoatChat` — Tương tác hoạt chất thuốc

- **Tiêu đề gốc trong mã:** Tương tác hoạt chất thuốc
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmDuoc_TTHoatChat.cs` (loại `RibbonForm`)
- **Kích thước form:** 1014×546
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_UsageCode | Đ.Dùng | `UsageName` |
| col_Levels | Mức độ | `Levels` |
| col_Note | Diễn giải | `Note` |
| col_Reference_Source | Nguồn tham khảo | `Reference_Source` |
| col_Active_Code1 | Hoạt chất tương tác | `Active_Code1` |
| colActive_Active_Code | Mã HC | `Active_Code` |
| colActive_UsageCode | Đường dùng | `UsageCode` |
| colActive_Active_Name | Hoạt chất | `Active_Name` |
| col_Active_Code | Active_Code | `Active_Code` |
| col_RowID | RowID | `RowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupInfo | GroupControl | Hoạt chất  |  | 0,27 | 1014×519 |
| groupInfo | GroupControl | Chi Tiết Thuốc Hoạt Chất |  | 0,27 | 1014×519 |
| btnCancel | SimpleButton | Hủy |  | 854,492 | 80×23 |
| butEdit | SimpleButton | Sửa |  | 778,492 | 75×23 |
| butExit | SimpleButton | Thoát |  | 935,492 | 75×23 |