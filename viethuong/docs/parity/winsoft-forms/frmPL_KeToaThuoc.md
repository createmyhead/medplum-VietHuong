# `frmPL_KeToaThuoc` — KÊ TOA THUỐC

- **Tiêu đề gốc trong mã:** KÊ TOA THUỐC
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmPL_KeToaThuoc.cs` (loại `RibbonForm`)
- **Kích thước form:** 1277×672
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmHis_XemToaThuocCu`](frmHis_XemToaThuocCu.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Del_MedicalDetailForItemCode`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_PPDT_MedicalPrescription_View`, `p_view_check_appointments_early`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalPrescriptionDetail`, `pro_Ins_MedicalRecord_Emergency`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_MedicalPrescription_View_KD_RecordCode`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| col_ItemCode | Tên thuốc | `ItemCode` |
| searchBHYT_ItemName | Thuốc - VTTH | `ItemName` |
| searchBHYT_Active | Hoạt Chất | `Active` |
| searchBHYT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| searchBHYT_SalesPrice | Giá bán | `SalesPrice` |
| searchBHYT_BHYTPrice | Giá BHYT | `BHYTPrice` |
| searchBHYT_SafelyQuantity | Hạn mức | `SafelyQuantity` |
| searchBHYT_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| searchBHYT_ItemCode | ItemCode | `ItemCode` |
| searchBHYT_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| searchBHYT_AmountEnd | Tồn kho | `AmountEnd` |
| searchBHYT_AmountVirtual | Tồn ảo | `AmountVirtual` |
| searchBHYT_Note | Ghi chú | `Note` |
| searchBHYT_ListBHYT | Thuốc BHYT | `ListBHYT` |
| searchBHYT_RepositoryName | Kho | `RepositoryName` |
| searchBHYT_RepositoryCode | RepositoryCode | `RepositoryCode` |
| searchBHYT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| searchBHYT_SODKGP | Số DKGP | `SODKGP` |
| searchBHYT_Converted_Medi | Converted_Medi | `Converted_Medi` |
| searchBHYT_AmountEndReal | Tồn cuối thực tế | `AmountEndReal` |
| searchBHYT_Toxic_Dose | Liều độc | `Toxic_Dose` |
| searchBHYT_ContentWarning_Medi | HL Cảnh báo | `ContentWarning_Medi` |
| searchBHYT_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| col_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_Date_Of_Issues | N. cấp | `DateOfIssues` |
| col_Noon | Tr | `Noon` |
| col_Morning | S | `Morning` |
| col_Afternoon | C | `Afternoon` |
| col_Evening | T | `Evening` |
| col_Quantity | Tổng | `Quantity` |
| col_Instruction | Cách dùng | `Instruction` |
| col_Unit_Price | Đơn giá | `UnitPrice` |
| col_Amount | T.Tiền | `Amount` |
| col_Stutus | Trạng thái | `Status` |
| col_RepositoryCode | Mã kho | `RepositoryCode` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_ItemName | Tên thuốc | `ItemName` |
| col_RowID | RowID | `RowID` |
| col_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| col_UsageCode | Đ.Dùng | `UsageCode` |
| col_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| col_DoseOf | DoseOf | `DoseOf` |
| col_DoseOfPills | DoseOfPills | `DoseOfPills` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_RateBHYT | RateBHYT | `RateBHYT` |
| col_UnitOfMeasureCode_Medi | ĐVT K.Toa | `UnitOfMeasureCode_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |
| col_Converted_Medi | Converted_Medi | `Converted_Medi` |
| col_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| col_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| col_Toxic_Dose | Liều độc | `Toxic_Dose` |
| col_ContentWarning_Medi | HL cảnh báo | `ContentWarning_Medi` |
| col_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| col_ATCCode | ATCCode | `ATCCode` |
| colOut_MedicalRecordCode | Mã HS | `MedicalRecordCode` |
| colOut_ItemName | Tên thuốc | `ItemName` |
| colOut_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colOut_DateOfIssues | N. cấp | `DateOfIssues` |
| colOut_Noon | Tr | `Noon` |
| colOut_Morning | S | `Morning` |
| colOut_Afternoon | C | `Afternoon` |
| colOut_Evening | T | `Evening` |
| colOut_Quantity | Tổng | `Quantity` |
| colOut_Instruction | Cách dùng | `Instruction` |
| colOut_RowID | RowID | `RowID` |
| colOut_UsageName | Đ.Dùng | `UsageName` |
| col_His_BS_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_BS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_BS_PostingDateName | Ngày | `PostingDateName` |
| col_His_BS_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| col_His_BS_ItemCode | ItemCode | `ItemCode` |
| col_His_BS_Quantity | SL | `Quantity` |
| col_His_BS_UnitPrice | Đơn giá | `UnitPrice` |
| col_His_BS_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_BS_isToaDungTrucTiep | isToaDungTrucTiep | `isToaDungTrucTiep` |
| col_His_BS_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_BS_RowID_General | RowID_General | `RowID_General` |
| col_His_BS_DateOfIssues | Ng.Cấp | `DateOfIssues` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbCanhBao_TK | LabelControl |  Bệnh nhân tái khám sớm! Ngày tái khám:  |  | 5,9 | 9×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,55 | 1277×617 |
| grInfoMedial | GroupControl | Thông tin bệnh nhân |  | 0,0 | 1005×617 |
| tabPage_ToaNhaThuoc | XtraTabPage | Toa nhà thuốc |  |  | 999×509 |
| col_Remove | GridColumn | Xóa |  |  |  |
| tabPage_ToaMuaNgoai | XtraTabPage | Toa mua ngoài |  |  | 953×495 |
| Properties |  | Thuốc DV |  |  |  |
| butPrintToaNghiBHYT | SimpleButton | Toa Trắng |  | 842,5 | 87×23 |
| lbCanhBao_TK | LabelControl | ... |  | 5,9 | 9×13 |
| butCancel | SimpleButton | Hủy |  | 685,5 | 70×23 |
| butExit | SimpleButton | Thoát |  | 930,5 | 70×23 |
| butNew | SimpleButton | F2 - Mới |  | 382,5 | 79×23 |
| butPrintPrescription | SimpleButton | F6 - In Toa |  | 756,5 | 85×23 |
| butSave | SimpleButton | F3 - Lưu |  | 462,5 | 75×23 |
| butUndo | SimpleButton | Bỏ Qua |  | 538,5 | 75×23 |
| butEdit | SimpleButton | Sửa |  | 614,5 | 70×23 |
| labelControl14 | LabelControl | Toa cũ : |  | 791,27 | 39×13 |
| labelControl71 | LabelControl | ~ |  | 548,27 | 8×13 |
| labelControl1 | LabelControl | Ngày nghỉ : |  | 341,27 | 55×13 |
| labelControl20 | LabelControl | Ngày tái khám : |  | 116,27 | 75×13 |
| labelControl11 | LabelControl | Lời dặn : |  | 150,5 | 41×13 |
| labelControl13 | LabelControl | Ngày cấp : |  | 5,6 | 52×13 |
| labelControl15 | LabelControl | Toa mẫu : |  | 782,6 | 48×13 |
| groupHistory_ToaBacSy | GroupControl | Các Lần Kê Toa Gần Nhất |  | 0,0 | 267×617 |