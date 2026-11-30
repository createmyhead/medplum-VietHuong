# `frmKB_KeToaThuoc_DongY` — ĐƠN ĐÔNG Y

- **Tiêu đề gốc trong mã:** ĐƠN ĐÔNG Y
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_KeToaThuoc_DongY.cs` (loại `RibbonForm`)
- **Kích thước form:** 1256×613
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmHis_XemToaThuocCu_YHCT`](frmHis_XemToaThuocCu_YHCT.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Del_MedicalDetailForItemCode`, `p_MedicalRecord_upd_isHenTK`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_MedicalPrescription_View`, `p_view_check_appointments_early`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_ResultMedicalDetail_DongY`, `pro_ResultMedicalRecord_DongY`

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
| col_Date_Of_Issues | Số thang | `DateOfIssues` |
| col_Quantity | Số lượng | `Quantity` |
| col_TotalQuantity | Tổng Cộng | `TotalQuantity` |
| col_Instruction | Ghi chú | `Instruction` |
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
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_RateBHYT | RateBHYT | `RateBHYT` |
| col_UnitOfMeasureCode_Medi | ĐVT Kê đơn | `UnitOfMeasureCode_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |
| col_Converted_Medi | Converted_Medi | `Converted_Medi` |
| col_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| col_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| col_ATCCode | ATCCode | `ATCCode` |
| col_Active | Hoạt chất | `Active` |
| col_STT | STT | `STT` |
| colYHCT_HIS_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colYHCT_HIS_PostingDateName | Toa thuốc | `PostingDateName` |
| colYHCT_HIS_RowIDYHCT_Detail | RowIDYHCT_Detail | `RowIDYHCT_Detail` |
| colYHCT_HIS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colYHCT_HIS_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| colYHCT_PostingDate | Ngày | `PostingDate` |
| col_His_BS_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_BS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_BS_PostingDateName | Ngày | `PostingDateName` |
| col_His_BS_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| col_His_BS_ItemCode | ItemCode | `ItemCode` |
| col_His_BS_Quantity | SL | `Quantity` |
| col_His_BS_UnitPrice | Đơn giá | `UnitPrice` |
| col_His_BS_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_BS_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_BS_RowIDYHCT_Detail | RowIDYHCT_Detail | `RowIDYHCT_Detail` |
| col_His_BS_DateOfIssues | Ng.Cấp | `DateOfIssues` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbCanhBao_TK | LabelControl |  Bệnh nhân tái khám sớm! Ngày tái khám:  |  | 5,33 | 9×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,55 | 1256×558 |
| grInfoMedial | GroupControl | Thông tin bệnh nhân |  | 0,0 | 934×558 |
| col_Remove | GridColumn | Xóa |  |  |  |
| labelControl3 | LabelControl | Tổng: |  | 5,12 | 33×14 |
| labelControl4 | LabelControl | TC BHYT: |  | 125,12 | 54×14 |
| labelControl5 | LabelControl | D.Vụ: |  | 264,12 | 31×14 |
| butCancel | SimpleButton | Hủy |  | 693,9 | 70×26 |
| butExit | SimpleButton | Thoát |  | 854,9 | 70×26 |
| butNew | SimpleButton | F2 - Mới |  | 386,9 | 87×26 |
| butPrintPrescription | SimpleButton | F6 - In Toa |  | 763,9 | 91×26 |
| butSave | SimpleButton | F3 - Lưu |  | 473,9 | 75×26 |
| butUndo | SimpleButton | Bỏ Qua |  | 548,9 | 75×26 |
| butEdit | SimpleButton | Sửa |  | 623,9 | 70×26 |
| Properties |  | Hẹn TK |  |  |  |
| labelControl14 | LabelControl | Toa cũ: |  | 745,7 | 42×14 |
| labelControl71 | LabelControl | ~ |  | 633,7 | 8×13 |
| labelControl1 | LabelControl | Ngày nghỉ: |  | 440,7 | 58×14 |
| labelControl20 | LabelControl | Ngày TK: |  | 253,7 | 50×14 |
| labelControl6 | LabelControl | Lưu ý: |  | 56,73 | 35×14 |
| labelControl7 | LabelControl | Cách uống: |  | 29,51 | 62×14 |
| labelControl11 | LabelControl | Cách sắc thuốc: |  | 4,29 | 87×14 |
| labelControl13 | LabelControl | Số thang: |  | 37,6 | 54×14 |
| labelControl15 | LabelControl | Toa mẫu: |  | 736,29 | 52×14 |
| groupHistory_ToaBacSy | GroupControl | Toa Thuốc |  | 0,0 | 317×558 |
| lbCanhBao_TK | LabelControl | ... |  | 5,33 | 9×13 |
| labelControl2 | LabelControl | Ngày kê đơn: |  | 1043,35 | 73×14 |