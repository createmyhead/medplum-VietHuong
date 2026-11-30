# `frmHis_DSUuDai_NhanGiftCode` — His \| Danh sách nhận gifCode(Card)

- **Tiêu đề gốc trong mã:** frmDMTuSi
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DSUuDai_NhanGiftCode.cs` (loại `Form`)
- **Kích thước form:** 1059×612
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo danh sách nhận GiftCode (Card)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | RowID | `RowID` |
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Họ tên | `PatientName` |
| col_CMND | CMND | `CMND` |
| col_STT | STT | `STT` |
| col_No_Card | Số thẻ BHYT | `No_Card` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_Quantity | SL GiftCode | `Quantity` |
| col_EmployeeCode_Receive | User Phát | `EmployeeCode_Receive` |
| colEmp_EmployeeCode | Mã NV | `EmployeeCode` |
| colEmp_EmployeeName | Họ và tên | `EmployeeName` |
| col_PostingDate_Receive | Ngày Phát | `PostingDate_Receive` |
| col_Done | Đã phát | `Done` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_Remove | GridColumn | Xóa |  |  |  |
| btnImportExcel | SimpleButton | Import Excel |  | 965,3 | 91×23 |
| btnInGird | SimpleButton | In Gird |  | 900,3 | 64×23 |