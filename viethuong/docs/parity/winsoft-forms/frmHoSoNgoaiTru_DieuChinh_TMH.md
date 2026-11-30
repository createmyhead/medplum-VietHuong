# `frmHoSoNgoaiTru_DieuChinh_TMH` — HỒ SƠ NGOẠI TRÚ TAI MŨI HỌNG

- **Tiêu đề gốc trong mã:** HỒ SƠ NGOẠI TRÚ TAI MŨI HỌNG
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_DieuChinh_TMH.cs` (loại `RibbonForm`)
- **Kích thước form:** 1346×799
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPattern_View_Allow_TypeHSBA`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_Medical_Upd_EmployeeCodeDoctor_KL`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_GetDrugMedicalrecord_ForTable_BV01`, `pro_GetServicePatient`, `pro_Ins_MedicalRecord`, `pro_Ins_SurviveSign`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colview_bskb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colview_bskb_EmployeeName | Bác sỹ | `EmployeeName` |
| col_BSKL_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_BSKL_EmployeeName | Bác sỹ | `EmployeeName` |
| colLoaiHS_RowID | RowID | `RowID` |
| colLoaiHS_Title | Hồ sơ | `Title` |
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
| txtTienSu_GiaDinh | TextEdit | Không ghi nhận bệnh lý |  | 86,210 | 416×20 |
| btnCloseHS | SimpleButton | Mở HS |  | 1239,5 | 76×23 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1239,5 | 76×23 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 452,3 | 49×18 |
| txtBN_GioiTinh | TextEdit | Nam |  | 452,3 | 49×18 |
| txtBN_GioiTinh | TextEdit | Khác |  | 452,3 | 49×18 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1239,5 | 76×23 |
| lbBMI | LabelControl | (  |  | 468,381 | 22×13 |
| lbBMI | LabelControl | (  |  | 468,381 | 22×13 |
| lbBMI | LabelControl | (  |  | 468,381 | 22×13 |
| lbBMI | LabelControl | (  |  | 468,381 | 22×13 |
| lbBMI | LabelControl | (  |  | 468,381 | 22×13 |
| lbBMI | LabelControl | (  |  | 468,381 | 22×13 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 1239,5 | 76×23 |
| btnChiDinhTruoc | SimpleButton | CĐ hẹn TK |  | 1154,5 | 84×23 |
| butCancel | SimpleButton | Hủy HS |  | 1077,5 | 76×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 456,5 | 74×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 531,5 | 94×23 |
| butSave | SimpleButton | F3 - Lưu |  | 626,5 | 72×23 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1346×669 |
| labelControl55 | LabelControl | N.Thở (l/p) |  | 380,316 | 62×14 |
| labelControl21 | LabelControl | - Tóm tắt kết quả CLS: |  | 6,584 | 127×14 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN: |  | 5,4 | 120×14 |
| labelControl2 | LabelControl | III. HỎI BỆNH: |  | 5,62 | 86×14 |
| labelControl31 | LabelControl | - Quá trình bệnh lý: |  | 6,82 | 107×14 |
| labelControl32 | LabelControl | - Tiền sử bệnh: |  | 6,166 | 85×14 |
| labelControl34 | LabelControl | + Gia đình: |  | 13,213 | 53×13 |
| labelControl33 | LabelControl | + Bản thân: |  | 13,190 | 65×14 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH: |  | 5,236 | 98×14 |
| lbBMI | LabelControl | 00.0 |  | 468,381 | 22×13 |
| labelControl43 | LabelControl | BMI  |  | 418,379 | 21×13 |
| labelControl4 | LabelControl | - Toàn thân: |  | 6,255 | 60×13 |
| labelControl36 | LabelControl | C.nặng (Kg) |  | 376,336 | 66×14 |
| labelControl35 | LabelControl | Ch.cao (Cm) |  | 382,358 | 60×13 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 386,273 | 56×14 |
| labelControl39 | LabelControl | HA (mmHg) |  | 388,294 | 54×13 |
| labelControl41 | LabelControl | Mạch (l/p) |  | 386,252 | 56×14 |
| labelControl42 | LabelControl | / |  | 481,293 | 8×20 |
| labelControl5 | LabelControl | - Khám các bộ phận chuyên khoa: |  | 6,429 | 187×14 |
| labelControl6 | LabelControl | Màng nhĩ phải |  | 29,451 | 75×14 |
| labelControl7 | LabelControl | Màng nhĩ trái |  | 141,452 | 62×13 |
| lbKB_CK_MuiTruoc | LabelControl | Mũi trước |  | 258,452 | 52×14 |
| lbKB_CK_MuiSau | LabelControl | Mũi sau |  | 373,452 | 36×13 |
| labelControl24 | LabelControl | Thanh quản |  | 25,521 | 66×14 |
| labelControl28 | LabelControl | Cổ nghiêng trái |  | 377,521 | 83×14 |
| labelControl25 | LabelControl | Họng |  | 132,521 | 29×14 |
| labelControl26 | LabelControl | Cổ nghiêng phải |  | 249,521 | 88×14 |
| tabPage_PhieuKham | XtraTabPage | Phiếu Khám |  |  | 782×663 |
| labelControl50 | LabelControl | - Quá trình bệnh lí và diễn biến lâm sàng: |  | 8,149 | 224×14 |
| but_toolHelp_In_PhieuKB_VaoVien | SimpleButton | In - Phiếu KB vào viện |  | 3,372 | 235×22 |
| labelControl49 | LabelControl | BS KB: |  | 13,588 | 38×15 |
| labelControl56 | LabelControl | BS ĐT: |  | 13,613 | 38×15 |
| labelControl44 | LabelControl | HS mẫu: |  | 3,636 | 48×16 |
| but_toolHelp_In_InCD | SimpleButton | In - Chỉ định |  | 3,419 | 235×22 |
| but_toolHelp_In_ChuyenVien | SimpleButton | In - Giấy C. Tuyến |  | 3,301 | 235×23 |
| but_toolHelp_In_HSBA | SimpleButton | In - HSBA |  | 3,395 | 235×23 |
| but_toolHelp_In_PhieuKB | SimpleButton | In - Phiếu KB |  | 3,348 | 235×23 |
| but_toolHelp_In_BKChiPhi_KCB | SimpleButton | BK - Chi phí KCB |  | 3,325 | 235×22 |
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
| labelControl17 | LabelControl | - Hướng điều trị và các chế độ tiếp theo: |  | 8,584 | 226×14 |
| labelControl27 | LabelControl | - Phương pháp điều trị: |  | 11,494 | 128×14 |
| labelControl22 | LabelControl | - Tóm tắt kết quả CLS có giá trị chẩn đoán: |  | 8,227 | 239×14 |
| labelControl16 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 8,129 | 143×17 |
| labelControl19 | LabelControl | - ICD10: |  | 8,30 | 41×13 |
| labelControl46 | LabelControl | + ICD10 KT : |  | 8,366 | 63×13 |
| labelControl45 | LabelControl | + ICD10 : |  | 8,345 | 48×13 |
| labelControl48 | LabelControl | - Đã xử lí (thuốc, chăm sóc): |  | 8,53 | 157×14 |
| labelControl47 | LabelControl | - Xử trí: |  | 233,30 | 42×14 |
| labelControl29 | LabelControl | - C.Đ ban đầu: |  | 8,4 | 79×14 |
| labelControl67 | LabelControl | giờ ra: |  | 150,637 | 34×14 |
| labelControl68 | LabelControl |  KQ Điều trị : |  | 286,560 | 71×14 |
| labelControl69 | LabelControl | - TT Ra viện: |  | 11,560 | 71×14 |
| labelControl66 | LabelControl | - Ngày ra: |  | 8,638 | 49×13 |
| labelControl62 | LabelControl | - Chẩn đoán ra viện: |  | 8,327 | 110×14 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch Sử CLS && Thuốc |  |  | 782×663 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 776×635 |
| labelControl9 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 700,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 776×635 |
| labelControl23 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 700,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 776×635 |
| labelControl30 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 693,4 | 79×23 |
| btnGetInforBV01 | SimpleButton | Lấy TT BV01 |  | 699,5 | 105×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 805,5 | 97×23 |
| tool_menuOption | ToolStrip | Menu Tiện Ích |  | 0,0 | 242×27 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 81×24 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Ghi - Biên bản hội chẩn |  |  | 267×26 |
| toolHelp_BBTuVong | ToolStripMenuItem | Ghi - Biên bản tử vong |  |  | 267×26 |
| toolHelp_DiUng | ToolStripMenuItem | Ghi nhận - Dị ứng thuốc, ... |  |  | 267×26 |
| toolHelp_FileHoSo | ToolStripMenuItem | Ghi - Nhận file hồ sơ |  |  | 267×26 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Ghi - Giấy xin ra viện |  |  | 267×26 |
| toolHelp_TomTatHSSK | ToolStripMenuItem | Tóm tắt HSSK |  |  | 267×26 |
| toolHelp_In_CNThuongTichBD | ToolStripMenuItem | Lập - Giấy CN Thương Tích Ban Đầu |  |  | 267×26 |
| toolHelp_GhiTomTat_HSBA | ToolStripMenuItem | Ghi - Tóm tắt HSBA |  |  | 267×26 |
| Properties |  | 2. Tự đến |  |  |  |
| labelControl37 | LabelControl | - Họ tên, đ/c người thân: |  | 6,48 | 140×14 |
| Properties |  | 1. Y tế |  |  |  |
| labelControl10 | LabelControl | Số ĐT: |  | 351,48 | 38×14 |
| labelControl18 | LabelControl | CĐ nơi giới thiệu:  |  | 534,48 | 97×14 |
| labelControl11 | LabelControl | Ng.KB: |  | 1086,26 | 33×13 |
| labelControl8 | LabelControl | STT : |  | 1272,28 | 34×19 |
| labelControl54 | LabelControl | Họ tên: |  | 53,5 | 42×14 |
| lbSTT | LabelControl | 00 |  | 1314,28 | 16×19 |
| labelControl12 | LabelControl | Ng_TH: |  | 898,27 | 36×13 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 406,28 | 56×13 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 346,27 | 56×14 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 304,5 | 41×13 |
| labelControl53 | LabelControl | Giới: |  | 425,5 | 23×14 |
| lbTileBHYT | LabelControl | ... |  | 297,27 | 12×14 |
| lbDoiTuong | LabelControl | .............. |  | 237,27 | 56×14 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,27 | 59×14 |
| labelControl51 | LabelControl | Đ/c: |  | 718,5 | 21×13 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 504,5 | 54×14 |
| labelControl52 | LabelControl | Dân tộc: |  | 1122,4 | 47×14 |
| labelControl13 | LabelControl | Q.Tịch: |  | 55,27 | 40×14 |