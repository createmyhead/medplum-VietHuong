# `frmConfirmPatientBV01_KhamBenh_130_DaInBV01` — BV01 \| DANH SÁCH LƯU BV01 KHOA KHÁM BỆNH

- **Tiêu đề gốc trong mã:** BV01 \| DANH SÁCH LƯU BV01 KHOA KHÁM BỆNH
- **File nguồn:** `e.Medical/winHIS.Entry/frmConfirmPatientBV01_KhamBenh_130_DaInBV01.cs` (loại `XtraForm`)
- **Kích thước form:** 1362×792
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmBHYT_ChiTietKQCLS`](frmBHYT_ChiTietKQCLS.md), [`frmBHYT_ChiTietKQXN`](frmBHYT_ChiTietKQXN.md), [`frmBHYT_DienBienLamSang`](frmBHYT_DienBienLamSang.md), [`frmBHYT_UploadHSGDBHYT_130`](frmBHYT_UploadHSGDBHYT_130.md), [`frmConfirmPatientBV01_TrungGio_DVKT`](frmConfirmPatientBV01_TrungGio_DVKT.md), [`frmHis_CapNhatThongTinBN`](frmHis_CapNhatThongTinBN.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `View_SearchItem`, `View_SearchService`, `p_130_xml1`, `p_130_xml11`, `p_130_xml13`, `p_130_xml2`, `p_130_xml3`, `p_130_xml4`, `p_130_xml5`, `p_HospitalTransfer_View_Obj_ReceiveID`, `p_MedicalRecordOff_BHXH_view_patientReceiveID`, `p_MedicalRecord_View_ForReceiveID_SortCongKham_ASC`, `p_Provincial_View_Code`, `p_ReportBHYT_Upd_Ma_LK`, `p_ReportBHYT_Upd_SendFile_ReportID`, `p_ReportBHYT_View_WaitingForDateBV01_Duyet`, `p_ServicePrice_View_ServiceRealNotGroupFor_BV`, `p_Type_ReportBHYTDetail_DienBienLamSang_IU`, `p_Type_ReportBHYTDetail_KetQuaCLS_IU`, `p_bhyt_CheckExistsDateIn_OutBV01`, `p_bhyt_Upd_ReportBHYT_CCHN_CD`, `p_view_ReportBH_List_Duyet`, `p_view_reportbhyt_qd697_byt2026`, `pro_CheckPatient_ThanhToanDot`, `pro_GetDate_ThanhToanDot`, `pro_Ins_SuggestedServiceReceipt`, `pro_ResultRadiology`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Check | In | `Check` |
| col_ServiceName | Dịch vụ | `ServiceName` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_PatientPay | BN ĐC Trả | `PatientPay` |
| col_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_Quantity | SL | `Quantity` |
| col_Amount | Thành tiền | `Amount` |
| col_RowID | RowID | `RowID` |
| col_ReceiveID | Mã đăng ký | `ReceiveID` |
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_BHYTPay | BHYT Trả | `BHYTPay` |
| col_Status | Th.Hiện | `Status` |
| col_Paid | Paid | `Paid` |
| col_Cancel | Phiếu đã hủy | `Cancel` |
| col_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| col_ServiceGroupName | Nhóm  | `ServiceGroupName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_RowIDPrice | RowIDPrice | `RowIDPrice` |
| col_ServiceCode_PK | Mã AX _BH | `ServiceCode_PK` |
| col_SODKGP | Số ĐK | `SODKGP` |
| col_SYTPay | SYT Trả | `SYTPay` |
| col_RateBHYT | % BHYT | `RateBHYT` |
| col_EmployeeCodeDoctor | Người TH | `EmployeeCodeDoctor` |
| colService_EmployeeCode | Mã | `EmployeeCode` |
| colService_EmployeeName | Bac sỹ | `EmployeeName` |
| colService_MaCCHN | MaCCHN | `MaCCHN` |
| col_SuggestedID | SuggestedID | `SuggestedID` |
| col_Remove_Service | Xóa | `Remove_Service` |
| col_NGAY_YL | Ngày YL | `NGAY_YL` |
| col_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_NGAY_KQ | Ngày KQ | `NGAY_KQ` |
| col_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_DepartmentCode | Ph.TH | `DepartmentCode` |
| colService_DepartmentCode_TH | Mã KP | `DepartmentCode` |
| colService_DepartmentName_TH | Phòng | `DepartmentName` |
| col_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| col_EmployeeCodeDoctor_CD | Bác Sỹ CĐ | `EmployeeCodeDoctor_CD` |
| colService_EmployeeCode_CD | Mã | `EmployeeCode` |
| colService_EmployeeName_CD | Bác sĩ | `EmployeeName` |
| colService_MaCCHN_CD | Mã CCHN | `MaCCHN` |
| col_EmployeeCode_EKip | EKip - TH | `EmployeeCode_EKip` |
| col_DepartmentCodeOrder | P. CĐ | `DepartmentCodeOrder` |
| colService_DepartmentCode_CD | Mã KP | `DepartmentCode` |
| colService_DepartmentName_CD | Phòng | `DepartmentName` |
| col_ServiceMenuID | Menu ID | `ServiceMenuID` |
| col_MachineID | Máy TH | `MachineID` |
| col_EmployeeCodeDoctor_DOCKQ | BS Đọc KQ | `EmployeeCodeDoctor_DOCKQ` |
| colService_EmployeeCode_DocKQ | Mã | `EmployeeCode` |
| colService_EmployeeName_DocKQ | Họ và tên | `EmployeeName` |
| colService_MaCCHN_DocKQ | Mã CCHN | `MaCCHN` |
| col_Medical_ItemName | Tên thuốc | `ItemName` |
| col_Medical_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Medical_Quantity | SL | `Quantity` |
| col_Medical_MedicalRecordCode | MedicalCode | `MedicalRecordCode` |
| col_Medical_UnitPrice | Giá | `UnitPrice` |
| col_Medical_SalesPrice | Giá Bán | `SalesPrice` |
| col_Medical_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_Medical_ItemCode | Mã Thuốc | `ItemCode` |
| col_Medical_RateBHYT | % BHYT | `RateBHYT` |
| col_Medical_PatientPay | BN Trả | `PatientPay` |
| col_Medical_BHYTPay | BHYT Trả | `BHYTPay` |
| col_Medical_Amount | Thành tiền | `Amount` |
| col_Medical_ReceiptID | RowID_ReceiptID | `ReceiptID` |
| col_Medical_RowIDPrice | RowIDPrice | `RowIDPrice` |
| col_Medical_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_Medical_ObjectName | Đối tượng | `ObjectName` |
| col_Medical_RowID | RowID | `RowID` |
| col_Medical_Check | In | `Check` |
| col_Medical_DateOfIssues | N.Cấp | `DateOfIssues` |
| col_Medical_Morning | S | `Morning` |
| col_Medical_Noon | Tr | `Noon` |
| col_Medical_Afternoon | C | `Afternoon` |
| col_Medical_Evening | T | `Evening` |
| col_Medical_Instruction | Cách dùng | `Instruction` |
| col_Medical_ObjectCode | Mã ĐT | `ObjectCode` |
| col_Medical_ItemCode_PK | Mã AX _BH | `ItemCode_PK` |
| col_Medical_SODKGP | Mã ĐV thầu | `SODKGP` |
| col_Medical_SYTPay | SYT Trả | `SYTPay` |
| col_Medical_EmployeeCodeDoctor | Bác sỹ KĐ | `EmployeeCodeDoctor` |
| colItem_EmployeeCode | Mã | `EmployeeCode` |
| colItem_EmployeeName | Bac sỹ | `EmployeeName` |
| col_Medical_NGAY_YL | Ngày YL | `NGAY_YL` |
| col_Medical_ActiveName | Hoạt chất | `ActiveName` |
| col_Medical_DepartmentCode | Mã KP KĐ | `DepartmentCode` |
| ref_Department_Item_Code | Mã KP | `DepartmentCode` |
| ref_Department_Item_Name | Phòng | `DepartmentName` |
| col_Medical_RateBHYT_DV_TH | TL TT TH | `RateBHYT_DV_TH` |
| col_Medical_T_BNTT | T_BNTT | `T_BNTT` |
| colTT_SendFile_ID | Mã | `SendFile_ID` |
| colTT_SendFile_Name | Trạng Thái | `SendFile_Name` |
| colPhong_TH_DepartmentCode | Mã KP | `DepartmentCode` |
| colPhong_TH_DepartmentName | Tên khoa phòng | `DepartmentName` |
| colTachToa_PatientCode | Mã BN | `PatientCode` |
| colTachToa_PatientName | Họ && Tên | `PatientName` |
| colTachToa_GenderName | Phái | `GenderName` |
| colTachToa_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colTachToa_DateInto | Ngày vào | `DateInto` |
| colTachToa_DateOut | Ngày ra | `DateOut` |
| colTachToa_ReportID | ReportID | `ReportID` |
| gridColumn1 | EmployeeCode | `EmployeeCode` |
| gridColumn2 | Bác sỹ | `EmployeeName` |
| colItems_ItemCode | Mã thuốc | `ItemCode` |
| colItems_ItemName | Thuốc - VTTH | `ItemName` |
| colItems_Active | Hoạt chất | `Active` |
| colItems_UsageUsageName | Đường dùng | `UsageName` |
| colItems_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItems_ItemCategoryName | Loại thuốc - VTTH | `ItemCategoryName` |
| colItems_UnitPrice | Giá mua | `UnitPrice` |
| colItems_BHYTPrice | Giá bán BHYT | `BHYTPrice` |
| colItems_Status | Status | `Status` |
| colItems_SafelyQuantity | SafelyQuantity | `SafelyQuantity` |
| colItems_RepositoryCode | RepositoryCode | `RepositoryCode` |
| colItems_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colItems_ListBHYT | DM BHYT | `ListBHYT` |
| colItems_RateBHYT | BHYT % | `RateBHYT` |
| colItems_DisparityPrice | Phụ thu | `DisparityPrice` |
| colItems_ListService | Dịch vụ | `ListService` |
| colItems_SODKGP | Số ĐK | `SODKGP` |
| colItems_Active_TT40 | Mã BC BHYT | `Active_TT40` |
| colItems_MaDauThau_PK | Mã ĐV thầu | `MaDauThau_PK` |
| colItems_MaBYT_PK | Mã BHYT PK | `MaBYT_PK` |
| colItems_GroupID_BHYT | GroupID_BHYT | `GroupID_BHYT` |
| colItems_AmountEnd | Tồn | `AmountEnd` |
| colItems_Hide_BV | Ẩn BV01 | `Hide_BV` |
| colSearch_RowID | RowID | `RowID` |
| colSearch_ServiceCode | Mã DV | `ServiceCode` |
| colSearch_ServiceName | Dịch vụ | `ServiceName` |
| colSearch_UnitPrice | Đơn giá | `UnitPrice` |
| colSearch_DisparityPrice | Chênh lệch | `DisparityPrice` |
| colSearch_ObjectCode | Mã đối tượng | `ObjectCode` |
| colSearch_ObjectName | Đối tượng | `ObjectName` |
| colSearch_DepartmentCode | Mã KP | `DepartmentCode` |
| colSearch_DepartmentName | Phòng thực hiện | `DepartmentName` |
| colSearch_MaDK_BHYT | Mã DV ĐK BHYT | `MaDK_BHYT` |
| colSearch_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_LOAIHINH_KCB_Ma | Mã | `Ma` |
| col_LOAIHINH_KCB_DienGiai | Diễn giải | `DienGiai` |
| col_DOITUONG_KCB_Ma | Mã | `Ma` |
| col_DOITUONG_KCB_DienGiai | Diễn giải | `DienGiai` |
| col_DOITUONG_KCB_RowID | RowID | `RowID` |
| col_DOITUONG_KCB_TrichDan | Trích dẫn | `TrichDan` |
| col_ListBS_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_ListBS_EmployeeName | Bác sỹ | `EmployeeName` |
| col_ICD10_RowID | Mã ICD10 | `RowID` |
| col_ICD10_DiagnosisName | ICD-10 kèm theo | `DiagnosisName` |
| col_ICD10 | Mã | `ICD10` |
| col_ICD10Name | Tên bệnh | `ICD10Name` |
| col_ICD10_Chon | Chọn | `Chon` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| col_KP_DepartmentCode | Mã KP | `DepartmentCode` |
| col_KP_DepartmentName | Tên khoa phòng | `DepartmentName` |
| col_PatientCode_Done | Mã BN | `PatientCode` |
| col_PatientName_Done | Tên bệnh nhân | `PatientName` |
| col_TotalReal_Done | Thực thu | `TotalReal` |
| col_BHYTPay_Done | BHYT Trả | `BHYTPay` |
| col_PatientPay_Done | Thu phí | `PatientPay` |
| col_Exemptions_Done | Miễn giảm | `Exemptions` |
| col_Cancel_Done | Tình Trạng hủy | `Cancel` |
| col_ObjectName_Done | Đối tượng | `ObjectName` |
| col_EmployeeName | User cập nhật | `EmployeeName` |
| col_TotalSurcharge | Phụ thu | `TotalSurcharge` |
| col_RateExemptions | Tỉ lệ giảm | `RateExemptions` |
| col_RateSurcharge | Tỉ lệ phụ thu | `RateSurcharge` |
| col_TotalAmount | Thành tiền | `TotalAmount` |
| col_PostingDate | Ngày làm HS | `PostingDate` |
| col_DateInto | Ngày vào | `DateInto` |
| col_DateOut | Ngày ra | `DateOut` |
| col_SendFile | Gửi GĐ | `SendFile` |
| col_SendFileName | T.Trạng | `SendFile` |
| col_EmployeeNameDoctor | Bác Sỹ | `EmployeeNameDoctor` |
| col_IUDate | Ngày cập nhật | `IUDate` |
| col_PostingDate_KB | Ngày KB | `PostingDate_KB` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_HS_KB | HS KB | `HS_KB` |
| col_DiagnosisCustom | CĐ ban đầu | `DiagnosisCustom` |
| col_Serial | Sổ thẻ | `Serial` |
| col_ReportID | Report_ID | `ReportID` |
| col_MA_LK | MA_LK | `MA_LK` |
| col_Ma_Ten_ICD10 | Ma_Ten_ICD10 | `Ma_Ten_ICD10` |
| col_Ma_Ten_ICD10_KT | Ma_Ten_ICD10_KT | `Ma_Ten_ICD10_KT` |
| col_TenKhoa | Khoa | `TenKhoa` |
| col_MA_KP_XML | MA_KP_XML | `MA_KP_XML` |
| colTT_TK_SendFile_ID | Mã | `SendFile_ID` |
| colTT_TK_SendFile_Name | Trạng Thái | `SendFile_Name` |
| col_search_ReportID | ReportID | `ReportID` |
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_CreateDate | Ngày | `CreateDate` |
| col_search_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_search_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_search_SendFile | SendFile | `SendFile` |
| col_search_MA_LK | MA_LK | `MA_LK` |
| col_search_Ten_PK | Phòng | `Ten_PK` |
| col_search_TenKhoa | Khoa | `TenKhoa` |
| col_ttdv_EmployeeCode | Mã | `EmployeeCode` |
| col_ttdv_EmployeeName | Họ && Tên | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTHUOC_VTYT | LabelControl | 0 |  | 333,27 | 6×15 |
| txtSuggestedID | TextEdit | 0 |  | 41,49 | 28×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 316,27 | 26×15 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN THANH TOÁN THEO ĐỢT. |  | 16,352 | 9×15 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN THANH TOÁN THEO ĐỢT VÀ ĐIỀU TRỊ TỦY. |  | 16,352 | 9×15 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN ĐIỀU TRỊ TỦY. |  | 16,352 | 9×15 |
| lbThanhToanDot_Ngay | LabelControl | Từ ngày:  |  | 16,368 | 9×15 |
| lbThanhToanDot_Ngay | LabelControl | Từ ngày:  |  | 16,368 | 9×15 |
| lbBMI | LabelControl | (  |  | 184,100 | 30×13 |
| lbBMI | LabelControl | (  |  | 184,100 | 30×13 |
| lbBMI | LabelControl | (  |  | 184,100 | 30×13 |
| lbBMI | LabelControl | (  |  | 184,100 | 30×13 |
| lbBMI | LabelControl | (  |  | 184,100 | 30×13 |
| lbBMI | LabelControl | (  |  | 184,100 | 30×13 |
| lbVC | LabelControl | 0 |  | 499,8 | 6×15 |
| txtSuggestedID | TextEdit | 0 |  | 41,49 | 28×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 316,27 | 26×15 |
| lbTileBHYT | LabelControl | BHYT  |  | 316,27 | 26×15 |
| pageDone_Info | XtraTabPage | Thông tin khám bệnh |  |  | 936×760 |
| tabpageServices | XtraTabPage | Dịch vụ |  |  | 904×308 |
| Properties |  | Tất cả |  |  |  |
| col_AddResultCLS | GridColumn | KQ |  |  |  |
| col_PrintKQ_CLS | GridColumn | In KQ |  |  |  |
| col_BanksAccountCode | GridColumn | Mã VP |  |  |  |
| tabpageItems | XtraTabPage | Thuốc |  |  | 904×308 |
| col_Medical_Remove | GridColumn | Xóa |  |  |  |
| butContinues | SimpleButton | Tiếp |  | 355,85 | 67×24 |
| labelControl47 | LabelControl | Tr.T: |  | 482,62 | 30×17 |
| butGuiHS_GD | SimpleButton | Gửi GĐ |  | 861,85 | 70×24 |
| butEdit | SimpleButton | F4 - Sửa |  | 499,85 | 70×24 |
| lbMau | LabelControl | 0 |  | 333,46 | 6×15 |
| labelControl69 | LabelControl | : |  | 490,46 | 3×17 |
| labelControl70 | LabelControl | : |  | 490,27 | 3×17 |
| labelControl71 | LabelControl | : |  | 490,8 | 3×17 |
| lbVC | LabelControl | 0 |  | 499,8 | 6×15 |
| lbGiuong | LabelControl | 0 |  | 499,27 | 6×15 |
| labelControl75 | LabelControl | 7. Vận chuyển |  | 407,8 | 82×16 |
| labelControl76 | LabelControl | 9. Khác |  | 407,46 | 40×15 |
| labelControl77 | LabelControl | 8. P- giường |  | 407,27 | 71×16 |
| labelControl80 | LabelControl | BS: |  | 342,114 | 17×15 |
| labelControl15 | LabelControl | Đ.Tượng: |  | 35,139 | 47×15 |
| labelControl45 | LabelControl | / |  | 199,114 | 4×17 |
| labelControl58 | LabelControl | Ngày CĐ/KQ: |  | 12,114 | 70×15 |
| labelControl79 | LabelControl | T.Lệ:  |  | 838,140 | 28×15 |
| labelControl78 | LabelControl | Mã Thầu: |  | 681,140 | 48×15 |
| labelControl74 | LabelControl | Mã: |  | 547,140 | 20×15 |
| labelControl53 | LabelControl | L.Dùng:  |  | 199,139 | 42×15 |
| labelControl60 | LabelControl | N.Cấp |  | 409,114 | 32×15 |
| colItems_SalesPrice | GridColumn | Giá dịch vụ |  |  |  |
| labelControl63 | LabelControl | T |  | 657,114 | 8×15 |
| labelControl59 | LabelControl | Ch |  | 607,114 | 14×15 |
| labelControl62 | LabelControl | Tr |  | 559,114 | 13×15 |
| labelControl61 | LabelControl | S |  | 516,114 | 6×15 |
| labelControl57 | LabelControl | SL |  | 700,114 | 13×15 |
| labelControl56 | LabelControl | D.Vụ/Thuốc:  |  | 8,88 | 66×15 |
| butCancel | SimpleButton | Hủy |  | 570,85 | 65×24 |
| labelControl52 | LabelControl | Ph.Thu/ Thực Thu: |  | 619,53 | 111×16 |
| labelControl33 | LabelControl | BHYT /SYT: |  | 664,31 | 66×15 |
| labelControl34 | LabelControl | T.Tiền/ BH: |  | 665,7 | 65×16 |
| labelControl32 | LabelControl | : |  | 327,46 | 3×17 |
| labelControl28 | LabelControl | : |  | 327,27 | 3×17 |
| labelControl41 | LabelControl | : |  | 327,8 | 3×17 |
| lbPT_TT | LabelControl | 0 |  | 333,8 | 6×15 |
| lbKhac | LabelControl | 0 |  | 499,46 | 6×15 |
| lbTHUOC_VTYT | LabelControl | 0 |  | 333,27 | 6×15 |
| labelControl29 | LabelControl | 4. PT-TT |  | 238,8 | 47×15 |
| labelControl30 | LabelControl | 6. Máu |  | 238,46 | 37×15 |
| labelControl31 | LabelControl | 5. Thuốc - VT |  | 238,27 | 83×16 |
| labelControl24 | LabelControl | 2. CĐHA |  | 78,27 | 48×15 |
| lbCDHA_TDCN | LabelControl | 0 |  | 170,27 | 6×15 |
| lbKCB | LabelControl | 0 |  | 170,8 | 6×15 |
| labelControl40 | LabelControl | : |  | 161,46 | 3×17 |
| labelControl39 | LabelControl | : |  | 161,27 | 3×17 |
| labelControl38 | LabelControl | : |  | 161,8 | 3×17 |
| lbXN | LabelControl | 0 |  | 170,46 | 6×15 |
| labelControl25 | LabelControl | 1. Khám bệnh |  | 78,8 | 79×16 |
| labelControl26 | LabelControl | 3. Xét nghiệm |  | 78,46 | 80×16 |
| butPrintBV | SimpleButton | In BV |  | 795,85 | 65×24 |
| butPrintServices | SimpleButton | In CĐ |  | 729,85 | 65×24 |
| butPrintItems | SimpleButton | In T.Thuốc |  | 636,85 | 92×24 |
| butReceipt | SimpleButton | F3 - Lưu |  | 423,85 | 75×24 |
| labelControl93 | LabelControl | Tiền lũy kế: |  | 664,261 | 66×16 |
| labelControl86 | LabelControl | Đối tượng thẻ: |  | 341,261 | 81×16 |
| labelControl87 | LabelControl | Loại KCB: |  | 35,261 | 57×16 |
| labelControl81 | LabelControl | / |  | 355,6 | 4×17 |
| labelControl68 | LabelControl | KQ Điều trị: |  | 24,190 | 68×16 |
| labelControl73 | LabelControl | Bác sỹ: |  | 51,214 | 41×16 |
| labelControl19 | LabelControl | Lời dặn: |  | 47,238 | 45×16 |
| labelControl84 | LabelControl | Nơi chuyển: |  | 197,167 | 65×15 |
| labelControl67 | LabelControl | TT Ra viện: |  | 25,167 | 67×16 |
| labelControl66 | LabelControl | Tai nạn: |  | 241,144 | 42×15 |
| labelControl20 | LabelControl | Xử trí: |  | 54,144 | 38×16 |
| groupBox1 | GroupBox | DH sinh tồn |  | 703,4 | 230×252 |
| labelControl92 | LabelControl | N.Thở (l/p): |  | 22,77 | 59×15 |
| labelControl90 | LabelControl | / |  | 124,35 | 5×16 |
| Properties |  | In ICD10 phiếu CĐ |  |  |  |
| labelControl55 | LabelControl | Nội dung: |  | 12,168 | 47×15 |
| labelControl2 | LabelControl | Mạch (l/p): |  | 26,14 | 55×15 |
| labelControl54 | LabelControl | Ngày TK: |  | 10,146 | 49×15 |
| Properties |  | In BV |  |  |  |
| Properties |  | In Tr.Chứng, cđ phụ, icd10 hiện tại |  |  |  |
| labelControl3 | LabelControl | Nhiệt độ (°C): |  | 12,57 | 69×15 |
| labelControl4 | LabelControl | HA (mmHg): |  | 17,35 | 64×15 |
| labelControl1 | LabelControl | C.Nặng (Kg): |  | 17,123 | 64×15 |
| labelControl18 | LabelControl | Ch.Cao (Cm): |  | 14,100 | 67×15 |
| lbBMI | LabelControl | (00.0) |  | 184,100 | 30×13 |
| labelControl27 | LabelControl | Ch.Đoán sơ bộ: |  | 4,75 | 88×16 |
| labelControl16 | LabelControl | P.P Đ.Trị: |  | 499,29 | 49×15 |
| labelControl48 | LabelControl | Lý do vv: |  | 41,29 | 51×15 |
| labelControl22 | LabelControl | Triệu chứng: |  | 19,52 | 73×16 |
| labelControl72 | LabelControl | Phòng: |  | 510,6 | 38×15 |
| labelControl23 | LabelControl | / |  | 211,6 | 4×17 |
| lbNgayKham | LabelControl | Ngày vào/KB/ra: |  | 2,6 | 90×15 |
| labelControl17 | LabelControl | ICD10 - KT: |  | 29,121 | 63×15 |
| labelControl21 | LabelControl | ICD-10: |  | 52,97 | 40×15 |
| pageDone_Patient | XtraTabPage | Danh sách đã lưu BV01 |  |  | 936×760 |
| col_Upd_MA_LK | GridColumn | Upd MaLK |  |  |  |
| butPrintGrid | SimpleButton | In Grid |  | 768,6 | 76×28 |
| labelControl46 | LabelControl | T.Trạng: |  | 447,11 | 41×15 |
| butExportToExcel | SimpleButton | Excel |  | 845,6 | 84×28 |
| Properties |  | Ngày vv |  |  |  |
| butSearch | SimpleButton | Tìm kiếm |  | 614,5 | 94×28 |
| labelControl64 | LabelControl | Đến ngày: |  | 177,11 | 49×15 |
| labelControl65 | LabelControl | Từ ngày: |  | 7,11 | 44×15 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitMain | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1362×792 |
| tabPage_DS_KB | XtraTabPage | DS Khám Bệnh |  |  | 409×760 |
| rdDaDuyet | RadioButton | Đã lưu BV |  | 49,47 | 77×19 |
| rdDaGuiGD | RadioButton | Đã gửi GĐ |  | 155,47 | 78×19 |
| butSearchReciept | SimpleButton | Danh sách |  | 307,10 | 95×27 |
| lbFromDate | LabelControl | Ngày: |  | 4,17 | 35×17 |
| lbToDate | LabelControl | ~ |  | 139,17 | 8×13 |
| tabPage_DS_HC | XtraTabPage | Thông Tin Hành Chính |  |  | 409×760 |
| labelControl94 | LabelControl | TT ĐV: |  | 32,391 | 39×15 |
| butView_GiayNghiBHXH | SimpleButton | Giấy nghỉ |  | 304,419 | 88×24 |
| butView_ChuyenVien | SimpleButton | HS CT |  | 225,419 | 78×24 |
| labelControl89 | LabelControl | Q/ Huyện: |  | 20,166 | 51×15 |
| labelControl88 | LabelControl | Tỉnh/tp: |  | 31,143 | 40×15 |
| labelControl91 | LabelControl | P/ Xã: |  | 42,189 | 29×14 |
| labelControl14 | LabelControl | M.Hưởng: |  | 252,212 | 51×15 |
| butHSBA | SimpleButton | HSBA |  | 198,26 | 58×22 |
| labelControl13 | LabelControl | Ngày T.Toán: |  | 212,329 | 68×15 |
| labelControl85 | LabelControl | Ng. BĐ 5năm: |  | 2,306 | 69×15 |
| labelControl83 | LabelControl | ngày miễn: |  | 264,284 | 52×15 |
| lbThanhToanDot_Ngay | LabelControl | ... |  | 16,368 | 9×15 |
| lbThanhToanDot | LabelControl | ... |  | 16,352 | 9×15 |
| labelControl51 | LabelControl | Mã Q.Lợi: |  | 229,306 | 51×15 |
| labelControl37 | LabelControl | Thu ngân: |  | 23,329 | 48×15 |
| Properties |  | C.Cứu |  |  |  |
| lbTileBHYT | LabelControl |  0 %  |  | 316,27 | 26×15 |
| labelControl49 | LabelControl | Từ ngày: |  | 27,284 | 44×15 |
| labelControl82 | LabelControl | - |  | 353,233 | 5×17 |
| labelControl50 | LabelControl | ~ |  | 162,280 | 8×17 |
| Properties |  | Giấy CV |  |  |  |
| Properties |  | Tr.Tuyến |  |  |  |
| labelControl36 | LabelControl | Mã KCB BĐ: |  | 3,234 | 68×15 |
| labelControl5 | LabelControl | Mã số: |  | 33,26 | 38×16 |
| labelControl35 | LabelControl | Số thẻ: |  | 38,212 | 33×15 |
| lbstt | Label | 00 |  | 385,212 | 22×17 |
| labelControl6 | LabelControl | Họ và tên: |  | 14,49 | 57×16 |
| labelControl11 | LabelControl | Địa chỉ: |  | 34,121 | 37×15 |
| labelControl7 | LabelControl | Giới tính: |  | 264,50 | 46×15 |
| labelControl9 | LabelControl | N.Sinh: |  | 165,74 | 36×15 |
| labelControl10 | LabelControl | Tuổi: |  | 284,74 | 26×15 |
| labelControl44 | LabelControl | Q. Tịch: |  | 270,96 | 40×15 |
| labelControl43 | LabelControl | D.Tộc: |  | 167,96 | 34×15 |
| labelControl42 | LabelControl | Ng.Nghiệp: |  | 16,96 | 55×15 |
| labelControl8 | LabelControl | Ngày sinh: |  | 19,74 | 52×15 |