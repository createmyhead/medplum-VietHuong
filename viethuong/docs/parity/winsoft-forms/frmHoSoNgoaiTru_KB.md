# `frmHoSoNgoaiTru_KB` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_KB.cs` (loại `RibbonForm`)
- **Kích thước form:** 1401×737
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmHoSoNgoaiTru_KSK_CTy`](frmHoSoNgoaiTru_KSK_CTy.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_KeToaThuoc`](frmKB_KeToaThuoc.md), [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_PhieuLuongGia_PHCN`](frmKB_PhieuLuongGia_PHCN.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalPattern_View_Allow_TypeHSBA`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_Ngay_YL_TH_KQ`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_DSDVKT_CD_Truoc_GroupDate`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_CheckPatient_ThanhToanDot`, `pro_GetDrugMedicalrecord_ForTable`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalRecord`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_PatientWaiting`, `pro_PatientWaitingDetail`, `pro_PatientWaiting_CapGiayNghiBHXH_ForReceiveID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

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
| col_List_isKSK | KSK | `isKSK` |
| col_List_DepartmentCode | Ma KP | `DepartmentCode` |
| col_List_KBHYT | Ma Khoa BHYT | `KBHYT` |
| col_List_NGAY_YL | Ngay_TN | `NGAY_YL` |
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
| col_Previous_EmployeeNameDoctor | Bác sĩ | `EmployeeNameDoctor` |
| col_Previous_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_Previous_PatientType | PatientType | `PatientType` |
| col_Previous_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_Previous_EmployeeNameDoing | User Thực hiện | `EmployeeNameDoing` |
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisNameFull` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10_KT_DiagnosisCode | Mã | `DiagnosisCode` |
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
| colLoaiHS_RowID | RowID | `RowID` |
| colLoaiHS_Title | Hồ sơ | `Title` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 460,1 | 49×20 |
| txtBN_GioiTinh | TextEdit | Nam |  | 460,1 | 49×20 |
| txtBN_GioiTinh | TextEdit | Khác |  | 460,1 | 49×20 |
| lbBMI | LabelControl | (  |  | 934,143 | 25×16 |
| lbBMI | LabelControl | (  |  | 934,143 | 25×16 |
| lbBMI | LabelControl | (  |  | 934,143 | 25×16 |
| lbBMI | LabelControl | (  |  | 934,143 | 25×16 |
| lbBMI | LabelControl | (  |  | 934,143 | 25×16 |
| lbBMI | LabelControl | (  |  | 934,143 | 25×16 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | Đóng HS |  | 939,4 | 76×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 856,4 | 82×23 |
| butCancel | SimpleButton | Hủy |  | 372,4 | 62×23 |
| butContinues | SimpleButton | STT Kế tiếp |  | 6,4 | 97×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 291,4 | 80×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 192,4 | 98×23 |
| butSave | SimpleButton | F3 - Lưu |  | 109,4 | 82×23 |
| grWaitingList | GroupControl | Danh sách chờ |  | 0,0 | 378×431 |
| labelControl21 | LabelControl | ~ |  | 159,27 | 8×13 |
| labelControl12 | LabelControl | Ngày: |  | 7,27 | 29×13 |
| rdCompleted | RadioButton | Đã Khám |  | 112,4 | 78×20 |
| rdWaiting | RadioButton | Chờ khám |  | 8,4 | 83×20 |
| rdClose | RadioButton | Kết thúc |  | 210,4 | 72×20 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,72 | 1401×664 |
| grInfoPatient | GroupControl | Lịch sử khám bệnh |  | 0,0 | 378×233 |
| col_Previous_ViewHIS | GridColumn | ViewHIS |  |  |  |
| butCapGiayNghi | SimpleButton | C. Giấy nghỉ |  | 755,4 | 100×24 |
| butChuyenPhong | SimpleButton | Chuyển phòng |  | 539,4 | 113×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 435,4 | 103×23 |
| tabPage_PhieuKham | XtraTabPage | Phiếu khám |  |  | 987×601 |
| but_toolHelp_In_HSBA | SimpleButton | In - Hồ sơ ngoại trú |  | 3,377 | 223×24 |
| but_toolHelp_In_PhieuKham | SimpleButton | In - Phiếu khám bệnh |  | 3,352 | 223×24 |
| but_toolHelp_In_BKChiPhi_KCB | SimpleButton | BK - Chi phí KCB |  | 3,327 | 223×24 |
| but_toolHelp_In_GiayCamDoan | SimpleButton | In - Giấy cam đoan |  | 3,302 | 223×24 |
| but_toolHelp_In_PhieuTheoDoiTruyenDich | SimpleButton | In - Phiếu theo dõi truyền dịch |  | 3,277 | 223×24 |
| but_toolHelp_In_PhieuTheoDoiChucNangSong | SimpleButton | In - Phiếu theo dõi chức năng sống |  | 3,252 | 223×24 |
| but_toolHelp_In_PhieuCongKhaiPTTT | SimpleButton | In - Phiếu công khai PTTT |  | 3,227 | 223×24 |
| but_toolHelp_In_PhieuCongKhaiThuoc_DVKT | SimpleButton | In - Phiếu công khai DVKT và Thuốc |  | 3,202 | 223×24 |
| but_toolHelp_In_PhieuCongKhaiThuoc | SimpleButton | In - Phiếu công khai sử dụng thuốc |  | 3,177 | 223×24 |
| but_toolHelp_In_PhieuCongKhaiDVKT | SimpleButton | In - Phiếu công khai sử dụng DVKT |  | 3,152 | 223×24 |
| but_toolHelp_In_PhieuChamSoc | SimpleButton | In - Phiếu chăm sóc |  | 3,127 | 223×24 |
| but_toolHelp_In_PhieuTheoDoiDieuTri | SimpleButton | In - Phiếu theo dõi điều trị |  | 3,102 | 223×24 |
| but_toolHelp_LapPhieuTruyenDich | SimpleButton | Lập phiếu theo dõi truyền dịch |  | 3,77 | 223×24 |
| but_toolHelp_PhieuChamSoc | SimpleButton | Lập phiếu chăm sóc |  | 3,52 | 223×24 |
| but_toolHelp_ToDieuTri | SimpleButton | Lập phiếu theo dõi điều trị |  | 3,27 | 223×24 |
| but_toolHelp_SinhHieu | SimpleButton | Ghi - Theo dõi dõi chỉ số sinh tồn |  | 3,2 | 223×24 |
| labelControl24 | LabelControl | - Tiền thai (Para): |  | 6,140 | 104×16 |
| labelControl23 | LabelControl | - Ng.Kinh chót: |  | 197,139 | 85×16 |
| labelControl47 | LabelControl | - Xử trí: |  | 185,384 | 46×16 |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 415,139 | 116×16 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN: |  | 3,4 | 126×16 |
| labelControl2 | LabelControl | III. HỎI BỆNH: |  | 3,27 | 87×16 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 415,324 | 70×16 |
| labelControl45 | LabelControl | + ICD10: |  | 415,301 | 51×16 |
| labelControl8 | LabelControl | - Quá trình bệnh lý: |  | 6,46 | 112×16 |
| labelControl32 | LabelControl | - Tiền sử bệnh: |  | 6,70 | 89×16 |
| labelControl33 | LabelControl | + Bản thân: |  | 15,94 | 67×16 |
| labelControl34 | LabelControl | + Gia đình: |  | 15,116 | 63×16 |
| labelControl42 | LabelControl | / |  | 943,50 | 5×16 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH: |  | 3,171 | 101×16 |
| labelControl29 | LabelControl | - C.Đ ban đầu: |  | 7,384 | 85×16 |
| labelControl5 | LabelControl | - Các bộ phận: |  | 7,258 | 85×16 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 847,8 | 59×16 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 843,76 | 63×16 |
| labelControl39 | LabelControl | HA (mmHg) |  | 839,52 | 67×16 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 849,30 | 57×16 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 834,124 | 72×16 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 838,100 | 68×16 |
| labelControl25 | LabelControl | - Tóm tắt kết quả CLS có giá trị chẩn đoán: |  | 414,158 | 248×16 |
| labelControl7 | LabelControl | - Tóm tắt kết quả CLS nơi chuyển đến: |  | 7,318 | 221×16 |
| labelControl17 | LabelControl | - Hướng điều trị và các chế độ tiếp theo: |  | 414,530 | 231×16 |
| labelControl44 | LabelControl | - Phương pháp điều trị: |  | 414,462 | 133×16 |
| labelControl67 | LabelControl | giờ ra: |  | 560,578 | 38×16 |
| labelControl68 | LabelControl |  - KQ Đ.Trị: |  | 579,505 | 67×16 |
| labelControl69 | LabelControl | - TT Ra viện: |  | 414,505 | 76×16 |
| labelControl66 | LabelControl | - Ngày ra: |  | 414,578 | 58×16 |
| labelControl62 | LabelControl | - Chẩn đoán ra viện: |  | 414,279 | 118×16 |
| labelControl4 | LabelControl | - Toàn thân: |  | 7,190 | 72×16 |
| labelControl48 | LabelControl | - Đã xử lí (thuốc, chăm sóc): |  | 7,505 | 165×16 |
| labelControl43 | LabelControl | BMI |  | 884,143 | 22×16 |
| lbBMI | LabelControl | 00.0 |  | 934,143 | 25×16 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch sử CLS && Thuốc |  |  | 987×601 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 981×570 |
| btnPhieuXacNhanPhuThu | SimpleButton | Ph Xác nhận Ph.Thu |  | 760,4 | 145×23 |
| labelControl28 | LabelControl | In ngày: |  | 6,8 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 905,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 981×570 |
| labelControl16 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 904,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 981×570 |
| labelControl19 | LabelControl | Ngày in: |  | 6,8 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 897,4 | 79×23 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 1018×27 |
| tool_ChiDinhDV | ToolStripButton | F7 - C.Định |  |  | 90×24 |
| tool_ToaThuoc | ToolStripButton | F5 - Đ.Thuốc về |  |  | 113×24 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 97×24 |
| tool_ToaThuoc_DungTaiCho | ToolStripButton | Đ.Thuốc tại PK |  |  | 108×24 |
| tool_TuTruc | ToolStripButton | Thuốc Tủ Trực |  |  | 105×24 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 81×24 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Ghi - Biên bản hội chẩn |  |  | 305×26 |
| toolHelp_BBTuVong | ToolStripMenuItem | Ghi - Biên bản tử vong |  |  | 305×26 |
| toolHelp_DiUng | ToolStripMenuItem | Ghi nhận - Dị ứng thuốc, ... |  |  | 305×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận File Hồ Sơ |  |  | 305×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 305×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 305×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 305×26 |
| tool_HoSoBA | ToolStripButton | HSBA |  |  | 61×24 |
| lbSTT | LabelControl | 00 |  | 1343,29 | 16×19 |
| labelControl31 | LabelControl | STT: |  | 1308,29 | 30×19 |
| lbTileBHYT | LabelControl | ... |  | 294,25 | 12×16 |
| labelControl54 | LabelControl | Họ tên: |  | 53,4 | 42×16 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 388,26 | 56×16 |
| lbDoiTuong | LabelControl | .............. |  | 237,25 | 56×16 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 304,4 | 49×16 |
| labelControl53 | LabelControl | Giới: |  | 431,4 | 26×16 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 513,4 | 56×16 |
| labelControl52 | LabelControl | Dân tộc: |  | 901,3 | 48×16 |
| labelControl13 | LabelControl | Q.Tịch: |  | 55,25 | 42×16 |
| labelControl51 | LabelControl | Đ/c: |  | 731,4 | 25×16 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,25 | 61×16 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 328,25 | 58×16 |
| labelControl27 | LabelControl | Ngày_TN: |  | 1110,4 | 52×15 |
| labelControl9 | LabelControl | Mẫu HS: |  | 1117,49 | 45×14 |
| Properties |  | 2. Tự đến |  |  |  |
| labelControl37 | LabelControl | - Họ tên, đ/c người thân: |  | 3,50 | 140×14 |
| Properties |  | 1. Y tế |  |  |  |
| labelControl10 | LabelControl | Số ĐT: |  | 349,50 | 38×14 |
| labelControl18 | LabelControl | CĐ nơi giới thiệu:  |  | 536,50 | 97×14 |
| labelControl50 | LabelControl | Ng.KB: |  | 1124,26 | 38×16 |
| labelControl11 | LabelControl | Ng_TH: |  | 935,26 | 43×16 |
| toolHelp_In_PhieuKB_CDPHCN | ToolStripMenuItem | In - Phiếu Khám và CĐ PHCN |  |  | 305×26 |
| toolHelp_In_PhieuXacNhan_TH_CDPHCN | ToolStripMenuItem | In - Phiếu xác nhận thực hiện PHCN |  |  | 305×26 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 305×26 |
| toolHelp_LapPhieuLuongGia | ToolStripMenuItem | PHCN - Lập Phiếu lượng giá hoạt động CN |  |  | 305×26 |