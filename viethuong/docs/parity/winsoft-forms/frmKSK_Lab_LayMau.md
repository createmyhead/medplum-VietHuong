# `frmKSK_Lab_LayMau` — KSK \| Lấy mẫu xét nghiệm

- **Tiêu đề gốc trong mã:** Quản lý xét nghiệm
- **File nguồn:** `e.Medical/iHealth/frmKSK_Lab_LayMau.cs` (loại `RibbonForm`)
- **Kích thước form:** 1420×609
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Lấy mẫu xét nghiệm KSK
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmKSK_Lab_DiaglogKetQuaXNHistory`](frmKSK_Lab_DiaglogKetQuaXNHistory.md), [`frmKSK_Lab_TemplateResult`](frmKSK_Lab_TemplateResult.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colLevel_LaboratoryName | Chỉ số xét nghiệm | `LaboratoryName` |
| colLevel_UnitValues | Đơn vị | `UnitValues` |
| colLevel_ValuedMale | BT Nam | `ValuedMale` |
| colLevel_ValuedFemale | BT Nữ | `ValuedFemale` |
| colLevel_IDLisText | Lis Text | `IDLisText` |
| colLevel_isOnline | Online | `isOnline` |
| colLevel_Lab_RackNo | Rack No | `Lab_RackNo` |
| colLevel_RowID | RowID | `RowID` |
| colLevel_SuggestedID | SuggestedID | `SuggestedID` |
| colLevel_RowIDLaboratoryEnTry | RowIDLaboratoryEnTry | `RowIDLaboratoryEnTry` |
| col_ServiceCode | Mả XN | `ServiceCode` |
| col_ServiceName |  Xét nghiệm | `ServiceName` |
| col_isSampleTransfer | Gửi mẫu | `isSampleTransfer` |
| col_SuggestedID | SuggestedID | `SuggestedID` |
| col_Sample_Name | Ống mẫu | `Sample_Name` |
| col_STT | STT | `STT` |
| col_PostingDate | Ngày chỉ định | `PostingDate` |
| col_ServiceCategoryName | Loại XN | `ServiceCategoryName` |
| col_RowIDLaboratoryEnTry | RowIDLaboratoryEnTry | `RowIDLaboratoryEnTry` |
| col_Chon | Chọn | `Chon` |
| col_lab_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_lab_PatientCode | Mã BN | `PatientCode` |
| col_lab_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_lab_ServiceCategoryName | Loại xét nghiệm | `ServiceCategoryName` |
| col_lab_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_lab_Status | Status | `Status` |
| col_lab_RowIDLaboratory | RowIDLaboratory | `RowIDLaboratory` |
| col_lab_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_lab_StatusName | Tình trạng | `StatusName` |
| col_lab_STT | ID Mẫu | `STT` |
| col_lab_PostingDate | Ngày lấy mẫu | `PostingDate` |
| col_lab_PostingDateResult | Ngày trả KQ | `PostingDateResult` |
| col_lab_DepartmentCodeOrder | DepartmentCodeOrder | `DepartmentCodeOrder` |
| col_lab_DepartmentCodeName | Phòng | `DepartmentNameOrder` |
| col_lab_LabPathologicalID | Bệnh phẩm | `LabPathologicalID` |
| col_lab_Printer | In | `Printer` |
| col_lab_IDMachine | Máy xét nghiệm | `IDMachine` |
| colMachine_MechineCode | Mã máy | `MechineCode` |
| colMachine_MechineName | Tên máy | `MechineName` |
| colMachine_ServiceCategoryCode | Loại xét nghiệm | `ServiceCategoryCode` |
| colMachine_RowID | RowID | `RowID` |
| col_lab_EmployeeDoctorCodeOrder | BS Chỉ định | `EmployeeDoctorCodeOrder` |
| colLab_BSCD_EmployeeCode | Mã BS | `EmployeeCode` |
| colLab_BSCD_EmployeeName | Bác sĩ | `EmployeeName` |
| col_His_RowID | RowID | `RowID` |
| col_His_PatientCode | PatientCode | `PatientCode` |
| col_His_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_His_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_PostingDate | Ngày | `PostingDate` |
| col_His_OrderDate | OrderDate | `OrderDate` |
| col_His_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_His_ServiceCategoryName | Loại xét nghiệm | `ServiceCategoryName` |
| col_His_ServiceCode | ServiceCode | `ServiceCode` |
| col_His_ServiceName | Kỹ thuật | `ServiceName` |
| col_His_Status | Status | `Status` |
| col_His_TrangThai | Trạng thái | `TrangThai` |
| col_His_MauMoTa | Mẫu mô tả | `MauMoTa` |
| col_His_SuggestedID | SuggestedID | `SuggestedID` |
| col_His_StaffCode | StaffCode | `StaffCode` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_StaffName | Họ tên | `StaffName` |
| col_List_GenderName | Giới | `GenderName` |
| col_List_Ngay_CD | Ngày CĐ | `Ngay_CD` |
| col_List_PatientReceiveId | PatientReceiveId | `PatientReceiveId` |
| col_List_Ngay_KQ | Ngày KQ | `Ngay_KQ` |
| col_List_EmployeeCode | EmployeeCodeOrder | `EmployeeCode` |
| col_List_EmployeeCodeDoctor_Order | BS CĐ | `EmployeeCodeDoctor_Order` |
| col_list_ID_Mau | ID Mẫu | `STT_Mau` |
| col_List_Ngay_LayMau | Ngày lấy mẫu | `Ngay_LayMau` |
| col_List_EmployeeCodeDoctor_Result | BS Trả KQ | `EmployeeCodeDoctor_Result` |
| col_list_RowID | RowID | `RowID` |
| col_list_StaffCode | Mã Code NV | `StaffCode` |
| col_list_ContractCode | Mã Code HĐ | `ContractCode` |
| col_list_MaGoi | MaGoi | `MaGoi` |
| col_List_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_List_StaffCode_PK | Mã NV CTY | `StaffCode_PK` |
| col_List_ContractTitle | Tiêu đề HĐ | `ContractTitle` |
| col_List_CompanyName | Công Ty | `CompanyName` |
| colResult_ServiceName | Xét nghiệm | `ServiceName` |
| colResult_ServiceCode | ServiceCode | `ServiceCode` |
| colResult_Status | Status | `Status` |
| colResult_StatusName | Tình trạng | `StatusName` |
| colResult_RowIDRadiologyEntry | RowIDRadiologyEntry | `RowIDRadiologyEntry` |
| colResult_ReceiptID | ReceiptID | `ReceiptID` |
| colResult_ReferenceCode | ReferenceCode | `ReferenceCode` |
| colResult_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| colResult_ServiceCategoryName | Loại xét nghiệm | `ServiceCategoryName` |
| colResult_DiagnosisCustom | DiagnosisCustom | `DiagnosisCustom` |
| colResult_EmployeeCodeDoctor_CD | EmployeeCodeDoctor_CD | `EmployeeCodeDoctor_CD` |
| colResult_OrderDate | Ngày CĐ | `OrderDate` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butSave | SimpleButton | F3 - Lưu mẫu |  | 91,6 | 100×26 |
| butPrint | SimpleButton | F6 - In mẫu |  | 192,6 | 91×26 |
| butDelete | SimpleButton | Hủy mẫu |  | 364,6 | 94×26 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 131,79 | 82×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 131,79 | 82×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 131,79 | 82×22 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1420×609 |
| grWaitingList | GroupControl | Danh sách chờ lấy mẫu |  | 0,0 | 451×609 |
| grPreviousList | GroupControl | Các xét nghiệm đã thực hiện |  | 0,136 | 451×159 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 451×136 |
| lbDiachi | LabelControl | Địa chỉ: |  | 5,106 | 39×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 80,82 | 48×14 |
| lbNgaysinh | LabelControl | Ngày sinh: |  | 225,82 | 56×14 |
| lbHoten | LabelControl | Họ tên: |  | 86,58 | 42×14 |
| lbMabn | LabelControl | Mã số: |  | 93,34 | 35×14 |
| checkCompleted | RadioButton | Đã lấy mẫu |  | 178,30 | 84×18 |
| checkWaiting | RadioButton | Chờ lấy mẫu |  | 61,30 | 91×18 |
| labelControl2 | LabelControl | ~ |  | 160,10 | 9×14 |
| labelControl1 | LabelControl | Từ ngày : |  | 4,10 | 54×14 |
| butReload | SimpleButton | Tìm |  | 267,5 | 66×37 |
| pageResult | XtraTabPage | Bộ kết quả xét nghiệm |  |  | 959×332 |
| butDuyetTatCaMau | SimpleButton | Duyệt tất cả mẫu |  | 705,6 | 125×26 |
| Properties |  | Bỏ qua KT Duyệt HS |  |  |  |
| butDelete | SimpleButton | Hủy lấy mẫu |  | 364,6 | 94×26 |
| butEdit | SimpleButton | Sửa |  | 284,6 | 79×26 |
| butPrint | SimpleButton | F6 - In mẫu |  | 192,6 | 91×26 |
| butContinues | SimpleButton | Tiếp |  | 17,6 | 73×26 |
| butSave | SimpleButton | F3 - Lưu mẫu |  | 91,6 | 100×26 |
| pageTemplate | XtraTabPage | Mẫu mô tả |  |  | 959×332 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 7,28 | 53×14 |
| labelControl10 | LabelControl | BS trả KQ: |  | 739,7 | 57×14 |
| labelControl11 | LabelControl | BS CĐ: |  | 531,7 | 37×14 |
| labelControl5 | LabelControl | Ngày lấy mẫu: |  | 149,5 | 76×14 |
| lbSTT | LabelControl | ID Mẫu : |  | 14,6 | 46×14 |