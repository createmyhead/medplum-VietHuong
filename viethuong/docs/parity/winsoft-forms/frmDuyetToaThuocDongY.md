# `frmDuyetToaThuocDongY` — Phát thuốc

- **Tiêu đề gốc trong mã:** Phát thuốc
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmDuyetToaThuocDongY.cs` (loại `RibbonForm`)
- **Kích thước form:** 1232×600
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPrescription_YHCT_Wait_Browse_Detail_View`, `pro_Del_MedicinesForPatients_DongY`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDongY_ItemName | Tên thuốc | `ItemName` |
| colDongY_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colDongY_DateOfIssues | Số Thang | `DateOfIssues` |
| colDongY_TotalQuantity | Tổng cộng | `TotalQuantity` |
| colDongY_Quantity | SL/Thang | `Quantity` |
| colDongY_Instruction | Cách dùng | `Instruction` |
| colDongY_MedicalRecordCode | MedicalCode | `MedicalRecordCode` |
| colDongY_UnitPrice | Đơn giá | `UnitPrice` |
| colDongY_Amount | Tổng | `Amount` |
| colDongY_ItemCode | Mã thuốc | `ItemCode` |
| colDongY_Status | Tình trạng | `Status` |
| colDongY_RepositoryCode | Mã Kho | `RepositoryCode` |
| colDongY_RepositoryName | Kho | `RepositoryName` |
| colDongY_SalesPrice | SalesPrice | `SalesPrice` |
| colDongY_BHYTPrice | BHYTPrice | `BHYTPrice` |
| colDongY_RateBHYT | RateBHYT | `RateBHYT` |
| colDongY_UnitOfMeasureCode | Mã ĐVT | `UnitOfMeasureCode` |
| colDongY_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| colDongY_ObjectCode | Đối tượng | `ObjectCode` |
| colDongY_RowID_General | RowID_General | `RowID_General` |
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
| col_List_RowIDMedicinesFor | RowIDMedicinesFor | `RowIDMedicinesFor` |
| col_List_EmployeeName | Người duyệt | `EmployeeName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_RowID_General | RowIDYHCT_Detail | `RowID_General` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 255,46 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 255,46 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 255,46 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 10,100 | 10×14 |
| grMain_DongY | GroupControl | Chi tiết đơn Đông Y |  | 0,122 | 854×444 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1232×600 |
| grWaitingList | GroupControl | Danh sách chờ duyệt đơn thuốc |  | 0,0 | 373×600 |
| labelControl17 | LabelControl | Đến : |  | 163,15 | 30×14 |
| labelControl18 | LabelControl | Từ ngày : |  | 5,15 | 54×14 |
| rdYes | RadioButton | Đã duyệt |  | 197,37 | 75×18 |
| rdNo | RadioButton | Chưa duyệt |  | 63,37 | 89×18 |
| butReload | SimpleButton | F5 - Tìm |  | 296,12 | 67×22 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 854×122 |
| lbTileBHYT | LabelControl | -- |  | 10,100 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 112,74 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 449,98 | 40×13 |
| labelControl1 | LabelControl | S.Thẻ: |  | 96,98 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 204,50 | 48×14 |
| labelControl2 | LabelControl | N.Nghiệp: |  | 435,50 | 54×14 |
| labelControl19 | LabelControl | - |  | 280,98 | 4×13 |
| labelControl16 | LabelControl | - |  | 306,50 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 98,50 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 91,26 | 42×14 |
| Properties |  | Duyệt Toa BHYT |  |  |  |
| Properties |  | In A5 |  |  |  |
| butPrinter | SimpleButton | In toa |  | 113,4 | 71×24 |
| butCancel | SimpleButton | Hủy duyệt toa |  | 746,4 | 105×24 |
| butOK | SimpleButton | Duyệt toa thuốc |  | 4,4 | 108×24 |