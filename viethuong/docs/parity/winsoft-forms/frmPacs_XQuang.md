# `frmPacs_XQuang` — CĐHA \| X-Quang

- **Tiêu đề gốc trong mã:** Xem - Thực hiện dịch vụ CLS, thăm dò chức năng
- **File nguồn:** `e.Medical/winHIS.Entry/frmPacs_XQuang.cs` (loại `RibbonForm`)
- **Kích thước form:** 1592×679
- **Mở từ menu:** Cận lâm sàng › CDHA - Thực hiện › X-Quang
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frmViewImage_Edit`](frmViewImage_Edit.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_RadiologyEntry_CheckExists_TimeFinish`, `p_RadiologyEntry_Upd_PostingDate_BD`, `p_RadiologyEntry_View_History`, `p_ServiceRadiologyDetail_del_allow_RadEntryID`, `p_ServiceRadiologyDetail_view_allow_RadRowID`, `p_ServiceRadiologyEntry_Get_Quantity_Machine`, `pro_Del_ServiceRadiologyEntry`, `pro_Ins_ServiceRadiologyDetailEntry`, `pro_Ins_ServiceRadiologyEntry`, `pro_ResultRadiology`, `pro_WaitingService`, `pro_WaitingServiceForDate`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_PostingDate | Ngày  | `PostingDate` |
| col_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| col_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| col_RowID | RowID | `RowID` |
| col_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| col_EmployeeNameDoctor | BS.Trả KQ | `EmployeeNameDoctor` |
| col_STT | STT | `STT` |
| col_SuggestedID | SuggestedID | `SuggestedID` |
| col_List_ServiceName | Tên dịch vụ | `ServiceName` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | Giới tính | `GenderName` |
| col_List_CreateDate | Ngày_YL | `CreateDate` |
| col_List_ReceiptID | Receipt_Code | `ReceiptID` |
| col_List_Status | Status | `Status` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_RefID | RefID | `RefID` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ServiceCode | Mã DV | `ServiceCode` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_DepartmentName | P.Chỉ định | `DepartmentName` |
| col_List_EmployeeNameDoing | Người Thực hiện | `EmployeeNameDoing` |
| col_List_EmployeeNameDoctor | BS Kết Quả | `EmployeeNameDoctor` |
| col_List_STT | STT | `STT` |
| col_List_Paid | T.Tiền | `Paid` |
| col_List_IsSetCard | Giữ BHYT/CMND | `IsSetCard` |
| col_List_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_List_EmployeeCodeDoctor_CD | EmployeeCodeDoctor_CD | `EmployeeCodeDoctor_CD` |
| col_List_Conclusion | Kết Luận | `Conclusion` |
| col_List_Symptoms | QTr. Bệnh Lý | `Symptoms` |
| col_List_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KQ | `NGAY_KQ` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy TH | `MechineName` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |
| col_kvt02_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_kvt02_EmployeeName | KTV, Điều dưỡng, ... | `EmployeeName` |
| col_kvt01_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_kvt01_EmployeeName | KTV Phụ | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| col_TemplateHeaderCode | TemplateHeaderCode | `TemplateHeaderCode` |
| col_TemplateHeaderName | Mẫu mô tả | `TemplateHeaderName` |
| col_ApplyName | Áp dụng | `ApplyName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTileBHYT | LabelControl | BHYT  |  | 324,85 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 263,58 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 263,58 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 263,58 | 49×22 |
| chkImg |  | H  |  |  |  |
| groupControl1 | GroupControl | Lịch sử thực hiện |  | 0,180 | 456×499 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 456×180 |
| lbTileBHYT | LabelControl | -- |  | 324,85 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 19,110 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 0,158 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 3,134 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 212,62 | 48×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 76,85 | 54×14 |
| labelControl19 | LabelControl | - |  | 211,134 | 4×13 |
| labelControl16 | LabelControl | - |  | 314,63 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 95,61 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 88,38 | 42×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| grMain | GroupControl | Đọc trả kết quả siêu âm |  | 0,0 | 1131×679 |
| pageKQ_DSCHO | XtraTabPage | DANH SÁCH CHỜ |  |  | 1125×475 |
| Properties |  | Tất cả |  |  |  |
| labelControl1 | LabelControl | ~ |  | 162,14 | 9×14 |
| labelControl2 | LabelControl | Ngày: |  | 5,14 | 33×16 |
| CheckCompleted | RadioButton | Đã trả KQ |  | 405,12 | 78×18 |
| checkWaiting | RadioButton | Chờ thực hiện |  | 295,12 | 103×18 |
| pageKQ_MOTA | XtraTabPage | MÔ TẢ - NỘI DUNG |  |  | 1125×475 |
| btnXemhinh | BarButtonItem | Xem hình |  |  |  |
| btnXoa | BarButtonItem | Xóa |  |  |  |
| btnXoaTatCa | BarButtonItem | Xóa tất cả |  |  |  |
| btnEditImage | BarButtonItem | Chỉnh sửa ảnh |  |  |  |
| lbSTT | LabelControl | 00 |  | 1076,3 | 18×21 |
| labelControl22 | LabelControl | Đề nghị |  | 710,283 | 47×14 |
| lbProposal | LabelControl | Kết luận |  | 6,281 | 51×14 |
| lbContent | LabelControl | Nội dung |  | 6,8 | 55×14 |
| labelControl4 | LabelControl | STT: |  | 1031,3 | 39×21 |
| labelControl21 | LabelControl | Máy TH: |  | 885,97 | 45×14 |
| labelControl15 | LabelControl | KTV TH 2: |  | 873,74 | 59×16 |
| labelControl13 | LabelControl | KTV TH 1: |  | 873,51 | 59×16 |
| labelControl5 | LabelControl | DB Bệnh: |  | 6,33 | 59×17 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 8,73 | 57×16 |
| labelControl14 | LabelControl | Ngày CĐ: |  | 258,5 | 54×16 |
| labelControl7 | LabelControl | Mẫu mô tả: |  | 865,121 | 66×16 |
| labelControl3 | LabelControl | Ghi chú: |  | 18,121 | 47×16 |
| labelControl6 | LabelControl | Chỉ định: |  | 14,98 | 51×16 |
| labelControl11 | LabelControl | BS CĐ: |  | 24,5 | 41×16 |
| labelControl10 | LabelControl | BS đọc KQ: |  | 868,29 | 64×16 |
| labelControl23 | LabelControl | Ngày BĐ TH: |  | 649,5 | 73×16 |
| labelControl9 | LabelControl | Ngày KQ: |  | 879,5 | 53×16 |
| labelControl8 | LabelControl | In giấy: |  | 863,8 | 40×14 |
| tool_mnucapture | ToolStrip | Tùy chọn |  | 1049,3 | 73×25 |
| toolSaveFile_SaveFileImageToServer | ToolStripMenuItem | Đường dẫn lưu file hình ảnh server |  |  | 256×22 |
| butImage_Dicom | SimpleButton | Ảnh Dicom |  | 990,2 | 27×26 |
| butCancel | SimpleButton | Hủy |  | 223,2 | 70×26 |
| butContinues | SimpleButton | Tiếp |  | 5,2 | 75×26 |
| butPrint | SimpleButton | F6 - In K.Quả |  | 294,2 | 102×26 |
| butEdit | SimpleButton | Sửa |  | 152,2 | 70×26 |
| butSave | SimpleButton | Lưu |  | 81,2 | 70×26 |
| butAddPathFile | SimpleButton | File Dicom |  | 397,2 | 29×26 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |