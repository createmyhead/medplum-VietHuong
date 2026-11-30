# `frmHis_HSBA_HoSo` — HỒ SƠ KHÁM BỆNH

- **Tiêu đề gốc trong mã:** HỒ SƠ KHÁM BỆNH
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_HSBA_HoSo.cs` (loại `XtraForm`)
- **Kích thước form:** 1268×782
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmOpenFileDicom`](frmOpenFileDicom.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_HSBA_view_ResultService_Allow_Year`, `p_MedicalRecordOutput_File_View_RecordCode`, `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_PhieuLuongGia_View_By_MedicalRecordCode`, `p_MedicalRecord_TomTat_HSBA_View_By_MedicalRecordCode`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_ServiceRadiologyDetail_view_allow_RadRowID`, `p_hsba_Get_Prescriptions_YHHD_YHCT_Allow_Year`, `p_hsba_Get_RealMedicinesForPatients_Allow_Year`, `p_hsba_Get_ResultMedicalRecord_Out`, `pro_CheckTotalBHYT`, `pro_MedicalCare_View`, `pro_MedicalTreatments_View`, `pro_RealMedicinesEmergency`, `pro_RealMedicinesEmergencyDetail`, `pro_RealMedicinesEmergencyDetail_ForRealID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_DongY`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`, `pro_ResultMedicalRecord_DongY`, `pro_ResultRadiology`, `pro_ResultRadiology_View_XacNhanTH_YHCT_VLTL`, `pro_RptViewSurgeries`, `pro_RptViewSurgeriesForSuggestedID`, `pro_View_BangKeChiPhi_KCB`, `pro_View_BangKeChiPhi_KCB_Detail`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_tutruc_DateApproved | Ngày | `DateApproved` |
| col_cls_kq_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_cls_kq_EmployeeNameDoctorTH | B.Sỹ Thực hiện | `EmployeeNameDoctorTH` |
| col_cls_kq_ServiceCode | Mã DV | `ServiceCode` |
| col_cls_kq_ServiceName | Dịch Vụ | `ServiceName` |
| col_cls_kq_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| col_cls_kq_Status | Status | `Status` |
| col_cls_kq_ViewDicom | Dicom | `ServiceMenuID` |
| col_cls_kq_ReceiptID | ReceiptID | `ReceiptID` |
| col_cls_kq_ResultCode | ResultCode | `ResultCode` |
| col_cls_kq_CreateDateCD | Ngày CĐ | `CreateDateCD` |
| col_cls_kq_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| col_cls_kq_EmployeeNameDoctor | BS Chỉ định | `EmployeeNameDoctor` |
| col_cls_kq_TableName | TableName | `TableName` |
| col_cls_kq_ServiceMenuName | Nhóm | `ServiceMenuName` |
| col_cls_kq_ServiceMenuID | ID Nhóm | `ServiceMenuID` |
| col_cls_kq_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_cls_kq_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_ServiceName | Tên dịch vụ | `ServiceName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Quantity | SL | `Quantity` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_StatusName | Tình trạng | `StatusName` |
| col_EmployeeCodeDoctor | BS. Ch.Định | `EmployeeCodeDoctor` |
| colDV_EmployeeCodeDoctor | Mã | `EmployeeCode` |
| colDV_EmployeeNameDoctor | Bac sỹ | `EmployeeName` |
| col_CreateDateCD | Ngày Ch.Định | `CreateDateCD` |
| col_EmployeeCodeDoctor_TH | BS.Th.Hiện | `EmployeeCodeDoctor_TH` |
| colDV_EmployeeCodeDoctor_TH | Mã | `EmployeeCode` |
| colDV_EmployeeNameDoctor_TH | Bac sỹ | `EmployeeName` |
| col_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| col_DepartmentNameTH | Phòng Th.Hiện | `DepartmentNameTH` |
| col_DepartmentNameCD | Phòng Ch.Định | `DepartmentNameCD` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_DateIn | Ngày vào | `DateIn` |
| col_Chon | Chọn | `Chon` |
| col_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_ServiceCode | ServiceCode | `ServiceCode` |
| col_ReceiptID | ReceiptID | `ReceiptID` |
| col_Paid | TT. VP | `Paid` |
| col_ServiceMenuID | ServiceMenuID | `ServiceMenuID` |
| col_Status | Status | `Status` |
| col_TableName | TableName | `TableName` |
| col_KSK_Cty_isDuyet | KSK | `KSK_Cty_isDuyet` |
| col_STT | STT | `STT` |
| col_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_RowIDPrice | RowIDPrice | `RowIDPrice` |
| col_Add_BV01 | Add_BV01 | `Add_BV01` |
| colTD_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colTD_EmployeeNameDoctorTH | B.Sỹ Thực hiện | `EmployeeNameDoctorTH` |
| colTD_ServiceCode | Mã DV | `ServiceCode` |
| colTD_ServiceName | Dịch Vụ | `ServiceName` |
| colTD_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colTD_Status | Status | `Status` |
| colTD_ReceiptID | ReceiptID | `ReceiptID` |
| colTD_ResultCode | ResultCode | `ResultCode` |
| colTD_CreateDateCD | Ngày CĐ | `CreateDateCD` |
| colTD_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| colTD_EmployeeNameDoctor | BS Chỉ định | `EmployeeNameDoctor` |
| colTD_TableName | TableName | `TableName` |
| colMedicine_PostingDate | Ngày | `PostingDate` |
| colMedicine_ICD10_Name | Mã ICD10 | `ICD10_Name` |
| colMedicine_EmployeeNameDoctor | BS | `EmployeeNameDoctor` |
| colMedicine_isToaDungTrucTiep | Toa Tại Chỗ | `isToaDungTrucTiep` |
| colMedicine_isToaYHCT | Toa YHCT | `isToaYHCT` |
| colMedicine_isBV01 | BV01 | `isBV01` |
| colMedicine_RowID_General | RowID_General | `RowID_General` |
| colMedicine_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colMedicine_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colMedicine_ItemName | Thuốc - VTYT | `ItemName` |
| colMedicine_DateOfIssues | Ng. Cấp | `DateOfIssues` |
| colMedicine_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colMedicine_UsageName | Đường dùng | `UsageName` |
| colMedicine_Quantity | SL | `Quantity` |
| colMedicine_S_Tr_Ch_T | S_Tr_Ch_T | `S_Tr_Ch_T` |
| colMedicine_Cach_Dung | Cách dùng | `Cach_Dung` |
| colMedicine_ObjectCode | ObjectCode | `ObjectCode` |
| col_tutruc_RefCode | RefCode | `RefCode` |
| col_tutruc_DepartmentName | Phòng khám | `DepartmentName` |
| col_tutruc_RowID | RowID | `RowID` |
| col_tutruc_EmployeeNameDoctor | BS. Khám | `EmployeeNameDoctor` |
| col_tutruc_ObjectCode | ObjectCode | `ObjectCode` |
| col_tutruc_ItemName | Thuốc - VTYT | `ItemName` |
| col_tutruc_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_tutruc_UsageName | Đường dùng | `UsageName` |
| col_tutruc_DateOfIssues | Ng. Cấp | `DateOfIssues` |
| col_tutruc_Quantity | SL | `Quantity` |
| col_tutruc_DateApproved_Text | Ngày KĐ | `DateApproved_Text` |
| colMedicine_Out_PostingDate | Ngày | `PostingDate` |
| colMedicine_Out_ICD10_Name | Mã ICD10 | `ICD10_Name` |
| colMedicine_Out_EmployeeNameDoctor | BS | `EmployeeNameDoctor` |
| colMedicine_Out_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colMedicine_Out_ItemName | Thuốc - VTYT | `ItemName` |
| colMedicine_Out_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colMedicine_Out_UsageName | Đường dùng | `UsageName` |
| colMedicine_Out_DateOfIssues | Ng. Cấp | `DateOfIssues` |
| colMedicine_Out_S_Tr_Ch_T | Liều dùng | `S_Tr_Ch_T` |
| colMedicine_Out_Quantity | SL | `Quantity` |
| colMedicine_Out_Instruction | Cách dùng | `Instruction` |
| colMedicine_Out_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colXN_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colXN_EmployeeNameDoctorTH | B.Sỹ Thực hiện | `EmployeeNameDoctorTH` |
| colXN_ServiceCode | Mã DV | `ServiceCode` |
| colXN_ServiceName | Dịch Vụ | `ServiceName` |
| colXN_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colXN_Status | Status | `Status` |
| colXN_ReceiptID | ReceiptID | `ReceiptID` |
| colXN_ResultCode | ResultCode | `ResultCode` |
| colXN_CreateDateCD | Ngày CĐ | `CreateDateCD` |
| colXN_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| colXN_EmployeeNameDoctor | BS Chỉ định | `EmployeeNameDoctor` |
| colXN_TableName | TableName | `TableName` |
| colXN_ServiceCategoryName | Loại XN | `ServiceCategoryName` |
| colPTTT_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colPTTT_EmployeeNameDoctorTH | B.Sỹ Thực hiện | `EmployeeNameDoctorTH` |
| colPTTT_ServiceCode | Mã DV | `ServiceCode` |
| colPTTT_ServiceName | Dịch Vụ | `ServiceName` |
| colPTTT_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colPTTT_Status | Status | `Status` |
| colPTTT_ReceiptID | ReceiptID | `ReceiptID` |
| colPTTT_ResultCode | ResultCode | `ResultCode` |
| colPTTT_CreateDateCD | Ngày CĐ | `CreateDateCD` |
| colPTTT_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| colPTTT_EmployeeNameDoctor | BS Chỉ định | `EmployeeNameDoctor` |
| colPTTT_TableName | TableName | `TableName` |
| colTC_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colTC_EmployeeNameDoctorTH | B.Sỹ Thực hiện | `EmployeeNameDoctorTH` |
| colTC_ServiceCode | Mã DV | `ServiceCode` |
| colTC_ServiceName | Dịch Vụ | `ServiceName` |
| colTC_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colTC_Status | Status | `Status` |
| colTC_ReceiptID | ReceiptID | `ReceiptID` |
| colTC_ResultCode | ResultCode | `ResultCode` |
| colTC_CreateDateCD | Ngày CĐ | `CreateDateCD` |
| colTC_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| colTC_EmployeeNameDoctor | BS Chỉ định | `EmployeeNameDoctor` |
| colTC_TableName | TableName | `TableName` |
| colVLTL_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colVLTL_EmployeeNameDoctorTH | B.Sỹ Thực hiện | `EmployeeNameDoctorTH` |
| colVLTL_ServiceCode | Mã DV | `ServiceCode` |
| colVLTL_ServiceName | Dịch Vụ | `ServiceName` |
| colVLTL_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colVLTL_Status | Status | `Status` |
| colVLTL_ReceiptID | ReceiptID | `ReceiptID` |
| colVLTL_ResultCode | ResultCode | `ResultCode` |
| colVLTL_CreateDateCD | Ngày CĐ | `CreateDateCD` |
| colVLTL_PostingDateTH | Ngày Th.Hiện | `PostingDateTH` |
| coLVLTL_EmployeeNameDoctor | BS Chỉ định | `EmployeeNameDoctor` |
| coLVLTL_TableName | TableName | `TableName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 584,22 | 49×20 |
| txtBN_GioiTinh | TextEdit | Nam |  | 584,22 | 49×20 |
| txtBN_GioiTinh | TextEdit | Khác |  | 584,22 | 49×20 |
| grInfoPatient | GroupControl | THÔNG TIN BỆNH NHÂN |  | 0,0 | 1268×177 |
| labelControl22 | LabelControl | - Đến khám lúc:  |  | 113,113 | 90×14 |
| chk_allow_dot_dt | CheckBox | Xem lịch sử theo đợt KCB |  | 6,155 | 166×18 |
| chk_HSKSK | CheckBox | HS KSK CTy |  | 6,109 | 91×18 |
| labelControl54 | LabelControl | - Họ tên: |  | 87,24 | 50×14 |
| labelControl15 | LabelControl | - Ngày sinh: |  | 398,25 | 58×13 |
| labelControl53 | LabelControl | - Giới: |  | 541,24 | 31×14 |
| labelControl14 | LabelControl | - Nghề nghiệp: |  | 639,24 | 82×14 |
| labelControl52 | LabelControl | - Dân tộc: |  | 902,24 | 55×14 |
| labelControl13 | LabelControl | - Quốc tịch: |  | 1064,24 | 65×14 |
| labelControl8 | LabelControl | - MST: |  | 1064,69 | 31×13 |
| labelControl5 | LabelControl | - Email: |  | 273,69 | 35×13 |
| labelControl10 | LabelControl | - CMND: |  | 87,69 | 40×13 |
| labelControl6 | LabelControl | - Cơ quan/Cty: |  | 575,69 | 72×13 |
| labelControl2 | LabelControl | - Điện thoại: |  | 1064,44 | 67×14 |
| labelControl51 | LabelControl | - Địa chỉ: |  | 87,45 | 47×14 |
| labelControl20 | LabelControl | - Đối tượng: |  | 87,91 | 67×14 |
| labelControl16 | LabelControl | Nơi ĐK KCB BĐ: |  | 793,92 | 75×13 |
| labelControl7 | LabelControl | đến ngày: |  | 656,91 | 55×14 |
| labelControl4 | LabelControl | Từ ngày: |  | 521,91 | 50×14 |
| labelControl38 | LabelControl | - Số thẻ BHYT: |  | 273,91 | 84×14 |
| labelControl18 | LabelControl | Ch. đoán RV: |  | 627,133 | 64×13 |
| labelControl3 | LabelControl | - Q.Trình bệnh lý: |  | 113,135 | 97×14 |
| labelControl17 | LabelControl | Lý do khám: |  | 633,114 | 58×13 |
| labelControl1 | LabelControl | ra viện: |  | 396,113 | 40×14 |
| labelControl9 | LabelControl | ngày |  | 498,113 | 24×13 |
| labelControl11 | LabelControl | ngày |  | 271,113 | 24×13 |
| pageMedi_CLS_DV_KQ | XtraTabPage | KQ CLS, XN, PTTT, ... |  |  | 786×572 |
| pageMedi_CLS_DV_CD | XtraTabPage | Dịch vụ CSL CĐ |  |  | 786×572 |
| col_Edit | GridColumn | Upd |  |  |  |
| col_PrintKQ | GridColumn | In KQ |  |  |  |
| pageMedi_TruyenDich | XtraTabPage | Truyền Dịch |  |  | 786×572 |
| colTD_Preview | GridColumn | Xem KQ |  |  |  |
| pageMedi_ToaThuoc | XtraTabPage | Toa Thuốc PK |  |  | 786×572 |
| pageMedi_ThuocTuTruc | XtraTabPage | Thuốc Tủ Trực |  |  | 786×572 |
| col_tutruc_DepartmentCode | GridColumn | DepartmentCode |  |  |  |
| pageMedi_ToaMuaNgoai | XtraTabPage | Toa Mua Ngoài |  |  | 786×572 |
| pageMedi_XetNghiem | XtraTabPage | Xét Nghiệm |  |  | 786×572 |
| colXN_Preview | GridColumn | Xem KQ |  |  |  |
| pageMedi_PTTT | XtraTabPage | Phẫu Thuật, Thủ Thuật |  |  | 786×572 |
| colPTTT_Preview | GridColumn | Xem KQ |  |  |  |
| pageMedi_TiemChung | XtraTabPage | Tiêm Chủng |  |  | 786×572 |
| colTC_Preview | GridColumn | Xem KQ |  |  |  |
| pageMedi_VLTL | XtraTabPage | Vật Lý Trị Liệu |  |  | 786×572 |
| colVLTL_Preview | GridColumn | Xem KQ |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitMain | SplitContainerControl | splitContainerControl1 |  | 0,179 | 1034×603 |
| grMedicalHistory | GroupControl | Lịch sử KCB |  | 0,0 | 237×603 |
| labelControl12 | LabelControl | Năm: |  | 129,4 | 29×15 |
| but_toolHelp_InPhieu_LuongGiaHDCN | SimpleButton | In - Phiếu lượng giá hoạt động chức năng |  | 4,369 | 223×22 |
| but_toolHelp_InPhieu_Kham_CD_PHCN | SimpleButton | In - Phiếu Khám và CĐ PHCN |  | 4,346 | 223×22 |
| but_toolHelp_In_TomTatHSBA_KB | SimpleButton | In - Tóm tắt HSBA KCB |  | 4,392 | 223×22 |
| but_toolHelp_HSThongTuyen | SimpleButton | HS Thông Tuyến |  | 4,567 | 223×22 |
| but_toolHelp_BBTuVong | SimpleButton | BB Tử Vong |  | 4,507 | 223×22 |
| but_toolHelp_BBHoiChan | SimpleButton | BB Hội Chẩn |  | 4,484 | 223×22 |
| but_toolHelp_DiUngThuoc | SimpleButton | Dị ứng thuốc |  | 4,461 | 223×22 |
| but_toolHelp_In_GiayChuyenTuyen | SimpleButton | In - Giấy Chuyển tuyến |  | 4,438 | 223×22 |
| but_toolHelp_In_GiayRaVien | SimpleButton | In - Giấy xin ra viện |  | 4,415 | 223×22 |
| but_toolHelp_InPhieu_VLTL_PHCN | SimpleButton | In - Chỉ Định Trước VLTL - YHCT |  | 4,323 | 223×22 |
| but_toolHelp_In_InCD | SimpleButton | In - Chỉ định |  | 4,300 | 223×22 |
| but_toolHelp_In_HSBA | SimpleButton | In - Hồ sơ ngoại trú |  | 4,1 | 223×22 |
| but_toolHelp_SinhHieu | SimpleButton | In - Theo dõi dõi chỉ số sinh tồn |  | 4,185 | 223×22 |
| but_toolHelp_In_PhieuKham | SimpleButton | In - Phiếu khám bệnh |  | 4,24 | 223×22 |
| but_toolHelp_In_BKChiPhi_KCB | SimpleButton | BK - Chi phí KCB |  | 4,277 | 223×22 |
| but_toolHelp_In_GiayCamDoan | SimpleButton | In - Giấy cam đoan |  | 4,254 | 223×22 |
| but_toolHelp_In_PhieuTheoDoiTruyenDich | SimpleButton | In - Phiếu theo dõi truyền dịch |  | 4,231 | 223×22 |
| but_toolHelp_In_PhieuTheoDoiChucNangSong | SimpleButton | In - Phiếu theo dõi chức năng sống |  | 4,208 | 223×22 |
| but_toolHelp_In_PhieuCongKhaiPTTT | SimpleButton | In - Phiếu công khai PTTT |  | 4,162 | 223×22 |
| but_toolHelp_In_PhieuCongKhaiThuoc_DVKT | SimpleButton | In - Phiếu công khai DVKT và Thuốc |  | 4,139 | 223×22 |
| but_toolHelp_In_PhieuCongKhaiThuoc | SimpleButton | In - Phiếu công khai sử dụng thuốc |  | 4,116 | 223×22 |
| but_toolHelp_In_PhieuCongKhaiDVKT | SimpleButton | In - Phiếu công khai sử dụng DVKT |  | 4,93 | 223×22 |
| but_toolHelp_In_PhieuChamSoc | SimpleButton | In - Phiếu chăm sóc |  | 4,70 | 223×22 |
| but_toolHelp_In_PhieuTheoDoiDieuTri | SimpleButton | In - Phiếu theo dõi điều trị |  | 4,47 | 223×22 |