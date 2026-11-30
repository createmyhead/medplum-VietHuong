# `frmHoSoNgoaiTru_TMH` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_TMH.cs` (loại `RibbonForm`)
- **Kích thước form:** 1330×675
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmHoSoNgoaiTru_KSK_CTy`](frmHoSoNgoaiTru_KSK_CTy.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_KeToaThuoc`](frmKB_KeToaThuoc.md), [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_Ngay_YL_TH_KQ`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_CheckPatient_ThanhToanDot`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalRecord`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_PatientWaiting`, `pro_PatientWaitingDetail`, `pro_PatientWaiting_CapGiayNghiBHXH_ForReceiveID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_List_IdentityNo | STT | `STT` |
| col_List_PatientCode | Mã số | `PatientCode` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_GenderName | Giới | `GenderName` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_Status | Duyệt toa | `Status` |
| col_List_ObjectCode | Đối tượng | `ObjectCode` |
| col_List_ObjectCard | Check Thẻ BHYT | `ObjectCard` |
| col_List_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_List_PatientType | Loại BN | `PatientType` |
| col_List_ServiceCode | ServiceCode | `ServiceCode` |
| col_List_Statusrv | Tinh Trang RV | `Statusrv` |
| col_List_ServiceName | Khám | `ServiceName` |
| col_List_ReceiptID | ReceiptID | `ReceiptID` |
| col_List_Paid | T.Tiền | `Paid` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_Prescription | Prescription | `Prescription` |
| col_List_ObjectPriorityName | ĐT ưu tiên | `ObjectPriorityName` |
| col_List_STTCode | STT | `STTCode` |
| col_List_STT_UT | STT Ưu tiên | `STT_UT` |
| col_List_BHYT_CMND | Giữ BHYT/CMND | `IsSetCard` |
| col_List_STTAffter | STT KL | `STTAffter` |
| col_List_isRead | isRead | `isRead` |
| col_List_isKSK | isKSK | `isKSK` |
| col_List_NGAY_YL | NGAY_TN | `NGAY_YL` |
| col_List_NGAY_TH_YL | NGAY_TH | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KB | `NGAY_KQ` |
| col_List_CreateDate | Ngày vv | `CreateDate` |
| col_Previous_PostingDate | Ngày khám | `PostingDate` |
| col_Previous_DepartmentName | Phòng khám | `DepartmentName` |
| col_Previous_Symptoms | Triệu chứng | `Symptoms` |
| col_Previous_DiagnosisCode | ICD-10 | `DiagnosisCode` |
| col_Previous_DiagnosisName | CĐ ICD10 | `DiagnosisName` |
| col_Previous_MedicalRecordCode | Mã HSBA | `MedicalRecordCode` |
| col_Previous_PatientReceiveID | Mã đăng ký khám bệnh | `PatientReceiveID` |
| col_Previous_ObjectName | ObjectName | `ObjectName` |
| col_Previous_ObjectCode | ObjectCode | `ObjectCode` |
| col_Previous_PatientType | PatientType | `PatientType` |
| col_Previous_EmployeeNameDoctor | Bác sĩ | `EmployeeNameDoctor` |
| col_Previous_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_Previous_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_Previous_EmployeeNameDoing | User Thực hiện | `EmployeeNameDoing` |
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10_KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| colSugg_ReceiptID | ReceiptID | `ReceiptID` |
| colSugg_ServiceName | Dịch vụ | `ServiceName` |
| colSugg_ServiceGroupName | Nhóm | `ServiceGroupName` |
| colSugg_WorkDate | Ngày Th.Hiện | `WorkDate` |
| colSugg_StatusName | Tr. Thái | `StatusName` |
| colSugg_Status | Status | `Status` |
| colSugg_Paid | Th.Tiền | `Paid` |
| colSugg_ServiceCode | ServiceCode | `ServiceCode` |
| colSugg_EmployeeNameDoctor | Người chỉ định | `EmployeeNameDoctor` |
| colSugg_CreateDate | Ngày C.Định | `CreateDate` |
| colSugg_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colSugg_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| colSugg_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colSugg_DepartmentName | Ph. Thực hiện | `DepartmentName` |
| colSugg_Quantity | SL | `Quantity` |
| colSugg_ServicePrice | Đ.Giá | `ServicePrice` |
| colSugg_Amount | T.Tiền | `Amount` |
| colHIS_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| colHIS_ItemCode | Mã thuốc | `ItemCode` |
| colHIS_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| colHIS_Date_Of_Issues | N. cấp | `DateOfIssues` |
| colHIS_Noon | Tr | `Noon` |
| colHIS_Morning | S | `Morning` |
| colHIS_Afternoon | C | `Afternoon` |
| colHIS_Evening | T | `Evening` |
| colHIS_Quantity | Tổng | `Quantity` |
| colHIS_Instruction | Cách dùng | `Instruction` |
| colHIS_Unit_Price | Đơn giá | `UnitPrice` |
| colHIS_Amount | T.Tiền | `Amount` |
| colHIS_Stutus | Trạng thái | `Status` |
| colHIS_RepositoryCode | Mã kho | `RepositoryCode` |
| colHIS_RepositoryName | Kho | `RepositoryName` |
| colHIS_ItemName | Tên thuốc | `ItemName` |
| colHIS_RowID | RowID | `RowID` |
| colHIS_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| colHIS_UsageName | Đ.Dùng | `UsageName` |
| colHIS_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| colHIS_DoseOf | DoseOf | `DoseOf` |
| colHIS_DoseOfPills | DoseOfPills | `DoseOfPills` |
| colHIS_ObjectCode | ObjectCode | `ObjectCode` |
| colHIS_RateBHYT | RateBHYT | `RateBHYT` |
| colHIS_UnitOfMeasureCode_Medi | ĐVT K.Toa | `UnitOfMeasureName` |
| colHIS_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colHIS_Drug_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colHIS_Drug_PostingDateName | Toa thuốc | `PostingDateName` |
| colHIS_Drug_RowID_General | RowID_General | `RowID_General` |
| colHIS_Drug_isToaDungTrucTiep | Toa tại chỗ | `isToaDungTrucTiep` |
| colHIS_CDHen_ServiceCode | Mã dịch vụ | `ServiceCode` |
| colHIS_CDHen_ServiceName | Tên dịch vụ | `ServiceName` |
| colHIS_CDHen_Quantity | SL | `Quantity` |
| colHIS_CDHen_ObjectName | Đối tượng | `ObjectName` |
| colHIS_CDHen_ServicePrice | Đ.Giá | `ServicePrice` |
| colHIS_CDHEN_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colHIS_CDHEN_ReferenceCode | ReferenceCode | `ReferenceCode` |
| colHIS_CDHEN_Note | Ghi chú | `Note` |
| colHIS_CDHEN_Amount | T.Tiền | `Amount` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtTienSu_GiaDinh | TextEdit | Không ghi nhận bệnh lý |  | 86,148 | 371×20 |
| lbSTT | LabelControl | 00 |  | 337,141 | 16×19 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 273,55 | 130×20 |
| txtBN_GioiTinh | TextEdit | Nam |  | 273,55 | 130×20 |
| txtBN_GioiTinh | TextEdit | Khác |  | 273,55 | 130×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 157,143 | 34×14 |
| lbBMI | LabelControl | (  |  | 435,277 | 25×16 |
| lbBMI | LabelControl | (  |  | 435,277 | 25×16 |
| lbBMI | LabelControl | (  |  | 435,277 | 25×16 |
| lbBMI | LabelControl | (  |  | 435,277 | 25×16 |
| lbBMI | LabelControl | (  |  | 435,277 | 25×16 |
| lbBMI | LabelControl | (  |  | 435,277 | 25×16 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | Đóng HS |  | 834,4 | 76×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 744,4 | 90×23 |
| butCancel | SimpleButton | Hủy |  | 380,4 | 62×23 |
| butContinues | SimpleButton | STT Kế tiếp |  | 6,4 | 98×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 299,4 | 81×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 195,4 | 104×23 |
| butSave | SimpleButton | F3 - Lưu |  | 112,4 | 83×23 |
| grWaitingList | GroupControl | Danh sách chờ |  | 0,0 | 407×197 |
| rdCompleted | RadioButton | Đã Khám |  | 121,7 | 78×20 |
| labelControl21 | LabelControl | ~ |  | 153,31 | 8×13 |
| labelControl12 | LabelControl | Ngày: |  | 7,31 | 29×13 |
| rdWaiting | RadioButton | Chờ khám |  | 8,7 | 83×20 |
| rdClose | RadioButton | K.Thúc |  | 218,7 | 65×20 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1330×675 |
| grInfoPatient | GroupControl | I. HÀNH CHÍNH : |  | 0,0 | 407×315 |
| labelControl70 | LabelControl | - NG_TN: |  | 3,248 | 51×15 |
| labelControl22 | LabelControl | - KB lúc (NG_TH): |  | 188,248 | 96×15 |
| lbSTT | LabelControl | 00 |  | 337,141 | 16×19 |
| labelControl8 | LabelControl | STT : |  | 295,141 | 34×19 |
| Properties |  | 2. Tự đến |  |  |  |
| Properties |  | 1. Y tế |  |  |  |
| lbTileBHYT | LabelControl |  0 %  |  | 157,143 | 34×14 |
| labelControl54 | LabelControl | - Họ tên: |  | 77,34 | 51×16 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 110,160 | 56×13 |
| lbDoiTuong | LabelControl | .............. |  | 89,141 | 56×14 |
| labelControl15 | LabelControl | - Sinh ngày: |  | 77,57 | 70×16 |
| labelControl53 | LabelControl | - Giới: |  | 236,56 | 35×16 |
| labelControl14 | LabelControl | - Nghề nghiệp: |  | 77,79 | 85×16 |
| labelControl52 | LabelControl | - Dân tộc: |  | 77,101 | 57×16 |
| labelControl13 | LabelControl | - Q. Tịch: |  | 204,101 | 55×16 |
| labelControl51 | LabelControl | - Địa chỉ: |  | 3,123 | 53×16 |
| labelControl20 | LabelControl | - Đối tượng: |  | 3,141 | 70×16 |
| labelControl38 | LabelControl | - BHYT đến ngày: |  | 3,160 | 100×16 |
| labelControl37 | LabelControl | - Họ tên, địa chỉ người nhà cần báo tin: |  | 3,182 | 224×16 |
| labelControl10 | LabelControl | Số ĐT: |  | 9,222 | 41×16 |
| labelControl18 | LabelControl | - Chẩn đoán nơi giới thiệu:  |  | 3,270 | 156×16 |
| grPreviousList | GroupControl | Lịch sử bệnh án |  | 0,0 | 407×473 |
| grBox_History | GroupBox | Lịch sử khám bệnh |  | 0,318 | 407×150 |
| tabPage_PhieuKham | XtraTabPage | Phiếu Khám |  |  | 884×613 |
| labelControl16 | LabelControl | Ng.KB: |  | 488,566 | 38×16 |
| labelControl19 | LabelControl | - ICD10: |  | 75,435 | 48×16 |
| labelControl65 | LabelControl | - NHỮNG CHỈ DẪN ĐIỀU TRỊ TIẾP TỤC: |  | 483,500 | 231×16 |
| labelControl49 | LabelControl | VI. KẾT QUẢ ĐIỀU TRỊ: |  | 483,88 | 139×16 |
| labelControl27 | LabelControl | V. ĐÃ XỬ LÝ : |  | 3,460 | 88×16 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN : |  | 3,3 | 130×16 |
| labelControl2 | LabelControl | III. HỎI BỆNH: |  | 3,21 | 87×16 |
| labelControl46 | LabelControl | ICD10 KT: |  | 492,289 | 58×16 |
| labelControl45 | LabelControl | ICD10: |  | 511,265 | 39×16 |
| labelControl48 | LabelControl | - Đã xử lí (thuốc, chăm sóc): |  | 6,481 | 165×16 |
| labelControl47 | LabelControl | - Hướng xử trí: |  | 100,460 | 85×16 |
| labelControl31 | LabelControl | 1. Quá trình bệnh lý: |  | 6,40 | 118×16 |
| labelControl32 | LabelControl | 2. Tiền sử bệnh: |  | 6,106 | 95×16 |
| labelControl33 | LabelControl | + Bản thân: |  | 13,127 | 67×16 |
| labelControl34 | LabelControl | + Gia đình: |  | 13,148 | 63×16 |
| labelControl42 | LabelControl | / |  | 438,194 | 8×20 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH : |  | 3,169 | 105×16 |
| labelControl29 | LabelControl | 3. Chẩn đoán sơ bộ: |  | 6,410 | 116×16 |
| labelControl5 | LabelControl | 2. Khám chuyên khoa: |  | 6,281 | 127×16 |
| labelControl28 | LabelControl | Cổ nghiêng trái |  | 362,355 | 87×16 |
| labelControl41 | LabelControl | N.Tim (l/p) |  | 338,175 | 63×16 |
| lbKB_CK_MuiSau | LabelControl | Mũi sau |  | 373,302 | 44×16 |
| labelControl39 | LabelControl | HA (mmHg) |  | 334,195 | 67×16 |
| labelControl26 | LabelControl | Cổ nghiêng phải |  | 245,355 | 92×16 |
| lbKB_CK_MuiTruoc | LabelControl | Mũi trước |  | 258,302 | 54×16 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 344,217 | 57×16 |
| labelControl25 | LabelControl | Họng |  | 141,355 | 29×16 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 329,237 | 72×16 |
| labelControl7 | LabelControl | Màng nhĩ trái |  | 141,302 | 75×16 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 333,258 | 68×16 |
| labelControl24 | LabelControl | Thanh quản |  | 29,355 | 68×16 |
| labelControl44 | LabelControl | - Kết quả CLS nơi chuyển đến: |  | 486,2 | 173×16 |
| labelControl67 | LabelControl | : |  | 810,566 | 5×16 |
| labelControl68 | LabelControl |  KQ Điều trị: |  | 690,592 | 71×16 |
| labelControl69 | LabelControl | - TT Ra viện: |  | 486,592 | 76×16 |
| labelControl66 | LabelControl | - Ngày ra: |  | 667,566 | 58×16 |
| labelControl62 | LabelControl | - Chẩn đoán ra viện: |  | 486,239 | 118×16 |
| labelControl61 | LabelControl | - Phương pháp điều trị: |  | 486,437 | 133×16 |
| labelControl55 | LabelControl | - Tóm tắt kết quả CLS có giá trị chẩn đoán: |  | 486,107 | 248×16 |
| labelControl4 | LabelControl | 1. Toàn thân: |  | 6,188 | 78×16 |
| labelControl6 | LabelControl | Màng nhĩ phải |  | 29,302 | 80×16 |
| labelControl43 | LabelControl | BMI  |  | 375,277 | 25×16 |
| lbBMI | LabelControl | 00.0 |  | 435,277 | 25×16 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch Sử CLS && Thuốc |  |  | 884×613 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 878×585 |
| btnPhieuXacNhanPhuThu | SimpleButton | Ph Xác nhận Ph.Thu |  | 657,4 | 145×23 |
| labelControl9 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 802,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 878×585 |
| labelControl23 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 802,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 878×585 |
| labelControl30 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 795,4 | 79×23 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 915×27 |
| tool_ChiDinhDV | ToolStripButton | F7 - C.Định |  |  | 90×24 |
| tool_ToaThuoc | ToolStripButton | F5 - Đ.Thuốc về |  |  | 113×24 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 97×24 |
| tool_ToaThuoc_DungTaiCho | ToolStripButton | F6 - Đ.Thuốc |  |  | 98×24 |
| tool_TuTruc | ToolStripButton | Thuốc Tủ Trực |  |  | 105×24 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 81×24 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Ghi - Biên bản hội chẩn |  |  | 267×26 |
| toolHelp_BBTuVong | ToolStripMenuItem | Ghi - Biên bản tử vong |  |  | 267×26 |
| toolHelp_SinhHieu | ToolStripMenuItem | Ghi nhận - Theo dõi sinh hiệu |  |  | 267×26 |
| toolHelp_DiUng | ToolStripMenuItem | Ghi nhận - Dị ứng thuốc, ... |  |  | 267×26 |
| toolHelp_ToDieuTri | ToolStripMenuItem | Lập phiếu theo dõi điều trị |  |  | 267×26 |
| toolHelp_PhieuChamSoc | ToolStripMenuItem | Lập phiếu chăm sóc |  |  | 267×26 |
| toolHelp_In_PhieuTheoDoiDieuTri | ToolStripMenuItem | In - Phiếu theo dõi điều trị |  |  | 267×26 |
| toolHelp_In_PhieuChamSoc | ToolStripMenuItem | In - Phiếu chăm sóc |  |  | 267×26 |
| toolHelp_In_PhieuCongKhaiDVKT | ToolStripMenuItem | In - Phiếu công khai sử dụng DVKT |  |  | 267×26 |
| toolHelp_In_PhieuCongKhaiThuoc | ToolStripMenuItem | In - Phiếu công khai sử dụng thuốc |  |  | 267×26 |
| toolHelp_In_PhieuCongKhaiThuoc_DVKT | ToolStripMenuItem | In - Phiếu công khai DVKT và Thuốc |  |  | 267×26 |
| toolHelp_In_PhieuTheoDoiChucNangSong | ToolStripMenuItem | In - Phiếu theo dõi chức năng sống |  |  | 267×26 |
| toolHelp_PhieuKB | ToolStripMenuItem | In - Phiếu khám bệnh |  |  | 267×26 |
| toolHelp_HSNgoaiTru | ToolStripMenuItem | In - Hồ sơ ngoại trú |  |  | 267×26 |
| toolHelp_In_GiayCamDoan | ToolStripMenuItem | In - Giấy cam đoan |  |  | 267×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 267×26 |
| toolHelp_ChiPhiDieuTri | ToolStripMenuItem | BK - Chi phí KCB |  |  | 267×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 267×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 267×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 267×26 |
| tool_HoSoBA | ToolStripButton | HSBA |  |  | 61×24 |
| butCapGiayNghi | SimpleButton | C. Giấy nghỉ |  | 644,4 | 100×23 |
| butChuyenPhong | SimpleButton | Chuyển phòng |  | 542,4 | 113×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 442,4 | 100×23 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 267×26 |