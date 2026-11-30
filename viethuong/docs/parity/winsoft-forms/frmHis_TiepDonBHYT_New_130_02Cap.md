# `frmHis_TiepDonBHYT_New_130_02Cap` — His \| Tiếp đón

- **Tiêu đề gốc trong mã:** Tiếp nhận
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_TiepDonBHYT_New_130_02Cap.cs` (loại `RibbonForm`)
- **Kích thước form:** 1368×668
- **Mở từ menu:** Tiếp nhận › Tiếp nhận - Nhận bệnh › Nhận bệnh
- **Phân hệ kế hoạch:** Tiếp đón, STT, LCD · Luồng A · Mục 5.1 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmCapturePatient`](frmCapturePatient.md), [`frmGetHistoryPatients`](frmGetHistoryPatients.md), [`frmHis_CapNhatThongTinBN`](frmHis_CapNhatThongTinBN.md), [`frmHis_ChiTietUuDai`](frmHis_ChiTietUuDai.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_KiemTraThongTuyenBHYT`](frmHis_KiemTraThongTuyenBHYT.md), [`frmHis_KiemTra_QRCCCD`](frmHis_KiemTra_QRCCCD.md), [`frmHis_ViewDeptOfPatient`](frmHis_ViewDeptOfPatient.md), [`frmHis_ViewHistorySerialBHYT`](frmHis_ViewHistorySerialBHYT.md), [`frmHis_ViewXacNhan_NhanGiftCode`](frmHis_ViewXacNhan_NhanGiftCode.md), [`frmHis_View_DSHenKhamBenhOnline`](frmHis_View_DSHenKhamBenhOnline.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_ChiDinhDichVu_UuDai`](frmKB_ChiDinhDichVu_UuDai.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmKSK_DuyetHS_KSK_NhanVien`](frmKSK_DuyetHS_KSK_NhanVien.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_BHYT_Log_CheckOnline_Exists`, `p_Medical_SurviveSign_Allow_RefCode`, `p_PatientReceive_Upd_CCCD`, `p_PatientReceive_Upd_HinhThuc_KCB_QD130`, `p_PatientReceive_View_Full_ReceiveID`, `p_Provincial_View_Code`, `p_Suggested_Check_Luot_KCB`, `p_Suggested_view_CD_TiepNhan_KCB`, `p_Tinh_QH_PXA_View_ForName`, `p_view_check_appointments_early`, `pro_Del_PatientReceive`, `pro_Del_SuggestedServiceReceipt`, `pro_GetPatientCode`, `pro_InsPatientWaiting`, `pro_Ins_BHYT`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceive`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Patients`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_SuggestedServiceReceipt`, `pro_Ins_Surgeries`, `pro_Ins_SurviveSign`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_PresentPatient`, `pro_View_ListReportReceive`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| collist_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| collist_PatientCode | Mã BN | `PatientCode` |
| collist_PatientName | Họ & tên | `PatientName` |
| collist_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| collist_PatientGender | G.Tính | `PatientGender` |
| collist_WorkDate | Ngày | `WorkDate` |
| collist_ObjectName | Đối tượng | `ObjectName` |
| collist_PatientCode_PK | Mã BN PK | `PatientCode_PK` |
| col_tk_Phongkham | Phòng thực hiện | `DepartmentName` |
| col_tk_Chuakham | Chưa T.Hiện | `Chuakham` |
| col_tk_Dakham | T.Hiện | `Dakham` |
| col_tk_Captoa | Cấp toa | `Captoa` |
| col_tk_Tong | Tổng | `Tong` |
| colPxa_WardCode | Mã | `WardCode` |
| colPxa_WardName | Phường/xã | `WardName` |
| colTinhTP_ProvincialCode | Mã | `ProvincialCode` |
| colTinhTP_ProvincialName | Tỉnh/ Thành Phố | `ProvincialName` |
| colHistory_PatientCode | PatientCode | `PatientCode` |
| colHistory_Title | Ngày vào | `Title` |
| colHistory_Info | Phòng khám | `Info` |
| colHistory_RefID | RefID | `RefID` |
| colHistory_CreateDate | Ngày vào  | `CreateDate` |
| colHistory_EmployeeNameDoctor | BS. Khám | `EmployeeNameDoctor` |
| colWard_WardCode | Mã P.Xã | `WardCode` |
| colWard_STT | STT | `STT` |
| colWard_WardName | Phường, Xã | `WardName` |
| colWard_ShortFor | V.Tắt | `ShortFor` |
| colWard_DistrictCode | Quận, Huyện | `DistrictCode` |
| colWard_ProvincialCode | Tỉnh, T.Phố | `ProvincialCode` |
| colnn_CareerCode | Mã | `CareerCode` |
| colnn_CareerName | Nghề nghiệp | `CareerName` |
| colnn_CareerCode_BHYT | Mã DC | `CareerCode_BHYT` |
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
| col_Detail_ServiceName | Công khám | `ServiceName` |
| col_Detail_ServiceCode | Mã Dịch Vụ | `ServiceCode` |
| col_Detail_DepartmentName | Phòng khám | `DepartmentName` |
| col_Detail_ReceiptID | ID | `ReceiptID` |
| col_Detail_DepartmentCode | Mã KP | `DepartmentCode` |
| col_Detail_Paid | Paid | `Paid` |
| col_Detail_MaKP_BYT | MaKP_BYT | `MaKP_BYT` |
| colPromotions_Promotions_Code | Mã ch.Trình | `Promotions_Code` |
| colPromotions_Promotions_Name | Chương trình | `Promotions_Name` |
| colCK_ServiceCode | Mã | `ServiceCode` |
| colCK_ServiceName | Công Khám | `ServiceName` |
| colCK_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Tên bệnh nhân | `PatientName` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_PatientBirthyear | Năm | `PatientBirthyear` |
| col_PatientMobile | Điện thoại | `PatientMobile` |
| col_PatientAge | Tuổi | `PatientAge` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_PatientEmail | Email | `PatientEmail` |
| col_MedicalHistory | Tiền sử bệnh | `MedicalHistory` |
| col_Allergy | Dị ứng thuốc | `Allergy` |
| col_CMND | CMND | `CMND` |
| col_hen_PatientCode | Mã BN | `PatientCode` |
| col_hen_PatientName | Họ và tên | `PatientName` |
| col_hen_PatientGender | Giới tính | `PatientGender` |
| col_hen_PatientBirthyear | Năm | `PatientBirthyear` |
| col_hen_PatientMobile | Điện thoại | `PatientMobile` |
| col_hen_PatientAge | Tuổi | `PatientAge` |
| col_hen_PatientAddress | Địa chỉ | `PatientAddress` |
| col_hen_PatientEmail | Email | `PatientEmail` |
| col_hen_MedicalHistory | Tiền sử bệnh | `MedicalHistory` |
| col_hen_Allergy | Dị ứng thuốc | `Allergy` |
| col_hen_AppointmentDate | Ngày hẹn | `AppointmentDate` |
| col_hen_STT | STT | `STT` |
| col_hen_AppointmentNote | Ghi chú | `AppointmentNote` |
| col_DepartmentName | Khoa phòng | `DepartmentName` |
| colBefore_PatientCode | Mã BN | `PatientCode` |
| colBefore_PatientName | Họ và tên | `PatientName` |
| colBefore_PatientGenderName | Giới tính | `PatientGenderName` |
| colBefore_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colBefore_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colBefore_WorkDate | Ngày hẹn | `WorkDate` |
| colBefore_ReferenceCode | ReferenceCode | `ReferenceCode` |
| colBefore_DepartmentCodeOrder | DepartmentCodeOrder | `DepartmentCodeOrder` |
| colBefore_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| colKSK_StaffCode | Mã NV | `StaffCode` |
| colKSK_StaffName | Họ và tên | `StaffName` |
| colKSK_Sex | Giới tính | `Sex` |
| colKSK_BirthDay | Năm sinh | `BirthDay` |
| colKSK_PositionCode | PositionCode | `PositionCode` |
| colKSK_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colKSK_Staff_CompanyName | Tên công ty | `CompanyName` |
| colKSK_Address_ | Địa chỉ | `Address_` |
| colKSK_Mobile | Mobile | `Mobile` |
| colKSK_Email | Email | `Email` |
| colKSK_ContractCode | ContractCode | `ContractCode` |
| colKSK_Staff_CompanyCode | CompanyCode | `CompanyCode` |
| colKSK_MaDuyet | Mã Duyệt | `MaDuyet` |
| colKSK_EmployeeCreateContract | User Tạo HĐ | `EmployeeCreateContract` |
| colKSK_ContractNumber | Số HĐ | `ContractNumber` |
| colKSK_PatientCode | Mã BN | `PatientCode` |
| colKSK_CareerCode | CareerCode | `CareerCode` |
| colKSK_PatientGender | PatientGender | `PatientGender` |
| colKSK_EThnicID | EThnicID | `EThnicID` |
| colKSK_NationalityID | NationalityID | `NationalityID` |
| colKSK_CMND | CMND | `CMND` |
| colKSK_NgayCap | NgayCap | `NgayCap` |
| colKSK_NoiCap | NoiCap | `NoiCap` |
| colKSK_HoKhau | HoKhau | `HoKhau` |
| colKSK_CTy_Paid | Cty_TT | `CTy_Paid` |
| colKSK_Ngay_BDLV | Ngay_BDLV | `Ngay_BDLV` |
| col_CompanyCode | CompanyCode | `CompanyCode` |
| col_CompanyName | Tên công ty | `CompanyName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtNgaySinh |  | 01/ |  | 93,142 | 87×22 |
| txtNgaySinh |  | 01/ |  | 93,142 | 87×22 |
| lbKHVIP | LabelControl | VIP |  | 15,60 | 24×17 |
| lbTileBHYT | LabelControl | BHYT (Đ.Tuyến  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT (Th.Tuyến  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl |  BHYT (Tr.Tuyến  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT (Đ.Tuyến  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT (Th.Tuyến  |  | 163,43 | 34×17 |
| lbBMI | LabelControl | (  |  | 433,532 | 35×16 |
| lbBMI | LabelControl | (  |  | 433,532 | 35×16 |
| lbBMI | LabelControl | (  |  | 433,532 | 35×16 |
| lbBMI | LabelControl | (  |  | 433,532 | 35×16 |
| lbBMI | LabelControl | (  |  | 433,532 | 35×16 |
| lbBMI | LabelControl | (  |  | 433,532 | 35×16 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| lbTileBHYT | LabelControl | BHYT  |  | 163,43 | 34×17 |
| txtNgaySinh |  | 01/01/ |  | 93,142 | 87×22 |
| labelControl5 | LabelControl | Mã BN: |  | 47,100 | 43×16 |
| labelControl6 | LabelControl | Họ và tên: |  | 33,122 | 57×16 |
| labelControl7 | LabelControl | G.Tính: |  | 281,122 | 44×16 |
| labelControl8 | LabelControl | Ngày sinh: |  | 30,145 | 60×16 |
| labelControl9 | LabelControl | N.Sinh: |  | 180,145 | 42×16 |
| labelControl10 | LabelControl | Tuổi: |  | 296,145 | 29×16 |
| labelControl11 | LabelControl | S.Nhà/Đường: |  | 9,191 | 81×16 |
| labelControl12 | LabelControl | Điện thoại: |  | 30,283 | 60×16 |
| labelControl13 | LabelControl | Email: |  | 224,283 | 34×16 |
| labelControl14 | LabelControl |  Tiền sử: |  | 40,391 | 50×16 |
| labelControl15 | LabelControl | D.biến, dị ứng: |  | 6,426 | 84×16 |
| labelControl16 | LabelControl | Lý do vv: |  | 34,7 | 54×16 |
| labelControl17 | LabelControl | Chiều cao: |  | 43,580 | 59×16 |
| labelControl18 | LabelControl | H.Áp: |  | 69,465 | 33×16 |
| labelControl19 | LabelControl | Nhiệt độ: |  | 51,534 | 51×16 |
| labelControl20 | LabelControl | Nh.Mạch: |  | 46,441 | 56×16 |
| groupPatientInfo | GroupControl | TT HÀNH CHÍNH |  | 2,2 | 430×664 |
| labelControl86 | LabelControl | Nơi cấp: |  | 49,368 | 41×15 |
| labelControl85 | LabelControl | Ng.Cấp: |  | 257,348 | 40×15 |
| lbTaiKhamSom | LabelControl | taikhamsom |  | 147,3 | 77×17 |
| labelControl58 | LabelControl | - |  | 320,454 | 4×13 |
| labelControl56 | LabelControl | Số ĐT: |  | 181,476 | 40×16 |
| labelControl57 | LabelControl | Năm sinh: |  | 33,476 | 57×16 |
| labelControl59 | LabelControl | Tên cha/mẹ: |  | 20,453 | 70×16 |
| lbNamSinh | LabelControl | ns |  | 382,45 | 13×17 |
| groupControl1 | GroupControl | Các lần vào viện |  | 0,498 | 428×163 |
| labelControl42 | LabelControl | Nghề nghiệp: |  | 16,168 | 74×16 |
| labelControl51 | LabelControl | MST: |  | 58,327 | 32×16 |
| labelControl43 | LabelControl | D.Tộc: |  | 182,168 | 40×16 |
| labelControl48 | LabelControl | Phường/Xã: |  | 23,260 | 67×16 |
| labelControl44 | LabelControl | Q. Tịch: |  | 278,168 | 47×16 |
| labelControl46 | LabelControl | T/T.Phố: |  | 40,237 | 50×16 |
| labelControl63 | LabelControl | CCCD: |  | 50,348 | 40×16 |
| labelControl62 | LabelControl | Cơ quan/C.Ty: |  | 7,306 | 83×16 |
| lbKHVIP | LabelControl | VIP |  | 15,60 | 24×17 |
| lbTileBHYT | LabelControl |  0 %  |  | 163,43 | 34×17 |
| labelControl41 | LabelControl | - |  | 278,97 | 5×16 |
| labelControl45 | LabelControl | T.TP/P.Xã: |  | 25,214 | 65×16 |
| labelControl40 | LabelControl | THÔNG TIN ĐĂNG KÝ |  | 157,7 | 142×17 |
| xtabInfo01 | XtraTabPage | Công khám |  |  | 536×631 |
| groupControl3 | GroupControl | Chọn dịch vụ |  | 3,0 | 532×632 |
| labelControl83 | LabelControl | Ghi chú: |  | 287,420 | 48×16 |
| butPrint_ToKhaiYTe | SimpleButton | Tờ khai y tế |  | 408,551 | 92×26 |
| labelControl78 | LabelControl | (l/ph) |  | 197,511 | 31×16 |
| butPrintSangLocTC | SimpleButton | T.Chủng |  | 439,602 | 75×26 |
| Properties |  | Cấp cứu |  |  |  |
| Properties |  | KSK Cá Nhân |  |  |  |
| Properties |  | KSK Công TY |  |  |  |
| Properties |  | BH TƯ NHÂN |  |  |  |
| Properties |  | Thêm Sổ KB |  |  |  |
| Properties |  | Phụ Thu BHYT |  |  |  |
| Properties |  | ĐK Hẹn Online |  |  |  |
| butChonDVKTUuDai | SimpleButton | CĐ Ưu đãi |  | 485,501 | 26×23 |
| Properties |  | Giữ thẻ BHYT/CMND |  |  |  |
| butPrintSTT | SimpleButton | STT |  | 383,602 | 55×26 |
| labelControl84 | LabelControl | HT check TT: |  | 21,419 | 81×16 |
| labelControl66 | LabelControl | Tai nạn: |  | 58,397 | 44×16 |
| labelControl80 | LabelControl | Đầu thẻ: |  | 286,8 | 47×16 |
| labelControl72 | LabelControl | - |  | 429,31 | 4×13 |
| labelControl24 | LabelControl | Số thẻ: |  | 49,6 | 39×16 |
| labelControl60 | LabelControl | Quyền lợi: |  | 31,100 | 57×16 |
| labelControl25 | LabelControl | Mã KCB BĐ: |  | 15,31 | 73×16 |
| lbstt | Label | 00 |  | 435,6 | 22×16 |
| labelControl65 | LabelControl | Đúng tuyến: |  | 253,76 | 69×16 |
| labelControl26 | LabelControl | Từ ngày: |  | 37,54 | 51×16 |
| labelControl61 | LabelControl | Tiền lũy kế: |  | 256,100 | 66×16 |
| labelControl73 | LabelControl | Ngày miễn: |  | 24,76 | 64×16 |
| labelControl74 | LabelControl | Ngày đủ 5 năm: |  | 315,53 | 90×16 |
| labelControl27 | LabelControl | ~ |  | 199,54 | 8×16 |
| labelControl55 | LabelControl | ĐT ưu tiên: |  | 23,53 | 65×16 |
| Properties |  | Giấy C.T |  |  |  |
| labelControl49 | LabelControl | Công khám: |  | 20,30 | 68×16 |
| labelControl50 | LabelControl | Ph.Khám: |  | 267,30 | 55×16 |
| Properties |  | Tr.T |  |  |  |
| btnUuDaiChiTiet | SimpleButton |  ... |  | 473,50 | 26×20 |
| labelControl67 | LabelControl | Ưu đãi: |  | 281,53 | 41×16 |
| labelControl82 | LabelControl | Đối tượng thẻ: |  | 21,374 | 81×16 |
| labelControl81 | LabelControl | Loại KCB: |  | 281,374 | 54×15 |
| labelControl79 | LabelControl | BS G.Thiệu: |  | 272,397 | 63×15 |
| labelControl52 | LabelControl | BS Yêu cầu: |  | 295,464 | 64×15 |
| labelControl29 | LabelControl | Bệnh nhân: |  | 26,6 | 62×16 |
| labelControl21 | LabelControl | Đối tượng: |  | 273,6 | 60×16 |
| lbBMI | LabelControl | (00.0) |  | 433,532 | 35×16 |
| butListService | SimpleButton | C.Định |  | 256,602 | 70×26 |
| butUndo | SimpleButton | Bỏ qua |  | 114,602 | 70×26 |
| butEdit | SimpleButton | Sửa |  | 327,602 | 55×26 |
| butSave | SimpleButton | Lưu |  | 58,602 | 55×26 |
| labelControl54 | LabelControl | / |  | 147,465 | 4×13 |
| labelControl36 | LabelControl | (Kg) |  | 198,557 | 20×13 |
| butLoadInfo | SimpleButton | T.Nhận |  | 185,602 | 70×26 |
| labelControl34 | LabelControl | Cân nặng: |  | 46,557 | 56×16 |
| butNew | SimpleButton | Mới |  | 3,602 | 54×26 |
| labelControl35 | LabelControl | (Cm) |  | 198,577 | 30×16 |
| labelControl77 | LabelControl | Nhịp thở: |  | 50,510 | 52×16 |
| labelControl32 | LabelControl | (°C) |  | 198,538 | 25×16 |
| labelControl33 | LabelControl | (mmHg) |  | 197,465 | 48×16 |
| labelControl22 | LabelControl | (l/ph) |  | 197,442 | 31×16 |
| labelControl76 | LabelControl | SPO2: |  | 66,490 | 36×16 |
| xtabInfo02 | XtraTabPage | Tìm kiếm |  |  | 536×631 |
| butPrintPatientList | SimpleButton | In |  | 405,57 | 72×25 |
| butSearch | SimpleButton | Tìm |  | 340,57 | 64×25 |
| labelControl64 | LabelControl | CMND: |  | 42,60 | 44×16 |
| labelControl1 | LabelControl | Mã BN: |  | 43,12 | 43×16 |
| labelControl2 | LabelControl | Họ và tên: |  | 199,12 | 57×16 |
| labelControl3 | LabelControl | N.Sinh (Tuổi): |  | 4,36 | 82×16 |
| labelControl4 | LabelControl | Điện thoại: |  | 196,36 | 60×16 |
| xtabInfo03 | XtraTabPage | Hẹn tái khám |  |  | 536×631 |
| butPrintPatientAppoiment | SimpleButton | In |  | 446,52 | 61×24 |
| labelControl38 | LabelControl | Từ ngày: |  | 206,32 | 51×16 |
| labelControl39 | LabelControl | ~ |  | 374,32 | 8×16 |
| butSearchHen | SimpleButton | Tìm |  | 367,52 | 78×24 |
| labelControl23 | LabelControl | Mã BN: |  | 22,9 | 43×16 |
| labelControl28 | LabelControl | Họ và tên: |  | 157,9 | 57×16 |
| labelControl30 | LabelControl | N.Sinh: |  | 399,9 | 42×16 |
| labelControl37 | LabelControl | Đ.Thoại: |  | 16,32 | 49×16 |
| xtabInfo04 | XtraTabPage | C.Định Hẹn Trước |  |  | 536×631 |
| labelControl68 | LabelControl | Từ ngày: |  | 14,35 | 51×16 |
| labelControl69 | LabelControl | đến ngày |  | 182,35 | 51×16 |
| btnSearch_Before | SimpleButton | Tìm |  | 394,28 | 78×25 |
| labelControl70 | LabelControl | Mã BN: |  | 22,9 | 43×16 |
| labelControl71 | LabelControl | Họ và tên: |  | 176,9 | 57×16 |
| xtabInfo05 | XtraTabPage | Khám Sức Khỏe |  |  | 536×631 |
| colKSK_HuyDuyet | GridColumn | Hủy |  |  |  |
| labelControl31 | LabelControl | Công ty: |  | 28,30 | 48×16 |
| btnTim_BNKSK | SimpleButton | Tìm |  | 459,3 | 60×46 |
| labelControl75 | LabelControl | Họ và tên: |  | 19,7 | 57×16 |