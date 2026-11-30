# `frmDuyetCapTiemChung` — Phát thuốc

- **Tiêu đề gốc trong mã:** Phát thuốc
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmDuyetCapTiemChung.cs` (loại `RibbonForm`)
- **Kích thước form:** 1090×600
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Tiêm chủng · Luồng A · Mục 5.12 · GĐ A6
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPrescription_RetailDetail_View_DT_BanLe`, `p_MedicinesForPatients_Wait_Browse_Detail_View`, `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemName | Tên thuốc | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Morning | Sáng | `Morning` |
| col_Noon | Trưa | `Noon` |
| col_Afternoon | Chiều | `Afternoon` |
| col_Evening | Tối | `Evening` |
| col_Quantity | Số lượng | `Quantity` |
| col_Instruction | Cách dùng | `Instruction` |
| col_MedicalRecordCode | MedicalCode | `MedicalRecordCode` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_Amount | Tổng | `Amount` |
| col_ItemCode | Thuốc - VTTH | `ItemCode` |
| col_Status | Tình trạng | `Status` |
| col_RepositoryCode | Mã Kho | `RepositoryCode` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_SalesPrice | SalesPrice | `SalesPrice` |
| col_BHYTPrice | BHYTPrice | `BHYTPrice` |
| col_RateBHYT | RateBHYT | `RateBHYT` |
| col_PostingDate | Ngày | `PostingDate` |
| col_RowID | RowID | `RowID` |
| col_Shipment | Lô | `Shipment` |
| col_List_MedicalRecordCode | Receipt_Code | `MedicalRecordCode` |
| col_List_PatientReceiveID | Id Tiếp nhận | `PatientReceiveID` |
| col_List_DepartmentName | Phòng khám | `DepartmentName` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_ObjectCode | Mã Đối Tượng | `ObjectCode` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_RowIDMedicinesFor | RowIDMedicinesFor | `RowIDMedicinesFor` |
| col_List_DateApproved | Ngày duyệt | `DateApproved` |
| col_List_PostingDate | Ngày khám | `PostingDate` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbGioitinh01 | LabelControl | Nữ |  | 187,68 | 9×13 |
| lbGioitinh01 | LabelControl | Nam |  | 187,68 | 9×13 |
| lbGioitinh01 | LabelControl | Khác |  | 187,68 | 9×13 |
| grMain | GroupControl | Chi tiết toa thuốc |  | 0,159 | 681×406 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1090×600 |
| grWaitingList | GroupControl | Danh sách chờ duyệt đơn thuốc |  | 0,0 | 404×600 |
| labelControl20 | LabelControl | Đến : |  | 172,6 | 27×13 |
| labelControl21 | LabelControl | Từ ngày : |  | 19,6 | 47×13 |
| rdYes | RadioButton | Đã duyệt |  | 206,25 | 70×17 |
| rdNo | RadioButton | Chưa duyệt |  | 75,25 | 82×17 |
| butReload | SimpleButton | Danh sách |  | 313,2 | 89×41 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 681×153 |
| labelControl14 | LabelControl | : |  | 376,122 | 4×13 |
| labelControl15 | LabelControl | : |  | 376,104 | 4×13 |
| labelControl16 | LabelControl | : |  | 376,86 | 4×13 |
| labelControl13 | LabelControl | Bệnh nhân trả |  | 302,122 | 68×13 |
| labelControl17 | LabelControl | BHYT Trả |  | 302,104 | 44×13 |
| labelControl18 | LabelControl | Tổng chi phí |  | 302,86 | 57×13 |
| labelControl1 | LabelControl | : |  | 173,122 | 4×13 |
| labelControl2 | LabelControl | : |  | 173,68 | 4×13 |
| labelControl3 | LabelControl | : |  | 173,104 | 4×13 |
| labelControl4 | LabelControl | : |  | 173,86 | 4×13 |
| labelControl5 | LabelControl | : |  | 173,50 | 4×13 |
| labelControl6 | LabelControl | : |  | 173,32 | 4×13 |
| lbBenhNhantra01 | LabelControl | 0 |  | 386,122 | 6×13 |
| lbBHYTTra01 | LabelControl | 0 |  | 386,104 | 6×13 |
| lbTongchiphi01 | LabelControl | 0 |  | 386,86 | 6×13 |
| lbTileBHYT | LabelControl |  0 %  |  | 239,30 | 34×16 |
| lbDiachi | LabelControl | Địa chỉ |  | 126,122 | 32×13 |
| lbGioitinh | LabelControl | Giới tính |  | 126,68 | 38×13 |
| lbTuoi | LabelControl | Tuổi |  | 126,104 | 20×13 |
| lbNamsinh | LabelControl | Năm sinh |  | 126,86 | 43×13 |
| lbHoten | LabelControl | Họ tên |  | 126,50 | 32×13 |
| lbDiachi01 | LabelControl | ... |  | 187,122 | 12×13 |
| lbGioitinh01 | LabelControl | ... |  | 187,68 | 9×13 |
| lbTuoi01 | LabelControl | ... |  | 187,104 | 9×13 |
| lbNamsinh01 | LabelControl | ... |  | 187,86 | 9×13 |
| lbHoten01 | LabelControl | ... |  | 187,50 | 9×13 |
| lbMabn01 | LabelControl | ...  |  | 187,32 | 12×13 |
| lbMabn | LabelControl | Mã bn |  | 126,32 | 29×13 |
| butCancel | SimpleButton | Hủy đơn duyệt |  | 132,3 | 125×24 |
| butOK | SimpleButton | Duyệt đơn |  | 5,3 | 125×24 |