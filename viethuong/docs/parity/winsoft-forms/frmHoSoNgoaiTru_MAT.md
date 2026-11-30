# `frmHoSoNgoaiTru_MAT` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_MAT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1375×700
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmHoSoNgoaiTru_KSK_CTy`](frmHoSoNgoaiTru_KSK_CTy.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_KeToaThuoc`](frmKB_KeToaThuoc.md), [`frmKB_KeToaThuoc_TrucTiep`](frmKB_KeToaThuoc_TrucTiep.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_Ngay_YL_TH_KQ`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_CheckPatient_ThanhToanDot`, `pro_GetDrugMedicalrecord_ForTable_BV01`, `pro_GetServicePatient`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalRecord`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_PatientWaiting`, `pro_PatientWaitingDetail`, `pro_PatientWaiting_CapGiayNghiBHXH_ForReceiveID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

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
| col_Previous_EmployeeNameDoctor | Bác sĩ | `EmployeeNameDoctor` |
| col_Previous_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_Previous_PatientType | PatientType | `PatientType` |
| col_Previous_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_Previous_EmployeeNameDoing | User Thực hiện | `EmployeeNameDoing` |
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10_KT_DiagnosisCode | Mã | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_PostingDate | Ngày  | `PostingDate` |
| col_ServiceName | P.P Phẫu thuật | `ServiceName` |
| col_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| col_RowID | RowID | `RowID` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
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
| lbSTT | LabelControl | 00 |  | 1334,30 | 16×19 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 460,4 | 49×20 |
| txtBN_GioiTinh | TextEdit | Nam |  | 460,4 | 49×20 |
| txtBN_GioiTinh | TextEdit | Khác |  | 460,4 | 49×20 |
| lbBMI | LabelControl | (  |  | 309,197 | 24×15 |
| lbBMI | LabelControl | (  |  | 309,197 | 24×15 |
| lbBMI | LabelControl | (  |  | 309,197 | 24×15 |
| lbBMI | LabelControl | (  |  | 309,197 | 24×15 |
| lbBMI | LabelControl | (  |  | 309,197 | 24×15 |
| lbBMI | LabelControl | (  |  | 309,197 | 24×15 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | Đóng HS |  | 928,4 | 76×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 846,4 | 81×23 |
| butCancel | SimpleButton | Hủy |  | 378,4 | 62×23 |
| butContinues | SimpleButton | STT Kế tiếp |  | 6,4 | 97×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 292,4 | 86×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 192,4 | 100×23 |
| butSave | SimpleButton | F3 - Lưu |  | 109,4 | 83×23 |
| grWaitingList | GroupControl | Danh sách chờ |  | 0,0 | 361×334 |
| rdCompleted | RadioButton | Đã Khám |  | 113,7 | 78×20 |
| labelControl21 | LabelControl | ~ |  | 154,31 | 8×13 |
| labelControl12 | LabelControl | Ngày: |  | 7,31 | 29×13 |
| rdWaiting | RadioButton | Chờ khám |  | 8,7 | 83×20 |
| rdClose | RadioButton | K.Thúc |  | 218,7 | 65×20 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,73 | 1375×627 |
| grPreviousList | GroupControl | Lịch sử khám bệnh |  | 1,337 | 361×290 |
| tabPage_PhieuKham | XtraTabPage | Phiếu Khám |  |  | 977×565 |
| labelControl11 | LabelControl | Ch. Cao (cm) |  | 351,304 | 73×15 |
| lbBMI | LabelControl | 00.0 |  | 309,197 | 24×15 |
| page01_KetHS_MAT | XtraTabPage | Tổng Kết HSBA |  |  | 447×536 |
| labelControl9 | LabelControl | - Tóm tắt kết quả CLS nơi chuyển đến: |  | 3,99 | 216×14 |
| labelControl43 | LabelControl | - Đã xử lí (thuốc, chăm sóc): |  | 3,151 | 157×14 |
| labelControl47 | LabelControl | - Xử trí: |  | 52,77 | 43×16 |
| labelControl97 | LabelControl | MT |  | 304,6 | 17×14 |
| labelControl95 | LabelControl | MP |  | 190,5 | 17×14 |
| labelControl93 | LabelControl | Võng mạc |  | 126,30 | 59×16 |
| labelControl73 | LabelControl | Phần sau nhãn cầu && đáy mắt |  | 9,7 | 176×16 |
| labelControl29 | LabelControl | 3. C.Đ ban đầu: |  | 4,52 | 91×16 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 3,394 | 71×16 |
| labelControl45 | LabelControl | + ICD10: |  | 3,374 | 51×16 |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 3,219 | 143×17 |
| labelControl24 | LabelControl | 1. Diễn biến lâm sàng và XN, có giá trị chẩn đoán: |  | 3,240 | 288×16 |
| labelControl44 | LabelControl | 3. Phương pháp điều trị: |  | 2,476 | 142×16 |
| labelControl16 | LabelControl | 2. Chẩn đoán ra viện: |  | 0,350 | 122×16 |
| page02_KetHS_MAT | XtraTabPage | Thông Tin Ra Viện |  |  | 447×536 |
| labelControl19 | LabelControl | -  Có kính |  | 102,27 | 52×15 |
| labelControl48 | LabelControl | -  Không kính |  | 102,6 | 72×15 |
| labelControl56 | LabelControl | MT |  | 272,48 | 19×16 |
| labelControl69 | LabelControl | MT |  | 272,27 | 19×16 |
| labelControl94 | LabelControl | MT |  | 272,6 | 19×16 |
| labelControl25 | LabelControl | MP |  | 179,48 | 20×16 |
| labelControl96 | LabelControl | MP |  | 179,27 | 20×16 |
| labelControl98 | LabelControl | MP |  | 179,6 | 20×16 |
| labelControl23 | LabelControl | - Nhãn áp ra viện |  | 3,48 | 93×15 |
| labelControl99 | LabelControl | - Thị lực ra viện |  | 3,6 | 83×15 |
| gridColumn1 | GridColumn | B.S Phẫu thuật |  |  |  |
| Properties |  | Thủ thuật |  |  |  |
| labelControl68 | LabelControl | 5. Tình trạng người bệnh ra viện: |  | 3,179 | 177×15 |
| labelControl17 | LabelControl | 6. Hướng điều trị và các chế độ tiếp theo: |  | 3,331 | 222×15 |
| labelControl66 | LabelControl | - Ngày ra : |  | 9,488 | 55×15 |
| labelControl67 | LabelControl |  :  |  | 166,487 | 9×15 |
| Properties |  | Phẫu thuật |  |  |  |
| labelControl62 | LabelControl | 4. Điều trị ngoại trú: |  | 3,6 | 106×15 |
| labelControl74 | LabelControl | Lệ đạo |  | 47,19 | 39×16 |
| labelControl35 | LabelControl | Ph.Trước nh.Cầu |  | 238,166 | 101×16 |
| labelControl89 | LabelControl | Đáy mắt |  | 290,145 | 49×16 |
| labelControl88 | LabelControl | Hố mắt |  | 297,124 | 42×16 |
| labelControl87 | LabelControl | T.Hình nhãn cầu |  | 246,103 | 93×16 |
| labelControl85 | LabelControl | Soi ánh đồng tử |  | 246,82 | 93×16 |
| labelControl81 | LabelControl | Mồng mắt |  | 28,166 | 58×16 |
| labelControl84 | LabelControl | Thủy tinh dịch |  | 258,61 | 81×16 |
| labelControl83 | LabelControl | Thủy tinh thể |  | 264,40 | 75×16 |
| labelControl82 | LabelControl | Đồng tử  phản xạ |  | 238,19 | 101×16 |
| labelControl80 | LabelControl | Tiền phòng |  | 23,145 | 63×16 |
| labelControl75 | LabelControl | Mi mắt |  | 46,40 | 40×16 |
| labelControl76 | LabelControl | Kết mạc |  | 37,61 | 49×16 |
| labelControl77 | LabelControl | T.Hình mắt hột |  | 2,82 | 84×16 |
| labelControl78 | LabelControl | Giác mạc |  | 30,103 | 56×16 |
| labelControl79 | LabelControl | Củng mạc |  | 27,124 | 59×16 |
| labelControl86 | LabelControl | MP |  | 116,1 | 17×14 |
| labelControl90 | LabelControl | MT |  | 191,1 | 17×14 |
| labelControl91 | LabelControl | MP |  | 379,1 | 17×14 |
| labelControl92 | LabelControl | MT |  | 450,1 | 17×14 |
| labelControl28 | LabelControl | -  Có kính |  | 54,24 | 52×15 |
| labelControl64 | LabelControl | - Thị Tr: |  | 289,24 | 41×15 |
| labelControl55 | LabelControl | - Nh.Áp: |  | 289,3 | 43×15 |
| labelControl26 | LabelControl | -  Kh. kính |  | 54,3 | 54×15 |
| labelControl27 | LabelControl | vào viện |  | 3,24 | 44×15 |
| labelControl63 | LabelControl | MT |  | 429,24 | 16×15 |
| labelControl58 | LabelControl | MT |  | 203,24 | 16×15 |
| labelControl60 | LabelControl | MT |  | 429,3 | 16×15 |
| labelControl49 | LabelControl | MT |  | 203,3 | 16×15 |
| labelControl61 | LabelControl | MP |  | 341,24 | 17×15 |
| labelControl57 | LabelControl | MP |  | 118,24 | 17×15 |
| labelControl59 | LabelControl | MP |  | 341,3 | 17×15 |
| labelControl30 | LabelControl | MP |  | 118,3 | 17×15 |
| labelControl7 | LabelControl | - Thị lực |  | 3,3 | 44×15 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN: |  | 3,2 | 120×14 |
| labelControl71 | LabelControl | - Nguyên nhân (nếu có): |  | 8,62 | 131×15 |
| labelControl70 | LabelControl | - Thời gian xuất hiện bệnh: |  | 8,40 | 145×15 |
| labelControl8 | LabelControl | - Quá trình bệnh lý: |  | 8,84 | 102×15 |
| labelControl72 | LabelControl | + Toàn thân |  | 61,170 | 65×15 |
| labelControl32 | LabelControl | + Toàn thân |  | 62,127 | 65×15 |
| labelControl33 | LabelControl | - Bản thân: + Tai mắt |  | 7,106 | 112×15 |
| labelControl34 | LabelControl | - Gia đình: + Mắt |  | 8,147 | 88×15 |
| labelControl42 | LabelControl | / |  | 471,242 | 4×16 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH : |  | 3,188 | 102×14 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 371,199 | 53×15 |
| labelControl39 | LabelControl | HA (mmHg) |  | 359,242 | 65×15 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 369,221 | 55×15 |
| labelControl4 | LabelControl | 1. Toàn thân : |  | 6,204 | 74×15 |
| labelControl36 | LabelControl | C.Nặng (Kg) |  | 356,283 | 68×15 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 366,263 | 58×15 |
| labelControl5 | LabelControl | 2. Chuyên khoa : |  | 6,311 | 91×15 |
| labelControl2 | LabelControl | III. BỆNH SỬ - TIỀN SỬ |  | 3,21 | 137×14 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch Sử CLS && Thuốc |  |  | 977×565 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 971×537 |
| btnPhieuXacNhanPhuThu | SimpleButton | Ph Xác nhận Ph.Thu |  | 750,4 | 145×23 |
| labelControl50 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 895,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 971×537 |
| labelControl100 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 895,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 971×537 |
| labelControl101 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 888,4 | 79×23 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 1008×27 |
| tool_ChiDinhDV | ToolStripButton | F7 - C.Định |  |  | 90×24 |
| tool_ToaThuoc | ToolStripButton | F5 - Đ.Thuốc về |  |  | 113×24 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 97×24 |
| tool_ToaThuoc_DungTaiCho | ToolStripButton | Đ.Thuốc tại PK |  |  | 108×24 |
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
| toolHelp_In_PhieuKB | ToolStripMenuItem | In - Phiếu khám bệnh |  |  | 267×26 |
| toolHelp_In_HSNgoaiTru | ToolStripMenuItem | In - Hồ sơ ngoại trú |  |  | 267×26 |
| toolHelp_In_GiayCamDoan | ToolStripMenuItem | In - Giấy cam đoan |  |  | 267×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 267×26 |
| toolHelp_ChiPhiDieuTri | ToolStripMenuItem | BK - Chi phí KCB |  |  | 267×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 267×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 267×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 267×26 |
| tool_HoSoBA | ToolStripButton | HSBA |  |  | 61×24 |
| butCapGiayNghi | SimpleButton | C. Giấy nghỉ |  | 745,4 | 100×23 |
| butChuyenPhong | SimpleButton | Chuyển phòng |  | 545,4 | 113×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BHXH |  | 440,4 | 105×23 |
| labelControl103 | LabelControl | Ngày_TN: |  | 1087,4 | 52×15 |
| Properties |  | 2. Tự đến |  |  |  |
| labelControl37 | LabelControl | - Họ tên, đ/c người thân: |  | 3,50 | 140×14 |
| Properties |  | 1. Y tế |  |  |  |
| labelControl10 | LabelControl | Số ĐT: |  | 349,50 | 38×14 |
| labelControl18 | LabelControl | CĐ nơi giới thiệu:  |  | 536,50 | 97×14 |
| labelControl31 | LabelControl | STT: |  | 1295,30 | 30×19 |
| labelControl13 | LabelControl | Ng.KB: |  | 1101,27 | 38×16 |
| labelControl54 | LabelControl | Họ tên: |  | 53,7 | 42×16 |
| lbSTT | LabelControl | 00 |  | 1334,30 | 16×19 |
| labelControl14 | LabelControl | Ng_TH: |  | 913,27 | 43×16 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 388,27 | 56×16 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 328,26 | 58×16 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 304,7 | 49×16 |
| labelControl53 | LabelControl | Giới: |  | 431,7 | 26×16 |
| lbTileBHYT | LabelControl | ... |  | 294,26 | 12×16 |
| lbDoiTuong | LabelControl | .............. |  | 237,26 | 56×16 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,26 | 61×16 |
| labelControl51 | LabelControl | Đ/c: |  | 731,7 | 25×16 |
| labelControl22 | LabelControl | N.Nghiệp: |  | 513,7 | 56×16 |
| labelControl52 | LabelControl | Dân tộc: |  | 911,6 | 48×16 |
| labelControl102 | LabelControl | Q.Tịch: |  | 55,26 | 42×16 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 267×26 |