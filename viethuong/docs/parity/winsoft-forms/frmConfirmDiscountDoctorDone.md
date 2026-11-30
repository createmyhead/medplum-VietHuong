# `frmConfirmDiscountDoctorDone` — BC \| Chiết Khấu Bác Sĩ Thực Hiện

- **Tiêu đề gốc trong mã:** Chiết Khấu Bác Sĩ Khám Bệnh, CLS, Xét Nghiệm, PTTT
- **File nguồn:** `e.Medical/winHIS.Statistics/frmConfirmDiscountDoctorDone.cs` (loại `XtraForm`)
- **Kích thước form:** 1183×561
- **Mở từ menu:** Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu bác sỹ thực hiện khám bệnh, SA, PTTT, ...
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colListFilter_EmployeeName | Bác sỹ thực hiện | `EmployeeName` |
| colListFilter_EmployeeCode | gridColumn2 | `EmployeeCode` |
| colDoctorFilter_EmployeeName | Họ và tên bác sỹ | `EmployeeName` |
| col_ListDetail_PostingDate | Ngày khám | `PostingDate` |
| col_ListDetail_PatientCode | Mã BN | `PatientCode` |
| col_ListDetail_PatientName | Tên bệnh nhân | `PatientName` |
| col_ListDetail_PatientGenderName | Giới tính | `PatientGenderName` |
| col_ListDetail_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_ListDetail_ServiceName | Dịch vụ | `ServiceName` |
| col_ListDetail_ServicePrice | Đơn giá  + PT | `ServicePrice` |
| col_ListDetail_DiscountPer | CK % | `DiscountPer` |
| col_ListDetail_DiscountAmount | T.T CK | `DiscountAmount` |
| col_ListDetail_Check | Chọn | `Check` |
| col_ListDetail_EmployeeCodeDoing | BS Thực hiện | `EmployeeCodeDoing` |
| colView_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colView_EmployeeName | BS Thực hiện | `EmployeeName` |
| col_ListDetail_ServiceCode | Mã DV | `ServiceCode` |
| col_ListDetail_ReceiptID | ReceiptID | `ReceiptID` |
| col_ListDetail_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_ListDetail_RowID | RowID | `RowID` |
| col_ListDetail_Quantity | SL | `Quantity` |
| col_ListDetail_Amount | T.Tiền | `Amount` |
| col_ListDetail_DisparityPrice | Phụ Thu | `DisparityPrice` |
| col_ListDetail_ServicePrice_Root | Đơn Giá | `ServicePrice_Root` |
| col_ListDetail_ObjectCode | ObjectCode | `ObjectCode` |
| col_ListDetail_ObjectName | Đối tượng | `ObjectName` |
| colResultEmployeeName | Họ và tên bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| val |  | Bác sỹ |  |  |  |
| val2 |  | Loại dịch vụ |  |  |  |
| val3 |  | Tên dịch vụ |  |  |  |
| val4 |  | Tổng số ca |  |  |  |
| val5 |  | Ngày |  |  |  |
| val6 |  | Bác sỹ |  |  |  |
| val7 |  | Loại dịch vụ |  |  |  |
| val8 |  | Tên dịch vụ |  |  |  |
| val9 |  | Tổng số ca |  |  |  |
| val10 |  | Tổng tiền |  |  |  |
| val11 |  | Họ và tên |  |  |  |
| val12 |  | Năm sinh |  |  |  |
| val13 |  | Giới tính |  |  |  |
| val14 |  | Địa chỉ |  |  |  |
| val15 |  | Số ĐT |  |  |  |
| val16 |  | BÁC SỸ |  |  |  |
| val17 |  | Dịch vụ |  |  |  |
| val18 |  | Tổng tiền |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContent | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1177×532 |
| groupSearchResult | GroupControl | Dánh sách bác sỹ |  | 0,184 | 303×348 |
| groupSearchInfo | GroupControl | Dữ liệu tìm kiếm |  | 0,0 | 303×184 |
| Properties |  | Lấy báo cáo theo User thực hiện |  |  |  |
| Properties |  | DS Đã cập nhật |  |  |  |
| butClearFilter | SimpleButton | Clear |  | 223,149 | 75×26 |
| butSearchFilter | SimpleButton | Tìm kiếm |  | 138,149 | 83×26 |
| labelControl19 | LabelControl | Bác sỹ: |  | 45,51 | 38×14 |
| labelControl3 | LabelControl | Nhóm dịch vụ: |  | 4,72 | 79×14 |
| labelControl38 | LabelControl | Ngày khám: |  | 26,28 | 57×13 |
| labelControl39 | LabelControl | ~ |  | 188,28 | 8×13 |
| groupListPatient | GroupControl | Dánh sách bệnh nhân |  | 0,0 | 869×532 |
| butHuyDuyet | SimpleButton | Hủy Duyệt |  | 690,25 | 87×26 |
| butExcel | SimpleButton | Xuất Excel |  | 778,25 | 88×26 |
| Properties |  | Tất cả |  |  |  |
| butSaveIntro | SimpleButton | C.Nhật CK && BS |  | 574,25 | 115×26 |
| tabPageEdit | XtraTabPage | Cập nhật chiết khấu bác sĩ thực hiện khám bệnh, SA, PTTT |  |  | 1177×532 |
| tabPageReport | XtraTabPage | Thống kê báo cáo bác sĩ thực hiện khám bệnh, SA, PTTT |  |  | 1177×532 |
| pageDetail | XtraTabPage | Tổng Theo Ca |  |  | 862×503 |
| pageDiscount | XtraTabPage | Chi Tiết Chiết Khấu |  |  | 862×503 |
| pageGeneral | XtraTabPage | Tổng Hợp Chiết Khấu |  |  | 862×503 |
| groupControl1 | GroupControl | Dữ liệu thống kê chiết khấu |  | 0,0 | 309×532 |
| labelControl5 | LabelControl | BS thực hiện: |  | 10,50 | 75×14 |
| butPrint | SimpleButton | File Excel |  | 215,153 | 85×25 |
| cbDiscount | RadioButton | Chi phí CK |  | 142,130 | 79×18 |
| cbGeneral | RadioButton | Tổng hợp |  | 232,130 | 79×18 |
| cbDetail | RadioButton | CT SL Ca |  | 65,130 | 74×18 |
| labelControl4 | LabelControl | Nhóm dịch vụ: |  | 6,72 | 79×14 |
| labelControl2 | LabelControl | ~ |  | 192,28 | 8×13 |
| labelControl6 | LabelControl | Tiêu đề: |  | 39,93 | 46×14 |
| labelControl1 | LabelControl | Ngày báo cáo: |  | 15,28 | 70×13 |
| butClear | SimpleButton | Clear |  | 41,153 | 85×25 |
| butSearchReport | SimpleButton | Thống kê |  | 128,153 | 85×25 |