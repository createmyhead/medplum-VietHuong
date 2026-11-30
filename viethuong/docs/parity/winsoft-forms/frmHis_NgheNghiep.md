# `frmHis_NgheNghiep` —  Nghề nghiệp

- **Tiêu đề gốc trong mã:** Khai báo danh sách đơn vị tính
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_NgheNghiep.cs` (loại `RibbonForm`)
- **Kích thước form:** 738×543
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Nghề nghiệp
- **Phân hệ kế hoạch:** Danh mục dùng chung · Luồng Chung · Mục 4 · GĐ 0
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_CareerCode | Mã | `CareerCode` |
| col_CareerName | Tên nghề nghiệp | `CareerName` |
| col_TuSi | Tu sĩ | `TuSi` |
| col_CareerCode_BHYT | Mã theo BHYT | `CareerCode_BHYT` |
| colBHYT_CareerCode_BHYT | Mã | `CareerCode_BHYT` |
| colBHYT_CareerName_BHYT | Nghề nghiệp | `CareerName_BHYT` |
| col_Hide | Khóa | `Hide` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkHide | CheckBox | DM không dùng |  | 519,5 | 113×18 |
| butPrint | SimpleButton | In danh sách |  | 638,4 | 97×23 |