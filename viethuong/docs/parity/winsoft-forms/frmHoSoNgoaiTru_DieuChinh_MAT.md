# `frmHoSoNgoaiTru_DieuChinh_MAT` — HỒ SƠ NGOẠI TRÚ - KHOA MẮT

- **Tiêu đề gốc trong mã:** HỒ SƠ NGOẠI TRÚ - KHOA MẮT
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_DieuChinh_MAT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1367×870
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KB_ChuyenPhongThucHien`](frmHis_KB_ChuyenPhongThucHien.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmHoSoNgoaiTru_FileHoSo`](frmHoSoNgoaiTru_FileHoSo.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu_Hen`](frmKB_ChiDinhDichVu_Hen.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GhiTomTat_HSBA`](frmKB_GhiTomTat_HSBA.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_PhieuTheoDoiTruyenDich`](frmKB_PhieuTheoDoiTruyenDich.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKB_ToaGhiThongTinNghiBHXH`](frmKB_ToaGhiThongTinNghiBHXH.md), [`frmKB_TomTatHSSKCaNhan`](frmKB_TomTatHSSKCaNhan.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md), [`frm_KB_GiayChungNhanThuongTichBD`](frm_KB_GiayChungNhanThuongTichBD.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPattern_View_Allow_TypeHSBA`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_MedicalRecord_View_History_KCB`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_Medical_Upd_EmployeeCodeDoctor_KL`, `p_PPDT_MedicalPrescription_View`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_medical_phieukb_vv`, `p_medicalprescriptionGeneral_view_dt_old`, `pro_GetDrugMedicalrecord_ForTable_BV01`, `pro_GetServicePatient`, `pro_Ins_MedicalRecord`, `pro_Ins_SurviveSign`, `pro_MedicalCare_View`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_UpdPatients`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colview_bskb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colview_bskb_EmployeeName | Bác sỹ | `EmployeeName` |
| col_BSKL_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_BSKL_EmployeeName | Bác sỹ | `EmployeeName` |
| colLoaiHS_RowID | RowID | `RowID` |
| colLoaiHS_Title | Hồ sơ | `Title` |
| colICD10_KT_DiagnosisCode | Mã | `DiagnosisCode` |
| colICD10_KT_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colICD10_CDBD_RowID | RowID | `RowID` |
| colICD10_CDBD_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_CDBD_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_CDBD_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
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
| lbSTT | LabelControl | 00 |  | 1340,26 | 16×19 |
| btnCloseHS | SimpleButton | Mở HS |  | 1264,5 | 76×23 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1264,5 | 76×23 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 452,4 | 49×18 |
| txtBN_GioiTinh | TextEdit | Nam |  | 452,4 | 49×18 |
| txtBN_GioiTinh | TextEdit | Khác |  | 452,4 | 49×18 |
| btnCloseHS | SimpleButton | Đóng HS |  | 1264,5 | 76×23 |
| lbBMI | LabelControl | (  |  | 501,358 | 24×15 |
| lbBMI | LabelControl | (  |  | 501,358 | 24×15 |
| lbBMI | LabelControl | (  |  | 501,358 | 24×15 |
| lbBMI | LabelControl | (  |  | 501,358 | 24×15 |
| lbBMI | LabelControl | (  |  | 501,358 | 24×15 |
| lbBMI | LabelControl | (  |  | 501,358 | 24×15 |
| frm_KB_GiayChungNhanThuongTichBD |  | GIẤY CHỨNG NHẬN THƯƠNG TÍCH:  |  |  |  |
| btnCloseHS | SimpleButton | KT Đ.Trị |  | 1264,5 | 76×23 |
| butCancel | SimpleButton | Hủy HS |  | 1181,5 | 82×23 |
| butEdit | SimpleButton | F4 - Sửa |  | 456,4 | 74×23 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 531,4 | 92×23 |
| butSave | SimpleButton | F3 - Lưu |  | 624,4 | 72×23 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1367×740 |
| labelControl109 | LabelControl | - Các bộ phận: |  | 9,361 | 80×14 |
| labelControl72 | LabelControl | Ch.Cao (Cm) |  | 363,356 | 61×14 |
| lbBMI | LabelControl | 00.0 |  | 501,358 | 24×15 |
| labelControl97 | LabelControl | MT |  | 294,691 | 17×14 |
| labelControl74 | LabelControl | Lệ đạo |  | 36,25 | 33×14 |
| labelControl35 | LabelControl | Ph.Trước nh.Cầu |  | 252,172 | 82×14 |
| labelControl89 | LabelControl | Đáy mắt |  | 294,151 | 40×14 |
| labelControl88 | LabelControl | Hố mắt |  | 301,130 | 33×14 |
| labelControl87 | LabelControl | T.Hình nhãn cầu |  | 257,109 | 77×14 |
| labelControl85 | LabelControl | Soi ánh đồng tử |  | 258,88 | 76×14 |
| labelControl81 | LabelControl | Mồng mắt |  | 23,172 | 46×14 |
| labelControl84 | LabelControl | Thủy tinh dịch |  | 267,67 | 67×14 |
| labelControl83 | LabelControl | Thủy tinh thể |  | 272,46 | 62×14 |
| labelControl82 | LabelControl | Đồng tử  phản xạ |  | 250,25 | 84×14 |
| labelControl80 | LabelControl | Tiền phòng |  | 16,151 | 53×14 |
| labelControl75 | LabelControl | Mi mắt |  | 39,46 | 30×14 |
| labelControl76 | LabelControl | Kết mạc |  | 30,67 | 39×14 |
| labelControl77 | LabelControl | T.Hình mắt hột |  | 2,88 | 67×14 |
| labelControl78 | LabelControl | Giác mạc |  | 24,109 | 45×14 |
| labelControl79 | LabelControl | Củng mạc |  | 21,130 | 48×14 |
| labelControl86 | LabelControl | MP |  | 114,7 | 17×14 |
| labelControl90 | LabelControl | MT |  | 198,7 | 17×14 |
| labelControl91 | LabelControl | MP |  | 374,7 | 17×14 |
| labelControl92 | LabelControl | MT |  | 462,7 | 17×14 |
| labelControl36 | LabelControl | C. Nặng (Kg) |  | 353,335 | 71×15 |
| labelControl28 | LabelControl | -  Có kính |  | 57,34 | 52×15 |
| labelControl64 | LabelControl | - Thị Tr: |  | 299,31 | 41×15 |
| labelControl55 | LabelControl | - Nh.Áp: |  | 299,5 | 40×14 |
| labelControl26 | LabelControl | -  Kh. kính |  | 57,4 | 54×15 |
| labelControl27 | LabelControl | vào viện |  | 6,34 | 44×15 |
| labelControl63 | LabelControl | MT |  | 426,31 | 15×14 |
| labelControl58 | LabelControl | MT |  | 210,31 | 15×14 |
| labelControl60 | LabelControl | MT |  | 426,5 | 15×14 |
| labelControl49 | LabelControl | MT |  | 210,5 | 15×14 |
| labelControl61 | LabelControl | MP |  | 351,31 | 14×14 |
| labelControl57 | LabelControl | MP |  | 117,31 | 14×14 |
| labelControl59 | LabelControl | MP |  | 351,5 | 14×14 |
| labelControl30 | LabelControl | MP |  | 117,5 | 14×14 |
| labelControl7 | LabelControl | - Thị lực |  | 6,4 | 44×15 |
| labelControl41 | LabelControl | N.Thở (l/p) |  | 366,314 | 58×15 |
| labelControl95 | LabelControl | MP |  | 186,691 | 17×14 |
| labelControl42 | LabelControl | / |  | 461,292 | 4×14 |
| labelControl39 | LabelControl | HA (mmHg) |  | 369,292 | 55×14 |
| labelControl5 | LabelControl | - Chuyên khoa: |  | 9,409 | 82×15 |
| labelControl73 | LabelControl | Phần sau nhãn cầu && đáy mắt |  | 9,691 | 164×15 |
| labelControl93 | LabelControl | Võng mạc |  | 118,714 | 55×15 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 369,270 | 55×15 |
| labelControl6 | LabelControl | Mạch (l/p) |  | 371,247 | 53×15 |
| labelControl3 | LabelControl | IV. KHÁM BỆNH: |  | 3,243 | 98×14 |
| labelControl4 | LabelControl | - Toàn thân: |  | 9,263 | 65×15 |
| labelControl34 | LabelControl | - Gia đình: |  | 9,180 | 56×15 |
| labelControl1 | LabelControl | II. LÝ DO VÀO VIỆN: |  | 3,6 | 120×14 |
| labelControl106 | LabelControl | + Toàn thân: |  | 16,221 | 68×15 |
| labelControl32 | LabelControl | + Toàn thân: |  | 16,158 | 68×15 |
| labelControl2 | LabelControl | III. BỆNH SỬ - TIỀN SỬ |  | 3,29 | 137×14 |
| labelControl70 | LabelControl | - Th.Gian xuất hiện bệnh: |  | 9,48 | 136×15 |
| labelControl105 | LabelControl | + Mắt: |  | 16,198 | 32×15 |
| labelControl104 | LabelControl | + Tai mắt: |  | 16,135 | 53×15 |
| labelControl33 | LabelControl | - Bản thân |  | 9,115 | 56×15 |
| labelControl71 | LabelControl | - Ng.Nhân (nếu có): |  | 9,67 | 107×15 |
| labelControl8 | LabelControl | - Q.trình bệnh lý: |  | 9,93 | 88×15 |
| tabPage_PhieuKham | XtraTabPage | Phiếu Khám |  |  | 801×734 |
| labelControl62 | LabelControl | - Quá trình bệnh lí và diễn biến lâm sàng: |  | 6,198 | 224×14 |
| but_toolHelp_In_PhieuKB_VaoVien | SimpleButton | In - Phiếu KB vào viện |  | 3,370 | 235×22 |
| labelControl108 | LabelControl | BS KB: |  | 14,659 | 38×15 |
| labelControl107 | LabelControl | BS ĐT: |  | 14,685 | 38×15 |
| labelControl43 | LabelControl | HS mẫu: |  | 4,709 | 48×16 |
| but_toolHelp_In_InCD | SimpleButton | In - Chỉ định |  | 3,416 | 235×22 |
| but_toolHelp_In_ChuyenVien | SimpleButton | In - Giấy C. Tuyến |  | 3,301 | 235×22 |
| but_toolHelp_In_HSBA | SimpleButton | In - HSBA |  | 3,393 | 235×22 |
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
| labelControl102 | LabelControl |  - KQ Điều trị: |  | 214,638 | 75×14 |
| labelControl103 | LabelControl | - TT Ra viện: |  | 9,638 | 71×14 |
| labelControl66 | LabelControl | - Ngày ra: |  | 9,710 | 52×15 |
| labelControl67 | LabelControl | giờ ra: |  | 169,709 | 35×15 |
| labelControl17 | LabelControl | - Hướng điều trị và các chế độ tiếp theo: |  | 9,657 | 216×15 |
| labelControl19 | LabelControl | -  Có kính |  | 102,27 | 52×15 |
| labelControl48 | LabelControl | -  Không kính |  | 102,6 | 72×15 |
| labelControl56 | LabelControl | MT |  | 272,48 | 15×14 |
| labelControl69 | LabelControl | MT |  | 272,27 | 15×14 |
| labelControl94 | LabelControl | MT |  | 272,6 | 15×14 |
| labelControl25 | LabelControl | MP |  | 179,48 | 14×14 |
| labelControl96 | LabelControl | MP |  | 179,27 | 14×14 |
| labelControl98 | LabelControl | MP |  | 179,6 | 14×14 |
| labelControl23 | LabelControl | - Nhãn áp ra viện |  | 3,48 | 93×15 |
| labelControl99 | LabelControl | - Thị lực ra viện |  | 3,6 | 83×15 |
| labelControl44 | LabelControl | - Phương pháp điều trị: |  | 9,482 | 126×15 |
| labelControl21 | LabelControl | - Tóm tắt kết quả CLS: |  | 6,52 | 127×14 |
| labelControl22 | LabelControl | - Đã xử lí (thuốc, chăm sóc): |  | 6,110 | 157×14 |
| labelControl68 | LabelControl | - Tình trạng người bệnh ra viện: |  | 9,543 | 171×15 |
| labelControl46 | LabelControl | + ICD10 KT: |  | 19,383 | 56×14 |
| labelControl45 | LabelControl | + ICD10: |  | 19,361 | 40×14 |
| labelControl24 | LabelControl | - Tóm tắt kết quả CLS có giá trị chẩn đoán: |  | 9,262 | 231×15 |
| labelControl16 | LabelControl | - Chẩn đoán ra viện: |  | 9,342 | 110×15 |
| labelControl65 | LabelControl | TỔNG KẾT BỆNH ÁN |  | 6,181 | 143×17 |
| labelControl47 | LabelControl | - Xử trí: |  | 291,30 | 38×15 |
| labelControl29 | LabelControl | - C.Đ ban đầu: |  | 6,7 | 79×15 |
| labelControl9 | LabelControl | - ICD10: |  | 6,30 | 38×14 |
| tabPage_LichSu_CLS_Thuoc | XtraTabPage | Lịch Sử CLS && Thuốc |  |  | 801×734 |
| tabPage_HIS_DV | XtraTabPage | Dịch Vụ |  |  | 795×706 |
| labelControl50 | LabelControl | In ngày: |  | 6,7 | 41×13 |
| butPrint_DV | SimpleButton | In CĐ |  | 719,4 | 71×23 |
| tabPage_HIS_TH | XtraTabPage | Đơn Thuốc |  |  | 795×706 |
| labelControl100 | LabelControl | Toa ngày:  |  | 4,9 | 52×13 |
| butPrintToaThuoc_HIS | SimpleButton | In Toa |  | 719,4 | 71×23 |
| tabPage_HIS_CDHen | XtraTabPage | CĐ Hẹn |  |  | 795×706 |
| labelControl101 | LabelControl | Ngày in: |  | 6,7 | 40×13 |
| butPrint_DV_CDHen | SimpleButton | In CĐ Hẹn |  | 713,4 | 79×23 |
| btnGetInforBV01 | SimpleButton | Lấy TT BV01 |  | 697,4 | 105×23 |
| butPrintToaNghiBHYT | SimpleButton | Toa Nghỉ BH |  | 803,4 | 97×23 |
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
| labelControl37 | LabelControl | - Họ tên, đ/c người thân: |  | 5,48 | 140×14 |
| Properties |  | 1. Y tế |  |  |  |
| labelControl10 | LabelControl | Số ĐT: |  | 348,48 | 38×14 |
| labelControl18 | LabelControl | CĐ nơi giới thiệu:  |  | 531,48 | 97×14 |
| labelControl11 | LabelControl | Ng.KB: |  | 1113,28 | 33×13 |
| labelControl54 | LabelControl | Họ tên: |  | 53,6 | 42×14 |
| lbSTT | LabelControl | 00 |  | 1340,26 | 16×19 |
| labelControl12 | LabelControl | Ng_TH: |  | 919,27 | 36×13 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 388,29 | 56×13 |
| labelControl31 | LabelControl | STT : |  | 1298,26 | 34×19 |
| labelControl38 | LabelControl | - Hạn thẻ: |  | 328,28 | 56×14 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 304,6 | 41×13 |
| labelControl53 | LabelControl | Giới: |  | 425,6 | 23×14 |
| lbTileBHYT | LabelControl | ... |  | 297,28 | 12×14 |
| lbDoiTuong | LabelControl | .............. |  | 237,28 | 56×14 |
| labelControl20 | LabelControl | Đối tượng: |  | 175,28 | 59×14 |
| labelControl51 | LabelControl | Đ/c: |  | 718,6 | 21×13 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 504,6 | 54×14 |
| labelControl52 | LabelControl | D.Tộc: |  | 1109,5 | 37×14 |
| labelControl13 | LabelControl | Q.Tịch: |  | 55,28 | 40×14 |