# `frmBaoCao_TonToiThieu` — Dược \| Xem nhanh tồn kho và hạn mức tồn

- **Tiêu đề gốc trong mã:** Cảnh báo hạn mức tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_TonToiThieu.cs` (loại `XtraForm`)
- **Kích thước form:** 1075×414
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Xem nhanh tồn kho và hạn mức tồn kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_ViewInventory`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_ItemName | Tên thuốc | `ItemName` |
| col_UsageName | Đường dùng | `UsageName` |
| col_UnitOfMeasureName | Đơn vị tính | `UnitOfMeasureName` |
| col_AmountEnd | Tồn cuối | `AmountEnd` |
| col_SafelyQuantity | Tối thiểu | `SafelyQuantity` |
| col_AmountDisparity | Chênh lệch | `AmountDisparity` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_GroupName | Nhóm thuốc | `GroupName` |
| col_ItemCode_PK | Mã thuốc, VTTH | `ItemCode_PK` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| Col_Active | Hoạt chất | `Active` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Tồn < Hạn mức tồn |  |  |  |
| labelControl1 | LabelControl | Kho : |  | 13,11 | 29×14 |
| butPrint | SimpleButton | In |  | 578,6 | 75×23 |
| butCount | SimpleButton | Tổng hợp |  | 491,6 | 86×23 |