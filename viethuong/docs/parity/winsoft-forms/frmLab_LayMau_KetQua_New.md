# `frmLab_LayMau_KetQua_New` — XN \| Lấy mẫu - Trả Kết Quả

- **Tiêu đề gốc trong mã:** Quản lý xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Entry/frmLab_LayMau_KetQua_New.cs` (loại `RibbonForm`)
- **Kích thước form:** 1455×647
- **Mở từ menu:** Xét nghiệm › XN - Kết quả xét nghiệm › Lấy mẫu - Trả kết quả XN
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmLab_DiaglogKetQuaXNHistory`](frmLab_DiaglogKetQuaXNHistory.md), [`frmLab_HenTraKetQua`](frmLab_HenTraKetQua.md), [`frmLab_PopLabResult`](frmLab_PopLabResult.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_MedicalRecord_hsba_view_allow_receiveID_recordCode`, `p_ServiceLaboratoryEntry_Detail_Del_By_LaEnTryID`, `p_ServiceLaboratory_View_STT_Barcode`, `pro_Ins_ServiceLaboratoryDetail`, `pro_Ins_ServiceLaboratoryEntry`, `pro_Upd_SuggestedServiceReceipt`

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
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | Năm | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | Giới | `GenderName` |
| col_List_OrderDate | Ngày CĐ | `OrderDate` |
| col_List_PatientReceiveId | PatientReceiveId | `PatientReceiveId` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ResultDate | Ngày KQ | `ResultDate` |
| col_list_ID_Mau | ID Mẫu | `STT` |
| col_List_PostingDate | Ngày lấy mẫu/KQ | `PostingDate` |
| col_List_DiagnosisCustom | Chẩn đoán sơ bộ | `DiagnosisCustom` |
| col_List_isPrint | In | `isPrint` |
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
| col_lab_PostingDateResult | Ngày trả KQ | `PostingDateResult` |
| col_lab_DepartmentCodeOrder | Mã KP CĐ | `DepartmentCodeOrder` |
| col_lab_DepartmentCodeName | Nơi chỉ định | `DepartmentNameOrder` |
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
| col_lab_Date_VV | Ngày vv | `Date_VV` |
| col_lab_Conclusion | Nhận xét | `Conclusion` |
| col_ctkq_ServiceCode | Mả XN | `ServiceCode` |
| col_ctkq_ServiceName | Xét nghiệm | `ServiceName` |
| col_ctkq_LaboratoryName | Chỉ Số Xét Nghiệm | `LaboratoryName` |
| col_ctkq_ValuesEntry | K.Qủa | `ValuesEntry` |
| col_ctkq_UnitValues | Đơn Vị | `UnitValues` |
| colDonVi_UnitValuesName | Đơn Vị | `UnitValuesName` |
| col_ctkq_ValuedFemale | BT Nữ | `ValuedFemale` |
| col_ctkq_MinValuedFemale | Min Nữ | `MinValuedFemale` |
| col_ctkq_MaxValuedFemale | Max Nữ | `MaxValuedFemale` |
| col_ctkq_ValuedMale | BT Nam | `ValuedMale` |
| col_ctkq_MinValuedMale | Min Nam | `MinValuedMale` |
| col_ctkq_MaxValuedMale | Max Nam | `MaxValuedMale` |
| col_ctkq_Normal | Bất Th | `Normal` |
| col_ctkq_SuggestedID | ID Chỉ định | `SuggestedID` |
| col_ctkq_RowIDLaboratoryEnTry | RowIDLaboratoryEnTry | `RowIDLaboratoryEnTry` |
| col_ctkq_STT | STT | `STT` |
| col_ctkq_ParameterMachine | ParameterMachine | `ParameterMachine` |
| col_ctkq_isDuyet | Duyệt | `isDuyet` |
| col_ctkq_Warning_Male | Ng.Cấp nam max | `Warning_Male` |
| col_ctkq_Warning_Female | Ng.Cấp nữ max | `Warning_Female` |
| col_ctkq_isWarning | Nguy Cấp | `isWarning` |
| col_ctkq_WarningMin_Male | Ng.Cấp nam min | `WarningMin_Male` |
| col_ctkq_WarningMin_Female | Ng.Cấp nữ min | `WarningMin_Female` |
| col_ctkq_ValuesEntry_OLD | KQ Tiền Sử | `ValuesEntry_OLD` |
| col_ctkq_isOnline | Online | `isOnline` |
| col_ctkq_RackNo | RackNo | `Lab_RackNo` |
| col_ctkq_Ma_ChiSoXN_CLS | Ma ChiSoXN | `Ma_ChiSoXN_CLS` |
| col_ctkq_STT_Print | STT_Print | `STT_Print` |
| col_ctkq_DepartmentNameOrder | KP CĐ | `DepartmentNameOrder` |
| col_ctkq_EmployeeDoctorNameOrder | BS Chỉ Định | `EmployeeDoctorNameOrder` |
| col_ctkq_DepartmentCodeOrder | gridColumn1 | `DepartmentCodeOrder` |
| col_ctkq_EmployeeDoctorCodeOrder | gridColumn2 | `EmployeeDoctorCodeOrder` |
| col_ctkq_ReferenceCode | gridColumn3 | `ReferenceCode` |
| col_ctkq_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_ctkq_IDLisText_Content | Ghi chú | `IDLisText_Content` |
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
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 271,64 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 271,64 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 271,64 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 290,115 | 10×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1455×647 |
| grWaitingList | GroupControl | Danh sách chờ lấy mẫu |  | 0,0 | 410×647 |
| grPreviousList | GroupControl | Các xét nghiệm đã thực hiện |  | 0,210 | 410×167 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 410×210 |
| lbTileBHYT | LabelControl | -- |  | 290,115 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 37,140 | 21×13 |
| labelControl6 | LabelControl | KCB BĐ: |  | 18,188 | 40×13 |
| labelControl8 | LabelControl | S.Thẻ: |  | 21,164 | 37×14 |
| labelControl10 | LabelControl | C.Nặng(Kg): |  | 259,91 | 67×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 220,68 | 48×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 4,116 | 54×14 |
| labelControl14 | LabelControl | - |  | 219,164 | 4×13 |
| labelControl15 | LabelControl | - |  | 322,69 | 4×13 |
| labelControl9 | LabelControl | Tuổi: |  | 110,91 | 28×14 |
| lbNamsinh | LabelControl | N.Sinh: |  | 103,67 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 96,44 | 42×14 |
| col_List_Viewhsba | GridColumn | HSBA |  |  |  |
| checkCompleted | RadioButton | Kết quả |  | 230,30 | 68×18 |
| checkChayMau | RadioButton | Đang chạy mẫu |  | 112,30 | 109×18 |
| checkWaiting | RadioButton | Chờ lấy mẫu |  | 9,30 | 91×18 |
| labelControl2 | LabelControl | ~ |  | 178,10 | 8×13 |
| labelControl1 | LabelControl | Từ ngày : |  | 22,10 | 54×14 |
| toolStrip_Option | ToolStrip | Tùy chọn |  | 991,175 | 44×25 |
| toolStripSplit_Option | ToolStripSplitButton | Tùy chọn |  |  | 32×22 |
| toolOption_InA5 | ToolStripMenuItem | In A5 |  |  | 227×22 |
| toolOption_InKQTachTheoNhomIn | ToolStripMenuItem | In kết quả tách theo nhóm in |  |  | 227×22 |
| col_lab_RefreshResult | GridColumn | Lấy lại KQ |  |  |  |
| pageResult | XtraTabPage | Bộ kết quả xét nghiệm |  |  | 1034×392 |
| labelControl7 | LabelControl | Nh. Xét: |  | 13,315 | 44×15 |
| Properties |  | KQ + Giờ |  |  |  |
| Properties |  | In kèm ch.ký |  |  |  |
| butPrint_Intem | SimpleButton | In Nhãn |  | 749,7 | 70×28 |
| butDelete_DV | SimpleButton | Xóa DV |  | 578,7 | 76×28 |
| butTinhCongThuc_LDL_DoLocCauThan | SimpleButton | Tính LDL, Lipid, eGFR |  | 883,7 | 146×28 |
| Properties |  | Duyệt ALL |  |  |  |
| butHenTraKQ | SimpleButton | Hẹn Trả KQ |  | 654,7 | 95×28 |
| butDelete | SimpleButton | Hủy |  | 502,7 | 76×28 |
| btnDuyet | SimpleButton | Duyệt KQ |  | 342,7 | 84×28 |
| butEdit | SimpleButton | Sửa |  | 426,7 | 76×28 |
| butPrint | SimpleButton | F6 - In KQ |  | 256,7 | 86×28 |
| butContinues | SimpleButton | Tiếp |  | 92,7 | 72×28 |
| butSave | SimpleButton | F3 - Lưu |  | 164,7 | 92×28 |
| pageTemplate | XtraTabPage | Mẫu mô tả |  |  | 1034×392 |
| Properties |  | Lấy KQ theo ngày lưu mẫu |  |  |  |
| Properties |  | KQ tự động |  |  |  |
| labelControl4 | LabelControl | Ngày lấy mẫu: |  | 148,5 | 76×14 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 4,27 | 53×14 |
| labelControl3 | LabelControl | / |  | 859,29 | 5×14 |
| labelControl11 | LabelControl | BS CĐ/KQ: |  | 629,27 | 58×14 |
| labelControl5 | LabelControl | Ngày KQ: |  | 820,6 | 46×13 |
| lbSTT | LabelControl | ID Mẫu: |  | 15,5 | 42×14 |