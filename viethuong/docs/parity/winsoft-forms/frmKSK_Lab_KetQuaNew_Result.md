# `frmKSK_Lab_KetQuaNew_Result` — KSK \| Trả kết quả xét nghiệm

- **Tiêu đề gốc trong mã:** Quản lý xét nghiệm
- **File nguồn:** `e.Medical/iHealth/frmKSK_Lab_KetQuaNew_Result.cs` (loại `RibbonForm`)
- **Kích thước form:** 1341×621
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Trả KQ xét nghiệm KSK
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmKSK_Lab_DiaglogKetQuaXNHistory`](frmKSK_Lab_DiaglogKetQuaXNHistory.md), [`frmKSK_Lab_TemplateResult`](frmKSK_Lab_TemplateResult.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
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
| col_List_ResultDate | Ngày KQ | `Ngay_KQ` |
| col_List_EmployeeCodeOrder | EmployeeCodeOrder | `EmployeeCode` |
| col_List_EmployeeDoctorCodeOrder | EmployeeDoctorCodeOrder | `EmployeeCodeDoctor_Order` |
| col_list_ID_Mau | ID Mẫu | `STT_Mau` |
| col_List_PostingDate | Ngày lấy mẫu | `Ngay_LayMau` |
| col_List_EmployeeDoctorCodeResult | EmployeeDoctorCodeResult | `EmployeeCodeDoctor_Result` |
| col_List_RowID | RowID | `RowID` |
| col_List_StaffCode | Mã Code NV | `StaffCode` |
| col_List_ContractCode | Mã Code HĐ | `ContractCode` |
| col_List_MaGoi | MaGoi | `MaGoi` |
| col_List_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_List_StaffCode_PK | Mã NV CTY | `StaffCode_PK` |
| col_List_ContractTitle | Tiêu đề HĐ | `ContractTitle` |
| col_List_CompanyName | Công ty | `CompanyName` |
| col_lab_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_lab_PatientCode | Mã BN | `PatientCode` |
| col_lab_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_lab_ServiceCategoryName | Xét nghiệm | `ServiceCategoryName` |
| col_lab_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_lab_Status | Status | `Status` |
| col_lab_RowIDLaboratory | RowIDLaboratory | `RowIDLaboratory` |
| col_lab_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_lab_StatusName | Tình trạng | `StatusName` |
| col_lab_STT | ID Mẫu | `STT` |
| col_lab_PostingDate | Ngày lấy mẫu | `PostingDate` |
| col_lab_ResultDate | Ngày trả KQ | `ResultDate` |
| col_lab_DepartmentCodeOrder | DepartmentCodeOrder | `DepartmentCodeOrder` |
| col_lab_DepartmentCodeName | Phòng | `DepartmentNameOrder` |
| col_lab_LabPathologicalID | Bệnh phẩm | `LabPathologicalID` |
| col_lab_Printer | In | `Printer` |
| col_lab_IDMachine | Máy XN | `IDMachine` |
| colMachine_MechineCode | Mã máy | `MechineCode` |
| colMachine_MechineName | Tên máy | `MechineName` |
| colMachine_ServiceCategoryCode | Loại xét nghiệm | `ServiceCategoryCode` |
| colMachine_RowID | RowID | `RowID` |
| col_lab_EmployeeCode_Result | BS Trả KQ | `EmployeeCode_Result` |
| colLab_BSKQ_EmployeeCode | Mã BS | `EmployeeCode` |
| colLab_BSKQ_EmployeeName | Bác sĩ | `EmployeeName` |
| col_lab_EmployeeDoctorCodeOrder | BS CĐ | `EmployeeDoctorCodeOrder` |
| colLab_BSCD_EmployeeCode | Mã BS | `EmployeeCode` |
| colLab_BSCD_EmployeeName | Bác Sĩ | `EmployeeName` |
| col_ServiceCode | Mả XN | `ServiceCode` |
| col_ServiceName |  Xét nghiệm | `ServiceName` |
| col_LaboratoryName | Chỉ Số Xét Nghiệm | `LaboratoryName` |
| col_ValuesEntry | K.Qủa | `ValuesEntry` |
| col_UnitValues | Đơn Vị | `UnitValues` |
| col_ValuedFemale | BT Nữ | `ValuedFemale` |
| col_MinValuedFemale | Min Nữ | `MinValuedFemale` |
| col_MaxValuedFemale | Max Nữ | `MaxValuedFemale` |
| col_ValuedMale | BT Nam | `ValuedMale` |
| col_MinValuedMale | Min Nam | `MinValuedMale` |
| col_MaxValuedMale | Max Nam | `MaxValuedMale` |
| col_Normal | Bất Th | `Normal` |
| col_SuggestedID | ID Chỉ định | `SuggestedID` |
| col_RowIDLaboratoryEnTry | RowIDLaboratoryEnTry | `RowIDLaboratoryEnTry` |
| col_STT | STT | `STT` |
| col_ParameterMachine | ParameterMachine | `ParameterMachine` |
| col_isDuyet | Duyệt | `isDuyet` |
| col_Warning_Male | Ng.Cấp nam max | `Warning_Male` |
| col_Warning_Female | Ng.Cấp nữ max | `Warning_Female` |
| col_isWarning | Nguy Cấp | `isWarning` |
| col_WarningMin_Male | Ng.Cấp nam min | `WarningMin_Male` |
| col_WarningMin_Female | Ng.Cấp nữ min | `WarningMin_Female` |
| col_ValuesEntry_OLD | KQ Tiền Sử | `ValuesEntry_OLD` |
| col_isOnline | Online | `isOnline` |
| col_RackNo | RackNo | `Lab_RackNo` |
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
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 127,78 | 82×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 127,78 | 82×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 127,78 | 82×22 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1341×621 |
| grWaitingList | GroupControl | Danh sách chờ lấy mẫu |  | 0,0 | 433×621 |
| grPreviousList | GroupControl | Các xét nghiệm đã thực hiện |  | 0,132 | 433×167 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 433×132 |
| lbDiachi | LabelControl | Địa chỉ: |  | 1,105 | 39×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 76,81 | 48×14 |
| lbNgaysinh | LabelControl | Ngày sinh: |  | 221,81 | 56×14 |
| lbHoten | LabelControl | Họ tên: |  | 82,57 | 42×14 |
| lbMabn | LabelControl | Mã số: |  | 89,33 | 35×14 |
| check_TraKQ | RadioButton | Đã trả KQ |  | 178,30 | 78×18 |
| check_DaLayMau | RadioButton | Đã lấy mẫu |  | 61,30 | 84×18 |
| labelControl2 | LabelControl | ~ |  | 160,10 | 8×13 |
| labelControl1 | LabelControl | Từ ngày : |  | 4,10 | 54×14 |
| butReload | SimpleButton | Tìm |  | 288,7 | 76×36 |
| toolStrip_Option | ToolStrip | Tùy chọn |  | 854,175 | 44×25 |
| toolStripSplit_Option | ToolStripSplitButton | Tùy chọn |  |  | 32×22 |
| toolOption_InA5 | ToolStripMenuItem | In A5 |  |  | 227×22 |
| toolOption_InKQTachTheoNhomIn | ToolStripMenuItem | In kết quả tách theo nhóm in |  |  | 227×22 |
| col_lab_RefreshResult | GridColumn | Lấy lại KQ |  |  |  |
| pageResult | XtraTabPage | Bộ kết quả xét nghiệm |  |  | 897×362 |
| butTinhCongThuc_LDL_DoLocCauThan | SimpleButton | Tính HDL && eGFR |  | 778,3 | 114×25 |
| Properties |  | Duyệt tất cả |  |  |  |
| butHenTraKQ | SimpleButton | Hẹn Trả KQ |  | 588,3 | 95×25 |
| butDelete | SimpleButton | Hủy |  | 512,3 | 76×25 |
| btnDuyet | SimpleButton | Duyệt KQ |  | 352,3 | 84×25 |
| butEdit | SimpleButton | Sửa |  | 436,3 | 76×25 |
| butPrint | SimpleButton | F6 - In KQ |  | 266,3 | 86×25 |
| butContinues | SimpleButton | Tiếp |  | 102,3 | 72×25 |
| butSave | SimpleButton | F3 - Lưu KQ |  | 174,3 | 92×25 |
| pageTemplate | XtraTabPage | Mẫu mô tả |  |  | 897×362 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 4,27 | 53×14 |
| labelControl3 | LabelControl | / |  | 758,5 | 5×14 |
| labelControl11 | LabelControl | BS CĐ/KQ: |  | 563,5 | 58×14 |
| labelControl4 | LabelControl | Ng.Chạy mẫu: |  | 149,5 | 76×14 |
| labelControl5 | LabelControl | Ngày KQ: |  | 331,6 | 46×13 |
| lbSTT | LabelControl | ID Mẫu: |  | 15,5 | 42×14 |