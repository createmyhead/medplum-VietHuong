# `frmHis_NguoiGioiThieu` — His \| DS Người giới thiệu

- **Tiêu đề gốc trong mã:** Khai báo danh sách đơn vị tính
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_NguoiGioiThieu.cs` (loại `RibbonForm`)
- **Kích thước form:** 706×481
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DS Người giới thiệu
- **Phân hệ kế hoạch:** CSKH: SMS, email, người giới thiệu · Luồng A · Mục 5.14 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_IntroCode | Mã | `IntroCode` |
| col_IntroName | Họ tên | `IntroName` |
| col_Sex | Giới tính | `Sex` |
| col_Mobile | Điện thoại | `Mobile` |
| col_IDCard | TAX/CMND | `IDCard` |
| col_Address | Địa chỉ | `Address` |
| col_Birthday | Ngày sinh | `Birthday` |
| col_Career | Nghề nghiệp | `CareerCode` |
| col_Note | Ghi chú | `Note` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In danh sách |  | 606,5 | 97×28 |