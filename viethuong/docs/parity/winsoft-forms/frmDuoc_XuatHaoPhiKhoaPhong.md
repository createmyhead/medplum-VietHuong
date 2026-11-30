# `frmDuoc_XuatHaoPhiKhoaPhong` — Dược \| Xuất hao phí khoa phòng

- **Tiêu đề gốc trong mã:** Phiếu Nhập Kho
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_XuatHaoPhiKhoaPhong.cs` (loại `RibbonForm`)
- **Kích thước form:** 1125×595
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Xuất hao phí khoa phòng
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Details_RowID | RowID | `RowID` |
| col_Details_ExpCode | ExpCode | `ExpCode` |
| col_Details_ItemCode_PK | Mã | `ItemCode_PK` |
| col_Details_ItemCode | Thuốc - vật tư y tế | `ItemCode` |
| colItem_ItemCode | ItemCode | `ItemCode` |
| colItem_ItemName | Thuốc - vật tư y tế | `ItemName` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_UnitPrice | Đơn Giá | `UnitPrice` |
| colItem_ItemCategoryName | Loại | `ItemCategoryName` |
| colItem_BHYTPrice | Giá BHYT | `BHYTPrice` |
| colItem_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_UsageCode | UsageCode | `UsageCode` |
| colItem_SalesPrice | Giá bán | `SalesPrice` |
| colItem_RepositoryCode | RepositoryCode | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_AmountEnd | Tồn cuối | `AmountEnd` |
| colItem_ItemCode_PK | Mã | `ItemCode_PK` |
| colItem_ItemGroupName | Nhóm | `ItemGroupName` |
| col_Details_Active | Hoạt chất | `Active` |
| col_Details_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Details_QuantityBegin | SL Tồn | `QuantityBegin` |
| col_Details_UnitPrice | Đơn giá | `UnitPrice` |
| col_Details_SalesPrice | Giá bán | `SalesPrice` |
| col_Details_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_Details_QuantityExport | SL Y/c | `QuantityExport` |
| col_Details_QuantityExport_Real | SL Thực xuất | `QuantityExport_Real` |
| col_Details_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_Details_ItemGroupName | Nhóm thuốc | `ItemGroupName` |
| col_Details_MaDauThau_PK | Mã thầu | `MaDauThau_PK` |
| col_Details_RepositoryCode | Mã kho xuất | `RepositoryCode` |
| col_Details_RowIDGumshoe | RowIDGumshoe | `RowIDGumshoe` |
| col_Details_ItemName | ItemName | `ItemName` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| colKP_DepartmentCode | Mã | `DepartmentCode` |
| colKP_DepartmentName | Khoa Phòng | `DepartmentName` |
| col_search_ExpCode | Mã Xuất | `ExpCode` |
| col_Search_ExportDate | Ngày xuất | `ExportDate` |
| col_Search_ExpRepositoryCode | Mã kho xuất | `ExpRepositoryCode` |
| col_Search_ExpDepartmentCode | Mã NCC | `ExpDepartmentCode` |
| col_Search_Note | Ghi chú | `Note` |
| col_Search_EmployeeCode | Mã Nhân Viên | `EmployeeCode` |
| col_Search_ExpRepositoryName | Kho xuất hao phí | `ExpRepositoryName` |
| col_Search_ExpDepartmentName | Khoa phòng xuất | `ExpDepartmentName` |
| col_search_Cancel | Hủy | `Cancel` |
| col_Search_NumberOrder | Số phiếu | `NumberOrder` |
| col_Search_EmployeeName | User | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grDetails | GroupControl | Chi tiết thuốc - vật tư |  | 0,70 | 1119×461 |
| butPrint | SimpleButton | In |  | 623,4 | 81×26 |
| butEdit | SimpleButton | Sửa |  | 398,4 | 70×26 |
| butIgnore | SimpleButton | Bỏ Qua |  | 469,4 | 70×26 |
| butNew | SimpleButton | Mới |  | 327,4 | 70×26 |
| butDelete | SimpleButton | Hủy |  | 705,4 | 81×26 |
| butSave | SimpleButton | Xuất kho |  | 540,4 | 82×26 |
| grHeader | GroupControl | Thông tin phiếu xuất hao phí |  | 0,0 | 1119×70 |
| labelControl12 | LabelControl | Kh.Phòng: |  | 388,36 | 50×13 |
| labelControl15 | LabelControl | Kho xuất: |  | 692,35 | 53×14 |
| labelControl1 | LabelControl | Số phiếu: |  | 198,35 | 52×14 |
| labelControl2 | LabelControl | Ngày xuất: |  | 15,35 | 59×14 |
| labelControl13 | LabelControl | Lý do xuất: |  | 964,35 | 62×14 |
| tabpage01 | XtraTabPage | Lập phiếu xuất hao phí khoa phòng |  |  | 1119×564 |
| tabpage02 | XtraTabPage | Danh sách phiếu xuất hao phí khoa phòng |  |  | 1119×564 |
| labelControl17 | LabelControl | Đến ngày: |  | 199,10 | 56×14 |
| labelControl16 | LabelControl | Từ ngày: |  | 11,10 | 50×14 |
| butSearch | SimpleButton | Tìm kiếm |  | 394,5 | 93×23 |