# `frmDuoc_DMChuyenMon` — Dược \| DM Chuyên môn

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DMChuyenMon.cs` (loại `RibbonForm`)
- **Kích thước form:** 1255×600
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Danh mục chuyên môn
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_MaBYT_PK | Mã BYT Hợp Nhân | `MaBYT_PK` |
| col_ActiceCode_BYT | Mã hoạt chất BYT | `ActiceCode_BYT` |
| col_ActiceName | Tên hoạt chất | `ActiceName` |
| col_ActiceName_Intoa | Tên hoạt chất (in toa) | `ActiceName_Intoa` |
| col_ATC_Code | Mã ATC  | `ATC_Code` |
| col_UsageCode_PK | Mã đường dùng PK | `UsageCode_PK` |
| col_ItemContent_PK | Hàm lượng PK | `ItemContent_PK` |
| col_Tuyen | Tuyến | `Tuyen` |
| col_Nhom_Thuoc | Nhóm thuốc | `Nhom_Thuoc` |
| col_GN_HTT_TC_DPH | GN/HTT/TC - DPH | `GN_HTT_TC_DPH` |
| col_KD_KKD | KĐ/KKĐ | `KD_KKD` |
| col_Toxic_Dose | Liều độc | `Toxic_Dose` |
| col_Note | Lời dặn (khi sử dụng thuốc) | `Note` |
| col_VENCode | Phân loại VEN | `VEN` |
| colVen_VENCode | Mã | `VENCode` |
| colVen_VENName | Ven | `VENName` |
| col_Generic_BD | Phân loại ABC | `ABC` |
| col_ContentWarning_Medi | H.lượng (Cảnh báo) kê toa/ ngày | `ContentWarning_Medi` |
| view_UsageCode | Mã | `UsageCode` |
| view_UsageName | Tên | `UsageName` |
| view_UoMCode | Mã | `UnitOfMeasureCode` |
| view_UoM_Name | Tên | `UnitOfMeasureName` |
| view_ItemCategoryCode | Mã | `ItemCategoryCode` |
| view_ItemCategoryName | Tên | `ItemCategoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl1 | GroupControl | Chuyên môn thuốc & vật tư y tế |  | 0,0 | 1255×600 |
| btnImpExcel | SimpleButton | Import Excel |  | 1157,26 | 93×23 |
| btnInGird | SimpleButton | In Gird |  | 1089,26 | 67×23 |