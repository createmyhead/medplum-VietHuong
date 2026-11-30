# `frmDuoc_DinhMucHoaChatXN` — XN \| Định mức hóa chất theo DVKT

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DinhMucHoaChatXN.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Danh mục › Định mức hóa chất thực hiện DVKT
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Ins_TemplateItemNorms`, `pro_Ins_TemplateItemNormsDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_lst_ServiceGroupName | Nhóm viện phí | `ServiceGroupName` |
| col_lst_ServiceCategoryName | Loại viện phí | `ServiceCategoryName` |
| col_lst_ServiceCode | Mã viện phí | `ServiceCode` |
| col_lst_ServiceName | Tên dịch vụ | `ServiceName` |
| col_lst_Cancel | Hủy | `Cancel` |
| col_tem_NormsCode | Mã định mức | `NormsCode` |
| col_tem_ItemCode | Thuốc - VTTH | `ItemCode` |
| colItem_ItemCode | Mã | `ItemCode` |
| colItem_ItemName | Thuốc - VTTH | `ItemName` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_ItemCategoryName | Loại | `ItemCategoryName` |
| colItem_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| colItem_UsageName | Đường dùng | `UsageName` |
| colItem_ItemContent | Hàm lượng | `ItemContent` |
| colItem_BHYTPrice | Giá BHYT | `BHYTPrice` |
| colItem_UnitPrice | UnitPrice | `UnitPrice` |
| colItem_UsageCode | UsageCode | `UsageCode` |
| col_tem_Quantity | SL | `Quantity` |
| col_tem_Instruction | Ghi chú | `Instruction` |
| col_tem_RowID | ID | `RowID` |
| col_tem_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_tem_UnitPrice | Đơn giá | `UnitPrice` |
| col_tem_SalesPrice | Giá bán | `SalesPrice` |
| col_tem_BHYTPrice | Giá BHYT | `BHYTPrice` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| pnTemplate | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1024×600 |
| groupList | GroupControl | Danh sách DVKT |  | 0,0 | 417×600 |
| Properties |  | Đã khai báo VTTH |  |  |  |
| grDetails | GroupControl | Định mức hóa chất theo DVKT xét nghiệm |  | 0,0 | 602×600 |
| col_tem_Remove | GridColumn | Xóa |  |  |  |