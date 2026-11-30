# `frmPacs_SieuAmGeneral` — Siêu âm

- **Tiêu đề gốc trong mã:** ĐỌC TRẢ KẾT QUẢ SIÊU ÂM
- **File nguồn:** `e.Medical/winHIS.Entry/frmPacs_SieuAmGeneral.cs` (loại `XtraForm`)
- **Kích thước form:** 1604×795
- **Mở từ menu:** Cận lâm sàng › CDHA - Thực hiện › Siêu âm
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frmViewImage_Edit`](frmViewImage_Edit.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_RadiologyEntry_CheckExists_TimeFinish`, `p_RadiologyEntry_Upd_PostingDate_BD`, `p_RadiologyEntry_View_History`, `p_ServiceRadiologyDetail_del_allow_RadEntryID`, `p_ServiceRadiologyDetail_view_allow_RadRowID`, `p_ServiceRadiologyEntry_Get_Quantity_Machine`, `pro_Del_ServiceRadiologyEntry`, `pro_Ins_ServiceRadiologyDetailEntry`, `pro_Ins_ServiceRadiologyEntry`, `pro_ResultRadiology`, `pro_WaitingService`, `pro_WaitingServiceForDate`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_PostingDate | Ngày  | `PostingDate` |
| col_ServiceName | Kỹ thuật | `ServiceName` |
| col_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| col_RowID | RowID | `RowID` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| col_EmployeeNameDoctor | BS. Trả KQ | `EmployeeNameDoctor` |
| col_STT | STT | `STT` |
| col_SuggestedID | SuggestedID | `SuggestedID` |
| col_List_ServiceName | Tên dịch vụ | `ServiceName` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | NS | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | G.Tính | `GenderName` |
| col_List_CreateDate | NGAY_YL | `CreateDate` |
| col_List_ReceiptID | Receipt_Code | `ReceiptID` |
| col_List_Status | Status | `Status` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_RefID | RefID | `RefID` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ServiceCode | Mã DV | `ServiceCode` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_DepartmentName | P.Chỉ định | `DepartmentName` |
| col_List_PatientType | PatientType | `PatientType` |
| col_List_Paid | TT. Phí | `Paid` |
| col_List_STT | STT | `STT` |
| col_List_IsSetCard | Giữ BHYT/CMND | `IsSetCard` |
| col_List_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_List_EmployeeCodeDoctor_CD | EmployeeCodeDoctor_CD | `EmployeeCodeDoctor_CD` |
| col_List_EmployeeNameDoing | BS  Thực Hiện | `EmployeeNameDoing` |
| col_List_EmployeeNameDoctor | BS KQ | `EmployeeNameDoctor` |
| col_List_Conclusion | Kết Luận | `Conclusion` |
| col_List_Symptoms | Symptoms | `Symptoms` |
| col_List_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KQ | `NGAY_KQ` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy TH | `MechineName` |
| col_kvt02_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_kvt02_EmployeeName | KTV, Điều dưỡng, ... | `EmployeeName` |
| col_kvt01_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_kvt01_EmployeeName | KTV Phụ | `EmployeeName` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| col_temp_TemplateHeaderCode | TemplateHeaderCode | `TemplateHeaderCode` |
| col_temp_TemplateHeaderName | Mẫu mô tả | `TemplateHeaderName` |
| col_temp_ApplyName | Áp dụng | `ApplyName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtFilename | TextBox | .wmv |  | 958,6 | 15×21 |
| lbTileBHYT | LabelControl | BHYT  |  | 324,84 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 263,57 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 263,57 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 263,57 | 49×22 |
| chkImg |  | H  |  |  |  |
| FindTextBox |  | \ |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | Trả kết quả CLS |  | 0,0 | 1604×795 |
| groupControl1 | GroupControl | Lịch sử thực hiện |  | 0,182 | 456×235 |
| tool_mnucapture | ToolStrip | toolStrip1 |  |  | 456×29 |
| tool_Devices | ToolStripSplitButton | Devices |  |  | 38×26 |
| mnuVideoDevices | ToolStripMenuItem | Video Devices |  |  | 188×22 |
| mnuAudioDevices | ToolStripMenuItem | Audio Device |  |  | 188×22 |
| mnuVideoCompressors | ToolStripMenuItem | Video Compressors |  |  | 188×22 |
| mnuAudioCompressors | ToolStripMenuItem | Audio Compressors |  |  | 188×22 |
| menuAudioViaPci1 | ToolStripMenuItem | Audio via Pci |  |  | 188×22 |
| menuAllowSampleGrabber1 | ToolStripMenuItem | Allow SampleGrabber |  |  | 188×22 |
| menuAVRecFileModes | ToolStripMenuItem | File recording &mode |  |  | 188×22 |
| tool_Option | ToolStripSplitButton | Option |  |  | 38×26 |
| mnuPreview | ToolStripMenuItem | Preview |  |  | 189×22 |
| mnuChannel | ToolStripMenuItem | TV Tuner Chennel |  |  | 189×22 |
| menuSampleGrabber | ToolStripMenuItem | Sample Gabber |  |  | 189×22 |
| mnuVideoSources | ToolStripMenuItem | Video Sources |  |  | 189×22 |
| menuVideoStandard1 | ToolStripMenuItem | Video Standard |  |  | 189×22 |
| menuVidCapSettings1 | ToolStripMenuItem | Video Capture Setting |  |  | 189×22 |
| mnuFrameSizes | ToolStripMenuItem | Video Frame Size |  |  | 168×22 |
| mnuFrameRates | ToolStripMenuItem | Video Frame Rate |  |  | 168×22 |
| menuColorSpace1 | ToolStripMenuItem | Color Space |  |  | 168×22 |
| mnuVideoCaps | ToolStripMenuItem | Video Capabilities |  |  | 168×22 |
| menuVidPrevSettings1 | ToolStripMenuItem | Video Preview Setting |  |  | 189×22 |
| menuPreviewCaps | ToolStripMenuItem | Video Capabilities |  |  | 168×22 |
| mnuAudioSources | ToolStripMenuItem | Audio Sources |  |  | 189×22 |
| mnuAudioChannels | ToolStripMenuItem | Audio Channels |  |  | 189×22 |
| mnuAudioSamplingRate | ToolStripMenuItem | Audio Sampling Rate |  |  | 189×22 |
| mnuAudioSampleSizes | ToolStripMenuItem | Audio Sample Size |  |  | 189×22 |
| mnuPropertyPages | ToolStripMenuItem | PropertyPages |  |  | 189×22 |
| tool_SelectImages | ToolStripButton | F11 - Thư viện ảnh |  |  | 26×26 |
| tool_Photo | ToolStripButton | F10 - Chụp hình |  |  | 26×26 |
| tool_PathSaveFile | ToolStripSplitButton | toolStripSplitButton1 |  |  | 38×26 |
| toolSaveFile_SaveImage | ToolStripMenuItem | Đường dẫn lưu hình ảnh |  |  | 256×22 |
| toolSaveFile_SaveVideo | ToolStripMenuItem | Đường dẫn lưu file video |  |  | 256×22 |
| toolSaveFile_SaveFileImageToServer | ToolStripMenuItem | Đường dẫn lưu file hình ảnh server |  |  | 256×22 |
| toolSaveFile_LoadFrameSize | ToolStripMenuItem | Set Framesize hình ảnh |  |  | 256×22 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 456×182 |
| labelControl20 | LabelControl | KCB BĐ: |  | 3,158 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 6,134 | 37×14 |
| labelControl19 | LabelControl | - |  | 214,134 | 4×13 |
| lbTileBHYT | LabelControl | -- |  | 324,84 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 22,110 | 21×13 |
| lbGioitinh | LabelControl | Giới tính: |  | 212,61 | 48×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 76,84 | 54×14 |
| labelControl16 | LabelControl | - |  | 314,62 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 95,60 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 88,37 | 42×14 |
| grMain | GroupControl | Đọc trả kết quả siêu âm |  | 0,0 | 1143×795 |
| pageKQ_DSCHO | XtraTabPage | DANH SÁCH CHỜ |  |  | 1137×594 |
| Properties |  | Tất cả |  |  |  |
| btnXemhinh | BarButtonItem | Xem hình |  |  |  |
| btnXoa | BarButtonItem | Xóa |  |  |  |
| btnXoaTatCa | BarButtonItem | Xóa tất cả |  |  |  |
| btnEditImage | BarButtonItem | Chỉnh sửa ảnh |  |  |  |
| labelControl1 | LabelControl | ~ |  | 156,13 | 9×14 |
| labelControl2 | LabelControl | Ngày: |  | 15,13 | 31×14 |
| CheckCompleted | RadioButton | Đã trả KQ |  | 382,10 | 78×18 |
| checkWaiting | RadioButton | Chờ thực hiện |  | 272,10 | 103×18 |
| pageKQ_MOTA | XtraTabPage | MÔ TẢ - NỘI DUNG |  |  | 1137×594 |
| labelControl8 | LabelControl | Đề nghị |  | 744,399 | 47×14 |
| labelControl5 | LabelControl | Kết luận |  | 8,399 | 51×14 |
| lbSTT | LabelControl | 00 |  | 1070,4 | 18×21 |
| labelControl3 | LabelControl | STT: |  | 1015,4 | 39×21 |
| lbContent | LabelControl | Nội dung |  | 5,6 | 55×14 |
| labelControl23 | LabelControl | Ngày BĐ TH: |  | 656,6 | 73×16 |
| labelControl21 | LabelControl | Máy TH: |  | 897,94 | 45×14 |
| labelControl15 | LabelControl | KTV 2: |  | 902,72 | 39×16 |
| labelControl4 | LabelControl | DB Bệnh: |  | 6,29 | 59×17 |
| labelControl13 | LabelControl | KTV 1: |  | 901,50 | 39×16 |
| lbTemplateName | LabelControl | Chỉ định: |  | 14,116 | 51×16 |
| lbTemplateCode | LabelControl | Mẫu mô tả: |  | 874,116 | 66×16 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 8,92 | 57×16 |
| labelControl11 | LabelControl | BS CĐ: |  | 24,6 | 41×16 |
| labelControl10 | LabelControl | BS trả KQ: |  | 880,29 | 60×16 |
| labelControl14 | LabelControl | Ngày CĐ: |  | 304,6 | 54×16 |
| labelControl9 | LabelControl | Ngày KQ: |  | 887,6 | 53×16 |
| butGetImage_Machine | SimpleButton | Lấy hình máy SA |  | 468,2 | 122×26 |
| Properties |  | Mẫu KQ + Hình |  |  |  |
| labelControl7 | LabelControl | In giấy: |  | 1018,10 | 40×14 |
| labelControl6 | LabelControl | In hình: |  | 605,10 | 42×14 |
| butPrintImage | SimpleButton | F8 - In hình |  | 372,2 | 95×26 |
| butCancel | SimpleButton | Hủy |  | 213,2 | 67×26 |
| butContinues | SimpleButton | Tiếp |  | 5,2 | 75×26 |
| butPrint | SimpleButton | F6 - In KQ |  | 281,2 | 90×26 |
| butEdit | SimpleButton | Sửa |  | 147,2 | 65×26 |
| butSave | SimpleButton | Lưu |  | 81,2 | 65×26 |