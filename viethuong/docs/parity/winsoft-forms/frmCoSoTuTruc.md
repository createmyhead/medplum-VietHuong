# `frmCoSoTuTruc` —  Cơ số tủ trực

- **Tiêu đề gốc trong mã:** Cảnh báo hạn mức tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmCoSoTuTruc.cs` (loại `XtraForm`)
- **Kích thước form:** 1075×414
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Định mức cơ số tủ trực
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_InsInventoryLimited`, `pro_ViewInventoryLimited`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCode | Tên thuốc | `ItemCode` |
| searchBHYT_ItemName | Thuốc - VTTH | `ItemName` |
| searchBHYT_Active | Hoạt Chất | `Active` |
| searchBHYT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| searchBHYT_SalesPrice | Giá bán | `SalesPrice` |
| searchBHYT_BHYTPrice | Giá BHYT | `BHYTPrice` |
| searchBHYT_SafelyQuantity | Hạn mức | `SafelyQuantity` |
| searchBHYT_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| searchBHYT_ItemCode | ItemCode | `ItemCode` |
| searchBHYT_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| searchBHYT_AmountEnd | Tồn kho | `AmountEnd` |
| searchBHYT_AmountVirtual | Tồn ảo | `AmountVirtual` |
| searchBHYT_Note | Ghi chú | `Note` |
| searchBHYT_ListBHYT | Thuốc BHYT | `ListBHYT` |
| searchBHYT_RepositoryName | Kho | `RepositoryName` |
| searchBHYT_RepositoryCode | RepositoryCode | `RepositoryCode` |
| searchBHYT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| col_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_AmountEnd | Tồn cuối | `AmountEnd` |
| col_Usage | Đ.Dùng | `UsageCode` |
| col_Limited | Cơ số | `Quantity` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | Kho : |  | 13,11 | 25×13 |
| butPrint | SimpleButton | In |  | 519,5 | 85×23 |
| butSearch | SimpleButton | Xem Cơ Số |  | 433,5 | 85×23 |