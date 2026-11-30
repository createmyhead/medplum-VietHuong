# `frmLab_BoXetNghiem` — XN \| Khai Báo Bộ Xét Nghiệm & DVKT

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmLab_BoXetNghiem.cs` (loại `RibbonForm`)
- **Kích thước form:** 1086×680
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Danh mục › Khai báo bộ thông số XN theo dịch vụ
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_DMDC_BYT_ChiSoXN_CLS_CT_View_By_ModuleCode`, `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_LaboratoryPackageDetail`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_LaboratoryPackage`, `pro_Ins_LaboratoryPackageDetail`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colLab_LaboratoryPackageCode | Mã bộ xét nghiệm | `LaboratoryPackageCode` |
| colLab_ServiceCode | Dịch vụ viện phí | `ServiceCode` |
| repColService_ServiceCode | Mã DV | `ServiceCode` |
| repColService_ServiceName | Dịch vụ | `ServiceName` |
| repColService_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| colLab_ServiceCategoryName_Lab | Loại XN | `ServiceCategoryName_Lab` |
| colLab_LaboratoryPackageName | Tên xét nghiệm | `LaboratoryPackageName` |
| colLab_TypeResult | Hình thức mẫu | `TypeResult` |
| colLab_TemplateHeaderCode | Mã | `TemplateHeaderCode` |
| colLab_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| colLab_STT_Print | STT In | `STT_Print` |
| colLab_ServiceCategoryName | Loại Dịch Vụ | `ServiceCategoryName` |
| col_Details_LaboratoryPackageCode | Mã gói | `LaboratoryPackageCode` |
| col_Details_LaboratoryName | Tên - nội dung thông số | `LaboratoryName` |
| view_LaboratoryName | Tên-Nội dung thông số | `LaboratoryName` |
| view_LaboratoryRowID | Mã | `RowID` |
| view_ID_ChiSoXN_CLS | Chỉ Số | `ID_ChiSoXN_CLS` |
| view_Ma_XN_CLS | Mã | `Ma_XN_CLS` |
| view_Ten_XN_CLS | Tên XN (BYT) | `Ten_XN_CLS` |
| col_Details_UnitValues | Đơn vị đo | `UnitValues` |
| view_UnitValuesName | Đơn  vị đo | `UnitValuesName` |
| view_view_UnitValuesRowID | ID | `view_UnitValuesRowID` |
| col_Details_ValuedFemale | BT Nữ | `ValuedFemale` |
| col_Details_MinValuedFemale | Min Nữ | `MinValuedFemale` |
| col_Details_MaxValuedFemale | Max Nữ | `MaxValuedFemale` |
| col_Details_ValuedMale | BT Nam | `ValuedMale` |
| col_Details_MinValuedMale | Min Nam | `MinValuedMale` |
| col_Details_MaxValuedMale | Max Nam | `MaxValuedMale` |
| col_Details_RowID | ID | `RowID` |
| col_Details_STT | STT | `STT` |
| col_Details_ParameterMachine | ID KQ Máy XN | `ParameterMachine` |
| col_Details_ValuesEntry | Giá trị BT | `ValuesEntry` |
| col_Details_Warning_Male | NC Nam Max | `Warning_Male` |
| col_Details_Warning_Female | NC Nữ Max | `Warning_Female` |
| col_Details_WarningMin_Male | NC Nam Min | `WarningMin_Male` |
| col_Details_WarningMin_Female | NC Nữ Min | `WarningMin_Female` |
| col_Details_ID_ChiSoXN_CLS | Mã chỉ số XN | `ID_ChiSoXN_CLS` |
| col_Chiso_RowID | RowID | `RowID` |
| col_Chiso_TenNhom | Nhóm xn | `TenNhom` |
| col_Chiso_TenLoai | Loại xn | `TenLoai` |
| col_Chiso_Ma_XN_CLS | Mã | `Ma_XN_CLS` |
| col_Chiso_Ten_XN_CLS | Chỉ số xn | `Ten_XN_CLS` |
| col_Chiso_DonViDo | Đơn vị | `DonViDo` |
| col_Chiso_BT_Nam | BT Nam | `BT_Nam` |
| col_Chiso_BT_Nu | BT Nữ | `BT_Nu` |
| col_Details_Ma_ChiSoXN_CLS | Mã chỉ số | `Ma_ChiSoXN_CLS` |
| col_Details_Ten_ChiSoXN_CLS | Tên chỉ số XN | `Ten_ChiSoXN_CLS` |
| col_Details_IDLisText | ID Lis Text | `IDLisText` |
| col_Details_IDLisText_Content | Lis Text Nội dung | `IDLisText_Content` |
| col_Detail_RackNo | RackNo | `Lab_RackNo` |
| colServiceCategoryCode | Mã | `ServiceCategoryCode` |
| colServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_ser_RowID | RowID | `RowID` |
| col_ser_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_ser_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_ser_ServiceName | Dịch vụ | `ServiceName` |
| col_ser_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_ser_Hide | Hide | `Hide` |
| col_ser_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| FindTextBox |  | \ |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| slipMain | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1086×680 |
| groupList | GroupControl | Danh sách bộ xét nghiệm |  | 0,0 | 501×680 |
| labelControl1 | LabelControl | H.Thức trả K.Quả : |  | 3,8 | 105×14 |
| tabPage01 | XtraTabPage | Bộ thông số |  |  | 574×543 |
| tabPage02 | XtraTabPage | Mẫu mô tả |  |  | 574×543 |
| lbNoiDung | LabelControl | Nội dung  |  | 3,3 | 53×14 |
| btnDelete | SimpleButton | Hủy |  | 242,3 | 75×30 |
| btnEdit | SimpleButton | Sửa |  | 166,3 | 75×30 |
| btnSave | SimpleButton | Lưu |  | 90,3 | 75×30 |
| btnNew | SimpleButton | Mới |  | 14,3 | 75×30 |
| chkSet_ChiSoNamTheo_Nu | CheckBox | Set chỉ số Nam theo Nữ |  | 384,50 | 158×18 |
| labelControl6 | LabelControl | STT: |  | 288,51 | 22×13 |
| col_ser_ServiceCode | GridColumn | ServiceCode |  |  |  |
| labelControl4 | LabelControl | Loại XN: |  | 30,51 | 44×14 |
| labelControl3 | LabelControl | Tên mẫu XN: |  | 2,29 | 72×14 |
| labelControl2 | LabelControl | Dịch vụ: |  | 30,7 | 44×14 |