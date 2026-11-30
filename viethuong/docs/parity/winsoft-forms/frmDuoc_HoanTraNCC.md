# `frmDuoc_HoanTraNCC` — Dược \| Hoàn trả nhà cung cấp

- **Tiêu đề gốc trong mã:** Phiếu Nhập Kho
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_HoanTraNCC.cs` (loại `RibbonForm`)
- **Kích thước form:** 1014×595
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả nhà cung cấp
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_ExportVendor`, `pro_Del_ExportVendorDetail`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Details_RowID | RowID | `RowID` |
| col_Details_WarehousingCode | Code | `WarehousingCode` |
| col_Details_ItemCode | Mã Thuốc | `ItemCode` |
| col_Details_Active | Hoạt chất | `Active` |
| col_Details_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Details_AmountImport | Số lượng nhập | `AmountImport` |
| col_Details_UnitPrice | Đơn giá | `UnitPrice` |
| col_Details_SalesPrice | Giá bán | `SalesPrice` |
| col_Details_DateEnd | Date End | `DateEnd` |
| col_Details_Shipment | Lot No | `Shipment` |
| col_Details_AmountExport | Số lượng xuất | `AmountExport` |
| col_Details_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_Details_RealQuantity | SL xuất | `RealQuantity` |
| col_Details_RepositoryCode | Mã kho xuất | `RepositoryCode` |
| col_Details_ItemName | Thuốc - vật tư y tế | `ItemName` |
| col_Details_Chon | Chọn | `Chon` |
| col_Detail_ExportVendorCode | ExportVendorCode | `ExportVendorCode` |
| col_Detail_AmountExist | SL Tồn | `AmountExist` |
| col_Details_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_Details_GroupName | Nhóm thuốc | `GroupName` |
| col_Details_ItemCode_PK | Mã thuốc - VTTH | `ItemCode_PK` |
| col_Details_MaDauThau_PK | Mã thầu | `MaDauThau_PK` |
| col_Details_ItemContent | Hàm lượng | `ItemContent` |
| col_Details_isLK_DuocQG | LT Dược QG | `isLK_DuocQG` |
| col_Details_SODKGP | Số ĐK | `SODKGP` |
| colNCC_VendorName | Nhà cung cấp | `VendorName` |
| colNCC_VendorCode | Mã NCC | `VendorCode` |
| colNCC_Address | Địa Chỉ | `Address` |
| col_search_ExportVendorCode | Số phiếu | `ExportVendorCode` |
| col_Search_ImportDate | Ngày xuất | `ExportDate` |
| col_Search_ExpRepositoryCode | Mã kho xuất | `ExpRepositoryCode` |
| col_Search_VendorCode | Mã NCC | `VendorCode` |
| col_Search_Note | Ghi chú | `Note` |
| col_Search_EmployeeCode | Mã Nhân Viên | `EmployeeCode` |
| col_Search_ExpRepositoryName | Kho hoàn trả | `ExpRepositoryName` |
| col_Search_VendorName | Nhà cung cấp | `VendorName` |
| col_search_Cancel | Hủy | `Cancel` |
| col_Search_NumberOrder | Số phiếu HT | `NumberOrder` |
| col_search_EmployeeName | User | `EmployeeName` |
| col_Details_isHD_DauVao | Hoá Đơn | `isHD_DauVao` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grDetails | GroupControl | Chi tiết thuốc - vật tư |  | 0,61 | 1008×466 |
| Properties |  | Danh sách thuốc đã chọn |  |  |  |
| Properties |  | Coppy tất cả số lượng |  |  |  |
| Properties |  | Chọn tất cả |  |  |  |
| butPrint | SimpleButton | In |  | 861,6 | 70×25 |
| butIgnore | SimpleButton | Bỏ Qua |  | 712,6 | 70×25 |
| butImport | SimpleButton | Mới |  | 641,6 | 70×25 |
| butDelete | SimpleButton | Hủy |  | 932,6 | 70×25 |
| butSave | SimpleButton | Hoàn trả |  | 783,6 | 77×25 |
| grHeader | GroupControl | Tổng hợp phiếu xuất |  | 0,0 | 1008×61 |
| labelControl12 | LabelControl | Nhà Cung Cấp: |  | 459,33 | 81×14 |
| labelControl15 | LabelControl | Kho xuất: |  | 196,33 | 53×14 |
| labelControl2 | LabelControl | Ngày xuất: |  | 16,32 | 59×14 |
| labelControl13 | LabelControl | Ghi chú nhập: |  | 809,33 | 76×14 |
| tabpage01 | XtraTabPage | Lập phiếu hoàn trả |  |  | 1008×564 |
| tabpage02 | XtraTabPage | Danh sách phiếu đã hoàn trả |  |  | 1008×564 |
| labelControl17 | LabelControl | Đến ngày: |  | 212,10 | 56×14 |
| labelControl16 | LabelControl | Từ ngày: |  | 15,10 | 50×14 |
| butSearch | SimpleButton | Tìm kiếm |  | 411,5 | 88×23 |