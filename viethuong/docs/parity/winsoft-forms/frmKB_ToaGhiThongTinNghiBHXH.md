# `frmKB_ToaGhiThongTinNghiBHXH` — Toa Thuốc Không Kê Đơn

- **Tiêu đề gốc trong mã:** Toa Thuốc Không Kê Đơn
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ToaGhiThongTinNghiBHXH.cs` (loại `RibbonForm`)
- **Kích thước form:** 727×156
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_PPDT_MedicalPrescription_View`, `p_view_check_appointments_early`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbCanhBao_TK | LabelControl |  Bệnh nhân tái khám sớm! Ngày tái khám:  |  | 5,8 | 9×13 |
| grInfoMedial | GroupControl | Thông tin bệnh nhân |  | 0,27 | 727×129 |
| lbCanhBao_TK | LabelControl | ... |  | 5,8 | 9×13 |
| butCancel | SimpleButton | Hủy |  | 587,4 | 64×23 |
| butExit | SimpleButton | Thoát |  | 652,4 | 70×23 |
| butPrint | SimpleButton | F6 - In |  | 522,4 | 64×23 |
| butSave | SimpleButton | F3 - Lưu & In |  | 434,4 | 87×23 |
| labelControl71 | LabelControl | đến ngày |  | 276,72 | 51×14 |
| labelControl2 | LabelControl | Từ ngày : |  | 136,73 | 47×13 |
| labelControl1 | LabelControl | Ngày nghỉ : |  | 6,73 | 55×13 |
| labelControl20 | LabelControl | Ngày tái khám : |  | 422,73 | 75×13 |
| labelControl11 | LabelControl | Lời dặn : |  | 20,8 | 41×13 |
| Properties |  | Hẹn TK |  |  |  |