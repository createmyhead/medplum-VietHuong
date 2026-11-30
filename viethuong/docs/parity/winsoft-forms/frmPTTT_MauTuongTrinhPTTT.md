# `frmPTTT_MauTuongTrinhPTTT` — PT- TT \| Khai Báo Mẫu Tường Trình

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmPTTT_MauTuongTrinhPTTT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** PT- TT › PTTT - Danh mục › Danh mục › Khai báo tường trình PT-TT; YHCT - VLTL › VLTL - Danh mục › Danh mục › Khai báo mẫu theo dõi DB tập
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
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
| col_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| col_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_ServiceName | Tên DVKT | `ServiceName` |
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
| groupList | GroupControl | Danh sách tường trình |  | 0,0 | 438×600 |
| grDetails | GroupControl | Chi tiết |  | 0,0 | 581×600 |
| col_ser_ServiceCode | GridColumn | Mã DV |  |  |  |
| butDelete | SimpleButton | Hủy |  | 405,5 | 75×30 |
| butEdit | SimpleButton | Sửa |  | 329,5 | 75×30 |
| butUndo | SimpleButton | Bỏ qua |  | 253,5 | 75×30 |
| butSave | SimpleButton | Lưu |  | 177,5 | 75×30 |
| butNew | SimpleButton | Mới |  | 101,5 | 75×30 |
| labelControl5 | LabelControl | D.B YHCT - VLTL |  | 21,380 | 78×13 |
| lbDeNghi | LabelControl | D.B Theo tờ điều trị |  | 6,478 | 93×13 |
| lbNoiDung | LabelControl | Nội dung T.Trình |  | 2,121 | 93×14 |
| labelControl1 | LabelControl | Dịch vụ: |  | 55,55 | 44×14 |
| labelControl4 | LabelControl | Mẫu mô tả: |  | 270,98 | 62×14 |
| labelControl3 | LabelControl | In giấy: |  | 447,98 | 40×14 |
| labelControl2 | LabelControl | Bác sỹ: |  | 61,98 | 38×14 |
| lbTenMau | LabelControl | Tên mẫu mô tả: |  | 10,77 | 89×14 |
| cbAll | RadioButton | Cả 2 |  | 240,26 | 49×18 |
| cbWoman | RadioButton | Nữ |  | 187,26 | 41×18 |
| lbApdung | LabelControl | Áp dụng cho: |  | 22,28 | 75×14 |
| cbMen | RadioButton | Nam |  | 127,26 | 49×18 |
| labelControl6 | LabelControl | (XML5) |  | 37,399 | 33×13 |