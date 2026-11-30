# `frmConfirmDiscountIntro` — BC \| Chiết Khấu Người Giới Thiệu

- **Tiêu đề gốc trong mã:** Chiết Khấu Bác Sỹ Giới Thiệu
- **File nguồn:** `e.Medical/winHIS.Statistics/frmConfirmDiscountIntro.cs` (loại `XtraForm`)
- **Kích thước form:** 1200×608
- **Mở từ menu:** Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu bác sỹ giới thiệu
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_IntroName | Người giới thiệu | `IntroName` |
| col_ListDetail_PostingDate | Ngày khám | `PostingDate` |
| col_ListDetail_PatientCode | Mã BN | `PatientCode` |
| col_ListDetail_PatientName | Tên bệnh nhân | `PatientName` |
| col_ListDetail_PatientGenderName | Giới tính | `PatientGenderName` |
| col_ListDetail_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_ListDetail_ServiceName | Dịch vụ | `ServiceName` |
| col_ListDetail_ServicePrice | Đơn Giá + PT | `ServicePrice` |
| col_ListDetail_DiscountPer | CK % | `DiscountPer` |
| col_ListDetail_DiscountAmount | T. T CK | `DiscountAmount` |
| col_ListDetail_Check | Chọn | `Check` |
| col_ListDetail_IntroName | Người giới thiệu | `IntroName` |
| col_ListDetail_ServiceCode | Mã DV | `ServiceCode` |
| col_ListDetail_ReceiptID | ReceiptID | `ReceiptID` |
| col_ListDetail_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_ListDetail_RowID | RowID | `RowID` |
| col_ListDetail_Quantity | SL | `Quantity` |
| col_ListDetail_Amount | T. Tiền | `Amount` |
| col_ListDetail_ServicePrice_Root | Đơn giá | `ServicePrice_Root` |
| col_ListDetail_DisparityPrice | Phụ Thu | `DisparityPrice` |
| col_ListDetail_ObjectCode | ObjectCode | `ObjectCode` |
| col_ListDetail_ObjectName | Đối tượng | `ObjectName` |
| gridColumn1 | Người giới thiệu | `IntroName` |
| col_List_Quantity | Số ca | `Quantity` |
| col_List_TotalAmount | Tổng tiền | `TotalAmount` |
| col_List_ServiceName | Dịch vụ | `ServiceName` |
| col_IntroCode | Mã | `IntroCode` |
| col_IntroName | Họ tên | `IntroName` |
| col_Sex | Giới tính | `Sex` |
| col_Mobile | Điện thoại | `Mobile` |
| col_IDCard | TAX/CMND | `IDCard` |
| col_Address | Địa chỉ | `Address` |
| col_Birthday | Ngày sinh | `Birthday` |
| col_Career | Nghề nghiệp | `CareerCode` |
| col_Note | Ghi chú | `Note` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| val |  | Ngày |  |  |  |
| val2 |  | NGƯỜI GIỚI THIỆU |  |  |  |
| val3 |  | Bác sỹ |  |  |  |
| val4 |  | Loại dịch vụ |  |  |  |
| val5 |  | Tên dịch vụ |  |  |  |
| val6 |  | Tổng |  |  |  |
| val7 |  | Tổng tiền |  |  |  |
| val8 |  | Họ và tên |  |  |  |
| val9 |  | Năm sinh |  |  |  |
| val10 |  | Giới tính |  |  |  |
| val11 |  | Địa chỉ |  |  |  |
| val12 |  | Số ĐT |  |  |  |
| val13 |  | NGƯỜI GIỚI THIỆU |  |  |  |
| val14 |  | Dịch vụ |  |  |  |
| val15 |  | Tổng tiền |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContent | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1193×572 |
| groupSearchResult | GroupControl | Dánh sách người giới thiệu |  | 0,156 | 307×416 |
| groupSearchInfo | GroupControl | Dữ liệu tìm kiếm |  | 0,0 | 307×156 |
| Properties |  | DS Đã cập nhật |  |  |  |
| butClearSearch | SimpleButton | Clear |  | 205,122 | 77×26 |
| butSearchIntro | SimpleButton | Tìm kiếm |  | 122,122 | 82×26 |
| labelControl19 | LabelControl | Người giới thiệu: |  | 2,51 | 103×18 |
| labelControl3 | LabelControl | Nhóm dịch vụ: |  | 13,74 | 95×18 |
| labelControl38 | LabelControl | Ngày khám: |  | 35,28 | 75×17 |
| labelControl39 | LabelControl | ~ |  | 196,28 | 9×16 |
| groupListPatient | GroupControl | Dánh sách bệnh nhân |  | 0,0 | 880×572 |
| butHuyDuyet | SimpleButton | Hủy Duyệt |  | 701,24 | 87×26 |
| butExcel | SimpleButton | Xuất Excel |  | 789,24 | 88×26 |
| Properties |  | Tất cả |  |  |  |
| butSaveIntro | SimpleButton | C.Nhật CK && BS |  | 583,24 | 117×26 |
| tabPageEdit | XtraTabPage | Cập nhật chiết khấu bác sỹ giới thiệu |  |  | 1193×572 |
| tabPageReport | XtraTabPage | Thống kê báo cáo bác sỹ giới thiệu |  |  | 1193×572 |
| pageDetail | XtraTabPage | Tổng Theo Ca |  |  | 857×536 |
| pageDiscount | XtraTabPage | Chi Tiết Chiết Khấu |  |  | 857×536 |
| pageGeneral | XtraTabPage | Tổng Hợp Chiết Khấu |  |  | 857×536 |
| groupControl1 | GroupControl | Dữ liệu thống kê chiết khấu |  | 0,0 | 329×572 |
| butPrint | SimpleButton | File Excel |  | 236,152 | 80×25 |
| cbDiscount | RadioButton | Chi phí CK |  | 162,129 | 94×22 |
| cbGeneral | RadioButton | Tổng hợp |  | 246,129 | 92×22 |
| cbDetail | RadioButton | CT SL Ca |  | 85,129 | 90×22 |
| labelControl5 | LabelControl | Người giới thiệu: |  | 7,50 | 103×18 |
| labelControl4 | LabelControl | Nhóm dịch vụ: |  | 18,72 | 95×18 |
| labelControl2 | LabelControl | ~ |  | 205,28 | 9×16 |
| labelControl6 | LabelControl | Tiêu đề: |  | 51,96 | 55×18 |
| labelControl1 | LabelControl | Ngày báo cáo: |  | 27,28 | 90×17 |
| butClear | SimpleButton | Clear |  | 72,152 | 80×25 |
| butSearchReport | SimpleButton | Thống kê |  | 154,152 | 80×25 |
| tabPageAddIntroName | XtraTabPage | Thêm bác sỹ giới thiệu |  |  | 1193×572 |