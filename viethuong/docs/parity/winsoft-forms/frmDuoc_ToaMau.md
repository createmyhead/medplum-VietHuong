# `frmDuoc_ToaMau` — Dược \| Khai báo toa mẫu

- **Tiêu đề gốc trong mã:** Khai báo toa mẫu
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_ToaMau.cs` (loại `XtraForm`)
- **Kích thước form:** 1152×481
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Toa mẫu
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_SamplePrescriptionCode | Mã toa mẫu | `SamplePrescriptionCode` |
| col_SamplePrescriptionName | Tên - nội dung | `SamplePrescriptionName` |
| col_SamplePrescriptionDescription | Ghi chú (Diễn giải) | `SamplePrescriptionDescription` |
| col_EmployeeCode | Nhân Viên | `EmployeeCode` |
| col_Detail_Sample_Prescription_Code | Mã toa mẫu | `SamplePrescriptionCode` |
| col_Detail_Item_Code | Thuốc - vật tư y tế | `ItemCode` |
| colItemRef_UnitOfMeasureCode | Mã | `UnitOfMeasureCode` |
| colItemRef_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colViewItem_ItemCode | Mã thuốc | `ItemCode` |
| colViewItem_ItemName | Thuốc - VTTH | `ItemName` |
| colViewItem_Active | Hoạt chất | `Active` |
| colViewItem_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colViewItem_ItemContent | Hàm lượng | `ItemContent` |
| colViewItem_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_Detail_DateOfIssues | Ngày cấp | `DateOfIssues` |
| col_Detail_Morning | Sáng | `Morning` |
| col_Detail_Noon | Trưa | `Noon` |
| col_Detail_Afternoon | Chiều | `Afternoon` |
| col_Detail_Evening | Tối | `Evening` |
| col_Detail_Quantity | SL | `Quantity` |
| col_Detail_Instruction | Cách dùng | `Instruction` |
| col_Detal_RowID | ID | `RowID` |
| col_Detail_UnitOfMeasure | ĐVT | `UnitOfMeasure` |
| col_Detail_UnitOfMeasureCode_Medi | ĐVT K.Toa | `UnitOfMeasureCode_Medi` |
| colUnitOfMedi_UnitOfMeasureCode | Mã | `UnitOfMeasureCode` |
| colUnitOfMedi_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Detail_Converted_Medi | Converted_Medi | `Converted_Medi` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| FindTextBox |  | \ |  |  |  |
| grMain | GroupControl | Khai báo danh sách toa mẫu |  | 0,0 | 1152×481 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 2,23 | 1148×456 |
| col_SampleRemove | GridColumn | Xóa |  |  |  |
| groupControl1 | GroupControl | Chi Toa Thuốc |  | 0,0 | 697×456 |
| col_Detail_Remove | GridColumn | Xóa |  |  |  |