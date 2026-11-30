# `frmToaBacSiPK` — DANH SÁCH TOA THUỐC BÁC SĨ PHÒNG KHÁM

- **Tiêu đề gốc trong mã:** DANH SÁCH TOA THUỐC BÁC SĨ PHÒNG KHÁM
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmToaBacSiPK.cs` (loại `RibbonForm`)
- **Kích thước form:** 1086×595
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_MedicalPrescription_RetailDetail_View_DT_BanLe`, `p_MedicinesForPatients_Wait_Browse_Detail_View`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_MedicalRecordCode | Receipt_Code | `MedicalRecordCode` |
| col_List_PatientReceiveID | Id Tiếp nhận | `PatientReceiveID` |
| col_List_DepartmentName | Phòng khám | `DepartmentName` |
| col_List_PatientCode | Mã số | `PatientCode` |
| col_List_PatientName | Họ và tên | `PatientName` |
| col_List_PatientGenderName | Giới | `PatientGenderName` |
| col_List_PatientBirthyear | Năm | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_ObjectCode | Mã Đối Tượng | `ObjectCode` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_RowIDMedicinesFor | RowIDMedicinesFor | `RowIDMedicinesFor` |
| col_List_DateApproved | Ngày duyệt | `DateApproved` |
| col_List_DiagnosisName | DiagnosisName | `DiagnosisName` |
| col_List_DiagnosisCustom | DiagnosisCustom | `DiagnosisCustom` |
| col_List_PatientBirthday | Ngày Sinh | `PatientBirthday` |
| col_List_PatientGender | PatientGender | `PatientGender` |
| col_List_EmployeeCodeDoctor | Mã BS | `EmployeeCodeDoctor` |
| col_List_EmployeeNameDoctor | Tên BS | `EmployeeNameDoctor` |
| col_List_RowID_General | RowID_General | `RowID_General` |
| col_List_PatientMobile | Số ĐT | `PatientMobile` |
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
| col_Amount | T.T | `Amount` |
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_Status | Tình trạng | `Status` |
| col_RepositoryCode | Mã Kho | `RepositoryCode` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_SalesPrice | SalesPrice | `SalesPrice` |
| col_BHYTPrice | BHYTPrice | `BHYTPrice` |
| col_RateBHYT | RateBHYT | `RateBHYT` |
| col_PostingDate | Ngày | `PostingDate` |
| col_RowID | RowID | `RowID` |
| col_Active | Hoạt chất | `Active` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butSave | SimpleButton | Chọn |  | 419,6 | 84×23 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1086×535 |
| col_List_Show | GridColumn | Ẩn |  |  |  |
| butReload | SimpleButton | Xem toa PK |  | 315,5 | 98×44 |
| Properties |  | Toa đã duyệt cấp |  |  |  |
| Properties |  | Toa thuốc ẩn |  |  |  |
| Properties |  | Toa xuất bán |  |  |  |
| labelControl38 | LabelControl | Ngày: |  | 8,11 | 31×14 |
| labelControl39 | LabelControl | ~ |  | 177,11 | 9×14 |
| grMain | GroupControl | CHI TIẾT TOA THUỐC |  | 0,0 | 663×535 |