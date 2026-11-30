# `frmHoSoNgoaiTru_YHCT` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_YHCT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1412×697
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmConfirmPatientBV01_KhamBenh_130`](frmConfirmPatientBV01_KhamBenh_130.md), [`frmConfirmPatientBV01_KhamBenh_130_DaInBV01`](frmConfirmPatientBV01_KhamBenh_130_DaInBV01.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenKhoaKB`](frmHis_KB_ChuyenKhoaKB.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_KeToaThuoc`](frmKB_KeToaThuoc.md), [`frmKB_KeToaThuoc_DongY`](frmKB_KeToaThuoc_DongY.md), [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalPattern_View_Allow_TypeHSBA`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_Ngay_KQ_KCB_BV01`, `p_MedicalRecord_Upd_Ngay_YL_TH_KQ`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_Medical_Upd_EmployeeCodeDoctor_KL`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_PPDT_DSDVKT_CD_Truoc_GroupDate`, `p_PPDT_MedicalPrescription_View`, `p_PatientReceive_Upd_MA_LOAI_KCB`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_CheckPatient_ThanhToanDot`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalRecord`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_PatientWaiting`, `pro_PatientWaitingDetail`, `pro_PatientWaiting_CapGiayNghiBHXH_ForReceiveID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_DongY`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_ResultMedicalRecord_DongY`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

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
| col_List_Status | Tình trạng khám | `Status` |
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
| col_List_STT_UT | STT Ưu Tiên | `STT_UT` |
| col_List_BHYT_CMND | Giữ BHYT/CMND | `IsSetCard` |
| col_List_STTAffter | STT KL | `STTAffter` |
| col_List_isRead | isRead | `isRead` |
| col_List_MA_LOAI_KCB | MA_LOAI_KCB | `MA_LOAI_KCB` |
| col_List_NGAY_YL | NGAY_YL | `NGAY_YL` |
| col_List_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KQ | `NGAY_KQ` |
| col_List_CreateDate | Ngày vv | `CreateDate` |
| colICD10_KT_DiagnosisCode | Mã | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| colICD10_KT_DiagnosisNameFull | DiagnosisNameFull | `DiagnosisNameFull` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| col_Previous_PostingDate | Ngày khám | `PostingDate` |
| col_Previous_DepartmentName | Phòng khám | `DepartmentName` |
| col_Previous_Symptoms | Triệu chứng | `Symptoms` |
| col_Previous_DiagnosisCode | ICD-10 | `DiagnosisCode` |
| col_Previous_DiagnosisName | CĐ. Phụ | `DiagnosisCustom` |
| col_Previous_MedicalRecordCode | Mã HSBA | `MedicalRecordCode` |
| col_Previous_PatientReceiveID | Mã đăng ký khám bệnh | `PatientReceiveID` |
| col_Previous_ObjectName | ObjectName | `ObjectName` |
| col_Previous_ObjectCode | ObjectCode | `ObjectCode` |
| col_Previous_PatientType | PatientType | `PatientType` |
| col_Previous_EmployeeNameDoctor | Bác sĩ | `EmployeeNameDoctor` |
| col_Previous_EmployeeNameDoing | User thực hiện | `EmployeeNameDoing` |
| col_LOAIHINH_KCB_Ma | Mã | `Ma` |
| col_LOAIHINH_KCB_DienGiai | Diễn giải | `DienGiai` |
| colLoaiHS_RowID | RowID | `RowID` |
| colLoaiHS_Title | Hồ sơ | `Title` |
| colYHCT_KT_RowID | RowID | `RowID` |
| colYHCT_KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colYHCT_KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colYHCT_KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICDKT_YHCT_DiagnosisCode | Mã | `DiagnosisCode` |
| colICDKT_YHCT_DiagnosisName | Tên | `DiagnosisName` |
| colICDKT_YHCT_DiagnosisNameFull | DiagnosisNameFull | `DiagnosisNameFull` |
| colview_bskb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colview_bskb_EmployeeName | Bác sỹ | `EmployeeName` |
| col_BSKL_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_BSKL_EmployeeName | Bác sỹ | `EmployeeName` |
| colSugg_ReceiptID | ReceiptID | `ReceiptID` |
| colSugg_ServiceName | Dịch vụ | `ServiceName` |
| colSugg_ServiceGroupName | Nhóm | `ServiceGroupName` |
| colSugg_WorkDate | Ngày | `WorkDate` |
| colSugg_StatusName | Tr. Thái | `StatusName` |
| colSugg_Status | Status | `Status` |
| colSugg_Paid | Th.Tiền | `Paid` |
| colSugg_ServiceCode | ServiceCode | `ServiceCode` |
| colSugg_EmployeeNameDoctor | Người CĐ | `EmployeeNameDoctor` |
| colSugg_CreateDate | Ngày khởi tạo | `CreateDate` |
| colSugg_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colSugg_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| colSugg_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colSugg_DepartmentName | Ph. Thực hiện | `DepartmentName` |
| colSugg_Quantity | SL | `Quantity` |
| colSugg_ServicePrice | Đ.Giá | `ServicePrice` |
| colSugg_Amount | T.Tiền | `Amount` |
| colSugg_NGAY_YL | NGAY_YL | `NGAY_YL` |
| colSugg_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| colSugg_WorkDateDone | NGAY_KQ | `WorkDateDone` |
| colSugg_EmployeeNameDoctor_Done | Người TH | `EmployeeNameDoctor_Done` |
| colHIS_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| colHIS_ItemCode | Mã thuốc | `ItemCode` |
| colHIS_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| colHIS_Date_Of_Issues | N. cấp | `DateOfIssues` |
| colHIS_DoseOf | ngày..lần | `DoseOf` |
| colHIS_DoseOfPills | lần..viên/.. | `DoseOfPills` |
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
| colHIS_UsageCode | Đ.Dùng | `UsageCode` |
| colHIS_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| colHIS_ObjectCode | ObjectCode | `ObjectCode` |
| colHIS_RateBHYT | RateBHYT | `RateBHYT` |
| colHIS_UnitOfMeasureCode_Medi | ĐVT K.Toa | `UnitOfMeasureName` |
| colHIS_Converted_Medi | Converted_Medi | `Converted_Medi` |
| searchBHYT_ItemName | Thuốc - VTTH | `ItemName` |
| searchBHYT_Active | Hoạt Chất | `Active` |
| searchBHYT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| searchBHYT_SalesPrice | Giá bán | `SalesPrice` |
| searchBHYT_BHYTPrice | Giá BHYT | `BHYTPrice` |
| searchBHYT_SafelyQuantity | Hạn mức | `SafelyQuantity` |
| searchBHYT_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| searchBHYT_ItemCode | ItemCode | `ItemCode` |
| searchBHYT_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| searchBHYT_AmountEnd | Tồn kho | `AmountEnd` |
| searchBHYT_AmountVirtual | Tồn ảo | `AmountVirtual` |
| searchBHYT_Note | Ghi chú | `Note` |
| searchBHYT_ListBHYT | Thuốc BHYT | `ListBHYT` |
| searchBHYT_RepositoryName | Kho | `RepositoryName` |
| searchBHYT_RepositoryCode | RepositoryCode | `RepositoryCode` |
| searchBHYT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| searchBHYT_SODKGP | Số DKGP | `SODKGP` |
| searchBHYT_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |
| colHIS_Drug_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colHIS_Drug_PostingDateName | Toa thuốc | `PostingDateName` |
| colHIS_Drug_RowID_General | RowID_General | `RowID_General` |
| colHIS_Drug_isToaDungTrucTiep | Toa tại chỗ | `isToaDungTrucTiep` |
| col_YHCT_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| col_YHCT_ItemCode | Tên thuốc | `ItemCode` |
| col_YHCT_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_YHCT_Date_Of_Issues | Số thang | `DateOfIssues` |
| col_YHCT_Quantity | Số lượng | `Quantity` |
| col_YHCT_TotalQuantity | Tổng Cộng | `TotalQuantity` |
| col_YHCT_Instruction | Ghi chú | `Instruction` |
| col_YHCT_Unit_Price | Đơn giá | `UnitPrice` |
| col_YHCT_Amount | T.Tiền | `Amount` |
| col_YHCT_Stutus | Trạng thái | `Status` |
| col_YHCT_RepositoryCode | Mã kho | `RepositoryCode` |
| col_YHCT_RepositoryName | Kho | `RepositoryName` |
| col_YHCT_ItemName | Tên thuốc | `ItemName` |
| col_YHCT_RowID | RowID | `RowID` |
| col_YHCT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| col_YHCT_UsageName | Đ.Dùng | `UsageName` |
| col_YHCT_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| col_YHCT_ObjectCode | Đối tượng | `ObjectCode` |
| col_YHCT_RateBHYT | RateBHYT | `RateBHYT` |
| col_YHCT_UnitOfMeasureName_Medi | ĐVT Kê đơn | `UnitOfMeasureName_Medi` |
| col_YHCT_Converted_Medi | Converted_Medi | `Converted_Medi` |
| col_YHCT_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| col_YHCT_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| col_YHCT_ATCCode | ATCCode | `ATCCode` |
| col_YHCT_Active | Hoạt chất | `Active` |
| col_YHCT_STT | STT | `STT` |
| colYHCT_HIS_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colYHCT_HIS_PostingDateName | Toa thuốc | `PostingDateName` |
| colYHCT_HIS_RowIDYHCT_Detail | RowIDYHCT_Detail | `RowIDYHCT_Detail` |
| colYHCT_HIS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colYHCT_HIS_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| colYHCT_PostingDate | Ngày | `PostingDate` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtkb_Mach | TextEdit | 70 |  | 435,273 | 77×22 |
| txtkb_Nhietdo | TextEdit | 37 |  | 435,296 | 77×22 |
| txtkb_Huyetap | TextEdit | 110 |  | 435,319 | 33×22 |
| txtkb_Huyetap1 | TextEdit | 70 |  | 475,319 | 37×22 |
| lbSTT | LabelControl | 00 |  | 332,136 | 16×19 |
| lbTheBHYT_DenNgay | LabelControl | .. |  | 125,159 | 56×13 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 278,54 | 110×20 |
| txtBN_GioiTinh | TextEdit | Nam |  | 278,54 | 110×20 |
| txtBN_GioiTinh | TextEdit | Khác |  | 278,54 | 110×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 175,139 | 34×14 |
| lbBMI | LabelControl | (  |  | 465,409 | 25×16 |
| lbBMI | LabelControl | (  |  | 465,409 | 25×16 |
| lbBMI | LabelControl | (  |  | 465,409 | 25×16 |
| lbBMI | LabelControl | (  |  | 465,409 | 25×16 |
| lbBMI | LabelControl | (  |  | 465,409 | 25×16 |
| lbBMI | LabelControl | (  |  | 465,409 | 25×16 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 926,4 | 81×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 766,4 | 93×23 |
| butCancel | SimpleButton | Hủy |  | 358,4 | 76×23 |
| butContinues | SimpleButton | STT Kế tiếp |  | 6,4 | 97×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 281,4 | 76×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 186,4 | 94×23 |
| butSave | SimpleButton | F3 - Lưu |  | 109,4 | 76×23 |
| grWaitingList | GroupControl | Danh sách chờ |  | 0,0 | 393×240 |
| Properties |  | Đ.Trị NT |  |  |  |
| rdCompleted | RadioButton | Đã Khám |  | 117,7 | 78×20 |
| labelControl21 | LabelControl | ~ |  | 144,31 | 8×13 |
| labelControl12 | LabelControl | Ngày: |  | 7,31 | 29×13 |
| rdWaiting | RadioButton | Chờ khám |  | 8,7 | 83×20 |
| rdClose | RadioButton | Kết thúc |  | 210,7 | 72×20 |
| labelControl62 | LabelControl | 3. Chẩn đoán ra viện: |  | 6,438 | 125×20 |
| labelControl45 | LabelControl | + ICD10: |  | 10,460 | 52×20 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 10,481 | 76×20 |
| labelControl7 | LabelControl | 3. Tóm tắt kết quả CLS |  | 11,549 | 132×16 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1412×697 |
| grBox_History | GroupBox | Lịch sử khám bệnh |  | 0,315 | 393×138 |
| grInfoPatient | GroupControl | I. HÀNH CHÍNH |  | 0,0 | 393×315 |
| labelControl70 | LabelControl | - Ng_TN: |  | 216,221 | 47×15 |
| lbSTT | LabelControl | 00 |  | 332,136 | 16×19 |
| labelControl31 | LabelControl | STT : |  | 290,136 | 34×19 |
| Properties |  | 2. Tự đến |  |  |  |
| Properties |  | 3. Khác |  |  |  |
| Properties |  | 1. Y tế |  |  |  |
| lbTileBHYT | LabelControl |  0 %  |  | 175,139 | 34×14 |
| labelControl54 | LabelControl | - Họ tên: |  | 76,35 | 51×16 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 125,159 | 56×13 |
| lbDoiTuong | LabelControl | .............. |  | 89,138 | 56×14 |
| labelControl15 | LabelControl | - Sinh ngày: |  | 76,56 | 70×16 |
| labelControl53 | LabelControl | - Giới: |  | 236,56 | 35×16 |
| labelControl14 | LabelControl | - Nghề nghiệp: |  | 76,75 | 85×16 |
| labelControl52 | LabelControl | - Dân tộc: |  | 76,97 | 57×16 |
| labelControl13 | LabelControl | - Quốc tịch: |  | 204,97 | 67×16 |
| labelControl51 | LabelControl | - Địa chỉ: |  | 3,120 | 53×16 |
| labelControl20 | LabelControl | - Đối tượng : |  | 3,138 | 74×16 |
| labelControl38 | LabelControl | - BHYT đến ngày : |  | 3,159 | 104×16 |
| labelControl37 | LabelControl | - Họ tên, địa chỉ người nhà cần báo tin: |  | 3,180 | 224×16 |
| labelControl10 | LabelControl | ĐT số : |  | 9,219 | 43×16 |
| labelControl22 | LabelControl | - Đến KB lúc (NG_TH): |  | 3,244 | 128×16 |
| labelControl18 | LabelControl | - Chẩn đoán nơi giới thiệu:  |  | 3,269 | 156×16 |
| tabPage_KhamBenh | XtraTabPage | Khám Bệnh - YHCT |  |  | 1008×610 |
| labelControl81 | LabelControl | Loại KCB: |  | 769,7 | 54×15 |
| labelControl82 | LabelControl | VII. Chẩn đoán |  | 521,273 | 85×16 |
| labelControl89 | LabelControl | * Hướng Điều trị/Chăm sóc: |  | 522,514 | 161×16 |
| labelControl49 | LabelControl | - Định vị bệnh: |  | 518,403 | 85×16 |
| labelControl27 | LabelControl | VI. Biện chứng luận trị |  | 521,254 | 127×16 |
| labelControl80 | LabelControl | V. TT tứ chẩn |  | 521,233 | 79×16 |
| labelControl75 | LabelControl | IV. Thiết chẩn: |  | 521,147 | 85×16 |
| labelControl74 | LabelControl | III. Vấn chẩn: |  | 519,126 | 78×16 |
| labelControl73 | LabelControl | II. Văn chẩn: |  | 521,104 | 74×16 |
| labelControl72 | LabelControl | I. Vọng chẩn: |  | 521,81 | 77×16 |
| labelControl78 | LabelControl | M.Tay phải: |  | 535,210 | 68×16 |
| labelControl77 | LabelControl | 2. M.Tay trái: |  | 525,189 | 78×16 |
| labelControl86 | LabelControl | - Ng.Nhân: |  | 518,338 | 62×16 |
| labelControl88 | LabelControl | - Ph.Pháp điều trị không dùng thuốc: |  | 518,468 | 209×16 |
| labelControl87 | LabelControl | - Ph.Dược: |  | 518,448 | 61×16 |
| labelControl79 | LabelControl | - Pháp ĐTrị: |  | 518,426 | 71×16 |
| labelControl24 | LabelControl | - Kinh mạch: |  | 518,382 | 73×16 |
| labelControl85 | LabelControl | - Tạng phủ: |  | 518,360 | 68×16 |
| labelControl84 | LabelControl | - Bát cương: |  | 518,315 | 71×16 |
| labelControl83 | LabelControl | - Bệnh danh: |  | 518,293 | 74×16 |
| labelControl76 | LabelControl | 1. Xúc chẩn: |  | 531,166 | 72×16 |
| labelControl71 | LabelControl | * Y HỌC CỔ TRUYỀN |  | 519,62 | 124×16 |
| labelControl11 | LabelControl | Mẫu HS: |  | 518,6 | 49×16 |
| labelControl29 | LabelControl | 4. C.Đ ban đầu: |  | 516,30 | 91×16 |
| labelControl47 | LabelControl | - Xử trí: |  | 681,52 | 46×16 |
| labelControl5 | LabelControl | 2. Các bộ phận |  | 11,408 | 86×16 |
| lbBMI | LabelControl | 00.0 |  | 465,409 | 25×16 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 373,276 | 59×16 |
| labelControl43 | LabelControl | BMI |  | 410,409 | 22×16 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH |  | 5,269 | 96×16 |
| labelControl4 | LabelControl | 1. Toàn thân: |  | 11,288 | 78×16 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 364,368 | 68×16 |
| labelControl42 | LabelControl | / |  | 468,322 | 5×16 |
| labelControl8 | LabelControl | 1. Bệnh sử: |  | 11,187 | 66×16 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN: |  | 5,148 | 126×16 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 360,390 | 72×16 |
| labelControl32 | LabelControl | 2. Tiền sử |  | 11,207 | 58×16 |
| labelControl34 | LabelControl | + Gia đình: |  | 11,251 | 63×16 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 375,299 | 57×16 |
| labelControl33 | LabelControl | + Bản thân: |  | 11,230 | 67×16 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 369,345 | 63×16 |
| labelControl39 | LabelControl | HA (mmHg) |  | 365,322 | 67×16 |
| labelControl2 | LabelControl | III. HỎI BỆNH |  | 5,167 | 82×16 |
| labelControl16 | LabelControl | ICD YHCT KT: |  | 17,50 | 79×16 |
| labelControl19 | LabelControl | 2. CĐ vv YHCT: |  | 7,28 | 88×16 |
| labelControl26 | LabelControl | 1. CĐ vv YHHĐ: |  | 7,7 | 89×16 |
| tabPage_TongKetHoSo | XtraTabPage | Tổng Kết Hồ Sơ |  |  | 1008×610 |
| labelControl66 | LabelControl | - Ngày ra: |  | 661,586 | 48×15 |
| labelControl50 | LabelControl | Ng_KB: |  | 490,586 | 40×15 |
| labelControl57 | LabelControl | BS KB: |  | 492,559 | 38×15 |
| labelControl56 | LabelControl | BS ĐT: |  | 767,559 | 38×15 |
| Properties |  | Biến chứng |  |  |  |
| Properties |  | Thủ thuật |  |  |  |
| Properties |  | Thủ thuật |  |  |  |
| Properties |  | Tai biến |  |  |  |
| labelControl23 | LabelControl | + CĐ Ph.Biệt: |  | 470,25 | 91×20 |
| labelControl9 | LabelControl | + YHCT: |  | 472,3 | 41×20 |
| Properties |  | Biến chứng |  |  |  |
| Properties |  | Tai biến |  |  |  |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 5,27 | 159×18 |
| labelControl91 | LabelControl | 1. Quá trình bệnh lý và diễn biến lâm sàng: |  | 6,47 | 245×20 |
| labelControl25 | LabelControl | 2. Tóm tắt kết quả CLS có giá trị chẩn đoán: |  | 5,199 | 261×20 |
| labelControl55 | LabelControl | 6. Tình trạng người bệnh ra viện: |  | 475,342 | 198×20 |
| labelControl17 | LabelControl | 7. Hướng điều trị và các chế độ tiếp theo: |  | 475,386 | 243×20 |
| labelControl44 | LabelControl | 4. Phương pháp điều trị: |  | 475,66 | 145×20 |
| labelControl67 | LabelControl | : |  | 795,587 | 5×16 |
| labelControl68 | LabelControl |  - KQ Điều trị: |  | 789,318 | 84×20 |
| labelControl69 | LabelControl | 5. TT Ra viện: |  | 475,318 | 84×20 |
| labelControl90 | LabelControl | * TIÊN LƯỢNG |  | 3,3 | 91×18 |
| tabPage_CLS_THUOC | XtraTabPage | Lịch sử CLS && Thuốc |  |  | 1008×610 |
| tabPageDV | XtraTabPage | Dịch vụ kỹ thuật |  |  | 1002×582 |
| btnPhieuXacNhanPhuThu | SimpleButton | Ph Xác nhận Ph.Thu |  | 782,4 | 145×23 |
| labelControl28 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 927,4 | 71×23 |
| tabPageTH | XtraTabPage | Đơn thuốc |  |  | 1002×582 |
| labelControl48 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 926,4 | 71×23 |
| tabPageTH_DongY | XtraTabPage | Đơn thuốc đông y |  |  | 1002×582 |
| labelControl30 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| btnPrint_YHCT_HIS | SimpleButton | In Toa |  | 926,4 | 71×23 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 1014×27 |
| tool_ChiDinhDV | ToolStripButton | F7 - C.Định |  |  | 90×24 |
| tool_ToaThuoc | ToolStripButton | F5 - Đ.Thuốc Về |  |  | 114×24 |
| tool_ToaThuoc_DungTaiCho | ToolStripButton | F6 - Đ.Thuốc |  |  | 98×24 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 97×24 |
| tool_ToaThuocDongY | ToolStripButton | F8 - Đơn đông Y |  |  | 117×24 |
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
| toolHelp_In_PhieuKB_VaoVien_Chung | ToolStripMenuItem | In - Phiếu khám bệnh vào viện |  |  | 267×26 |
| toolHelp_HSNgoaiTru | ToolStripMenuItem | In - Hồ sơ ngoại trú |  |  | 267×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 267×26 |
| toolHelp_ChiPhiDieuTri | ToolStripMenuItem | BK - Chi phí khám chữa bệnh |  |  | 267×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 267×26 |
| toolHelp_In_GiayCamDoan | ToolStripMenuItem | In - Giấy cam đoan |  |  | 267×26 |
| toolHelp_In_PhieuXacNhanTH_YHCT | ToolStripMenuItem | In - Phiếu xác nhận thực hiện YHCT |  |  | 267×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 267×26 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 267×26 |
| tool_InBV01 | ToolStripButton | In BV01 |  |  | 75×24 |
| tool_DanhSachInBV01 | ToolStripButton | DS in BV01 |  |  | 93×24 |
| butCapGiayNghi | SimpleButton | C. Giấy nghỉ |  | 672,4 | 93×23 |
| butChuyenKhoaKB | SimpleButton | Ch. Công KB |  | 621,4 | 94×23 |
| butOpenHSBA | SimpleButton | Mở HS |  | 860,4 | 65×23 |
| butChuyenPhong | SimpleButton | Ch. Phòng |  | 539,4 | 81×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 435,4 | 103×23 |