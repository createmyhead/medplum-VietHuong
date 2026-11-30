# `frmHoSoNgoaiTru_PhieuKham` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_PhieuKham.cs` (loại `RibbonForm`)
- **Kích thước form:** 1438×706
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmDonThuocQG_LTDonThuocPK_KeDon`](frmDonThuocQG_LTDonThuocPK_KeDon.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChonBacSiLichLamViec`](frmHis_ChonBacSiLichLamViec.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenKhoaKB`](frmHis_KB_ChuyenKhoaKB.md), [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHis_XemToaThuocCu`](frmHis_XemToaThuocCu.md), [`frmHoSoNgoaiTru_DieuChinh_KB`](frmHoSoNgoaiTru_DieuChinh_KB.md), [`frmHoSoNgoaiTru_DieuChinh_MAT`](frmHoSoNgoaiTru_DieuChinh_MAT.md), [`frmHoSoNgoaiTru_DieuChinh_RHM`](frmHoSoNgoaiTru_DieuChinh_RHM.md), [`frmHoSoNgoaiTru_DieuChinh_TMH`](frmHoSoNgoaiTru_DieuChinh_TMH.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmHoSoNgoaiTru_KSK_CTy`](frmHoSoNgoaiTru_KSK_CTy.md), [`frmKBSoDe`](frmKBSoDe.md), [`frmKBSoKhamThai`](frmKBSoKhamThai.md), [`frmKBSoPhaThai`](frmKBSoPhaThai.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_KeToaThuoc_MuaNgoai`](frmKB_KeToaThuoc_MuaNgoai.md), [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuChamSoc_AllowDate_YHCT_PHCN`](frmKB_PhieuChamSoc_AllowDate_YHCT_PHCN.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate_YHCT_PHCN`](frmKB_PhieuDieuTri_AllowDate_YHCT_PHCN.md), [`frmKB_PhieuLuongGia_PHCN`](frmKB_PhieuLuongGia_PHCN.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ThongTinTNTT`](frmKB_ThongTinTNTT.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewChiTiet_ICD10_ICD10KT`](frmKB_ViewChiTiet_ICD10_ICD10KT.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `p_Del_MedicalDetailForItemCode`, `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalDetail_SubQuantity`, `p_MedicalPrescriptionDetail_Get_Orther_KP`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_TNTT_View_MedicalRecordCode`, `p_MedicalRecord_Upd_ICD10KT_RV_Full`, `p_MedicalRecord_Upd_Ngay_KQ_KCB_BV01`, `p_MedicalRecord_Upd_Ngay_YL_TH_KQ`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_MedicalRecord_upd_isHenTK`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_PPDT_DSDVKT_CD_Truoc_GroupDate`, `p_PPDT_MedicalPrescription_View`, `p_PatientAppointment_view_table_CheckTaiKhamSom_KD`, `p_PatientAppointment_view_table_MedicalDetail`, `p_PatientReceive_Upd_MA_LOAI_KCB`, `p_SuggestedServiceReceipt_view_dv_chua_th`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_CheckPatient_ThanhToanDot`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalPrescriptionDetail`, `pro_Ins_MedicalRecord`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_KD_RecordCode`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_PatientWaiting`, `pro_PatientWaitingDetail`, `pro_PatientWaitingForDoctorAndDepartment`, `pro_PatientWaiting_CapGiayNghiBHXH_ForReceiveID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_ResultRadiology`, `pro_RptViewSurgeries`, `pro_RptViewSurgeriesForSuggestedID`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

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
| col_List_KBHYT | KBHYT | `KBHYT` |
| col_List_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_List_isKeDon | isKeDon | `isKeDon` |
| col_List_isKSK | KSK | `isKSK` |
| col_List_DepartmentName | Khoa/Phòng | `DepartmentName` |
| col_List_MA_LOAI_KCB | MA_LOAI_KCB | `MA_LOAI_KCB` |
| col_List_PPDT | PPDT | `PPDT` |
| col_List_NGAY_YL | Ngay_TN | `NGAY_YL` |
| col_List_NGAY_TH_YL | NGAY_TH | `NGAY_TH_YL` |
| col_List_NGAY_KQ | NGAY_KB | `NGAY_KQ` |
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
| col_Previous_EmployeeNameDoing | User thực hiện | `EmployeeNameDoing` |
| colItem_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| colItem_ItemCode | Tên thuốc | `ItemCode` |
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
| searchBHYT_ListBHYT | BHYT | `ListBHYT` |
| searchBHYT_RepositoryName | Kho | `RepositoryName` |
| searchBHYT_RepositoryCode | RepositoryCode | `RepositoryCode` |
| searchBHYT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| searchBHYT_SODKGP | Số DKGP | `SODKGP` |
| searchBHYT_Converted_Medi | Converted_Medi | `Converted_Medi` |
| searchBHYT_AmountEndReal | Tồn cuối thực tế | `AmountEndReal` |
| searchBHYT_Toxic_Dose | Liều độc | `Toxic_Dose` |
| searchBHYT_ContentWarning_Medi | HL Cảnh báo | `ContentWarning_Medi` |
| searchBHYT_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| searchBHYT_DosageForms | Dạng bào chế | `DosageForms` |
| colItem_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| colItem_DateOfIssues | N. cấp | `DateOfIssues` |
| colItem_Morning | S | `Morning` |
| colItem_Noon | Tr | `Noon` |
| colItem_Afternoon | C | `Afternoon` |
| colItem_Evening | T | `Evening` |
| colItem_Quantity | Tổng | `Quantity` |
| colItem_Instruction | Cách dùng | `Instruction` |
| colItem_Unit_Price | Đơn giá | `UnitPrice` |
| colItem_Amount | T.Tiền | `Amount` |
| colItem_Stutus | Trạng thái | `Status` |
| colItem_RepositoryCode | Mã kho | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_ItemName | Tên thuốc | `ItemName` |
| colItem_RowID | RowID | `RowID` |
| colItem_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| colItem_UsageCode | Đ.Dùng | `UsageCode` |
| colItem_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| colItem_DoseOf | DoseOf | `DoseOf` |
| colItem_DoseOfPills | DoseOfPills | `DoseOfPills` |
| colItem_ObjectCode | Đối tượng | `ObjectCode` |
| colItem_RateBHYT | RateBHYT | `RateBHYT` |
| colItem_UnitOfMeasureCode_Medi | Đ.Vị Dùng | `UnitOfMeasureCode_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |
| colItem_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colItem_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colItem_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| colItem_Toxic_Dose | Liều độc | `Toxic_Dose` |
| colItem_ContentWarning_Medi | HL cảnh báo | `ContentWarning_Medi` |
| colItem_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| colItem_ATCCode | ATCCode | `ATCCode` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_STT | STT | `STT` |
| colItem_Del | Xóa | `Del` |
| colItem_isTK_Som | isTK_Som | `isTK_Som` |
| colItem_SL_ThuocTK_Con | SL_ThuocTK_Con | `SL_ThuocTK_Con` |
| col_LOAIHINH_KCB_Ma | Mã | `Ma` |
| col_LOAIHINH_KCB_DienGiai | Diễn giải | `DienGiai` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisNameFull` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10_KT_DiagnosisCode | Mã | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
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
| colHIS_ObjectName | Đ.Tượng | `ObjectName` |
| colHIS_Drug_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colHIS_Drug_PostingDateName | Toa thuốc | `PostingDateName` |
| colHIS_Drug_RowID_General | RowID_General | `RowID_General` |
| colHIS_Drug_isToaDungTrucTiep | Toa tại chỗ | `isToaDungTrucTiep` |
| colSugg_ServiceName | Tên dịch vụ | `ServiceName` |
| colSugg_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colSugg_Quantity | SL | `Quantity` |
| colSugg_ServicePrice | Đơn giá | `ServicePrice` |
| colSugg_DisparityPrice | Phụ thu | `DisparityPrice` |
| colSugg_StatusName | Tình trạng | `StatusName` |
| colSugg_EmployeeCodeDoctor | BS. Ch.Định | `EmployeeCodeDoctor` |
| colDV_EmployeeCodeDoctor | Mã | `EmployeeCode` |
| colDV_EmployeeNameDoctor | Bac sỹ | `EmployeeName` |
| colSugg_CreateDateCD | Ngày | `CreateDateCD` |
| colSugg_EmployeeCodeDoctor_TH | BS.Th.Hiện | `EmployeeCodeDoctor_TH` |
| colDV_EmployeeCodeDoctor_TH | Mã | `EmployeeCode` |
| colDV_EmployeeNameDoctor_TH | Bac sỹ | `EmployeeName` |
| colSugg_PostingDateTH | NGAY_KQ | `NGAY_KQ` |
| colSugg_DepartmentNameTH | Phòng Th.Hiện | `DepartmentNameTH` |
| colSugg_DepartmentNameCD | Phòng Ch.Định | `DepartmentNameCD` |
| colSugg_ObjectName | Đối tượng | `ObjectName` |
| colSugg_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| colSugg_DateIn | Ngày vào | `DateIn` |
| colSugg_Chon | Chọn | `Chon` |
| colSugg_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colSugg_ServiceCode | ServiceCode | `ServiceCode` |
| colSugg_ReceiptID | ReceiptID | `ReceiptID` |
| colSugg_Paid | TT. Tiền | `Paid` |
| colSugg_ServiceMenuID | ServiceMenuID | `ServiceMenuID` |
| colSugg_Status | Status | `Status` |
| colSugg_TableName | TableName | `TableName` |
| colSugg_KSK_Cty_isDuyet | KSK | `KSK_Cty_isDuyet` |
| colSugg_STT | STT | `STT` |
| colSugg_ServicePackageCode | Mã gói | `ServicePackageCode` |
| colSugg_RowIDPrice | RowIDPrice | `RowIDPrice` |
| colSugg_Add_BV01 | Add_BV01 | `Add_BV01` |
| colSugg_NGAY_YL | NGAY_YL | `NGAY_YL` |
| colSugg_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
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
| lbCanhBao_TK | LabelControl | BN tái khám sớm! Ngày hẹn khám:  |  | 25,262 | 9×13 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 511,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 511,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 511,3 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 296,30 | 9×15 |
| lbBMI | LabelControl | (  |  | 967,57 | 21×15 |
| lbBMI | LabelControl | (  |  | 967,57 | 21×15 |
| lbBMI | LabelControl | (  |  | 967,57 | 21×15 |
| lbBMI | LabelControl | (  |  | 967,57 | 21×15 |
| lbBMI | LabelControl | (  |  | 967,57 | 21×15 |
| lbBMI | LabelControl | (  |  | 967,57 | 21×15 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 957,5 | 82×26 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 856,5 | 101×26 |
| butCancel | SimpleButton | Hủy |  | 388,5 | 62×26 |
| butContinues | SimpleButton | STT Kế tiếp |  | 6,5 | 108×26 |
| butEdit | SimpleButton | F4 - Sửa |  | 308,5 | 80×26 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 205,5 | 103×26 |
| butSave | SimpleButton | F3 - Lưu |  | 127,5 | 78×26 |
| grWaitingList | GroupControl | Danh sách chờ |  | 0,0 | 391×416 |
| Properties |  | Đ.Trị NT |  |  |  |
| rdCompleted | RadioButton | Đã Khám |  | 134,2 | 79×20 |
| labelControl21 | LabelControl | ~ |  | 147,27 | 7×15 |
| labelControl12 | LabelControl | Ngày |  | 5,27 | 29×15 |
| rdWaiting | RadioButton | Chờ khám |  | 40,4 | 84×20 |
| rdClose | RadioButton | Kết thúc |  | 227,4 | 74×20 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,55 | 1438×651 |
| grInfoPatient | GroupControl | Lịch sử khám bệnh |  | 0,0 | 391×235 |
| col_Previous_ViewHIS | GridColumn | ViewHIS |  |  |  |
| butChuyenKhoaKB | SimpleButton | Ch. Công KB |  | 671,5 | 100×26 |
| Properties |  | In A4 |  |  |  |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 544,5 | 97×26 |
| butInPhieuCDTrang | SimpleButton | In Phiếu CĐ Trắng |  | 683,5 | 25×26 |
| butChuyenPhong | SimpleButton | Ch Phòng |  | 771,5 | 85×26 |
| butPrintToaThuoc | SimpleButton | F5 - In Toa |  | 450,5 | 94×26 |
| tabPage_PhieuKham | XtraTabPage | Phiếu khám |  |  | 1011×586 |
| tabpage_ToaThuocVe | XtraTabPage | ĐƠN THUỐC VỀ |  |  | 981×298 |
| btnDongBoDonThuoc | SimpleButton | LT ĐT QG |  | 441,2 | 78×24 |
| Properties |  | Hẹn TK |  |  |  |
| labelControl9 | LabelControl | Ng.Cấp: |  | 6,7 | 44×15 |
| Properties |  | Thuốc DV |  |  |  |
| labelControl3 | LabelControl | Toa cũ: |  | 628,6 | 40×15 |
| labelControl10 | LabelControl | Toa mẫu: |  | 785,7 | 48×15 |
| labelControl5 | LabelControl | Ngày: |  | 196,7 | 32×15 |
| groupControl_CapToaThuoc | GroupControl | Toa Thuốc Về |  | 0,31 | 978×264 |
| labelControl81 | LabelControl | Loại KCB: |  | 784,200 | 52×15 |
| labelControl26 | LabelControl | PP Đ.Trị |  | 446,103 | 44×15 |
| labelControl18 | LabelControl | BH TT: |  | 579,261 | 36×13 |
| labelControl25 | LabelControl | T.Ứng: |  | 722,259 | 37×15 |
| labelControl23 | LabelControl | BN TT: |  | 867,261 | 35×13 |
| lbCanhBao_TK | LabelControl | ... |  | 25,262 | 9×13 |
| labelControl17 | LabelControl | Tổng CP: |  | 425,259 | 50×15 |
| labelControl1 | LabelControl | T.Sử: |  | 463,7 | 27×15 |
| labelControl69 | LabelControl | TT Ra viện: |  | 778,154 | 58×15 |
| labelControl4 | LabelControl | Ng.Nghỉ: |  | 53,236 | 51×16 |
| labelControl71 | LabelControl | ~ |  | 231,236 | 7×15 |
| labelControl68 | LabelControl | KQ Đ.Trị: |  | 784,130 | 51×15 |
| labelControl76 | LabelControl | SPO2 |  | 816,57 | 28×15 |
| labelControl66 | LabelControl | Ngày ra: |  | 791,177 | 45×15 |
| labelControl45 | LabelControl | ICD10: |  | 69,128 | 36×15 |
| lbBMI | LabelControl | 00.0 |  | 967,57 | 21×15 |
| labelControl7 | LabelControl | Lời dặn: |  | 348,236 | 45×16 |
| labelControl46 | LabelControl | ICD10 KT: |  | 49,152 | 56×15 |
| labelControl47 | LabelControl | Xử trí: |  | 72,103 | 33×15 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 792,8 | 52×15 |
| labelControl36 | LabelControl | C.N(Kg) |  | 910,105 | 42×15 |
| labelControl35 | LabelControl | Ch.Cao (Cm) |  | 780,106 | 64×15 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 904,82 | 51×15 |
| labelControl39 | LabelControl | HA (mmHg) |  | 783,33 | 61×15 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 788,80 | 56×15 |
| labelControl42 | LabelControl | / |  | 887,32 | 4×15 |
| labelControl2 | LabelControl | Diễn biến bệnh: |  | 21,7 | 84×15 |
| labelControl8 | LabelControl | Lý do khám: |  | 40,52 | 65×15 |
| labelControl29 | LabelControl | C.Đ ban đầu: |  | 36,79 | 69×15 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch sử CLS && Thuốc |  |  | 1011×586 |
| tabPage_HIS_DV | XtraTabPage | Cận Lâm Sàng - THUỐC |  |  | 1005×556 |
| colSugg_Edit | GridColumn | Upd |  |  |  |
| colSugg_PrintKQ | GridColumn | In KQ |  |  |  |
| labelControl11 | LabelControl | Diễn biến: |  | 4,7 | 54×15 |
| labelControl16 | LabelControl | Toa ngày:  |  | 634,255 | 57×15 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 928,251 | 73×26 |
| labelControl24 | LabelControl | ICD 10: |  | 19,31 | 39×15 |
| labelControl28 | LabelControl | In CĐ ngày: |  | 7,255 | 64×15 |
| butPrint_DV | SimpleButton | In CĐ |  | 223,251 | 71×26 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 1005×556 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 1005×556 |
| labelControl19 | LabelControl | Ngày in: |  | 6,7 | 45×15 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 904,3 | 97×26 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 1042×25 |
| tool_ChiDinhDV | ToolStripButton | F7 - C.Định |  |  | 98×22 |
| tool_ToaThuoc_DungTaiCho | ToolStripButton | F6 - Đ.Thuốc - VTYT tại PK |  |  | 203×22 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 101×22 |
| tool_ToaThuocMuaNgoai | ToolStripButton | F8 - Đơn mua ngoài |  |  | 146×22 |
| tool_XuatThuocTuTruc | ToolStripButton | Thuốc Tủ Trực |  |  | 117×22 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 83×22 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Ghi - Biên bản hội chẩn |  |  | 335×22 |
| toolHelp_BBTuVong | ToolStripMenuItem | Ghi - Biên bản tử vong |  |  | 335×22 |
| toolHelp_SinhHieu | ToolStripMenuItem | Ghi nhận - Theo dõi sinh hiệu |  |  | 335×22 |
| toolHelp_DiUng | ToolStripMenuItem | Ghi nhận - Dị ứng thuốc, ... |  |  | 335×22 |
| toolHelp_ToDieuTri | ToolStripMenuItem | Lập - Phiếu theo dõi điều trị |  |  | 335×22 |
| toolHelp_PhieuChamSoc | ToolStripMenuItem | Lập - Phiếu chăm sóc |  |  | 335×22 |
| toolHelp_LapPhieuTruyenDich | ToolStripMenuItem | Lập phiếu theo dõi truyền dịch |  |  | 335×22 |
| toolHelp_In_PhieuTheoDoiDieuTri | ToolStripMenuItem | In - Phiếu theo dõi điều trị |  |  | 335×22 |
| toolHelp_In_PhieuChamSoc | ToolStripMenuItem | In - Phiếu chăm sóc |  |  | 335×22 |
| toolHelp_In_PhieuCongKhaiDVKT | ToolStripMenuItem | In - Phiếu công khai sử dụng DVKT |  |  | 335×22 |
| toolHelp_In_PhieuCongKhaiThuoc | ToolStripMenuItem | In - Phiếu công khai sử dụng thuốc |  |  | 335×22 |
| toolHelp_In_PhieuCongKhaiThuoc_DVKT | ToolStripMenuItem | In - Phiếu công khai DVKT và Thuốc |  |  | 335×22 |
| toolHelp_In_PhieuTheoDoiChucNangSong | ToolStripMenuItem | In - Phiếu theo dõi chức năng sống |  |  | 335×22 |
| toolHelp_In_PhieuTheoDoiTruyenDich | ToolStripMenuItem | In - Phiếu theo dõi truyền dịch |  |  | 335×22 |
| toolHelp_In_PhieuKB | ToolStripMenuItem | In - Phiếu khám bệnh |  |  | 335×22 |
| toolHelp_In_PhieuKB_VaoVien_Chung | ToolStripMenuItem | In - Phiếu khám bệnh vào viện |  |  | 335×22 |
| toolHelp_In_HSNgoaiTru | ToolStripMenuItem | In - Hồ sơ ngoại trú |  |  | 335×22 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 335×22 |
| toolHelp_ChiPhiDieuTri | ToolStripMenuItem | BK - Chi phí KCB |  |  | 335×22 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 335×22 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 335×22 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 335×22 |
| toolHelp_In_GiayCamDoan | ToolStripMenuItem | In - Giấy cam đoan |  |  | 335×22 |
| toolHelp_GhiTT_TNTT | ToolStripMenuItem | Ghi TT tai nạn thương tích |  |  | 335×22 |
| toolHelp_GhiSoKhamThai | ToolStripMenuItem | Ghi TT sổ khám thai |  |  | 335×22 |
| toolHelp_GhiSoPhaThai | ToolStripMenuItem | Ghi TT sổ phá thai |  |  | 335×22 |
| toolHelp_GhiSoDe | ToolStripMenuItem | Ghi TT sổ đẻ |  |  | 335×22 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 335×22 |
| toolHelp_LapPhieuLuongGia | ToolStripMenuItem | PHCN - Lập Phiếu lượng giá hoạt động CN |  |  | 335×22 |
| toolHelp_In_PhieuKB_CDPHCN | ToolStripMenuItem | In - Phiếu Khám và CĐ PHCN |  |  | 335×22 |
| toolHelp_In_PhieuXacNhan_TH_CDPHCN | ToolStripMenuItem | In - Phiếu xác nhận thực hiện PHCN |  |  | 335×22 |
| tool_SuaHSBA | ToolStripButton | Mở HSBA |  |  | 93×22 |
| lbSTT | LabelControl | 00 |  | 1390,30 | 16×19 |
| labelControl31 | LabelControl | STT: |  | 1355,30 | 30×19 |
| lbTileBHYT | LabelControl | ... |  | 296,30 | 9×15 |
| labelControl54 | LabelControl | Họ tên: |  | 53,6 | 39×15 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 509,30 | 42×15 |
| lbDoiTuong | LabelControl | .............. |  | 237,30 | 42×15 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 351,6 | 46×15 |
| labelControl53 | LabelControl | Giới: |  | 484,6 | 24×15 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 566,6 | 54×15 |
| labelControl52 | LabelControl | D.Tộc: |  | 767,30 | 36×15 |
| labelControl13 | LabelControl | Q.Tịch: |  | 53,30 | 39×15 |
| labelControl51 | LabelControl | Đ/c: |  | 780,6 | 22×15 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,30 | 57×15 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 442,30 | 55×16 |
| labelControl30 | LabelControl | Ng_KB: |  | 1174,30 | 40×15 |
| labelControl50 | LabelControl | Ng_TH: |  | 981,30 | 40×15 |
| labelControl27 | LabelControl | Ngày_TN: |  | 1162,6 | 52×15 |
| lbThangTuoi | LabelControl | ...... |  | 384,30 | 18×15 |