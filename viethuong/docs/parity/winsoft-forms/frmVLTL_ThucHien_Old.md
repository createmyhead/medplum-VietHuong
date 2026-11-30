# `frmVLTL_ThucHien_Old` — Thực hiện tập Vật Lý Trị Liệu

- **Tiêu đề gốc trong mã:** Thực hiện tập Vật Lý Trị Liệu
- **File nguồn:** `e.Medical/winHIS.Entry/frmVLTL_ThucHien_Old.cs` (loại `RibbonForm`)
- **Kích thước form:** 1372×645
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ —
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmVLTL_PTTT`](frmVLTL_PTTT.md), [`frmViewImage`](frmViewImage.md), [`frmYHCT_VLTL_ThucHien_Orthers`](frmYHCT_VLTL_ThucHien_Orthers.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_PPDT_DSDVKT_CD_Truoc_GroupDate`, `p_RadiologyEntry_CheckExists_TimeFinish`, `p_RadiologyEntry_Upd_PostingDate_BD`, `p_RadiologyEntry_View_History`, `p_RadiologyEntry_View_History_CurrentDate`, `p_ServiceRadiologyDetail_del_allow_RadEntryID`, `pro_Del_ServiceRadiologyEntry`, `pro_Ins_ServiceRadiologyEntry`, `pro_MedicalTreatments_View`, `pro_ResultMedicalRecordForTreatments`, `pro_ResultRadiology`, `pro_ResultRadiology_View_XacNhanTH_YHCT_VLTL`, `pro_WaitingServiceVLTL_ForDate`, `pro_WaitingServiceVLTL_ForDate_Detail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colHistory_ServiceCode | Mã dịch vụ | `ServiceCode` |
| colHistory_PostingDate | Ngày, giờ TH | `PostingDate` |
| colHistory_ServiceName | Kỹ thuật | `ServiceName` |
| colHistory_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| colHistory_RowID | RowID | `RowID` |
| colHistory_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| colHistory_EmployeeNameDoctor | BS.Trả KQ | `EmployeeNameDoctor` |
| colHistory_STT | STT | `STT` |
| colHistory_SuggestedID | SuggestedID | `SuggestedID` |
| colHistory_PostingDate_BD | Ngày, giờ BĐ TH | `PostingDate_BD` |
| colHistory_WorkDateOrder | Ngày | `WorkDateOrder` |
| colHistory_EmployeeName_KTV | KTV | `EmployeeName_KTV` |
| colHistory_PostingDate_VV | Ngày vv | `PostingDate_VV` |
| colHistory_WorkDate_TimeOrder | Ngày, giờ CĐ | `WorkDateOrder_Time` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | Giới tính | `GenderName` |
| col_List_CreateDate | Ngày | `CreateDate` |
| col_List_Status | Status | `Status` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_RefID | RefID | `RefID` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_DepartmentName | P.Chỉ định | `DepartmentName` |
| col_List_STT | STT | `STT` |
| col_List_Paid | T.Tiền | `Paid` |
| col_List_IsSetCard | Giữ BHYT/CMND | `IsSetCard` |
| col_List_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| colSugg_ServiceCode | ServiceCode | `ServiceCode` |
| colSugg_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| colSugg_ReceiptID | ReceiptID | `ReceiptID` |
| colSugg_EmployeeNameDoctor | BS Thực hiện | `EmployeeNameDoctor` |
| colSugg_PostingDate | Ngày KQ | `PostingDate` |
| colSugg_ObjectName | Đối tượng | `ObjectName` |
| colSugg_ObjectCode | ObjectCode | `ObjectCode` |
| colSugg_DepartmentName | Phòng TH | `DepartmentName` |
| colSugg_PatientType | PatientType | `PatientType` |
| colSugg_STT | STT | `STT` |
| colSugg_Status | Status | `Status` |
| colSugg_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| colSugg_WorkDateOrder | Ngày CĐ | `WorkDateOrder` |
| colSugg_EmployeeCodeDoctor_CD | BS Chỉ Định | `EmployeeCodeDoctor_CD` |
| colSugg_MachineID | Máy TH | `MachineID` |
| colMay_RowID | RowID | `RowID` |
| colMay_MechineName | Máy TH | `MechineName` |
| colMay_MachineInformation | Thông Tin Máy | `MachineInformation` |
| colSugg_TimeFinished | T.gian TH (Phút) | `TimeFinished` |
| colSugg_PostingDate_BD | Ngày BĐ TH | `PostingDate_BD` |
| colSugg_RadiologyEntryID | RadiologyEntryID | `RadiologyEntryID` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy TH | `MechineName` |
| colKTV_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colKTV_TH_EmployeeName | KTV | `EmployeeName` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| col_Details_VLTL_RowID | RowID | `RowID` |
| col_Details_VLTL_TenVungViTri | Vị Trí | `TenVungViTri` |
| view_VungViTri_TenVungViTri | Vị trí | `TenVungViTri` |
| view_VungViTri_ID | ID | `ID` |
| col_Details_VLTL_TenVungBen | Bên | `TenVungBen` |
| view_Vung_TenVungBen | Vùng bên | `TenVungBen` |
| view_Vung_BenID | ID | `ID` |
| col_Details_VLTL_CuongDo | Cường độ | `CuongDo` |
| col_Details_VLTL_ItemName | Thuốc | `ItemName` |
| col_Details_VLTL_Note | Ghi Chú | `Note` |
| col_Details_VLTL_STT | STT | `STT` |
| col_Details_TLCoThe | TLCoThe | `TLCoThe` |
| col_Details_KhoiLuong_Keo | KhoiLuong_Keo | `KhoiLuong_Keo` |
| col_Details_ThoiGian_Keo | ThoiGian_Keo | `ThoiGian_Keo` |
| col_Details_KhoiLuong_Nghi | KhoiLuong_Nghi | `KhoiLuong_Nghi` |
| col_Details_ThoiGian_Nghi | ThoiGian_Nghi | `ThoiGian_Nghi` |
| col_Details_DonViDo | Đơn vị do | `DonViDo` |
| colCuongDo_ID | ID | `ID` |
| colCuongDo_DonViDo | Đơn vị đo | `DonViDo` |
| col_kcs_RowID | RowID | `RowID` |
| col_kcs_TenVungViTri | Vị trí | `TenVungViTri` |
| colView_KCS_ID | ID | `ID` |
| colView_KCS_TenVungViTri | Vùng thực hiện | `TenVungViTri` |
| col_kcs_TLCoThe | Trọn lượng cơ thể | `TLCoThe` |
| col_kcs_KhoiLuong_Keo | Khối lượng | `KhoiLuong_Keo` |
| col_kcs_ThoiGian_Keo | Thời gian | `ThoiGian_Keo` |
| col_kcs_KhoiLuong_Nghi | Khối lượng | `KhoiLuong_Nghi` |
| col_kcs_ThoiGian_Nghi | Thời gian | `ThoiGian_Nghi` |
| col_kcs_Note | Ghi chú | `Note` |
| col_kcs_STT | STT | `STT` |
| col_kcs_TenVungBen | TenVungBen | `TenVungBen` |
| col_kcs_CuongDo | CuongDo | `CuongDo` |
| col_kcs_ItemName | ItemName | `ItemName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | VLTL - PHCN |  | 0,0 | 947×645 |
| lbTileBHYT | LabelControl | BHYT  |  | 321,84 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 267,57 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 267,57 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 267,57 | 49×22 |
| grPrevious | GroupControl | Các lần thực hiện trước |  | 0,242 | 420×403 |
| groupControl1 | GroupControl | Lịch sử thực hiện |  | 0,178 | 420×225 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 420×178 |
| lbTileBHYT | LabelControl | -- |  | 321,84 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 23,109 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 4,157 | 40×13 |
| labelControl8 | LabelControl | S.Thẻ: |  | 7,133 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 216,61 | 48×14 |
| labelControl9 | LabelControl | N.Nghiệp: |  | 80,84 | 54×14 |
| labelControl14 | LabelControl | - |  | 215,133 | 4×13 |
| labelControl21 | LabelControl | - |  | 318,62 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 99,60 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 92,37 | 42×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1372×645 |
| grWaitingList | GroupControl | Danh sách chờ thực hiện |  | 0,0 | 420×241 |
| labelControl1 | LabelControl | ~ |  | 181,29 | 8×13 |
| labelControl2 | LabelControl | Ngày: |  | 34,29 | 29×13 |
| CheckCompleted | RadioButton | Đã thực hiện |  | 197,6 | 96×18 |
| checkWaiting | RadioButton | Chờ thực hiện |  | 70,6 | 103×18 |
| grMain | GroupControl | Thực hiện VLTL |  | 0,0 | 947×645 |
| groupControl2 | GroupControl | Chi tiết dịch vụ kỹ thuật |  | 0,0 | 947×150 |
| pageMain01 | XtraTabPage | Nội dung |  |  | 941×452 |
| labelControl19 | LabelControl | Máy TH: |  | 677,98 | 45×14 |
| labelControl13 | LabelControl | KTV: |  | 286,95 | 28×16 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 12,27 | 53×14 |
| labelControl11 | LabelControl | BS CĐ: |  | 685,6 | 37×14 |
| labelControl10 | LabelControl | BS trả KQ: |  | 8,95 | 57×14 |
| tabPage01 | XtraTabPage | Thông Số Kỹ Thuật |  |  | 924×238 |
| tabPage03 | XtraTabPage | Thông số kỹ thuật kéo cột sống |  |  | 924×238 |
| gridBand1 | GridBand | RowID |  |  |  |
| gridBand3 | GridBand | Vùng điều trị |  |  |  |
| gridBand4 | GridBand | Trọng lượng cơ thể (Kg) |  |  |  |
| gridBand16 | GridBand | Trọng lượng kéo |  |  |  |
| gridBand2 | GridBand | Khối lượng (kg) |  |  |  |
| gridBand5 | GridBand | Thời gian (S) |  |  |  |
| gridBand19 | GridBand | Trọng lượng nghỉ |  |  |  |
| gridBand6 | GridBand | Khối lượng (Kg) |  |  |  |
| gridBand7 | GridBand | Thời gian (S) |  |  |  |
| gridBand20 | GridBand | Ghi chú |  |  |  |
| gridBand10 | GridBand | STT |  |  |  |
| gridBand23 | GridBand | RowID |  |  |  |
| tabPage02 | XtraTabPage | Mẫu Mô Tả |  |  | 924×238 |
| lbNoiDung | LabelControl | Nội dung |  | 9,6 | 55×14 |
| lbSTT | LabelControl | 00 |  | 614,93 | 16×19 |
| labelControl4 | LabelControl | STT - |  | 569,93 | 37×19 |
| labelControl3 | LabelControl | Ghi chú: |  | 20,73 | 45×14 |
| labelControl5 | LabelControl | Đề nghị |  | 601,392 | 47×14 |
| lbProposal | LabelControl | Nội dung diễn biến - Kết luận |  | 7,391 | 179×14 |
| labelControl15 | LabelControl | Ngày BĐ TH: |  | 652,52 | 70×14 |
| labelControl7 | LabelControl | Ngày KQ: |  | 671,76 | 51×14 |
| labelControl6 | LabelControl | Ngày CĐ: |  | 672,31 | 50×14 |
| lbTemplateName | LabelControl | Kỹ thuật: |  | 14,6 | 51×14 |
| lbTemplateCode | LabelControl | Mẫu mô tả: |  | 3,51 | 62×14 |
| butView_DSThucHien | SimpleButton | DS Đã Thực Hiện |  | 543,5 | 122×26 |
| butPrint_PhieuXacNhan | SimpleButton | Ph. Xác Nhận |  | 674,5 | 105×26 |
| butPrint_TheoDoiThucHien | SimpleButton | Ph.Thực Hiện |  | 780,5 | 105×26 |
| butCancel | SimpleButton | Hủy |  | 276,5 | 61×26 |
| butContinues | SimpleButton | Tiếp |  | 5,5 | 75×26 |
| butSaveALL_DVKT | SimpleButton | Lưu Tất Theo KQ |  | 614,5 | 54×26 |
| butPrint | SimpleButton | F6 - In K.Quả |  | 338,5 | 101×26 |
| butEdit | SimpleButton | Sửa |  | 214,5 | 61×26 |
| butUndo | SimpleButton | Bỏ qua |  | 148,5 | 65×26 |
| butSave | SimpleButton | Lưu |  | 86,5 | 61×26 |
| butPTTT | SimpleButton | PT-TT |  | 886,5 | 58×26 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |