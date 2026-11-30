# `frmDuoc_DieuChinhSoLuongKho` — Dược \| Điều chỉnh số lượng kho

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_DieuChinhSoLuongKho.cs` (loại `XtraForm`)
- **Kích thước form:** 967×526
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Điều chỉnh số lượng kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Inventory_View_ListItemsRefForRepCode`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| col_lkupItemName | Thuốc - vtth | `ItemName` |
| col_lkupItemCode | Mã thuốc | `ItemCode` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_lkupItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_AmountEnd | SL Tồn | `TotalQuantityEnd` |
| col_ItemCategoryName | Loại | `ItemCategoryName` |
| col_DateEnd | Hạn dùng | `DateEnd` |
| col_Shipment | Lô | `Shipment` |
| col_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_SalesPrice | Giá Bán | `SalesPrice` |
| col_GroupName | Nhóm | `GroupName` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_Active | Hoạt chất | `Active` |
| col_Quantity_TT | SL Thực tế | `Quantity_TT` |
| col_Quantity_CL | SL Chênh lệch | `Quantity_CL` |
| col_RowID | RowID | `RowID` |
| col_Chon | Chọn | `Chon` |
| col_ItemCode | ItemCode | `ItemCode` |
| col_IDWarehousingDetail | IDWarehousingDetail | `IDWarehousingDetail` |
| col_DateBegin | Ngày SX | `DateBegin` |
| col_Details_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_Details_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_Details_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Details_TotalQuantityEnd | Tồn cuối | `TotalQuantityEnd` |
| col_Details_ItemCategoryName | Loại | `ItemCategoryName` |
| col_Details_DateEnd | Hạn dùng | `DateEnd` |
| col_Details_Shipment | Lô | `Shipment` |
| col_Details_BHYT | Giá BHYT | `UnitPrice` |
| col_Details_SalesPrice | Giá Bán | `SalesPrice` |
| col_Details_GroupName | Nhóm | `GroupName` |
| col_Details_UnitPrice | Đơn giá | `UnitPrice` |
| col_Details_Active | Hoạt chất | `Active` |
| col_Details_Quantity_TT | SL Thực tế | `Quantity_TT` |
| col_Details_Quantity_CL | SL Chênh lệch | `Quantity_CL` |
| col_Details_RowID | RowID | `RowID` |
| col_Details_ItemCode | ItemCode | `ItemCode` |
| col_Details_BHYTPrice | BHYT Price | `BHYTPrice` |
| col_Details_DateBegin | Ngày SX | `DateBegin` |
| colItem_DieuChinh_ItemName | Thuốc - vtth | `ItemName` |
| colItem_DieuChinh_ItemCode | Mã thuốc | `ItemCode` |
| colItem_DieuChinh_ItemContent | Hàm lượng | `ItemContent` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| xtraTabPage1 | XtraTabPage | Tăng giảm số lượng |  |  | 961×495 |
| btnUpdate | SimpleButton | Cập nhật |  | 876,3 | 80×24 |
| butCount | SimpleButton | Lấy dữ liệu |  | 654,3 | 91×24 |
| labelControl1 | LabelControl | Thuốc: |  | 306,8 | 39×14 |
| labelControl3 | LabelControl | Kho: |  | 21,8 | 25×14 |
| xtraTabPage2 | XtraTabPage | Danh sách số lượng tăng giảm |  |  | 961×495 |
| btnPrint | SimpleButton | In |  | 885,3 | 69×24 |
| labelControl17 | LabelControl | ~ |  | 158,10 | 8×13 |
| labelControl16 | LabelControl | Từ ngày : |  | 9,10 | 47×13 |
| btnLayDuLieuDSSLTG | SimpleButton | Lấy dữ liệu |  | 801,3 | 82×24 |
| labelControl2 | LabelControl | Thuốc : |  | 542,10 | 36×13 |
| labelControl4 | LabelControl | Kho : |  | 271,10 | 25×13 |