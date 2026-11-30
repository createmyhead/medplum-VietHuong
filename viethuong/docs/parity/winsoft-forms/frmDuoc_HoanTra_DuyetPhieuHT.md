# `frmDuoc_HoanTra_DuyetPhieuHT` — Dược \| Hoàn trả duyệt phiếu HT

- **Tiêu đề gốc trong mã:** Phiếu Nhập Kho
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_HoanTra_DuyetPhieuHT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1326×520
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả - Duyệt phiếu hoàn trả kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_ExportWarehousing`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_InventoryGeneral`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Details_ItemCode | Mã Thuốc | `ItemCode` |
| col_Details_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_Details_ItemName | Thuốc - vật tư y tế | `ItemName` |
| col_Details_Active_Name | Hoạt chất | `Active_Name` |
| col_Details_ItemContent | Hàm lượng | `ItemContent` |
| col_Details_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Details_UsageName | Đường dùng | `UsageName` |
| col_Details_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_Details_GroupName | Nhóm thuốc | `GroupName` |
| col_Details_CountryName | Nước sx | `CountryName` |
| col_Details_ProducerName | Hãng sx | `ProducerName` |
| col_Details_Amount_Exp | SL xuất | `Amount_Exp` |
| col_Details_AmountEnd_Exp | Tồn Kh.Xuất | `AmountEnd_Exp` |
| col_Details_Amount_Requets | SL Trả | `Amount_Requets` |
| col_Details_Amount_Duyet | SL Duyệt (Trả) | `Amount_Duyet` |
| col_Details_AmountEnd_Imp | SL Tồn | `AmountEnd_Imp` |
| col_Details_Note | Ghi chú | `Note` |
| col_search_Vote_No | Số phiếu | `Vote_No` |
| col_Search_WorkDate | Ngày dự trù | `WorkDate` |
| col_Search_RepositoryCode_Exp | Kho xuất dự trù | `RepositoryCode_Exp` |
| col_Search_RepositoryCode_Imp | Kho dự trù | `RepositoryCode_Imp` |
| col_Search_Note | Ghi chú | `Note` |
| col_Search_RowID | RowID | `RowID` |
| col_Search_Status_ | Trạng thái | `Status_` |
| col_Search_ExpWarehousingCode | Mã phiếu xuất | `ExpWarehousingCode` |
| col_search_Ten_KhoDuTru | Kho nhận HT | `Ten_KhoDuTru` |
| col_search_Ten_KhoXuat | Kho Hoàn Trả | `Ten_KhoXuat` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grDetails | GroupControl | Chi tiết thuốc - VTTH |  | 0,58 | 907×429 |
| grHeader | GroupControl | Thông tin hoàn trả |  | 0,0 | 907×58 |
| labelControl12 | LabelControl | Kho hoàn trả: |  | 145,29 | 75×14 |
| labelControl15 | LabelControl | Kho nhận: |  | 409,29 | 56×14 |
| labelControl13 | LabelControl | Ghi chú: |  | 696,29 | 45×14 |
| labelControl3 | LabelControl | Ngày: |  | 7,28 | 31×14 |
| Properties |  | DS đã duyệt |  |  |  |
| labelControl16 | LabelControl | Ngày: |  | 20,9 | 31×14 |
| labelControl17 | LabelControl | ~ |  | 153,9 | 8×13 |
| Properties |  | Danh sách thuốc được duyệt |  |  |  |
| butCancel | SimpleButton | Hủy |  | 371,4 | 70×26 |
| butEdit | SimpleButton | Sửa |  | 229,4 | 70×26 |
| butPrint | SimpleButton | In |  | 300,4 | 70×26 |
| butContinue | SimpleButton | Tiếp |  | 11,4 | 77×26 |
| butSave | SimpleButton | Duyệt && HT Kho |  | 106,4 | 122×26 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1326×520 |