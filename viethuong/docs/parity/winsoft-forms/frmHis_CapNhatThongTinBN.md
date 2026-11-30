# `frmHis_CapNhatThongTinBN` — Cập nhật thông tin hành chánh - chuyển phòng

- **Tiêu đề gốc trong mã:** CẬP NHẬT THÔNG TIN BỆNH NHÂN
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_CapNhatThongTinBN.cs` (loại `XtraForm`)
- **Kích thước form:** 1361×732
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cập nhật thông tin hành chánh - chuyển phòng
- **Phân hệ kế hoạch:** Tiếp đón, STT, LCD · Luồng A · Mục 5.1 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmGetHistoryPatients`](frmGetHistoryPatients.md), [`frmHis_ChiTietUuDai`](frmHis_ChiTietUuDai.md), [`frmHis_KB_ChuyenPhongDocTraKQ`](frmHis_KB_ChuyenPhongDocTraKQ.md), [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_PatientReceive_Upd_CCCD`, `p_PatientReceive_Upd_HinhThuc_KCB_QD130`, `p_Provincial_View_Code`, `p_Tinh_QH_PXA_View_ForName`, `p_hsba_Get_Prescriptions_YHHD_YHCT`, `pro_Check_DVKTThucHien`, `pro_Check_DVKT_TTVP`, `pro_Del_RealMedicinesDetail`, `pro_Del_SuggestedServiceReceipt`, `pro_GetServicePatient`, `pro_InsPatientWaiting`, `pro_Ins_BHYT`, `pro_Ins_PatientReceive`, `pro_Ins_Patients`, `pro_Ins_SurviveSign`, `pro_RealMedicinesEmergency`, `pro_RealMedicinesEmergencyDetail`, `pro_RealMedicinesEmergencyDetail_ForRealID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_DongY`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecord_DongY`, `pro_UpdPatients`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colnn_CareerCode | Mã | `CareerCode` |
| colnn_CareerName | Nghề nghiệp | `CareerName` |
| colnn_CareerCode_BHYT | Mã DC | `CareerCode_BHYT` |
| colPXa_WardCode | Mã | `WardCode` |
| colPXa_WardName | Phường/xã | `WardName` |
| colQH_DistrictCode | Mã | `DistrictCode` |
| colQH_DistrictName | Quận/Huyện | `DistrictName` |
| colTinhTP_ProvincialCode | Mã | `ProvincialCode` |
| colTinhTP_ProvincialName | Tỉnh/ TP | `ProvincialName` |
| colWard_WardCode | Mã P.Xã | `WardCode` |
| colWard_STT | STT | `STT` |
| colWard_WardName | Phường, Xã | `WardName` |
| colWard_ShortFor | V.Tắt | `ShortFor` |
| colWard_DistrictCode | Quận, Huyện | `DistrictCode` |
| colWard_ProvincialCode | Tỉnh, T.Phố | `ProvincialCode` |
| col_search_RefID | ID vào viện | `RefID` |
| col_search_CreateDate | CreateDate | `CreateDate` |
| col_search_PatientCode | Mã BN | `PatientCode` |
| col_search_Title | Ngày vào | `Title` |
| col_search_EmployeeName | Người tiếp nhận | `EmployeeName` |
| col_search_ObjectCode | ObjectCode | `ObjectCode` |
| col_search_PatientName | Họ & tên | `Info` |
| col_search_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_search_ReceiptID | ReceiptID | `ReceiptID` |
| col_search_EmployeeNameDoctor | Bác Sỹ | `EmployeeNameDoctor` |
| colNamVV_YYYY | Năm | `YYYY` |
| colSugg_ReceiptID | ReceiptID | `ReceiptID` |
| colSugg_ServiceName | Dịch vụ | `ServiceName` |
| colSugg_ServiceGroupName | Nhóm | `ServiceGroupName` |
| colSugg_WorkDateDone | NGAY_KQ | `WorkDateDone` |
| colSugg_StatusName | Tr. Thái | `StatusName` |
| colSugg_Status | Status | `Status` |
| colSugg_Paid | Th.Tiền | `Paid` |
| colSugg_Check | Chọn | `Check` |
| colSugg_ServiceCode | ServiceCode | `ServiceCode` |
| colSugg_EmployeeCodeDoctor | Người chỉ định | `EmployeeCodeDoctor` |
| repGridLKupEmployeeCodeDoctor_EmployeeCodeDoctor | Mã Người Dùng | `EmployeeCode` |
| repGridLKupEmployeeCodeDoctor_EmployeeCodeName | Họ và Tên | `EmployeeName` |
| colSugg_CreateDate | Ngày khởi tạo | `CreateDate` |
| colSugg_ChangeDepartment | Ch.Phòng | `ChangeDepartment` |
| colSugg_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colSugg_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| colSugg_KSK_isDuyet | KSK | `KSK_isDuyet` |
| colSugg_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colSugg_DepartmentName | Ph. Thực hiện | `DepartmentName` |
| colSugg_WorkDate | Ngày CĐ | `WorkDate` |
| colSugg_NGAY_YL | NGAY_YL | `NGAY_YL` |
| colSugg_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| colSugg_NGAY_VV | NGAY_VV | `NGAY_VV` |
| colMedical_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colMedical_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colMedical_PostingDate | Ngày | `PostingDate` |
| colMedical_Symptoms | Chẩn đoán sơ bộ | `Symptoms` |
| colMedical_EmployeeNameDoctor | BS. Khám | `EmployeeNameDoctor` |
| colMedical_ICD10_Custom | ICD 10 | `ICD10_Custom` |
| colMedical_ICD10Name_Custom | Chẩn đoán bệnh | `ICD10Name_Custom` |
| colMedical_isToaYHCT | Toa YHCT | `isToaYHCT` |
| colMedical_isToaDungTrucTiep | Toa tại chỗ | `isToaDungTrucTiep` |
| colMedical_RowID_General | RowID_General | `RowID_General` |
| colMedical_PostingDateName | Ngày | `PostingDateName` |
| col_Real_PatientCode | PatientCode | `PatientCode` |
| col_Real_RefCode | RefCode | `RefCode` |
| col_Real_DepartmentName | Phòng khám | `DepartmentName` |
| col_Real_RowID | RowID | `RowID` |
| col_Real_DateApproved | Ngày | `DateApproved` |
| col_Real_EmployeeNameDoctor | BS. Khám | `EmployeeNameDoctor` |
| col_Real_ObjectCode | ObjectCode | `ObjectCode` |
| colNgGuiMau_IntroCode | Mã | `IntroCode` |
| colNgGuiMau_IntroName | Người Gửi Mẫu | `IntroName` |
| col_LOAIHINH_KCB_Ma | Mã | `Ma` |
| col_LOAIHINH_KCB_DienGiai | Diễn giải | `DienGiai` |
| col_DOITUONG_KCB_Ma | Mã | `Ma` |
| col_DOITUONG_KCB_DienGiai | Diễn giải | `DienGiai` |
| col_DOITUONG_KCB_RowID | RowID | `RowID` |
| col_DOITUONG_KCB_TrichDan | Trích dẫn | `TrichDan` |
| colBS_YC_EmployeeCode | Mã | `EmployeeCode` |
| colBS_YC_EmployeeName | Bác Sĩ | `EmployeeName` |
| colDungTuyen_RowID | RowID | `RowID` |
| colDungTuyen_Content | Nội dung | `Content` |
| colDungTuyen_RateTrue | Đ.Tuyến | `RateTrue` |
| colBenefit_BenefitName | Nội dung | `BenefitName` |
| colBenefit_Rate | % BHYT | `Rate` |
| colBenefit_Rate_SYT | % SYT | `Rate_SYT` |
| colBenefit_Note | Ghi chú | `Note` |
| colPromotions_Promotions_Code | Mã ch.Trình | `Promotions_Code` |
| colPromotions_Promotions_Name | Chương trình | `Promotions_Name` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| txtNgaySinh |  | 01/ |  | 93,141 | 87×20 |
| txtNgaySinh |  | 01/ |  | 93,141 | 87×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 187,29 | 34×16 |
| lbBMI | LabelControl | (  |  | 393,470 | 29×15 |
| lbBMI | LabelControl | (  |  | 393,470 | 29×15 |
| lbBMI | LabelControl | (  |  | 393,470 | 29×15 |
| lbBMI | LabelControl | (  |  | 393,470 | 29×15 |
| lbBMI | LabelControl | (  |  | 393,470 | 29×15 |
| lbBMI | LabelControl | (  |  | 393,470 | 29×15 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| grDanhsach | GroupControl | Lượt Điều Trị |  | 0,0 | 433×732 |
| groupPatientInfo | GroupControl | Thông tin hành chánh |  | 2,292 | 429×438 |
| labelControl41 | LabelControl | - |  | 279,100 | 4×13 |
| labelControl23 | LabelControl | H.Khẩu TT: |  | 21,378 | 62×15 |
| lbNamSinh | LabelControl | ns |  | 410,55 | 15×18 |
| labelControl9 | LabelControl | N.S: |  | 198,144 | 22×15 |
| labelControl8 | LabelControl | Ngày sinh: |  | 25,144 | 58×15 |
| labelControl42 | LabelControl | Nghề nghiệp: |  | 11,165 | 72×15 |
| labelControl3 | LabelControl | Ng.Cấp: |  | 276,337 | 43×15 |
| labelControl51 | LabelControl | MST: |  | 296,316 | 30×15 |
| labelControl13 | LabelControl | Email: |  | 244,295 | 31×15 |
| labelControl43 | LabelControl | D.Tộc: |  | 184,165 | 36×15 |
| labelControl48 | LabelControl | P/Xã: |  | 54,273 | 29×15 |
| labelControl44 | LabelControl | Q. Tịch: |  | 284,165 | 42×15 |
| labelControl47 | LabelControl | Q/Huyện: |  | 31,251 | 52×15 |
| labelControl46 | LabelControl | T/T.Phố: |  | 37,229 | 46×15 |
| labelControl10 | LabelControl | Tuổi: |  | 298,144 | 28×15 |
| labelControl4 | LabelControl | Nơi cấp: |  | 39,358 | 44×15 |
| labelControl63 | LabelControl | CMND: |  | 42,337 | 41×15 |
| labelControl62 | LabelControl | Cơ quan/C.Ty: |  | 5,316 | 78×15 |
| labelControl12 | LabelControl | Điện thoại : |  | 22,295 | 61×15 |
| lbTileBHYT | LabelControl |  0 %  |  | 187,29 | 34×16 |
| labelControl7 | LabelControl | Giới tính: |  | 278,123 | 48×15 |
| labelControl11 | LabelControl | S.Nhà/Đường: |  | 7,186 | 76×15 |
| labelControl6 | LabelControl | Họ và tên: |  | 28,123 | 55×15 |
| labelControl45 | LabelControl | T/Q/P.Xã: |  | 30,207 | 53×15 |
| labelControl54 | LabelControl | Mã barcode BHYT : |  | 176,59 | 91×13 |
| labelControl5 | LabelControl | Mã BN: |  | 42,100 | 41×15 |
| labelControl30 | LabelControl | Năm: |  | 268,5 | 25×13 |
| labelControl16 | LabelControl | Mã BN: |  | 8,5 | 34×13 |
| groupControl1 | GroupControl | Thông tin đợt điều trị và dịch vụ |  | 0,0 | 923×732 |
| labelControl29 | LabelControl | Bệnh nhân: |  | 19,6 | 61×15 |
| labelControl21 | LabelControl | Đối tượng: |  | 251,6 | 57×15 |
| colSugg_CheckDVKT_ThucHien | GridColumn | KTra TT |  |  |  |
| colSugg_CheckDVKT_TTRV | GridColumn | KTra TT.VP |  |  |  |
| tabPage01 | XtraTabPage | Toa thuốc |  |  | 444×271 |
| tabPage02 | XtraTabPage | Thuốc tủ trực |  |  | 444×271 |
| col_Real_DepartmentCode | GridColumn | DepartmentCode |  |  |  |
| groupControl2 | GroupControl | Thông tin hành chính |  | 2,23 | 469×707 |
| labelControl82 | LabelControl | Đối tượng thẻ: |  | 6,579 | 77×15 |
| labelControl81 | LabelControl | Loại KCB: |  | 29,601 | 54×15 |
| Properties |  | KSK Cá Nhân |  |  |  |
| Properties |  | KSK Công TY |  |  |  |
| labelControl50 | LabelControl | Ng. Gửi mẫu: |  | 15,471 | 68×15 |
| labelControl38 | LabelControl | BS Y/c: |  | 266,493 | 39×15 |
| labelControl76 | LabelControl | SPO2: |  | 51,429 | 32×15 |
| labelControl37 | LabelControl | / |  | 132,405 | 4×15 |
| Properties |  | BH TƯ NHÂN |  |  |  |
| Properties |  | ĐK Hẹn Online |  |  |  |
| butCapNhatGiuThe_CMND | SimpleButton | Giữ thẻ/CMND |  | 189,677 | 112×25 |
| Properties |  | Phụ Thu BHYT |  |  |  |
| labelControl56 | LabelControl | Số ĐT: |  | 174,70 | 36×15 |
| labelControl58 | LabelControl | - |  | 330,50 | 4×13 |
| labelControl14 | LabelControl |  Tiền sử: |  | 34,7 | 46×15 |
| labelControl15 | LabelControl | Dị ứng: |  | 41,27 | 39×15 |
| labelControl59 | LabelControl | Tên cha/mẹ: |  | 15,49 | 65×15 |
| labelControl57 | LabelControl | Năm sinh: |  | 27,71 | 53×15 |
| butUpd_NgayGioKB | SimpleButton | C.Nhật Ngày |  | 369,677 | 97×25 |
| labelControl49 | LabelControl | Ngày vào PK: |  | 241,536 | 74×15 |
| labelControl40 | LabelControl | Ngày Ra: |  | 266,558 | 49×15 |
| labelControl39 | LabelControl | Ngày KB: |  | 31,557 | 52×15 |
| labelControl2 | LabelControl | Ngày VV: |  | 32,536 | 51×15 |
| lbBMI | LabelControl | (00.0) |  | 393,470 | 29×15 |
| Properties |  | C.Nhật TT hành chính BN |  |  |  |
| Properties |  | Cập nhật TT thẻ BHYT |  |  |  |
| Properties |  | Cấp cứu/giữ thẻ BHYT |  |  |  |
| labelControl28 | LabelControl | Ng.Sinh thẻ BHYT: |  | 244,513 | 101×15 |
| labelControl53 | LabelControl | Nguồn BN: |  | 23,492 | 60×15 |
| Properties |  | Giấy C.tuyến |  |  |  |
| Properties |  | Cấp cứu |  |  |  |
| labelControl36 | LabelControl | (Kg) |  | 340,447 | 24×15 |
| labelControl34 | LabelControl | Cân nặng: |  | 220,446 | 54×15 |
| labelControl35 | LabelControl | (Cm) |  | 181,448 | 25×15 |
| Properties |  | T.Tuyến |  |  |  |
| labelControl20 | LabelControl | Nhịp mạch: |  | 23,361 | 60×15 |
| labelControl31 | LabelControl | BMI |  | 350,470 | 24×15 |
| labelControl19 | LabelControl | Nhiệt độ: |  | 34,382 | 49×15 |
| labelControl32 | LabelControl | (°C) |  | 181,383 | 21×15 |
| labelControl33 | LabelControl | (mmHg) |  | 181,404 | 42×15 |
| labelControl17 | LabelControl | Chiều cao: |  | 27,448 | 56×15 |
| labelControl22 | LabelControl | (l/ph) |  | 181,362 | 29×15 |
| labelControl18 | LabelControl | Huyết áp: |  | 31,404 | 52×15 |
| labelControl66 | LabelControl | Tai nạn: |  | 41,317 | 42×15 |
| labelControl52 | LabelControl | BS G.Thiệu: |  | 20,339 | 63×15 |
| labelControl55 | LabelControl | ĐT ưu tiên: |  | 20,28 | 60×15 |
| labelControl1 | LabelControl | Lý do khám: |  | 15,6 | 65×15 |
| labelControl64 | LabelControl | Tiền lũy kế: |  | 247,116 | 62×15 |
| labelControl80 | LabelControl | Mức hưởng: |  | 261,6 | 66×15 |
| labelControl24 | LabelControl | Số thẻ: |  | 43,6 | 37×15 |
| labelControl74 | LabelControl | Này BĐ 5 năm: |  | 1,72 | 79×15 |
| labelControl73 | LabelControl | ngày BĐ miễn: |  | 231,73 | 78×15 |
| labelControl72 | LabelControl | - |  | 400,28 | 4×13 |
| labelControl60 | LabelControl | Quyền lợi/mã: |  | 6,116 | 74×15 |
| labelControl25 | LabelControl | Mã KCB BĐ: |  | 11,28 | 69×15 |
| lbstt | Label | 00 |  | 405,6 | 21×14 |
| labelControl65 | LabelControl | Đúng tuyến: |  | 13,94 | 67×15 |
| labelControl26 | LabelControl | Từ ngày: |  | 32,50 | 48×15 |
| labelControl61 | LabelControl | / |  | 187,117 | 4×13 |
| labelControl67 | LabelControl | Ưu đãi : |  | 267,94 | 42×15 |
| labelControl27 | LabelControl | đến ngày : |  | 253,50 | 56×15 |
| btnUuDaiChiTiet | SimpleButton |  ... |  | 437,91 | 17×20 |
| butUndo | SimpleButton | Bỏ qua |  | 302,677 | 66×25 |
| butNew | SimpleButton | Tiếp |  | 2,677 | 69×25 |
| butEdit | SimpleButton | Sửa |  | 129,677 | 59×25 |
| butSave | SimpleButton | Lưu |  | 72,677 | 56×25 |