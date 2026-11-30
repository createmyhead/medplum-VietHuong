# `frmDuoc_DMATC` — Dược \| DM Hoạt chất

- **Tiêu đề gốc trong mã:** Khai báo hoạt chất ...
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DMATC.cs` (loại `RibbonForm`)
- **Kích thước form:** 779×456
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Danh mục ATC
- **Phân hệ kế hoạch:** Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN · Luồng A · Mục 5.16 · GĐ A6
- **Mở các form:** [`frmDuoc_TTHoatChat`](frmDuoc_TTHoatChat.md), [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Active_Code | Mã | `Active_Code` |
| col_Active_Name | Hoạt chất | `Active_Name` |
| col_UsageCode | Đường dùng | `UsageName` |
| col_STT | STT | `STT` |
| col_RowID | RowID | `RowID` |
| colUsage_UsageCode | Mã | `UsageCode` |
| colUsage_UsageName | Đường dùng | `UsageName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnInGird | SimpleButton | In Gird |  | 618,0 | 67×23 |
| btnImpExcel | SimpleButton | Import Excel |  | 686,0 | 92×23 |