# `frmConfirmDiscount_NguoiGuiMau` — BC \| Chiết Khấu Người Gửi Mẫu

- **Tiêu đề gốc trong mã:** Chiết Khấu Bác Sỹ Giới Thiệu
- **File nguồn:** `e.Medical/winHIS.Statistics/frmConfirmDiscount_NguoiGuiMau.cs` (loại `XtraForm`)
- **Kích thước form:** 1006×561
- **Mở từ menu:** Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu người gửi mẫu
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_IntroName | Người gửi mẫu | `IntroName` |
| col_List_IntroCode | IntroCode | `IntroCode` |
| colDoctorFilter_IntroName | Họ và tên | `IntroName` |
| col_ListDetail_PostingDate | Ngày khám | `PostingDate` |
| col_ListDetail_PatientCode | Mã BN | `PatientCode` |
| col_ListDetail_PatientName | Tên bệnh nhân | `PatientName` |
| col_ListDetail_PatientGenderName | Giới tính | `PatientGenderName` |
| col_ListDetail_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_ListDetail_ServiceName | Dịch vụ | `ServiceName` |
| col_ListDetail_ServicePrice | Giá dịch vụ | `ServicePrice` |
| col_ListDetail_DiscountPer | CK % | `DiscountPer` |
| col_ListDetail_DiscountAmount | Chiết khấu | `DiscountAmount` |
| col_ListDetail_Check | Chọn | `Check` |
| col_ListDetail_IntroCode_GuiMau | Người gửi mẫu | `IntroCode_GuiMau` |
| colRef_GuiMau_IntroCode | IntroCode | `IntroCode` |
| colRef_GuiMau_IntroName | Người gửi mẫu | `IntroName` |
| col_ListDetail_ServiceCode | Mã DV | `ServiceCode` |
| col_ListDetail_ReceiptID | ReceiptID | `ReceiptID` |
| col_ListDetail_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_ListDetail_Quantity | SL | `Quantity` |
| col_ListDetail_Amount | T.Tiền | `Amount` |
| gridColumn1 | Người giới thiệu | `IntroName` |
| col_List_Quantity | Số ca | `Quantity` |
| col_List_TotalAmount | Tổng tiền | `TotalAmount` |
| col_List_ServiceName | Dịch vụ | `ServiceName` |
| colBC_GuiMau_IntroName | Họ và tên | `IntroName` |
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
| val2 |  | Người gửi mẫu |  |  |  |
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
| val13 |  | NGƯỜI GỬI MẪU |  |  |  |
| val14 |  | Dịch vụ |  |  |  |
| val15 |  | Tổng tiền |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContent | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1000×532 |
| groupSearchResult | GroupControl | Dánh sách người giử mẫu |  | 0,156 | 307×376 |
| groupSearchInfo | GroupControl | Dữ liệu tìm kiếm |  | 0,0 | 307×156 |
| Properties |  | DS Đã cập nhật |  |  |  |
| butClearSearch | SimpleButton | Clear |  | 205,122 | 77×26 |
| butSearchIntro | SimpleButton | Tìm kiếm |  | 122,122 | 82×26 |
| labelControl19 | LabelControl | Người gửi mẫu: |  | 8,50 | 84×14 |
| labelControl3 | LabelControl | Nhóm dịch vụ: |  | 13,73 | 79×14 |
| labelControl38 | LabelControl | Ngày khám: |  | 35,27 | 57×13 |
| labelControl39 | LabelControl | ~ |  | 196,27 | 8×13 |
| groupListPatient | GroupControl | Dánh sách bệnh nhân |  | 0,0 | 688×532 |
| butDelete | SimpleButton | Hủy |  | 614,22 | 69×26 |
| butExcel | SimpleButton | Xuất Excel |  | 476,22 | 88×26 |
| Properties |  | Tất cả |  |  |  |
| butSaveIntro | SimpleButton | C.Nhật CK && BS |  | 359,22 | 117×26 |
| tabPageEdit | XtraTabPage | Cập nhật chiết khấu người gửi mẫu |  |  | 1000×532 |
| tabPageReport | XtraTabPage | Thống kê BC người gửi mẫu |  |  | 1000×532 |
| pageDetail | XtraTabPage | Tổng Theo Ca |  |  | 665×503 |
| pageDiscount | XtraTabPage | Chi Tiết Chiết Khấu |  |  | 665×503 |
| pageGeneral | XtraTabPage | Tổng Hợp Chiết Khấu |  |  | 665×503 |
| groupControl1 | GroupControl | Dữ liệu thống kê chiết khấu |  | 0,0 | 329×532 |
| butPrint | SimpleButton | File Excel |  | 236,152 | 80×25 |
| cbDiscount | RadioButton | Chi phí CK |  | 162,129 | 79×18 |
| cbGeneral | RadioButton | Tổng hợp |  | 246,129 | 79×18 |
| cbDetail | RadioButton | CT SL Ca |  | 85,129 | 74×18 |
| labelControl5 | LabelControl | Người gửi mẫu: |  | 13,50 | 84×14 |
| labelControl4 | LabelControl | Nhóm dịch vụ: |  | 18,72 | 79×14 |
| labelControl2 | LabelControl | ~ |  | 205,28 | 8×13 |
| labelControl6 | LabelControl | Tiêu đề: |  | 51,96 | 46×14 |
| labelControl1 | LabelControl | Ngày báo cáo: |  | 27,28 | 70×13 |
| butClear | SimpleButton | Clear |  | 72,152 | 80×25 |
| butSearchReport | SimpleButton | Thống kê |  | 154,152 | 80×25 |
| tabPageAddIntroName | XtraTabPage | Thêm Người Gửi Mẫu |  |  | 1000×532 |