# `frmDuoc_DanhMucKho` — Dược \| Khai báo danh mục kho

- **Tiêu đề gốc trong mã:** Danh sách phòng khám
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DanhMucKho.cs` (loại `XtraForm`)
- **Kích thước form:** 674×362
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| val | Mã kho | `RepositoryCode` |
| col_RepositoryName | Tên kho | `RepositoryName` |
| col_RepositoryGroupCode | Nhóm kho | `RepositoryGroupCode` |
| col_RepositorySatus | Khóa | `Hide` |
| col_RepositoryDateReport | Ngày Lấy BC | `DateReport` |
| col_DongY | Đông Y | `DongY` |
| col_RepositoryCode_DuTru | Kho Dự Trù | `RepositoryCode_DuTru` |
| col_isDuyetBV01 | Duyệt kho BV01 | `isDuyetBV01` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh mục kho |  | 0,0 | 674×362 |
| Properties |  | Danh sách kho khóa |  |  |  |