# `frmHoSoNgoaiTru_RHM` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_RHM.cs` (loại `RibbonForm`)
- **Kích thước form:** 1440×771
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmConfirmPatientBV01_KhamBenh_130`](frmConfirmPatientBV01_KhamBenh_130.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenKhoaKB`](frmHis_KB_ChuyenKhoaKB.md), [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmHoSoNgoaiTru_KSK_CTy`](frmHoSoNgoaiTru_KSK_CTy.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_KeToaThuoc`](frmKB_KeToaThuoc.md), [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_ICD10KT_RV_Full`, `p_MedicalRecord_Upd_Ngay_KQ_KCB_BV01`, `p_MedicalRecord_Upd_Ngay_YL_TH_KQ`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_Medical_Upd_EmployeeCodeDoctor_KL`, `p_PPDT_MedicalPrescription_View`, `p_PatientReceive_Upd_MA_LOAI_KCB`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `p_suggested_view_for_patientReceiveid`, `pro_CheckPatient_ThanhToanDot`, `pro_GetDrugMedicalrecord_ForTable`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalRecord`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_PatientWaiting`, `pro_PatientWaitingDetail`, `pro_PatientWaiting_CapGiayNghiBHXH_ForReceiveID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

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
| col_List_CreateDate | Ngày vv | `CreateDate` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_Status | Duyet Toa | `Status` |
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
| col_List_MA_LOAI_KCB | MA_LOAI_KCB | `MA_LOAI_KCB` |
| col_List_NGAY_YL | NGAY_TN | `NGAY_YL` |
| col_List_NGAY_TH_YL | NGAY_TH | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KB | `NGAY_KQ` |
| colICD10_KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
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
| col_Previous_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_Previous_EmployeeNameDoing | User Thực hiện | `EmployeeNameDoing` |
| col_LOAIHINH_KCB_Ma | Mã | `Ma` |
| col_LOAIHINH_KCB_DienGiai | Diễn giải | `DienGiai` |
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| col_BSKL_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_BSKL_EmployeeName | Bác sỹ | `EmployeeName` |
| colview_bskb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colview_bskb_EmployeeName | Bác sỹ | `EmployeeName` |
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
| lbSTT | LabelControl | 00 |  | 337,145 | 16×19 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 273,57 | 133×20 |
| txtBN_GioiTinh | TextEdit | Nam |  | 273,57 | 133×20 |
| txtBN_GioiTinh | TextEdit | Khác |  | 273,57 | 133×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 158,147 | 34×14 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| lbBMI | LabelControl | (  |  | 424,285 | 25×16 |
| lbBMI | LabelControl | (  |  | 424,285 | 25×16 |
| lbBMI | LabelControl | (  |  | 424,285 | 25×16 |
| lbBMI | LabelControl | (  |  | 424,285 | 25×16 |
| lbBMI | LabelControl | (  |  | 424,285 | 25×16 |
| lbBMI | LabelControl | (  |  | 424,285 | 25×16 |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 931,4 | 88×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 749,4 | 91×23 |
| butCancel | SimpleButton | Hủy |  | 377,4 | 62×23 |
| butContinues | SimpleButton | STT Kế tiếp |  | 6,4 | 99×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 295,4 | 82×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 198,4 | 97×23 |
| butSave | SimpleButton | F3 - Lưu |  | 109,4 | 89×23 |
| grWaitingList | GroupControl | Danh sách chờ |  | 0,0 | 411×197 |
| Properties |  | Đ.Trị NT |  |  |  |
| rdCompleted | RadioButton | Đã Khám |  | 118,7 | 78×20 |
| labelControl21 | LabelControl | ~ |  | 145,31 | 8×13 |
| labelControl12 | LabelControl | Ngày: |  | 7,31 | 29×13 |
| rdWaiting | RadioButton | Chờ khám |  | 8,7 | 83×20 |
| rdClose | RadioButton | K.Thúc |  | 223,7 | 65×20 |
| labelControl7 | LabelControl | 5. Tóm tắt kết quả CLS: |  | 5,3 | 144×20 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 486,594 | 70×16 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1440×771 |
| grInfoPatient | GroupControl | I. HÀNH CHÍNH : |  | 0,0 | 411×322 |
| lbSTT | LabelControl | 00 |  | 337,145 | 16×19 |
| labelControl31 | LabelControl | STT : |  | 295,145 | 34×19 |
| Properties |  | 2. Tự đến |  |  |  |
| Properties |  | 1. Y tế |  |  |  |
| lbTileBHYT | LabelControl |  0 %  |  | 158,147 | 34×14 |
| labelControl54 | LabelControl | - Họ tên: |  | 77,37 | 51×16 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 125,167 | 56×13 |
| lbDoiTuong | LabelControl | .............. |  | 89,144 | 56×14 |
| labelControl15 | LabelControl | - Sinh ngày: |  | 77,60 | 70×16 |
| labelControl53 | LabelControl | - Giới: |  | 236,59 | 35×16 |
| labelControl14 | LabelControl | - Nghề nghiệp: |  | 77,80 | 85×16 |
| labelControl52 | LabelControl | - Dân tộc: |  | 77,102 | 57×16 |
| labelControl13 | LabelControl | - Q.Tịch: |  | 204,102 | 51×16 |
| labelControl51 | LabelControl | - Địa chỉ: |  | 3,105 | 53×16 |
| labelControl20 | LabelControl | - Đối tượng: |  | 3,144 | 70×16 |
| labelControl38 | LabelControl | - BHYT đến ngày: |  | 3,167 | 100×16 |
| labelControl37 | LabelControl | - Họ tên, địa chỉ người nhà cần báo tin: |  | 3,188 | 224×16 |
| labelControl10 | LabelControl | Đ.Thoại số: |  | 9,229 | 67×16 |
| labelControl70 | LabelControl | - NG_TN: |  | 4,254 | 51×15 |
| labelControl22 | LabelControl | - KB lúc (NG_TH): |  | 192,254 | 96×15 |
| labelControl18 | LabelControl | - Chẩn đoán nơi giới thiệu:  |  | 3,276 | 156×16 |
| grPreviousList | GroupControl | Lịch sử bệnh án |  | 0,0 | 411×573 |
| grBox_History | GroupBox | Lịch sử khám bệnh |  | 0,323 | 411×246 |
| tabPage_KhamBenh | XtraTabPage | THÔNG TIN ĐIỀU TRỊ |  |  | 1016×684 |
| labelControl81 | LabelControl | Loại KCB: |  | 772,6 | 54×15 |
| labelControl19 | LabelControl | - ICD10: |  | 526,502 | 48×16 |
| labelControl45 | LabelControl | + ICD10: |  | 488,568 | 51×16 |
| labelControl62 | LabelControl | 4. Chẩn đoán ra viện: |  | 484,550 | 124×16 |
| labelControl47 | LabelControl | - Xử trí: |  | 528,524 | 46×16 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN : |  | 3,2 | 125×18 |
| labelControl2 | LabelControl | III. HỎI BỆNH: |  | 3,21 | 101×18 |
| lbBMI | LabelControl | 00.0 |  | 424,285 | 25×16 |
| labelControl43 | LabelControl | BMI |  | 379,285 | 22×16 |
| labelControl8 | LabelControl | 1. Q.Tr bệnh lý: |  | 6,41 | 91×16 |
| labelControl32 | LabelControl | 2. Tiền sử bệnh: |  | 6,95 | 95×16 |
| labelControl33 | LabelControl | + Bản thân: |  | 9,116 | 67×16 |
| labelControl34 | LabelControl | + Gia đình: |  | 9,137 | 63×16 |
| labelControl42 | LabelControl | / |  | 438,199 | 5×16 |
| labelControl75 | LabelControl | 6 |  | 815,129 | 28×18 |
| labelControl59 | LabelControl | 2 |  | 854,25 | 28×18 |
| labelControl74 | LabelControl | 8 |  | 530,229 | 28×18 |
| labelControl61 | LabelControl | 4 |  | 484,124 | 28×18 |
| labelControl64 | LabelControl | 7 |  | 815,229 | 28×18 |
| labelControl60 | LabelControl | 3 |  | 854,124 | 28×18 |
| labelControl63 | LabelControl | 5 |  | 530,129 | 28×18 |
| labelControl58 | LabelControl | 1 |  | 484,24 | 28×18 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH: |  | 3,160 | 101×16 |
| labelControl29 | LabelControl | 3. C.Đ ban đầu: |  | 483,480 | 91×16 |
| labelControl49 | LabelControl | 3 và 6 là khe hở cung hàm |  | 285,623 | 151×16 |
| labelControl57 | LabelControl | 9 là khe hở vòm miệng mềm |  | 285,667 | 163×16 |
| labelControl48 | LabelControl | 2 và 5 là khe hở xương ổ răng |  | 285,602 | 171×16 |
| labelControl55 | LabelControl | 7 và 8 là khe hở vòm miệng cứng |  | 285,645 | 190×16 |
| labelControl30 | LabelControl | 1 và 4 là khe hở môi |  | 285,580 | 116×16 |
| labelControl28 | LabelControl | 2.3 Tóm tắt HSBA (khám lâm sàng): |  | 490,245 | 208×16 |
| labelControl27 | LabelControl | 2.2 Sơ đồ răng: |  | 490,3 | 90×16 |
| labelControl26 | LabelControl | 2.1 Hình vẽ tổn thương khi vào viện: |  | 11,321 | 206×16 |
| labelControl5 | LabelControl | 2. Bệnh chuyên khoa: |  | 6,302 | 123×16 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 345,163 | 56×14 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 339,222 | 62×14 |
| labelControl39 | LabelControl | HA (mmHg) |  | 336,200 | 65×14 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 345,181 | 56×14 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 333,264 | 68×14 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 335,242 | 66×14 |
| labelControl4 | LabelControl | 1. Toàn thân: |  | 6,179 | 78×16 |
| tabPage_TongKeHSBA | XtraTabPage | TỔNG KẾT BỆNH ÁN |  |  | 1016×684 |
| labelControl9 | LabelControl | Lời dặn: |  | 486,582 | 46×16 |
| labelControl71 | LabelControl | Ng_KB: |  | 488,656 | 40×15 |
| labelControl107 | LabelControl | BS ĐT: |  | 761,631 | 38×15 |
| labelControl16 | LabelControl | BS KB: |  | 490,630 | 38×15 |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 5,293 | 159×18 |
| labelControl17 | LabelControl | 6. Hướng điều trị và các chế độ tiếp theo: |  | 483,192 | 243×20 |
| labelControl66 | LabelControl | - Ngày ra: |  | 648,656 | 48×15 |
| labelControl69 | LabelControl | 5. TT Ra viện: |  | 483,169 | 84×20 |
| labelControl68 | LabelControl |  - KQ Điều trị: |  | 704,169 | 84×20 |
| labelControl44 | LabelControl | 4. Phương pháp điều trị: |  | 483,3 | 145×20 |
| labelControl25 | LabelControl | 2. Tóm tắt kết quả cận lâm sàng có giá trị chẩn đoán |  | 7,400 | 314×20 |
| labelControl77 | LabelControl | 7. Kế hoạch điều trị: |  | 4,202 | 125×20 |
| labelControl76 | LabelControl | 6. Xử trí của tuyến dưới: |  | 4,126 | 155×20 |
| labelControl24 | LabelControl | 1. Qúa trình bệnh lí và diễn biến lâm sàng : |  | 7,312 | 245×20 |
| labelControl67 | LabelControl |  :  |  | 792,656 | 9×15 |
| tabPage_CLS_THUOC | XtraTabPage | Lịch Sử CLS && Thuốc |  |  | 1016×684 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 1010×653 |
| btnPhieuXacNhanPhuThu | SimpleButton | Ph Xác nhận Ph.Thu |  | 790,4 | 145×23 |
| labelControl23 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 934,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 1010×653 |
| labelControl50 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 932,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 1010×653 |
| labelControl56 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 926,4 | 79×23 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 1022×27 |
| tool_ChiDinhDV | ToolStripButton | F7 - C.Định |  |  | 90×24 |
| tool_ToaThuoc | ToolStripButton | F5 - Đ.Thuốc về |  |  | 113×24 |
| tool_ToaThuoc_DungTaiCho | ToolStripButton | F6 - Đ.Thuốc |  |  | 98×24 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 97×24 |
| tool_TuTruc | ToolStripButton | Thuốc Tủ Trực |  |  | 105×24 |
| tool_PhieuHen | ToolStripButton | Phiếu hẹn |  |  | 84×24 |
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
| toolHelp_In_PhieuKB | ToolStripMenuItem | In - Phiếu khám bệnh |  |  | 267×26 |
| toolHelp_In_PhieuKB_VaoVien_Chung | ToolStripMenuItem | In - Phiếu khám bệnh vào viện |  |  | 267×26 |
| toolHelp_In_HSNgoaiTru | ToolStripMenuItem | In - Hồ sơ ngoại trú |  |  | 267×26 |
| toolHelp_In_GiayCamDoan | ToolStripMenuItem | In - Giấy cam đoan |  |  | 267×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 267×26 |
| toolHelp_ChiPhiDieuTri | ToolStripMenuItem | BK - Chi phí KCB |  |  | 267×26 |
| toolHelp_ChiPhiDieuTri_NoiTru | ToolStripMenuItem | BK - Chi phí KCB Nội Trú |  |  | 267×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 267×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 267×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 267×26 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 267×26 |
| tool_HoSoBA | ToolStripButton | HSBA |  |  | 61×24 |
| tool_InBV01 | ToolStripButton | In BV01 |  |  | 70×24 |
| butCapGiayNghi | SimpleButton | C. Giấy nghỉ |  | 650,4 | 100×23 |
| butChuyenKhoaKB | SimpleButton | Ch. Công KB |  | 649,4 | 100×23 |
| butOpenHSBA | SimpleButton | Mở HSBA |  | 840,4 | 91×23 |
| butChuyenPhong | SimpleButton | Chuyển phòng |  | 539,4 | 110×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa nghỉ BH |  | 439,4 | 100×23 |
| btnRHM_SauRang | BarButtonItem | Sâu răng |  |  |  |
| btnRHM_MatRang | BarButtonItem | Mất răng |  |  |  |
| btnRHM_ChanRang | BarButtonItem | Chân răng |  |  |  |
| btnRHM_Nho | BarButtonItem | Răng đ/n nhỗ |  |  |  |
| btnRHM_MacDinh | BarButtonItem | Mặc định |  |  |  |