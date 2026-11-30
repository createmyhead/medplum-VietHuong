# `frmDuoc_XuatSuDungNoiBo` — Dược \| Xuất sử dụng nội bộ

- **Tiêu đề gốc trong mã:** Phiếu Nhập Kho
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_XuatSuDungNoiBo.cs` (loại `RibbonForm`)
- **Kích thước form:** 1125×595
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Xuất dược nội bộ
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Inventory_View_ListItemsRefForRepCode`, `pro_ExportNoiBoDetail_Print`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Details_RowID_SuDung | RowID | `RowID_SuDung` |
| col_Details_ItemCode_PK | Mã | `ItemCode_PK` |
| col_Details_ItemCode | Thuốc - vật tư y tế | `ItemCode` |
| colItem_ItemCode | ItemCode | `ItemCode` |
| colItem_ItemName | Thuốc - vật tư y tế | `ItemName` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_UnitPrice | Đơn Giá | `UnitPrice` |
| colItem_ItemCategoryName | Loại | `ItemCategoryName` |
| colItem_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_UsageCode | UsageCode | `UsageCode` |
| colItem_RepositoryCode | RepositoryCode | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_AmountEnd | Tồn cuối | `AmountEnd` |
| colItem_ItemCode_PK | Mã | `ItemCode_PK` |
| col_Details_Active | Hoạt chất | `Active` |
| col_Details_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Details_Quantity | SL | `Quantity` |
| col_Details_UnitPrice | Đơn giá | `UnitPrice` |
| col_Details_QuantityExport | SL Thực xuất | `QuantityExport` |
| col_Details_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_Details_RowIDGumshoe | RowIDGumshoe | `RowIDGumshoe` |
| col_Details_STT | STT | `STT` |
| col_Details_Shipment | Số lô | `Shipment` |
| col_Details_DateEnd | Hạn dùng | `DateEnd` |
| col_Details_TotalAmount | T.Tiền | `TotalAmount` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| col_search_RowID_SuDung | ID | `RowID_SuDung` |
| col_Search_ExportDate | Ngày xuất | `ExportDate` |
| col_Search_ExpRepositoryCode | Mã kho xuất | `ExpRepositoryCode` |
| col_Search_isXuatKho | Đã xuất | `isXuatKho` |
| col_Search_Note | Ghi chú | `Note` |
| col_Search_IDLyDoXuat | IDLyDoXuat | `IDLyDoXuat` |
| col_Search_ExpRepositoryName | Kho xuất | `ExpRepositoryName` |
| col_Search_LyDoXuat | Lý do xuất | `LyDoXuat` |
| col_Search_ExpSerial | Số phiếu | `ExpSerial` |
| col_Search_EmployeeName | User | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grDetails | GroupControl | Chi tiết thuốc - vật tư |  | 0,70 | 1119×461 |
| butSave_Temp | SimpleButton | Lưu Tạm |  | 452,4 | 90×26 |
| butPrint | SimpleButton | In |  | 626,4 | 81×26 |
| butEdit | SimpleButton | Sửa |  | 381,4 | 70×26 |
| butNew | SimpleButton | Mới |  | 310,4 | 70×26 |
| butDelete | SimpleButton | Hủy |  | 708,4 | 81×26 |
| butXuatKho | SimpleButton | Xuất kho |  | 543,4 | 82×26 |
| grHeader | GroupControl | Thông tin phiếu xuất |  | 0,0 | 1119×70 |
| labelControl15 | LabelControl | Kho xuất: |  | 388,35 | 53×14 |
| labelControl1 | LabelControl | Số phiếu: |  | 198,35 | 52×14 |
| labelControl2 | LabelControl | Ngày xuất: |  | 15,35 | 59×14 |
| labelControl3 | LabelControl | Lý do xuất: |  | 714,35 | 62×14 |
| labelControl13 | LabelControl | Ghi chú: |  | 985,37 | 39×13 |
| tabpage01 | XtraTabPage | Lập phiếu xuất |  |  | 1119×564 |
| tabpage02 | XtraTabPage | Danh sách các phiếu xuất |  |  | 1119×564 |
| labelControl17 | LabelControl | Đến ngày: |  | 199,11 | 56×14 |
| labelControl16 | LabelControl | Từ ngày: |  | 11,11 | 50×14 |
| butSearch | SimpleButton | Tìm kiếm |  | 394,5 | 93×26 |