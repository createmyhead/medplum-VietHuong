# `frmDuoc_ShipmentDateEnd` — Dược \| Cập nhật số lô, hạn dùng

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_ShipmentDateEnd.cs` (loại `RibbonForm`)
- **Kích thước form:** 1536×487
- **Mở từ menu:** Dược › Dược nhà thuốc › Cập nhật phiếu nhập › Cập nhật lô, hạn dùng, ...
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_ViewShipmentDateEnd`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_ItemName | Tên - nội dung | `ItemName` |
| col_Active | Hoạt chất | `Active` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_GroupName | Nhóm thuốc | `GroupName` |
| col_ShipmentNew | Lô | `ShipmentNew` |
| col_DateEndNew | Hạn dùng | `DateEndNew` |
| col_Delete | Chọn | `Delete` |
| col_Shipment | Shipment | `Shipment` |
| col_DateEnd | DateEnd | `DateEnd` |
| col_RowID | RowID | `RowID` |
| col_IDWarehousingDetail | IDWarehousingDetail | `IDWarehousingDetail` |
| col_DateBegin | Ngày SX | `DateBegin` |
| col_SODKGP | SỐ ĐKGP | `SODKGP` |
| col_WarehousingCode | Mã Ph. Nhập | `WarehousingCode` |
| col_lk_ItemCode | ItemCode | `ItemCode` |
| col_lk_ItemName | Thuốc - vtth | `ItemName` |
| col_lk_Active | Hoạt chất | `Active` |
| col_lk_ItemContent | Hàm lượng | `ItemContent` |
| col_lk_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_lk_UsageName | Đường dùng | `UsageName` |
| col_lk_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_lk_SODKGP | Số ĐK | `SODKGP` |
| col_ImportDate | Ng. Nhập | `ImportDate` |
| col_InvoiceNnumber | Số HĐ | `InvoiceNnumber` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btRefresh | SimpleButton | Xem |  | 717,10 | 110×35 |
| butSave | SimpleButton | Cập nhật |  | 1422,10 | 110×35 |
| labelControl1 | LabelControl | Thuốc - VTTH: |  | 4,18 | 107×19 |