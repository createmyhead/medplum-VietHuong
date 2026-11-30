# `frmVP_PhieuThuTien_KT` — Phiếu thu tiền viện phí (Công khám, Dịch vụ & Toa thuốc)

- **Tiêu đề gốc trong mã:** Phiếu thu tiền viện phí (Công khám, Dịch vụ & Toa thuốc)
- **File nguồn:** `e.Medical/winHIS.Entry/frmVP_PhieuThuTien_KT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1453×600
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmConfirmPatientBV01_VP_130`](frmConfirmPatientBV01_VP_130.md), [`frmExcelPathName`](frmExcelPathName.md), [`frmHis_TraTheBHYT_CMND`](frmHis_TraTheBHYT_CMND.md), [`frmLyDoHuyPhieuThu`](frmLyDoHuyPhieuThu.md), [`frmNoInvoice`](frmNoInvoice.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmVP_TinhTien`](frmVP_TinhTien.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_BanksAccount_Done_View_List`, `p_Banks_View_ObjBankAccountForCode_Date`, `pro_BanksAccount_KT_Del`, `pro_BanksTotalBV01`, `pro_CheckPatient_ThanhToanDot`, `pro_CheckTotalBHYT`, `pro_Del_BanksAccount`, `pro_GetBV01`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccount`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BanksAccountDetail_Item`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_CreateDate | Ngày | `CreateDate` |
| colHTTT_RowID_HinhThucTT | RowID | `RowID_HinhThucTT` |
| colHTTT_Name_HinhThucTT | Hình thức TT | `Name_HinhThucTT` |
| col_gt_IntroCode | Mã | `IntroCode` |
| col_gt_IntroName | Họ & tên | `IntroName` |
| col_gt_sex | Giới tính | `Sex` |
| col_gt_Mobile | Mobile | `Mobile` |
| col_gt_IDCard | Card | `IDCard` |
| col_gt_Address | Địa chỉ | `Address` |
| col_gt_Birthday | Ngày sinh | `Birthday` |
| col_gt_CareerCode | CareerCode | `CareerCode` |
| col_gt_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_gt_Note | Ghi chú | `Note` |
| col_Check | Thu | `Check` |
| col_ServiceName | Dịch vụ | `ServiceName` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_PatientPay | BN trả | `PatientPay` |
| col_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_Quantity | SL | `Quantity` |
| col_Amount | Thành tiền | `Amount` |
| col_ReceiptID | ID Chỉ Định | `RowID` |
| col_ReceiveID | Mã đăng ký | `ReceiveID` |
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_BHYTPay | BHYT Trả | `BHYTPay` |
| col_Status | Th.Hiện | `Status` |
| col_Paid | Paid | `Paid` |
| col_BanksAccountCode | Mã TT | `BanksAccountCode` |
| col_Cancel | Phiếu đã hủy | `Cancel` |
| col_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| col_ServiceGroupName | Nhóm  | `ServiceGroupName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_ServicePriceSalesOff | Miễn giảm | `ServicePriceSalesOff` |
| col_PatientPayReal | Thực thu | `PatientPayReal` |
| col_SYTPay | SYT Trả | `SYTPay` |
| col_PKPromotions_Amount | Ưu đãi | `PKPromotions_Amount` |
| col_PKPromotions_Amount_Disparity | Ưu đãi P.thu | `PKPromotions_Amount_Disparity` |
| col_Promotions_DV_Rate | DV_Rate | `Promotions_DV_Rate` |
| col_Promotions_BHYT_Rate | BHYT_Rate | `Promotions_BHYT_Rate` |
| col_Promotions_PThu_Rate | PThu_Rate | `Promotions_PThu_Rate` |
| col_WorkDateSuggested | Ngày Th.Hiện | `WorkDateSuggested` |
| col_RateBHYT_DV | Tỉ lệ TT | `RateBHYT_DV` |
| col_Medical_ItemName | Tên thuốc | `ItemName` |
| col_Medical_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Medical_Quantity | SL | `Quantity` |
| col_Medical_MedicalRecordCode | MedicalCode | `MedicalRecordCode` |
| col_Medical_UnitPrice | Đơn giá | `UnitPrice` |
| col_Medical_SalesPrice | Giá Bán | `SalesPrice` |
| col_Medical_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_Medical_ItemCode | Mã Thuốc | `ItemCode` |
| col_Medical_RateBHYT | Tỉ lệ TT | `RateBHYT` |
| col_Medical_PatientPay | BN Trả | `PatientPay` |
| col_Medical_BHYTPay | BHYT Trả | `BHYTPay` |
| col_Medical_Amount | Thành tiền | `Amount` |
| col_Medical_ReceiptID | RowID_ReceiptID | `ReceiptID` |
| col_Medical_RowIDPrice | RowIDPrice | `RowIDPrice` |
| col_Medical_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_Medical_ObjectName | Đối tượng | `ObjectName` |
| col_Medical_RowID | RowID | `RowID` |
| col_Medical_Check | Thu | `Check` |
| col_Medical_PatientPayReal | Thực thu | `PatientPayReal` |
| col_Medical_SYT | SYT Trả | `SYTPay` |
| col_Medical_Promotions_DV_Rate | DV_Rate | `Promotions_DV_Rate` |
| col_Medical_Promotions_BHYT_Rate | BHYT_Rate | `Promotions_BHYT_Rate` |
| col_Medical_Promotions_PThu_Rate | PThu_Rate | `Promotions_PThu_Rate` |
| col_Medical_PKPromotions_Amount | Ưu đãi | `PKPromotions_Amount` |
| col_Medical_PKPromotions_Amount_Disparity | Ưu đãi P.Thu | `PKPromotions_Amount_Disparity` |
| col_Medical_ServicePriceSalesOff | Miễn giảm | `ServicePriceSalesOff` |
| col_Medical_RateBHYT_DV | Tỉ lệ TT TH | `RateBHYT_DV` |
| colDetail_RowID | RowID | `RowID` |
| colDetail_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colDetail_PatientCode | Mã BN | `PatientCode` |
| colDetail_WorkingDateOrder | Ngày CĐ | `WorkingDateOrder` |
| colDetail_AmountOrder | Số tiền | `AmountOrder` |
| colDetail_EmployeeCodeOrder | Người chỉ định | `EmployeeCodeOrder` |
| colDetail_DepartmentCodeOrder | Phòng CĐ | `DepartmentCodeOrder` |
| colDetail_ObjectCode | Đối tượng | `ObjectCode` |
| colDetail_Check | Chọn | `Check` |
| colDetail_Done | Done | `Done` |
| colDetail_Paid | Paid | `Paid` |
| colDetail_EmployeeCode | Người thu tiền | `EmployeeCode` |
| colDetail_AmountReal | Số tiền | `AmountReal` |
| colDetail_WorkingDate | Ngày thu | `WorkingDate` |
| colDetail_RowIDNoteBook | Quyển sổ | `RowIDNoteBook` |
| colDetail_EmployeeCodeRePaid | Người hoàn trả | `EmployeeCodeRePaid` |
| colDetail_WorkingDateRePaid | Ngày hoàn trả | `WorkingDateRePaid` |
| colDetail_ReceiptNumber | Số HĐ | `ReceiptNumber` |
| colDetail_NoteRePaid | Lý do hoàn trả | `NoteRePaid` |
| colDetail_BanksAccountCode | Phiếu thanh toán | `BanksAccountCode` |
| colBC_thungan_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBC_thungan_EmployeeName | Thu ngân | `EmployeeName` |
| col_BanksCode_Done | Số Phiếu | `BanksAccountCode` |
| col_PatientCode_Done | ID BN | `PatientCode` |
| col_Description_Done | Ghi chú | `Description` |
| col_PatientName_Done | Họ và tên | `PatientName` |
| col_TotalReal_Done | Thực thu | `TotalReal` |
| col_BHYTPay_Done | BHYT Trả | `BHYTPay` |
| col_PatientPay_Done | Thu phí | `PatientPay` |
| col_Exemptions_Done | Miễn giảm | `Exemptions` |
| col_Cancel_Done | Tình Trạng hủy | `Cancel` |
| col_ObjectName_Done | Đối tượng | `ObjectName` |
| col_ReferenceCode_Done | ReferenceCode | `ReferenceCode` |
| col_EmployeeName | Người thu | `EmployeeName` |
| col_TotalSurcharge | Phụ thu | `TotalSurcharge` |
| col_RateExemptions | Tỉ lệ giảm | `RateExemptions` |
| col_RateSurcharge | Tỉ lệ phụ thu | `RateSurcharge` |
| col_IntroCode_Done | IntroCode | `IntroCode` |
| col_Serial | STT | `Serial` |
| col_TotalAmount | T.Tiền | `TotalAmount` |
| col_CashierCode | CashierCode | `CashierCode` |
| col_StatusReceive | StatusReceive | `StatusReceive` |
| col_Printer | In HĐ | `Printer` |
| col_NoInvoice | Số HĐ | `NoInvoice` |
| col_PostingDate_Done | Ngày thu | `PostingDate` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_SerialNumber | Số TT | `SerialNumber` |
| col_TotalPatientPay | Tạm ứng (Hoàn ứng) | `TotalPatientPay` |
| col_TotalBHYTPay | T.T BHYT | `TotalBHYTPay` |
| col_TotalSYTPay | SYT Trả | `TotalSYTPay` |
| col_TotalPromotions | Ưu đãi | `TotalPromotions` |
| col_NoteBookName | Quyển sổ | `NoteBookName` |
| col_EmployeeNameCancel | User Hoàn | `EmployeeNameCancel` |
| col_CancelDate | Ngày_Giờ Hoàn | `CancelDate` |
| col_InHoanTra | In Ph.Hoàn | `HoanTra` |
| col_RowID_HinhThucTT | HT Th.Toán | `RowID_HinhThucTT` |
| col_BN_DCT | BN ĐCT | `BN_DCT` |
| col_List_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_List_IdentityNo | STT | `STT` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_GenderName | Giới | `GenderName` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientBirthyear | Năm | `PatientBirthyear` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_CreateDate | Ngày vào | `CreateDate` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_Status | Tinh trang | `Status` |
| col_List_ObjectCode | Đối tượng | `ObjectCode` |
| col_List_ObjectCard | Check Thẻ BHYT | `ObjectCard` |
| col_List_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_List_PatientType | Loại BN | `PatientType` |
| col_List_ServiceCode | ServiceCode | `ServiceCode` |
| col_List_Statusrv | Tinh Trang RV | `Statusrv` |
| col_RowID | RowID_CT | `RowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbKyHieu_BL | LabelControl | KH BL:  |  | 90,3 | 9×13 |
| lbTHUOC_VTYT | LabelControl | 0 |  | 112,96 | 6×13 |
| lbAmountReal | LabelControl | Hoàn trả: |  | 18,165 | 60×14 |
| lbAmountReal | LabelControl | Thực thu: |  | 18,165 | 60×14 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN THANH TOÁN THEO ĐỢT. |  | 6,142 | 12×14 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN THANH TOÁN THEO ĐỢT VÀ ĐIỀU TRỊ TỦY. |  | 6,142 | 12×14 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN ĐIỀU TRỊ TỦY. |  | 6,142 | 12×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 574,23 | 59×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 574,23 | 59×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 574,23 | 59×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 6,114 | 34×14 |
| lbVC | LabelControl | 0 |  | 112,114 | 6×13 |
| txtAmountBHYT | TextEdit | 0 |  | 175,20 | 76×20 |
| txtAmountUuDai | TextEdit | 0 |  | 83,100 | 168×20 |
| lbVC | LabelControl | 0 |  | 112,114 | 6×13 |
| txtAmountBHYT | TextEdit | 0 |  | 175,20 | 76×20 |
| txtAmountUuDai | TextEdit | 0 |  | 83,100 | 168×20 |
| chkUnCheck_DVKT | CheckEdit | Bỏ chọn |  | 11,250 | 94×19 |
| chkUnCheck_DVKT | CheckEdit | Chọn tất cả |  | 11,250 | 94×19 |
| tabPageChoThu | XtraTabPage | Danh sách chờ thu |  |  | 1443×557 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1443×557 |
| labelControl21 | LabelControl | Ngày: |  | 17,13 | 29×13 |
| labelControl17 | LabelControl | ~ |  | 148,13 | 8×13 |
| butReload | SimpleButton | Tìm |  | 262,7 | 60×26 |
| groupControl5 | GroupControl | THÔNG TIN HÀNH CHÁNH |  | 1,3 | 638×190 |
| Properties |  | Trả BHYT |  |  |  |
| Properties |  | Giữ BHYT |  |  |  |
| labelControl54 | LabelControl | Ghi chú: |  | 114,143 | 47×16 |
| labelControl26 | LabelControl | Hình thức TT: |  | 444,120 | 70×15 |
| labelControl49 | LabelControl | SL Xe: |  | 537,167 | 35×14 |
| Properties |  | C.Cứu |  |  |  |
| Properties |  | Giấy CV |  |  |  |
| lbThanhToanDot | LabelControl | ... |  | 6,142 | 12×14 |
| lbTileBHYT | LabelControl |  0 %  |  | 6,114 | 34×14 |
| Properties |  | Tr Tuyến |  |  |  |
| labelControl20 | LabelControl | Số thẻ BHYT: |  | 87,74 | 76×14 |
| lbDiachi | LabelControl | Địa chỉ: |  | 124,50 | 39×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 523,27 | 48×14 |
| labelControl52 | LabelControl | Ngày BĐ 5 năm: |  | 425,73 | 88×14 |
| labelControl50 | LabelControl | Mã Q.Lợi: |  | 462,98 | 51×14 |
| labelControl19 | LabelControl | Ngày ra: |  | 282,121 | 45×14 |
| labelControl18 | LabelControl | Ngày vào: |  | 109,121 | 54×14 |
| labelControl30 | LabelControl | Nơi ĐK KCB: |  | 98,97 | 65×14 |
| labelControl15 | LabelControl | - |  | 331,72 | 4×14 |
| lbNamsinh | LabelControl | Ngày sinh: |  | 368,27 | 56×14 |
| lbHoten | LabelControl | Họ và Tên: |  | 102,27 | 61×14 |
| groupControl2 | GroupControl | Tổng hợp |  | 817,3 | 256×190 |
| labelControl3 | LabelControl | BN ĐC Trả: |  | 18,63 | 60×14 |
| labelControl4 | LabelControl | BHYT/ SYT: |  | 24,43 | 54×13 |
| labelControl2 | LabelControl | Tạm ứng: |  | 24,144 | 54×14 |
| lbAmountReal | LabelControl | Thực thu: |  | 18,165 | 60×14 |
| labelControl1 | LabelControl | Tổng tiền: |  | 20,23 | 58×14 |
| labelControl35 | LabelControl | Tỉ lệ miễn: |  | 21,122 | 57×14 |
| labelControl48 | LabelControl | / |  | 170,83 | 4×13 |
| labelControl16 | LabelControl | / |  | 170,23 | 4×13 |
| labelControl47 | LabelControl | / |  | 170,43 | 4×13 |
| labelControl44 | LabelControl | Ưu đãi: |  | 43,103 | 35×13 |
| labelControl11 | LabelControl | Thu phí/ P.Thu: |  | 4,83 | 74×13 |
| labelControl43 | LabelControl | Số tiền |  | 350,114 | 33×13 |
| lbKyHieu_BL | LabelControl | ... |  | 90,3 | 9×13 |
| groupControl1 | GroupControl | Chi tiết |  | 639,3 | 179×190 |
| lbMau | LabelControl | 0 |  | 112,150 | 6×13 |
| labelControl45 | LabelControl | : |  | 100,150 | 4×13 |
| labelControl46 | LabelControl | 8. Máu |  | 5,150 | 33×13 |
| labelControl70 | LabelControl | : |  | 100,132 | 4×13 |
| labelControl71 | LabelControl | : |  | 100,114 | 4×13 |
| lbVC | LabelControl | 0 |  | 112,114 | 6×13 |
| lbGiuong | LabelControl | 0 |  | 112,132 | 6×13 |
| labelControl75 | LabelControl | 6. Vận chuyển |  | 5,114 | 80×14 |
| labelControl77 | LabelControl | 7. P- giường |  | 5,132 | 68×14 |
| labelControl6 | LabelControl | 2. CĐHA |  | 5,42 | 42×13 |
| labelControl32 | LabelControl | : |  | 100,168 | 4×13 |
| labelControl42 | LabelControl | : |  | 100,96 | 4×13 |
| lbCDHA_TDCN | LabelControl | 0 |  | 112,42 | 6×13 |
| labelControl41 | LabelControl | : |  | 100,78 | 4×13 |
| lbKCB | LabelControl | 0 |  | 112,22 | 6×13 |
| labelControl40 | LabelControl | : |  | 100,61 | 4×13 |
| lbPT_TT | LabelControl | 0 |  | 112,78 | 6×13 |
| labelControl39 | LabelControl | : |  | 100,42 | 4×13 |
| lbKhac | LabelControl | 0 |  | 112,168 | 6×13 |
| lbTHUOC_VTYT | LabelControl | 0 |  | 112,96 | 6×13 |
| labelControl38 | LabelControl | : |  | 100,22 | 4×13 |
| lbXN | LabelControl | 0 |  | 112,61 | 6×13 |
| labelControl7 | LabelControl | 1. Khám bệnh |  | 5,24 | 77×14 |
| labelControl8 | LabelControl | 4. PT-TT |  | 5,78 | 41×13 |
| labelControl10 | LabelControl | 3. Xét nghiệm |  | 5,61 | 78×14 |
| labelControl22 | LabelControl | 9. Khác |  | 5,168 | 36×13 |
| labelControl9 | LabelControl | 5. Thuốc - VTYT |  | 5,96 | 94×14 |
| tabpageServices | XtraTabPage | Dịch vụ |  |  | 1067×291 |
| Properties |  | Thu phụ thu & DVKT + Thuốc ngoài BH |  |  |  |
| Properties |  | Bỏ chọn |  |  |  |
| tabpageItems | XtraTabPage | Thuốc - VTYT |  |  | 1067×291 |
| tabFeePayment | XtraTabPage | Tạm ứng |  |  | 1067×291 |
| Properties |  | Tổng CP |  |  |  |
| butPrintHD | SimpleButton | In HĐ |  | 687,5 | 77×26 |
| toolStrip_Option | ToolStrip | Tuỳ chọn |  | 1032,9 | 37×27 |
| tstripOptions_MenuInChiTiet | ToolStripMenuItem | Phiếu thu chi tiết |  |  | 397×24 |
| tstripOptions_MenuInTH | ToolStripMenuItem | In phiếu tổng chi phí theo nhóm DVKT |  |  | 397×24 |
| tstripOptions_MenuInTongDotDieuTri | ToolStripMenuItem | In phiếu tổng chi phí đợt điều trị |  |  | 397×24 |
| tstripOptions_MenuInPhuThu | ToolStripMenuItem | In phiếu thu phụ thu |  |  | 397×24 |
| tstripOptions_MenuInPrinter_Auto | ToolStripMenuItem | In phiếu thu tự động |  |  | 397×24 |
| tstripOptions_HienThiMayTinhTien | ToolStripMenuItem | Hiển thị form nhận tiền mặt (F8) |  |  | 397×24 |
| tstripOptions_Help | ToolStripMenuItem | + F1 - Tiếp ; F2 - Thu; F3 - Bỏ Qua |  |  | 397×24 |
| toolStripMenuItem1 | ToolStripMenuItem | + F6 - In Ph. Thu; F7 - In HĐ; F8 - Form Nhận Tiền |  |  | 397×24 |
| butInBV01 | SimpleButton | B.Kê VP / BV01 |  | 830,5 | 115×26 |
| labelControl13 | LabelControl | V.Viện: |  | 128,9 | 42×17 |
| Properties |  | Đóng HS |  |  |  |
| butReceipt | SimpleButton | Thu |  | 462,5 | 61×26 |
| butCancel | SimpleButton | Hoàn |  | 764,5 | 66×26 |
| butNew | SimpleButton | Tiếp |  | 393,5 | 69×26 |
| butInPT | SimpleButton | In phiếu |  | 604,5 | 83×26 |
| butIgnore | SimpleButton | Bỏ Qua |  | 523,5 | 81×26 |
| tabPageThongKe | XtraTabPage | Bảng kê thu tiền |  |  | 1443×557 |
| butSearch | SimpleButton | Tìm |  | 1073,4 | 73×26 |
| Properties |  | Ph. Hoàn |  |  |  |
| butInBangKeHD_TH | SimpleButton | In BK VP  + Thuốc BL |  | 1252,4 | 159×26 |
| butInBangKeHD | SimpleButton | In Bảng Kê |  | 1147,4 | 104×26 |
| butInputHD | SimpleButton | In HĐ |  | 1376,4 | 62×26 |
| labelControl28 | LabelControl | ~ |  | 174,10 | 9×14 |
| labelControl23 | LabelControl | Ngày: |  | 7,9 | 31×14 |
| labelControl5 | LabelControl | Mã số: |  | 318,10 | 35×14 |
| labelControl12 | LabelControl | Họ tên: |  | 450,10 | 42×14 |
| labelControl55 | LabelControl | Thu ngân: |  | 751,10 | 57×14 |
| labelControl14 | LabelControl | N.Sinh (tuổi): |  | 618,10 | 74×14 |
| label1 | Label | label1 |  | 330,4 | 35×13 |
| labelControl51 | LabelControl | labelControl51 |  | 406,4 | 69×13 |