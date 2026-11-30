# `frmVLTL_ThucHien` — VLTL \| Thực Hiện

- **Tiêu đề gốc trong mã:** Thực hiện tập Vật Lý Trị Liệu
- **File nguồn:** `e.Medical/winHIS.Entry/frmVLTL_ThucHien.cs` (loại `RibbonForm`)
- **Kích thước form:** 1448×671
- **Mở từ menu:** YHCT - VLTL › VLTL - Y học cổ truyền › Tập Vật Lý Trị Liệu
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frmYHCT_PTTT`](frmYHCT_PTTT.md), [`frmYHCT_VLTL_ThucHien_Orthers`](frmYHCT_VLTL_ThucHien_Orthers.md)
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
| col_List_DiagnosisCustom | CĐ Trước PTTT | `DiagnosisCustom` |
| col_List_ChanDoanSoBo_SauPTTT | CĐ Sau PTTT | `ChanDoanSoBo_SauPTTT` |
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
| colSugg_RefID | ID vv | `RefID` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy đọc trả KQ | `MechineName` |
| col_temp_TemplateHeaderCode | TemplateHeaderCode | `TemplateHeaderCode` |
| col_temp_TemplateHeaderName | Mẫu mô tả | `TemplateHeaderName` |
| col_temp_ApplyName | Áp dụng | `ApplyName` |
| col_PPVoCam_RowID | RowID | `RowID` |
| col_PPVoCam_Names | Phương pháp | `Names` |
| colLoaiPTTT_MaPT_TT | Mã loại PT | `MaPT_TT` |
| colLoaiPTTT_Ten | Loại PT-TT | `Ten` |
| colKTV_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colKTV_TH_EmployeeName | KTV | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | TH VLTL |  | 0,0 | 1023×671 |
| lbTileBHYT | LabelControl | BHYT  |  | 321,84 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 267,57 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 267,57 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 267,57 | 49×22 |
| grPrevious | GroupControl | Các lần thực hiện trước |  | 0,279 | 420×392 |
| groupControl1 | GroupControl | Lịch sử thực hiện |  | 0,182 | 420×210 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 420×182 |
| lbTileBHYT | LabelControl | -- |  | 321,84 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 23,109 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 4,157 | 40×13 |
| labelControl15 | LabelControl | S.Thẻ: |  | 7,133 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 216,61 | 48×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 80,84 | 54×14 |
| labelControl18 | LabelControl | - |  | 215,133 | 4×13 |
| labelControl21 | LabelControl | - |  | 318,62 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 99,60 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 92,37 | 42×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1448×671 |
| grWaitingList | GroupControl | Danh sách chờ thực hiện |  | 0,0 | 420×282 |
| labelControl1 | LabelControl | ~ |  | 193,29 | 9×14 |
| labelControl2 | LabelControl | Ngày: |  | 45,29 | 31×14 |
| CheckCompleted | RadioButton | Đã thực hiện |  | 210,6 | 96×18 |
| checkWaiting | RadioButton | Chờ thực hiện |  | 83,6 | 103×18 |
| grMain | GroupControl | Thực hiện VLTL |  | 0,0 | 1023×671 |
| groupControl2 | GroupControl | Chi tiết dịch vụ kỹ thuật |  | 0,0 | 1023×150 |
| pageMain01 | XtraTabPage | Nội dung |  |  | 1017×485 |
| labelControl7 | LabelControl | Ngày BĐ TH: |  | 728,50 | 70×14 |
| labelControl22 | LabelControl | Ngày KQ: |  | 747,74 | 51×14 |
| labelControl19 | LabelControl | Máy TH: |  | 755,140 | 45×14 |
| xtraTabPage_KetQua_ND | XtraTabPage | Kết Quả && Nội Dung |  |  | 1000×293 |
| Properties |  | Mẫu VLTL - PHCN |  |  |  |
| labelControl14 | LabelControl | DB VLTL: Tờ điều trị |  | 452,149 | 121×14 |
| lbProposal | LabelControl | Nội dung T.Trình |  | 6,3 | 101×14 |
| labelControl9 | LabelControl | DB VLTL (xml5) |  | 6,149 | 93×14 |
| lbTemplateCode | LabelControl | Mẫu T.Trình: |  | 358,95 | 70×14 |
| labelControl16 | LabelControl | P.P gây tê: |  | 17,121 | 61×14 |
| labelControl5 | LabelControl | Loại PTTT: |  | 18,95 | 60×14 |
| labelControl13 | LabelControl | KTV: |  | 772,116 | 28×16 |
| labelControl10 | LabelControl | BS CCHN: |  | 745,96 | 56×16 |
| labelControl8 | LabelControl | CĐ sau PTTT: |  | 21,50 | 81×16 |
| labelControl12 | LabelControl | CĐ trước PTTT: |  | 11,28 | 91×16 |
| labelControl11 | LabelControl | BS CĐ: |  | 757,6 | 41×16 |
| labelControl6 | LabelControl | Ngày CĐ: |  | 748,28 | 50×14 |
| lbSTT | LabelControl | 00 |  | 696,115 | 16×19 |
| labelControl4 | LabelControl | STT- |  | 655,114 | 33×19 |
| labelControl3 | LabelControl | Ghi chú : |  | 29,74 | 49×14 |
| lbTemplateName | LabelControl | Kỹ thuật : |  | 23,6 | 55×14 |
| butPrint_Mau_TTrinh | SimpleButton | T.Trình |  | 795,13 | 71×26 |
| butView_DSThucHien | SimpleButton | DS Đã Thực Hiện |  | 458,13 | 122×26 |
| butPrint_Mau_TTrinh_ThucHien | SimpleButton |  T.Trình && X.Nhận TH |  | 867,13 | 146×26 |
| butPrint_PhieuXacNhan | SimpleButton | Ph. Xác Nhận |  | 583,13 | 105×26 |
| butCancel | SimpleButton | Hủy |  | 275,13 | 61×26 |
| butContinues | SimpleButton | Tiếp |  | 5,13 | 67×26 |
| butPrint_TheoDoiThucHien | SimpleButton | Ph.Thực Hiện |  | 689,13 | 105×26 |
| butPrint | SimpleButton | F6 - In K.Quả |  | 337,13 | 28×26 |
| butEdit | SimpleButton | Sửa |  | 213,13 | 61×26 |
| butUndo | SimpleButton | Bỏ qua |  | 142,13 | 70×26 |
| butSave | SimpleButton | Lưu |  | 80,13 | 61×26 |
| butPTTT | SimpleButton | PT-TT |  | 995,13 | 22×26 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |