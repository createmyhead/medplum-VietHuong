# `frmDuoc_XemTonTreo` — Dược \| Xem tồn khả dụng (tồn treo)

- **Tiêu đề gốc trong mã:** Cảnh báo hạn mức tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmDuoc_XemTonTreo.cs` (loại `XtraForm`)
- **Kích thước form:** 1075×414
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Xem tồn khả dụng (tồn treo)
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
| col_AmountVirtual | Tồn ảo | `AmountVirtual` |
| col_AmountDisparity | Chênh lệch | `AmountDisparity` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_GroupName | Nhóm thuốc | `GroupName` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_RepositoryCode | RepositoryCode | `RepositoryCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | Kho : |  | 13,11 | 25×13 |
| butPrint | SimpleButton | In |  | 517,6 | 75×23 |
| butAmountVirtual | SimpleButton | Xóa tất cả tồn treo |  | 951,5 | 122×23 |
| butCount | SimpleButton | Xem tồn treo |  | 424,6 | 92×23 |