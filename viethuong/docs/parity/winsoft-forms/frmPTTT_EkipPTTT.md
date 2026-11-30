# `frmPTTT_EkipPTTT` —  EKip PT-TT

- **Tiêu đề gốc trong mã:** Khai báo Ekip PT - TT
- **File nguồn:** `e.Medical/winHIS.Master/frmPTTT_EkipPTTT.cs` (loại `XtraForm`)
- **Kích thước form:** 666×358
- **Mở từ menu:** PT- TT › PTTT - Danh mục › Danh mục › Khai báo Ekip PT-TT
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Sur_RowID | RowID | `RowID` |
| col_Sur_EmployeeCode | Bác sĩ, Kỹ Thuật Viên | `EmployeeCode` |
| col_Sur_PositionCode | Vị trí | `PositionCode` |
| col_Sur_STT | STT | `STT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh sách Ekip PT - TT |  | 0,0 | 666×358 |
| col_Sur_EmployeeName | GridColumn | EmployeeName |  |  |  |
| col_Sur_Role | GridColumn | Role |  |  |  |