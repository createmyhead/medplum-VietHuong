# `frmLab_ThongSoXN` — XN \| Khai Báo Thông Số

- **Tiêu đề gốc trong mã:** Khai báo danh mục thông số xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmLab_ThongSoXN.cs` (loại `RibbonForm`)
- **Kích thước form:** 687×360
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Danh mục › Khai báo thông số xét nghiệm
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_DMDC_BYT_ChiSoXN_CLS_CT_View_By_ModuleCode`, `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | RowID | `RowID` |
| col_LaboratoryName | Tên - nội dung thông số | `LaboratoryName` |
| col_ID_ChiSoXN_CLS | Chỉ số XN BYT_6061 | `ID_ChiSoXN_CLS` |
| col_Chiso_RowID | ID | `RowID` |
| col_Chiso_TenNhom | Nhóm XN | `TenNhom` |
| col_Chiso_TenLoai | Loại XN | `TenLoai` |
| col_Chiso_Ma_XN_CLS | Mã | `Ma_XN_CLS` |
| col_Chiso_Ten_XN_CLS | Tên Chỉ Số | `Ten_XN_CLS` |
| col_Chiso_DonViDo | Đơn vị | `DonViDo` |
| col_Chiso_BT_Nam | B.Thường Nam | `BT_Nam` |
| col_Chiso_BT_Nu | B.Thường Nữ | `BT_Nu` |
