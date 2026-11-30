# `frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong` — BC \| Thống kê thuốc xuất hao phí khoa phòng

- **Tiêu đề gốc trong mã:** Thống kê thuốc xuất hao phí khoa phòng
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_ThongKeThuocXuatHaoPhiKhoaPhong.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc xuất hao phí khoa phòng
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_TKeXuatHaoPhiKhoaPhong`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colItem_ItemCode | ItemCode | `ItemCode` |
| colItem_ItemName | Thuốc - VTTH | `ItemName` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_UnitPrice | Đơn giá | `UnitPrice` |
| colItem_ItemCategoryName | Loại | `ItemCategoryName` |
| colItem_BHYTPrice | Giá BHYT | `BHYTPrice` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_UsageName | Đường dùng | `UsageName` |
| colItem_SalesPrice | Giá bán | `SalesPrice` |
| colItem_ItemCode_PK | Mã hàng hoá | `ItemCode_PK` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_ItemCategoryName | Loại | `ItemCategoryName` |
| col_GroupName | Nhóm | `GroupName` |
| col_DateEnd | Hạn dùng | `DateEnd` |
| col_Shipment | Lô SX | `Shipment` |
| col_DepartmentName | Phòng khám | `DepartmentName` |
| col_QuantityExport_Real | Số lượng | `QuantityExport_Real` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_Amount | T.Tiền | `Amount` |
| col_ExportDate | Ngày xuất | `ExportDate` |
| col_RepositoryName | Kho xuất | `RepositoryName` |
| col_ItemCode_PK | Mã hàng hoá | `ItemCode_PK` |
| colKP_DepartmentName | Khoa phòng | `DepartmentName` |
| colKP_DepartmentCode | Mã KP | `DepartmentCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | K.Phòng: |  | 261,14 | 50×14 |
| labelControl4 | LabelControl | ~ |  | 145,14 | 8×13 |
| labelControl2 | LabelControl | Ngày: |  | 6,14 | 31×14 |
| butCount | SimpleButton | Lấy dữ liệu |  | 813,8 | 97×26 |
| labelControl3 | LabelControl | Thuốc: |  | 559,14 | 39×14 |
| butPrintBC | SimpleButton | In BC |  | 911,8 | 78×26 |