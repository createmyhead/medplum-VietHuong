# `frm_Baocao_DateEnd` — Dược \| Xem hạn dùng - lô sản xuất

- **Tiêu đề gốc trong mã:** Cảnh báo thuốc gần hết hạn sử dụng
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frm_Baocao_DateEnd.cs` (loại `XtraForm`)
- **Kích thước form:** 1398×719
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Xem hạn dùng - lô sản xuất
- **Phân hệ kế hoạch:** Báo cáo (theo phân hệ nguồn) · Luồng A · Mục 7 · GĐ R
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_DateEnd`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCategoryName | Phân loại | `ItemCategoryName` |
| col_ItemCode | Mã | `ItemCode` |
| col_ItemName | Tên | `ItemName` |
| col_UsageName | Đường dùng | `UsageName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_DateEnd | Hạn dùng | `DateEnd` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_GroupName | Nhóm | `GroupName` |
| col_Shipment | Lô SX | `Shipment` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_UnitPriceNoVat | Đ.Giá No VAT | `UnitPriceNoVat` |
| col_SalesPrice | Giá bán | `SalesPrice` |
| col_DateBegin | Ngày SX | `DateBegin` |
| col_NgaySapHetHan | NgaySapHetHan | `NgaySapHetHan` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_Active | Hoạt chất | `Active` |
| col_Quantity_End | Số Lượng | `Quantity_End` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In |  | 678,4 | 75×23 |
| butCount | SimpleButton | Xem BC |  | 602,4 | 75×23 |
| labelControl3 | LabelControl | Kho: |  | 39,9 | 24×13 |
| groupControl1 | GroupControl | Dữ liệu |  | 0,32 | 1398×687 |
| labelControl1 | LabelControl | Số ngày gần hết hạn: |  | 390,9 | 111×13 |