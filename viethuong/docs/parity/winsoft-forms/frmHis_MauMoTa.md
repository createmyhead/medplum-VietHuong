# `frmHis_MauMoTa` — CLS \| Khai Báo Mẫu Mô Tả CĐHA

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_MauMoTa.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** Cận lâm sàng › CDHA - Danh mục › Danh mục › Mẫu mô tả kết quả
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_TemplateHeaderCode | Mã mẫu mô tả | `TemplateHeaderCode` |
| col_TemplateHeaderName | Tên mẫu mô tả | `TemplateHeaderName` |
| col_ApplyName | Áp dụng | `ApplyName` |
| col_Apply | Đối tượng | `Apply` |
| col_ServiceCode | Mã DV | `ServiceCode` |
| col_PrintPaper | Giấy in | `PrintPaper` |
| col_ServiceMenuName | CLS | `ServiceMenuName` |
| colDoctor_EmployeeCode | Mã B.Sỹ | `EmployeeCode` |
| colDoctor_EmployeeName | Họ và Tên | `EmployeeName` |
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
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| pnTemplate | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1024×600 |
| groupList | GroupControl | Danh sách mẫu mô tả |  | 0,0 | 426×600 |
| grDetails | GroupControl | Chi tiết mẫu |  | 0,0 | 593×600 |
| col_ser_ServiceCode | GridColumn | Mã DV |  |  |  |
| butDelete | SimpleButton | Hủy |  | 405,2 | 75×26 |
| butEdit | SimpleButton | Sửa |  | 329,2 | 75×26 |
| butUndo | SimpleButton | Bỏ qua |  | 253,2 | 75×26 |
| butSave | SimpleButton | Lưu |  | 177,2 | 75×26 |
| butNew | SimpleButton | Mới |  | 101,2 | 75×26 |
| labelControl5 | LabelControl | Kết luận : |  | 47,473 | 53×14 |
| lbDeNghi | LabelControl | Đề nghị : |  | 50,525 | 50×14 |
| lbNoiDung | LabelControl | Nội dung : |  | 43,121 | 57×14 |
| labelControl1 | LabelControl | Dịch vụ : |  | 52,55 | 48×14 |
| labelControl4 | LabelControl | Mẫu mô tả : |  | 282,98 | 57×13 |
| labelControl3 | LabelControl | In giấy : |  | 459,98 | 40×13 |
| labelControl2 | LabelControl | Bác sỹ : |  | 58,98 | 42×14 |
| lbTenMau | LabelControl | Tên mẫu mô tả : |  | 7,77 | 93×14 |
| cbAll | RadioButton | Cả 2 |  | 217,26 | 49×18 |
| cbWoman | RadioButton | Nữ |  | 164,26 | 41×18 |
| lbApdung | LabelControl | Áp dụng cho : |  | 21,28 | 79×14 |
| cbMen | RadioButton | Nam |  | 104,26 | 49×18 |