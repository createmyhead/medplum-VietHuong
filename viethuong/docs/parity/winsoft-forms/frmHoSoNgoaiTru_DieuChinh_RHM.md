# `frmHoSoNgoaiTru_DieuChinh_RHM` — HỒ SƠ NGOẠI TRÚ RHM

- **Tiêu đề gốc trong mã:** HỒ SƠ NGOẠI TRÚ RHM
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_DieuChinh_RHM.cs` (loại `RibbonForm`)
- **Kích thước form:** 1346×811
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalPattern_View_Allow_TypeHSBA`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_Medical_Upd_EmployeeCodeDoctor_KL`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `p_suggested_view_for_patientReceiveid`, `pro_GetDrugMedicalrecord_ForTable_BV01`, `pro_GetServicePatient`, `pro_Ins_MedicalRecord`, `pro_Ins_SurviveSign`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colICD10_KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colview_bskb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colview_bskb_EmployeeName | Bác sỹ | `EmployeeName` |
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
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
| btnCloseHS | SimpleButton | Mở HS |  | 1249,5 | 88×23 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1249,5 | 88×23 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 511,2 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 511,2 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 511,2 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 296,28 | 9×15 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1249,5 | 88×23 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| lbBMI | LabelControl | (  |  | 389,262 | 25×16 |
| lbBMI | LabelControl | (  |  | 389,262 | 25×16 |
| lbBMI | LabelControl | (  |  | 389,262 | 25×16 |
| lbBMI | LabelControl | (  |  | 389,262 | 25×16 |
| lbBMI | LabelControl | (  |  | 389,262 | 25×16 |
| lbBMI | LabelControl | (  |  | 389,262 | 25×16 |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 1249,5 | 88×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 1157,5 | 91×23 |
| butCancel | SimpleButton | Hủy HS |  | 1085,5 | 71×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 406,5 | 82×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 489,5 | 97×23 |
| butSave | SimpleButton | F3 - Lưu |  | 587,5 | 89×23 |
| labelControl7 | LabelControl | 5. Tóm tắt kết quả CLS: |  | 10,236 | 137×16 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 12,153 | 70×16 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,106 | 1346×674 |
| labelControl27 | LabelControl | 2.2 Sơ đồ răng: |  | 3,5 | 90×16 |
| labelControl58 | LabelControl | 1 |  | 16,26 | 8×16 |
| labelControl63 | LabelControl | 5 |  | 70,143 | 8×16 |
| labelControl60 | LabelControl | 3 |  | 404,126 | 8×16 |
| labelControl64 | LabelControl | 7 |  | 347,186 | 8×16 |
| labelControl61 | LabelControl | 4 |  | 16,126 | 8×16 |
| labelControl74 | LabelControl | 8 |  | 70,186 | 8×16 |
| labelControl59 | LabelControl | 2 |  | 404,27 | 8×16 |
| labelControl75 | LabelControl | 6 |  | 356,143 | 8×16 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN : |  | 3,3 | 130×16 |
| labelControl33 | LabelControl | + Bản thân: |  | 9,90 | 67×16 |
| labelControl34 | LabelControl | + Gia đình: |  | 9,110 | 63×16 |
| labelControl2 | LabelControl | III. HỎI BỆNH: |  | 3,26 | 87×16 |
| labelControl32 | LabelControl | 2. Tiền sử bệnh: |  | 6,69 | 95×16 |
| labelControl8 | LabelControl | 1. Q.Tr bệnh lý: |  | 6,44 | 91×16 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH: |  | 3,137 | 101×16 |
| labelControl4 | LabelControl | 1. Toàn thân: |  | 6,156 | 78×16 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 299,219 | 68×16 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 295,241 | 72×16 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 310,158 | 57×16 |
| labelControl39 | LabelControl | HA (mmHg) |  | 300,177 | 67×16 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 304,199 | 63×16 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 308,138 | 59×16 |
| labelControl5 | LabelControl | 2. Bệnh chuyên khoa: |  | 6,260 | 123×16 |
| labelControl42 | LabelControl | / |  | 403,176 | 5×16 |
| labelControl43 | LabelControl | BMI |  | 346,262 | 22×16 |
| lbBMI | LabelControl | 00.0 |  | 389,262 | 25×16 |
| labelControl26 | LabelControl | 2.1 Hình vẽ tổn thương khi vào viện: |  | 6,282 | 206×16 |
| tabPage_KhamBenh | XtraTabPage | THÔNG TIN ĐIỀU TRỊ |  |  | 865×643 |
| labelControl21 | LabelControl | BS KB: |  | 12,618 | 38×15 |
| but_toolHelp_In_InCD | SimpleButton | In - Chỉ định |  | 3,393 | 235×22 |
| but_toolHelp_In_ChuyenVien | SimpleButton | In - Giấy C. Tuyến |  | 3,301 | 235×22 |
| but_toolHelp_In_HSBA | SimpleButton | In - HSBA |  | 3,370 | 235×22 |
| but_toolHelp_In_PhieuKB | SimpleButton | In - Phiếu KB |  | 3,347 | 235×22 |
| but_toolHelp_In_BKChiPhi_KCB | SimpleButton | BK - Chi phí KCB |  | 3,324 | 235×22 |
| but_toolHelp_In_GiayCamDoan | SimpleButton | In - Giấy cam đoan |  | 3,278 | 235×22 |
| but_toolHelp_In_PhieuTheoDoiTruyenDich | SimpleButton | In - Phiếu theo dõi truyền dịch |  | 3,255 | 235×22 |
| but_toolHelp_In_PhieuTheoDoiChucNangSong | SimpleButton | In - Phiếu theo dõi chức năng sống |  | 3,232 | 235×22 |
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
| labelControl19 | LabelControl | - ICD10: |  | 93,103 | 48×16 |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 4,423 | 143×17 |
| labelControl45 | LabelControl | + ICD10: |  | 14,127 | 51×16 |
| labelControl62 | LabelControl | 4. CĐ ra viện: |  | 10,107 | 80×16 |
| labelControl47 | LabelControl | - Xử trí: |  | 322,103 | 46×16 |
| labelControl107 | LabelControl | BS ĐT: |  | 27,195 | 38×15 |
| labelControl44 | LabelControl | 4. Phương pháp điều trị: |  | 5,4 | 139×16 |
| labelControl68 | LabelControl | KQ Điều trị: |  | 203,63 | 63×14 |
| labelControl69 | LabelControl | 5. TT Ra viện: |  | 5,63 | 78×14 |
| labelControl67 | LabelControl |  :  |  | 161,147 | 13×16 |
| labelControl9 | LabelControl | - Lời dặn: |  | 10,171 | 55×16 |
| labelControl66 | LabelControl | - Ngày ra: |  | 7,147 | 58×16 |
| labelControl17 | LabelControl | 6. Hướng điều trị và các chế độ tiếp theo: |  | 5,87 | 237×16 |
| labelControl29 | LabelControl | 3. C.Đ ban đầu: |  | 10,80 | 91×16 |
| labelControl28 | LabelControl | 2.3 Tóm tắt HSBA (khám lâm sàng): |  | 10,5 | 208×16 |
| labelControl25 | LabelControl | 2. Tóm tắt kết quả cận lâm sàng có giá trị chẩn đoán: |  | 10,518 | 308×16 |
| labelControl76 | LabelControl | 6. Xử trí của tuyến dưới: |  | 10,310 | 140×16 |
| labelControl77 | LabelControl | 7. Kế hoạch điều trị: |  | 10,365 | 116×16 |
| labelControl24 | LabelControl | 1. Quá trình bệnh lí và diễn biến lâm sàng: |  | 10,446 | 244×16 |
| tabPage_CLS_THUOC | XtraTabPage | Lịch Sử CLS && Thuốc |  |  | 865×643 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 859×615 |
| btnPhieuXacNhanPhuThu | SimpleButton | Ph Xác nhận Ph.Thu |  | 640,4 | 145×23 |
| labelControl23 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 784,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 859×615 |
| labelControl50 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 783,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 859×615 |
| labelControl56 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 778,4 | 79×23 |
| tool_menuOption | ToolStrip | Tiện ích |  | 0,0 | 252×27 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 81×24 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Ghi - Biên bản hội chẩn |  |  | 267×26 |
| toolHelp_BBTuVong | ToolStripMenuItem | Ghi - Biên bản tử vong |  |  | 267×26 |
| toolHelp_DiUng | ToolStripMenuItem | Ghi nhận - Dị ứng thuốc, ... |  |  | 267×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 267×26 |
| toolHelp_ChiPhiDieuTri_NoiTru | ToolStripMenuItem | BK - Chi phí điều trị nội trú |  |  | 267×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 267×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 267×26 |
| toolHelp_PhieuHen | ToolStripMenuItem | Phiếu hẹn |  |  | 267×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 267×26 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 267×26 |
| toolHelp_In_PhieuKB_VaoVien_Chung | ToolStripMenuItem | In - Phiếu khám bệnh vào viện |  |  | 267×26 |
| btnGetInforBV01 | SimpleButton | Lấy TT BV01 |  | 677,5 | 105×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 783,5 | 100×23 |
| Properties |  | 2. Tự đến |  |  |  |
| Properties |  | 1. Y tế |  |  |  |
| btnRHM_SauRang | BarButtonItem | Sâu răng |  |  |  |
| btnRHM_MatRang | BarButtonItem | Mất răng |  |  |  |
| btnRHM_ChanRang | BarButtonItem | Chân răng |  |  |  |
| btnRHM_Nho | BarButtonItem | Răng đ/n nhỗ |  |  |  |
| btnRHM_MacDinh | BarButtonItem | Mặc định |  |  |  |
| labelControl37 | LabelControl | - Họ tên, đ/c người thân: |  | 7,53 | 140×14 |
| labelControl10 | LabelControl | Số ĐT: |  | 350,53 | 38×14 |
| labelControl18 | LabelControl | CĐ nơi giới thiệu:  |  | 532,53 | 97×14 |
| labelControl11 | LabelControl | Ng.KB: |  | 1080,29 | 39×15 |
| labelControl31 | LabelControl | STT: |  | 1258,30 | 30×19 |
| lbSTT | LabelControl | 00 |  | 1293,30 | 16×19 |
| labelControl54 | LabelControl | Họ tên: |  | 53,4 | 39×15 |
| labelControl22 | LabelControl | Ng_TH: |  | 894,30 | 43×15 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 509,28 | 42×15 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 442,27 | 55×16 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 351,4 | 46×15 |
| labelControl53 | LabelControl | Giới: |  | 484,4 | 24×15 |
| lbTileBHYT | LabelControl | ... |  | 296,28 | 9×15 |
| lbThangTuoi | LabelControl | ...... |  | 384,28 | 18×15 |
| lbDoiTuong | LabelControl | .............. |  | 237,28 | 42×15 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,28 | 57×15 |
| labelControl51 | LabelControl | Đ/c: |  | 780,4 | 22×15 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 566,4 | 54×15 |
| labelControl52 | LabelControl | D.Tộc: |  | 1080,3 | 36×15 |
| labelControl13 | LabelControl | Q.Tịch: |  | 53,28 | 39×15 |