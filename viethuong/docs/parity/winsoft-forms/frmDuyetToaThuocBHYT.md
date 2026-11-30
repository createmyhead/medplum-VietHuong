# `frmDuyetToaThuocBHYT` — Dược \| Duyệt toa BHYT

- **Tiêu đề gốc trong mã:** Phát thuốc
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmDuyetToaThuocBHYT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1131×600
- **Mở từ menu:** Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Duyệt toa cấp BHYT
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPrescription_RetailDetail_View_DT_BanLe`, `p_MedicinesBrowsePrescriptions_Wait_Browse_View`, `p_MedicinesForPatients_Wait_Browse_Detail_View`, `p_MedicinesForPatients_Wait_Browse_View`, `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemName | Tên thuốc | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Morning | S | `Morning` |
| col_Noon | Tr | `Noon` |
| col_Afternoon | Ch | `Afternoon` |
| col_Evening | Tối | `Evening` |
| col_Quantity | SL | `Quantity` |
| col_Instruction | Cách dùng | `Instruction` |
| col_MedicalRecordCode | MedicalCode | `MedicalRecordCode` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_Amount | Tổng | `Amount` |
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_Status | Tình trạng | `Status` |
| col_RepositoryCode | Mã Kho | `RepositoryCode` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_SalesPrice | SalesPrice | `SalesPrice` |
| col_BHYTPrice | BHYTPrice | `BHYTPrice` |
| col_RateBHYT | RateBHYT | `RateBHYT` |
| col_UnitOfMeasureCode | Mã ĐVT | `UnitOfMeasureCode` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_UnitOfMeasureName_Medi | ĐV Kê toa | `UnitOfMeasureName_Medi` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_RowID_General | RowID_General | `RowID_General` |
| col_isToaDungTrucTiep | isToaDungTrucTiep | `isToaDungTrucTiep` |
| col_List_MedicalRecordCode | Receipt_Code | `MedicalRecordCode` |
| col_List_PatientReceiveID | Id Tiếp nhận | `PatientReceiveID` |
| col_List_DepartmentName | Phòng khám | `DepartmentName` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientBirthyear | Năm | `PatientBirthyear` |
| col_List_PatientGenderName | Phái | `PatientGenderName` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_ObjectCode | Mã Đối Tượng | `ObjectCode` |
| col_List_Done | Cấp phát | `Done` |
| col_List_RowIDMedicinesFor | RowIDMedicinesFor | `RowIDMedicinesFor` |
| col_List_EmployeeName | Người duyệt | `EmployeeName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_RowID_General | RowID_General | `RowID_General` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 253,45 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 253,45 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 253,45 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 5,100 | 10×14 |
| grMain | GroupControl | Chi tiết toa thuốc |  | 1,121 | 752×445 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1131×600 |
| grWaitingList | GroupControl | Danh sách chờ duyệt đơn thuốc |  | 0,0 | 373×600 |
| labelControl17 | LabelControl | đến |  | 168,15 | 21×14 |
| labelControl18 | LabelControl | Từ ngày: |  | 5,15 | 50×14 |
| rdDone | RadioButton | Đã phát |  | 300,37 | 68×18 |
| rdYes | RadioButton | Đã duyệt |  | 197,37 | 75×18 |
| rdNo | RadioButton | Chưa duyệt |  | 63,37 | 89×18 |
| butReload | SimpleButton | F5 - Tìm |  | 296,9 | 67×26 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 753×122 |
| lbDiachi | LabelControl | Đ/c: |  | 110,73 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 447,97 | 40×13 |
| labelControl1 | LabelControl | S.Thẻ: |  | 94,97 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 202,49 | 48×14 |
| labelControl2 | LabelControl | N.Nghiệp: |  | 433,49 | 54×14 |
| labelControl19 | LabelControl | - |  | 278,97 | 4×13 |
| labelControl16 | LabelControl | - |  | 304,49 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 96,49 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 89,25 | 42×14 |
| Properties |  | In A5 |  |  |  |
| butPrinter | SimpleButton | In toa |  | 128,3 | 84×26 |
| butCancel | SimpleButton | Hủy duyệt toa |  | 629,3 | 116×26 |
| butOK | SimpleButton | Duyệt toa thuốc |  | 3,3 | 124×26 |
| lbTileBHYT | LabelControl | -- |  | 5,100 | 10×14 |