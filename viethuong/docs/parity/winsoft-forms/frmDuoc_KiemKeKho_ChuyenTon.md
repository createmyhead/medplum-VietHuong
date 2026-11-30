# `frmDuoc_KiemKeKho_ChuyenTon` — Báo cáo nhập xuất tồn kho

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_KiemKeKho_ChuyenTon.cs` (loại `XtraForm`)
- **Kích thước form:** 1105×526
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmDuoc_ChotSoLieuKho`](frmDuoc_ChotSoLieuKho.md)
- **Stored procedure (qua BLL/DAL):** `p_Inventory_View_ListItemsRefForRepCode`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_AmountBegin | Tồn đầu | `TotalQtyBegin` |
| col_AmountImport | Nhập | `QtyImport` |
| col_AmountImportTransfer | Nhận C.Kho | `QtyImpTransfer` |
| col_TotalQuantity | Tổng | `TotalQuantity` |
| col_AmountTransfer | Chuyển kho | `QtyTransfer` |
| col_AmountExport | Xuất BN | `QtyExport` |
| col_AmountRepaid | Trả kho | `QtyRepaid` |
| col_AmountRepaidVen | Trả NCC | `QtyRepaidVen` |
| col_AmountEnd | Tồn cuối | `TotalQuantityEnd` |
| col_ItemCategoryName | Loại | `ItemCategoryName` |
| col_DateEnd | Hạn dùng | `DateEnd` |
| col_Shipment | Lô | `Shipment` |
| col_BHYTPrice | Giá BHYT | `UnitPrice` |
| col_SalesPrice | Giá Bán | `SalesPrice` |
| col_GroupName | Nhóm | `GroupName` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_TotalQuantity_HPKP | Xuất HPKP | `TotalQuantity_HPKP` |
| col_Active | Hoạt chất | `Active` |
| col_Quantity_CL | SL Điều chỉnh | `Quantity_CL` |
| col_lkupItemName | Thuốc - vtth | `ItemName` |
| col_lkupItemCode | ItemCode | `ItemCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Kiểm Kê Kho - Kết Chuyển Tồn Đầu Kì |  | 0,0 | 1105×526 |
| labelControl17 | LabelControl | ~ |  | 169,10 | 8×13 |
| labelControl16 | LabelControl | Từ ngày : |  | 5,10 | 47×13 |
| butChotSo | SimpleButton | Chốt sổ |  | 940,6 | 78×23 |
| butList_Chot | SimpleButton | DS chốt |  | 1018,6 | 78×23 |
| butCount | SimpleButton | Lấy dữ liệu |  | 858,6 | 82×23 |
| Properties |  | Tồn >0 |  |  |  |
| labelControl1 | LabelControl | Thuốc : |  | 520,10 | 36×13 |
| labelControl3 | LabelControl | Kho : |  | 300,10 | 25×13 |