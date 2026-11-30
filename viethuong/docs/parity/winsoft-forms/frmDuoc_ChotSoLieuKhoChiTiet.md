# `frmDuoc_ChotSoLieuKhoChiTiet` — Chi tiết số liệu chuyển tồn đầu kì

- **Tiêu đề gốc trong mã:** Chi tiết số liệu chuyển tồn đầu kì
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_ChotSoLieuKhoChiTiet.cs` (loại `XtraForm`)
- **Kích thước form:** 1051×526
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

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
| col_Quantity_CL | Số lượng ĐC | `Quantity_CL` |
| col_Quantity_TT | Số lượng TT | `Quantity_TT` |
| col_Quantity_TC | Số lượng TC | `Quantity_TC` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In dữ liệu |  | 945,5 | 101×23 |
| lbTodate | LabelControl | ... |  | 546,10 | 15×21 |
| labelControl2 | LabelControl | đến ngày : |  | 452,10 | 85×22 |
| lbfromdate | LabelControl | ... |  | 327,10 | 15×21 |
| labelControl3 | LabelControl | Danh sách thuốc đã chốt kho từ ngày : |  | 10,10 | 311×22 |
| butDelete | SimpleButton | Hủy đợt chốt |  | 844,5 | 101×23 |