# `frmHoSoNgoaiTru_DieuChinh_KB` — BỆNH ÁN NGOẠI TRÚ CHUNG

- **Tiêu đề gốc trong mã:** BỆNH ÁN NGOẠI TRÚ CHUNG
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_DieuChinh_KB.cs` (loại `RibbonForm`)
- **Kích thước form:** 1349×779
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_PhieuLuongGia_PHCN`](frmKB_PhieuLuongGia_PHCN.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalPattern_View_Allow_TypeHSBA`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_Medical_Upd_EmployeeCodeDoctor_KL`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_PPDT_DSDVKT_CD_Truoc_GroupDate`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_GetDrugMedicalrecord_ForTable_BV01`, `pro_GetServicePatient`, `pro_Ins_MedicalRecord`, `pro_Ins_SurviveSign`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colview_bskb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colview_bskb_EmployeeName | Bác sỹ | `EmployeeName` |
| col_BSKL_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_BSKL_EmployeeName | Bác sỹ | `EmployeeName` |
| colLoaiHS_RowID | RowID | `RowID` |
| colLoaiHS_Title | Hồ sơ | `Title` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisNameFull` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10_KT_DiagnosisCode | Mã | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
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
| btnCloseHS | SimpleButton | Mở HS |  | 1247,4 | 76×23 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1247,4 | 76×23 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 452,5 | 49×18 |
| txtBN_GioiTinh | TextEdit | Nam |  | 452,5 | 49×18 |
| txtBN_GioiTinh | TextEdit | Khác |  | 452,5 | 49×18 |
| lbBMI | LabelControl | (  |  | 481,160 | 22×13 |
| lbBMI | LabelControl | (  |  | 481,160 | 22×13 |
| lbBMI | LabelControl | (  |  | 481,160 | 22×13 |
| lbBMI | LabelControl | (  |  | 481,160 | 22×13 |
| lbBMI | LabelControl | (  |  | 481,160 | 22×13 |
| lbBMI | LabelControl | (  |  | 481,160 | 22×13 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1247,4 | 76×23 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl_Main | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1349×644 |
| labelControl24 | LabelControl | * Giấy chứng nhận khuyết tật |  | 3,3 | 165×14 |
| Properties |  | Có |  |  |  |
| Properties |  | Không có |  |  |  |
| labelControl26 | LabelControl | Dạng: |  | 121,25 | 32×14 |
| labelControl27 | LabelControl | mức độ: |  | 304,25 | 46×14 |
| labelControl32 | LabelControl | - Tiền sử bệnh: |  | 8,68 | 89×16 |
| labelControl33 | LabelControl | + Bản thân: |  | 15,90 | 67×16 |
| labelControl34 | LabelControl | + Gia đình: |  | 15,131 | 63×16 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN: |  | 4,7 | 120×14 |
| labelControl2 | LabelControl | III. HỎI BỆNH: |  | 4,25 | 86×14 |
| labelControl9 | LabelControl | - ICD10: |  | 46,529 | 41×13 |
| labelControl8 | LabelControl | - Q.Trình bệnh lý: |  | 8,45 | 97×14 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH: |  | 4,229 | 98×14 |
| labelControl4 | LabelControl | - Toàn thân: |  | 8,247 | 69×14 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 395,35 | 56×14 |
| lbBMI | LabelControl | 00.0 |  | 481,160 | 22×13 |
| labelControl43 | LabelControl | BMI |  | 433,159 | 18×13 |
| labelControl47 | LabelControl | - Xử trí: |  | 293,528 | 42×14 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 385,119 | 66×14 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 391,140 | 60×13 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 395,56 | 56×14 |
| labelControl39 | LabelControl | HA (mmHg) |  | 397,77 | 54×13 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 389,97 | 62×14 |
| labelControl42 | LabelControl | / |  | 491,77 | 4×13 |
| labelControl5 | LabelControl | - Các bộ phận: |  | 8,332 | 80×14 |
| labelControl29 | LabelControl | - C.Đ ban đầu: |  | 8,505 | 79×14 |
| labelControl7 | LabelControl | - Tóm tắt kết quả CLS: |  | 8,432 | 127×14 |
| labelControl48 | LabelControl | - Đã xử lí (thuốc, chăm sóc): |  | 8,550 | 157×14 |
| tabPage_PhieuKham | XtraTabPage | Phiếu khám |  |  | 778×638 |
| labelControl12 | LabelControl | - Quá trình bệnh lí và diễn biến lâm sàng: |  | 7,22 | 224×14 |
| but_toolHelp_In_PhieuKB_VaoVien | SimpleButton | In - Phiếu KB vào viện |  | 3,370 | 235×22 |
| labelControl21 | LabelControl | BS KB: |  | 14,566 | 38×15 |
| labelControl11 | LabelControl | HS mẫu: |  | 4,614 | 48×16 |
| labelControl56 | LabelControl | BS ĐT: |  | 14,591 | 38×15 |
| but_toolHelp_In_InCD | SimpleButton | In - Chỉ định |  | 3,416 | 235×22 |
| but_toolHelp_InPhieu_VLTL_PHCN | SimpleButton | In - Chỉ Định Trước VLTL - YHCT |  | 3,439 | 235×22 |
| but_ChuyenVien | SimpleButton | In - Giấy C. Tuyến |  | 3,301 | 235×22 |
| but_toolHelp_In_BKChiPhi_KCB | SimpleButton | BK - Chi phí KCB |  | 3,324 | 235×22 |
| but_toolHelp_In_GiayCamDoan | SimpleButton | In - Giấy cam đoan |  | 3,278 | 235×22 |
| but_toolHelp_In_PhieuTheoDoiTruyenDich | SimpleButton | In - Phiếu theo dõi truyền dịch |  | 3,255 | 235×22 |
| but_toolHelp_In_PhieuKB | SimpleButton | In - Phiếu KB |  | 3,347 | 235×22 |
| but_toolHelp_In_PhieuTheoDoiChucNangSong | SimpleButton | In - Phiếu theo dõi chức năng sống |  | 3,232 | 235×22 |
| but_toolHelp_In_HSBA | SimpleButton | In - HSBA |  | 3,393 | 235×22 |
| but_toolHelp_In_PhieuCongKhaiPTTT | SimpleButton | In - Phiếu công khai PTTT |  | 3,209 | 235×22 |
| but_toolHelp_In_PhieuCongKhaiThuoc_DVKT | SimpleButton | In - Phiếu công khai DVKT và Thuốc |  | 3,186 | 235×22 |
| but_toolHelp_In_PhieuCongKhaiThuoc | SimpleButton | In - Phiếu công khai sử dụng thuốc |  | 3,163 | 235×22 |
| but_toolHelp_In_PhieuCongKhaiDVKT | SimpleButton | In - Phiếu công khai sử dụng DVKT |  | 3,140 | 235×22 |
| but_toolHelp_In_PhieuChamSoc | SimpleButton | In - Phiếu chăm sóc |  | 3,117 | 235×22 |
| but_toolHelp_In_PhieuTheoDoiDieuTri | SimpleButton | In - Phiếu theo dõi điều trị |  | 3,94 | 235×22 |
| but_toolHelp_LapPhieuTruyenDich | SimpleButton | Lập phiếu theo dõi truyền dịch |  | 3,71 | 235×22 |
| but_toolHelp_PhieuChamSoc | SimpleButton | Lập phiếu chăm sóc |  | 3,48 | 235×22 |
| but_toolHelp_ToDieuTri | SimpleButton | Lập phiếu theo dõi điều trị |  | 3,25 | 235×22 |
| but_toolHelp_SinhHieu | SimpleButton | Ghi - Theo dõi dõi chỉ số sinh tồn |  | 3,2 | 235×22 |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 3,4 | 143×17 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 12,293 | 60×13 |
| labelControl45 | LabelControl | + ICD10: |  | 12,271 | 45×13 |
| labelControl25 | LabelControl | - Tóm tắt kết quả CLS có giá trị chẩn đoán: |  | 7,100 | 239×14 |
| labelControl17 | LabelControl | - Hướng điều trị và các chế độ tiếp theo: |  | 7,540 | 226×14 |
| labelControl44 | LabelControl | - Phương pháp điều trị: |  | 7,441 | 128×14 |
| labelControl67 | LabelControl | giờ ra: |  | 147,615 | 34×14 |
| labelControl68 | LabelControl |  - KQ Điều trị: |  | 341,519 | 75×14 |
| labelControl69 | LabelControl | - TT Ra viện: |  | 7,519 | 71×14 |
| labelControl66 | LabelControl | - Ngày ra: |  | 7,616 | 49×13 |
| labelControl62 | LabelControl | - Chẩn đoán ra viện: |  | 7,248 | 110×14 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch sử CLS && Thuốc |  |  | 778×638 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 772×609 |
| labelControl28 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 698,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 772×609 |
| labelControl16 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 696,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 772×609 |
| labelControl19 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 688,4 | 79×23 |
| labelControl37 | LabelControl | - Họ tên, đ/c người thân: |  | 3,49 | 140×14 |
| Properties |  | 2. Tự đến |  |  |  |
| Properties |  | 1. Y tế |  |  |  |
| labelControl10 | LabelControl | Số ĐT: |  | 349,49 | 38×14 |
| labelControl18 | LabelControl | CĐ nơi giới thiệu:  |  | 536,49 | 97×14 |
| labelControl22 | LabelControl | Ng_TH: |  | 890,29 | 36×13 |
| lbTileBHYT | LabelControl | ... |  | 295,29 | 12×14 |
| labelControl54 | LabelControl | Họ tên: |  | 53,7 | 42×14 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 388,30 | 56×14 |
| lbDoiTuong | LabelControl | .............. |  | 237,29 | 56×14 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 304,7 | 41×13 |
| labelControl53 | LabelControl | Giới: |  | 425,7 | 23×14 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 504,7 | 54×14 |
| labelControl52 | LabelControl | D.Tộc: |  | 1084,7 | 37×14 |
| labelControl13 | LabelControl | Q.Tịch: |  | 55,29 | 40×14 |
| labelControl51 | LabelControl | Đ/c: |  | 718,7 | 21×13 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,29 | 59×14 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 328,29 | 56×14 |
| tool_menuOption | ToolStrip | Menu Tiện Ích |  | 0,0 | 260×27 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 81×24 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Ghi - Biên bản hội chẩn |  |  | 305×26 |
| toolHelp_BBTuVong | ToolStripMenuItem | Ghi - Biên bản tử vong |  |  | 305×26 |
| toolHelp_SinhHieu | ToolStripMenuItem | Ghi nhận - Theo dõi sinh hiệu |  |  | 305×26 |
| toolHelp_DiUng | ToolStripMenuItem | Ghi nhận - Dị ứng thuốc, ... |  |  | 305×26 |
| toolHelp_ToDieuTri | ToolStripMenuItem | Lập phiếu theo dõi điều trị |  |  | 305×26 |
| toolHelp_PhieuChamSoc | ToolStripMenuItem | Lập phiếu chăm sóc |  |  | 305×26 |
| toolHelp_LapPhieuTruyenDich | ToolStripMenuItem | Lập phiếu theo dõi truyền dịch |  |  | 305×26 |
| toolHelp_In_PhieuTheoDoiDieuTri | ToolStripMenuItem | In - Phiếu theo dõi điều trị |  |  | 305×26 |
| toolHelp_In_PhieuChamSoc | ToolStripMenuItem | In - Phiếu chăm sóc |  |  | 305×26 |
| toolHelp_In_PhieuCongKhaiDVKT | ToolStripMenuItem | In - Phiếu công khai sử dụng DVKT |  |  | 305×26 |
| toolHelp_In_PhieuCongKhaiThuoc | ToolStripMenuItem | In - Phiếu công khai sử dụng thuốc |  |  | 305×26 |
| toolHelp_In_PhieuCongKhaiThuoc_DVKT | ToolStripMenuItem | In - Phiếu công khai DVKT và Thuốc |  |  | 305×26 |
| toolHelp_In_PhieuTheoDoiChucNangSong | ToolStripMenuItem | In - Phiếu theo dõi chức năng sống |  |  | 305×26 |
| toolHelp_In_PhieuTheoDoiTruyenDich | ToolStripMenuItem | In - Phiếu theo dõi truyền dịch |  |  | 305×26 |
| toolHelp_In_PhieuKB | ToolStripMenuItem | In - Phiếu khám bệnh |  |  | 305×26 |
| toolHelp_In_HSNgoaiTru | ToolStripMenuItem | In - Hồ sơ ngoại trú |  |  | 305×26 |
| toolHelp_In_GiayCamDoan | ToolStripMenuItem | In - Giấy cam đoan |  |  | 305×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 305×26 |
| toolHelp_ChiPhiDieuTri | ToolStripMenuItem | BK - Chi phí KCB |  |  | 305×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 305×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 305×26 |
| toolHelp_In_PhieuKB_CDPHCN | ToolStripMenuItem | In - Phiếu Khám và CĐ PHCN |  |  | 305×26 |
| toolHelp_In_PhieuXacNhan_TH_CDPHCN | ToolStripMenuItem | In - Phiếu xác nhận thực hiện PHCN |  |  | 305×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 305×26 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 305×26 |
| toolHelp_LapPhieuLuongGia | ToolStripMenuItem | PHCN - Lập Phiếu lượng giá hoạt động CN |  |  | 305×26 |
| labelControl50 | LabelControl | Ng.KB: |  | 1088,30 | 33×13 |
| btnGetInforBV01 | SimpleButton | Lấy TT BV01 |  | 647,4 | 105×23 |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 1247,4 | 76×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 753,4 | 97×23 |
| butSave | SimpleButton | F3 - Lưu |  | 574,4 | 72×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 481,4 | 92×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 406,4 | 74×23 |
| butCancel | SimpleButton | Hủy HS |  | 1168,4 | 78×23 |