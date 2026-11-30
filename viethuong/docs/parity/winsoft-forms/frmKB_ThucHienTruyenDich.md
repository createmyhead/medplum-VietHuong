# `frmKB_ThucHienTruyenDich` — KB \| Truyền Dịch

- **Tiêu đề gốc trong mã:** Thực Hiện - Ghi nhận truyền dịch
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_ThucHienTruyenDich.cs` (loại `RibbonForm`)
- **Kích thước form:** 1592×679
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Truyền Dịch
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHIS_KeToaThuocTuTruc_VTTH_CLS`](frmHIS_KeToaThuocTuTruc_VTTH_CLS.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_MedicalRecordFollow_TruyenDich_Del_RowID`, `p_RadiologyEntry_Upd_PostingDate_BD`, `p_RadiologyEntry_View_History`, `p_ServiceRadiologyDetail_del_allow_RadEntryID`, `pro_Del_ServiceRadiologyEntry`, `pro_Ins_ServiceRadiologyEntry`, `pro_ResultRadiology`, `pro_WaitingService`, `pro_WaitingServiceForDate`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_his_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_his_PostingDate | Ngày  | `PostingDate` |
| col_his_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| col_his_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| col_his_RowID | RowID | `RowID` |
| col_his_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| col_his_EmployeeNameDoctor | BS.Trả KQ | `EmployeeNameDoctor` |
| col_his_STT | STT | `STT` |
| col_his_SuggestedID | SuggestedID | `SuggestedID` |
| col_his_EmployeeCode | EmployeeCode | `EmployeeCode` |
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
| col_List_EmployeeNameDoctor | BS TH | `EmployeeNameDoctor` |
| col_List_STT | STT | `STT` |
| col_List_Paid | T.Tiền | `Paid` |
| col_List_IsSetCard | Giữ BHYT/CMND | `IsSetCard` |
| col_List_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_List_EmployeeCodeDoctor_CD | EmployeeCodeDoctor_CD | `EmployeeCodeDoctor_CD` |
| col_List_Conclusion | Kết Luận | `Conclusion` |
| col_List_Symptoms | QTr. Bệnh Lý | `Symptoms` |
| col_List_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KT | `NGAY_KQ` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |
| col_kvt01_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_kvt01_EmployeeName | KTV Phụ | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTileBHYT | LabelControl | BHYT  |  | 324,85 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 263,58 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 263,58 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 263,58 | 49×22 |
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
| CheckCompleted | RadioButton | Đã TH |  | 405,12 | 59×18 |
| checkWaiting | RadioButton | Chờ thực hiện |  | 295,12 | 103×18 |
| pageKQ_MOTA | XtraTabPage | NỘI DUNG |  |  | 1125×475 |
| lbSTT | LabelControl | 00 |  | 1076,3 | 18×21 |
| labelControl22 | LabelControl | Đề nghị/ Lời dặn |  | 6,378 | 103×14 |
| lbContent | LabelControl | Nội dung |  | 6,8 | 55×14 |
| labelControl4 | LabelControl | STT: |  | 1031,3 | 39×21 |
| labelControl13 | LabelControl | KTV, ĐD TH: |  | 858,51 | 73×16 |
| labelControl5 | LabelControl | DB Bệnh: |  | 6,33 | 59×17 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 8,73 | 57×16 |
| labelControl14 | LabelControl | Ngày CĐ: |  | 258,5 | 54×16 |
| labelControl3 | LabelControl | Ghi chú: |  | 18,121 | 47×16 |
| labelControl6 | LabelControl | Chỉ định: |  | 14,98 | 51×16 |
| labelControl11 | LabelControl | BS CĐ: |  | 24,5 | 41×16 |
| labelControl10 | LabelControl | BS: |  | 911,29 | 20×16 |
| labelControl23 | LabelControl | Ngày BĐ TH: |  | 623,5 | 73×16 |
| labelControl9 | LabelControl | Ngày TH: |  | 878,5 | 53×16 |
| butTruyenDich | SimpleButton | Ph. Truyền Dịch |  | 373,2 | 121×26 |
| labelControl8 | LabelControl | In giấy: |  | 931,8 | 40×14 |
| butCancel | SimpleButton | Hủy |  | 223,2 | 70×26 |
| butContinues | SimpleButton | Tiếp |  | 5,2 | 75×26 |
| butPrint | SimpleButton | F6 - In |  | 294,2 | 78×26 |
| butEdit | SimpleButton | Sửa |  | 152,2 | 70×26 |
| butSave | SimpleButton | Lưu |  | 81,2 | 70×26 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |
| butThuoc_VTTH | SimpleButton | Thuốc + VTTH |  | 495,2 | 112×26 |