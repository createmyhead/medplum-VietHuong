# `frmDuoc_CapPhatToa` — Dược \| Cấp Phát Toa Thuốc

- **Tiêu đề gốc trong mã:** Phát thuốc
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmDuoc_CapPhatToa.cs` (loại `RibbonForm`)
- **Kích thước form:** 1225×600
- **Mở từ menu:** Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Đánh dấu đơn thuốc phát
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPrescription_RetailDetail_View_DT_BanLe`, `p_MedicinesBrowsePrescriptions_Wait_Browse_View`, `p_MedicinesForPatients_Wait_Browse_Detail_View`, `p_MedicinesForPatients_Wait_Browse_View`, `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`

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
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_Active | Hoạt chất | `Active` |
| col_UnitOfMeasureName_Medi | ĐV Kê toa | `UnitOfMeasureName_Medi` |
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
| col_List_Done | C.Phát | `Done` |
| col_List_RowIDMedicinesFor | RowIDMedicinesFor | `RowIDMedicinesFor` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_Done_STT | STT C.Phát | `Done_STT` |
| col_List_PostingDate | Ngày Cấp | `PostingDate` |
| col_List_DateApproved | Ngày Duyệt | `DateApproved` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 257,47 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 257,47 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 257,47 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 12,101 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 257,47 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 257,47 | 49×22 |
| grMain | GroupControl | Chi tiết toa thuốc |  | 1,127 | 807×442 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1225×600 |
| grWaitingList | GroupControl | Danh sách chờ duyệt đơn thuốc |  | 0,0 | 412×600 |
| labelControl17 | LabelControl | ~ |  | 151,13 | 8×13 |
| labelControl18 | LabelControl | Ngày: |  | 9,13 | 31×14 |
| rdDone | RadioButton | Đã phát |  | 165,36 | 68×18 |
| rdWaiting | RadioButton | Chờ phát thuốc |  | 44,36 | 111×18 |
| butReload | SimpleButton | F5 - Tìm  |  | 270,9 | 82×26 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 808×124 |
| butPrinter_PhieuXuat | SimpleButton | In Ph. xuất NT |  | 123,3 | 120×26 |
| Properties |  | In A5 |  |  |  |
| butPrinter | SimpleButton | In toa đã phát |  | 8,3 | 114×26 |
| butCancel | SimpleButton | Hủy cấp phát |  | 699,3 | 102×26 |
| lbTileBHYT | LabelControl | -- |  | 12,101 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 114,75 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 451,99 | 40×13 |
| labelControl1 | LabelControl | S.Thẻ: |  | 98,99 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 206,51 | 48×14 |
| labelControl2 | LabelControl | N.Nghiệp: |  | 437,51 | 54×14 |
| labelControl19 | LabelControl | - |  | 282,99 | 4×13 |
| labelControl16 | LabelControl | - |  | 308,51 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 100,51 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 93,27 | 42×14 |