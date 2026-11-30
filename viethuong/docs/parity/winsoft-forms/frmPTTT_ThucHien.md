# `frmPTTT_ThucHien` — T.Thuật - P.Thuật

- **Tiêu đề gốc trong mã:** Xem - Thực hiện thủ thuật!
- **File nguồn:** `e.Medical/winHIS.Entry/frmPTTT_ThucHien.cs` (loại `RibbonForm`)
- **Kích thước form:** 1287×639
- **Mở từ menu:** PT- TT › PTTT  - Thực hiện › T.Thuật - P.Thuật
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHIS_KeToaThuocTuTruc_VTTH_CLS`](frmHIS_KeToaThuocTuTruc_VTTH_CLS.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_PhieuPhanUngThuoc`](frmKB_PhieuPhanUngThuoc.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_ServiceRadiologyEntry_Get_Quantity_Machine`, `pro_Del_Surgeries`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurgicalCrew`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_RptViewSurgeries`, `pro_RptViewSurgeriesForSuggestedID`, `pro_WaitingServicePTT`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_PostingDate | Ngày  | `PostingDate` |
| col_ServiceName | Loại kỷ thuật | `ServiceName` |
| col_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| col_RowID | RowID | `RowID` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_List_ServiceName | Tên dịch vụ | `ServiceName` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | Giới tính | `GenderName` |
| col_List_CreateDate | Ngày | `CreateDate` |
| col_List_ReceiptID | Receipt_Code | `ReceiptID` |
| col_List_Status | Status | `Status` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_RefID | RefID | `RefID` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ServiceCode | Mã DV | `ServiceCode` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_DepartmentName | P.Chỉ định | `DepartmentName` |
| col_List_Paid | TT. Phí | `Paid` |
| col_List_IsSetCard | Giữ BHYT/CMND | `IsSetCard` |
| col_List_DiagnosisCustom | C.Đoán sơ bộ | `DiagnosisCustom` |
| col_List_EmployeeCodeDoctor | BS Chỉ Định | `EmployeeCodeDoctor` |
| col_List_PatientType | PatientType | `PatientType` |
| col_List_STT | STT | `STT` |
| col_List_EmployeeNameDoing | Người thực hiện | `EmployeeNameDoing` |
| col_List_Ma_LoaiPTTT | Ma_LoaiPTTT | `Ma_LoaiPTTT` |
| col_List_CreateDate_VV | Ngày VV | `CreateDate_VV` |
| col_List_WorkDateOrder | Ngày YLENH | `WorkDateOrder` |
| col_Ekip_Role | Vai trò | `PositionCode` |
| col_Ekip_EmployeeName | Họ và tên | `EmployeeCode` |
| colEkip_EmployeeName | Họ và tên | `EmployeeName` |
| colEkip_EmployeeCode | Mã | `EmployeeCode` |
| gridColumn1 | EmployeeCode | `EmployeeCode` |
| gridColumn2 | Bác sỹ | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| colLoaiPTTT_MaPT_TT | Mã loại PT | `MaPT_TT` |
| colLoaiPTTT_Ten | Loại PT-TT | `Ten` |
| col_ICD10Out_RowID | RowID | `RowID` |
| col_ICD10Out_DiagnosisCode | DiagnosisCode | `DiagnosisCode` |
| col_ICD10Out_DiagnosisName | Mã ICD10 | `DiagnosisName` |
| col_ICD10On_RowID | RowID | `RowID` |
| col_ICD10On_DiagnosisName | Mã ICD10 | `DiagnosisName` |
| col_ICD10On_DiagnosisCode | DiagnosisCode | `DiagnosisCode` |
| col_Taibien_RowID | RowID | `RowID` |
| col_Taibien_Names | Tai biến | `Names` |
| col_TinhHinh_RowID | RowID | `RowID` |
| col_TinhHinh_Names | Tình hình | `Names` |
| col_PPVoCam_RowID | RowID | `RowID` |
| col_PPVoCam_Names | Phương pháp | `Names` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy TH | `MechineName` |
| col_temp_TemplateHeaderCode | TemplateHeaderCode | `TemplateHeaderCode` |
| col_temp_TemplateHeaderName | Mẫu mô tả | `TemplateHeaderName` |
| col_temp_ApplyName | Áp dụng | `ApplyName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtNgaykt |  | __/__/____ |  | 340,44 | 65×21 |
| txtGiokt | MaskedTextBox | __:__ |  | 435,44 | 43×21 |
| grMain | GroupControl | PHẪU THUẬT - THỦ THUẬT |  | 0,0 | 826×639 |
| lbTileBHYT | LabelControl | BHYT  |  | 355,89 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 265,62 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 265,62 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 265,62 | 49×22 |
| lbBMI | LabelControl | (  |  | 196,163 | 24×13 |
| lbBMI | LabelControl | (  |  | 196,163 | 24×13 |
| lbBMI | LabelControl | (  |  | 196,163 | 24×13 |
| lbBMI | LabelControl | (  |  | 196,163 | 24×13 |
| lbBMI | LabelControl | (  |  | 196,163 | 24×13 |
| lbBMI | LabelControl | (  |  | 196,163 | 24×13 |
| grPrevious | GroupControl | Các lần thực hiện trước |  | 0,269 | 456×370 |
| groupControl1 | GroupControl | Lịch sử thực hiện |  | 0,185 | 456×185 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 456×185 |
| lbTileBHYT | LabelControl | -- |  | 355,89 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 21,114 | 21×13 |
| labelControl20 | LabelControl | KCB BĐ: |  | 2,162 | 40×13 |
| labelControl6 | LabelControl | S.Thẻ: |  | 5,138 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 214,66 | 48×14 |
| labelControl12 | LabelControl | N.Nghiệp: |  | 78,89 | 54×14 |
| labelControl14 | LabelControl | - |  | 213,138 | 4×13 |
| labelControl21 | LabelControl | - |  | 316,67 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 97,65 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 90,42 | 42×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1287×639 |
| grWaitingList | GroupControl | Danh sách chờ thực hiện |  | 0,0 | 456×265 |
| labelControl15 | LabelControl | Đến: |  | 196,29 | 26×14 |
| labelControl31 | LabelControl | Từ ngày: |  | 13,29 | 50×14 |
| CheckCompleted | RadioButton | Đã có kết quả |  | 229,6 | 102×18 |
| checkWaiting | RadioButton | Chưa thực hiện |  | 71,6 | 110×18 |
| grMain | GroupControl | Đọc trả kết quả siêu âm |  | 0,0 | 826×639 |
| pageTuongTrinh | XtraTabPage | Lược đồ/ Trình tự PTTT |  |  | 820×328 |
| pageEKipThucHien | XtraTabPage | Ê. Kíp thực hiện |  |  | 820×328 |
| groupControl3 | GroupControl | Thông tin lâm sàng - Phẩu thủ thuật (PTT) |  | 3,6 | 566×235 |
| labelControl24 | LabelControl | BS gây mê/ gây tê: |  | 323,210 | 106×14 |
| labelControl26 | LabelControl | Ngày vào: |  | 50,23 | 54×14 |
| labelControl23 | LabelControl | BS PT/TT: |  | 46,210 | 58×14 |
| labelControl27 | LabelControl | Ngày y_lenh: |  | 266,23 | 71×14 |
| labelControl25 | LabelControl | Loại PTTT: |  | 274,118 | 60×14 |
| labelControl19 | LabelControl | Tai biến: |  | 287,141 | 47×14 |
| labelControl17 | LabelControl | Tình hình: |  | 49,141 | 55×14 |
| labelControl16 | LabelControl | P.Pháp vô cảm: |  | 19,118 | 85×14 |
| labelControl13 | LabelControl | Ghi chú: |  | 59,164 | 45×14 |
| labelControl11 | LabelControl | CĐ sau PTT: |  | 36,95 | 68×14 |
| labelControl1 | LabelControl | CĐ trước PTT: |  | 24,72 | 80×14 |
| labelControl2 | LabelControl | PTTT lúc: |  | 50,47 | 54×14 |
| labelControl3 | LabelControl | Giờ: |  | 178,48 | 21×14 |
| labelControl5 | LabelControl | Giờ: |  | 411,47 | 21×14 |
| labelControl4 | LabelControl | Đến: |  | 311,47 | 26×14 |
| groupControl2 | GroupControl | Sinh hiệu |  | 573,6 | 250×235 |
| labelControl22 | LabelControl | Máy TH: |  | 24,187 | 45×14 |
| labelControl41 | LabelControl | BMI |  | 166,164 | 18×13 |
| lbBMI | LabelControl | (0.0) |  | 196,163 | 24×13 |
| labelControl10 | LabelControl | Nhịp tim (l/p): |  | 11,49 | 77×14 |
| lbTemplateCode | LabelControl | Mẫu mô tả: |  | 7,210 | 62×14 |
| labelControl9 | LabelControl | Nhiệt độ (°C): |  | 10,118 | 78×14 |
| labelControl8 | LabelControl | HA (mmHg): |  | 30,72 | 58×13 |
| labelControl18 | LabelControl | Ch.Cao (Cm): |  | 22,141 | 66×13 |
| labelControl7 | LabelControl | Cân nặng (Kg): |  | 5,164 | 83×14 |
| butThuoc_VTTH | SimpleButton | Thuốc + VTTH |  | 393,5 | 112×26 |
| butCancel | SimpleButton | Hủy |  | 225,5 | 68×26 |
| butTruyenDich | SimpleButton | Tr. Dịch |  | 749,5 | 74×26 |
| butPUngThuoc | SimpleButton | P.Ư Thuốc |  | 655,5 | 93×26 |
| butContinues | SimpleButton | Tiếp |  | 5,5 | 76×26 |
| butPrint | SimpleButton | F6 - In T.Trình |  | 294,5 | 98×26 |
| butEdit | SimpleButton | Sửa |  | 156,5 | 68×26 |
| butSave | SimpleButton | Lưu |  | 87,5 | 68×26 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |