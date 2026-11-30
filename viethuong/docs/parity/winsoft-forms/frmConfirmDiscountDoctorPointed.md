# `frmConfirmDiscountDoctorPointed` — BC \| Chiết Khấu Bác Sĩ CĐ

- **Tiêu đề gốc trong mã:** Chiết Khấu Bác Sỹ Chỉ Định
- **File nguồn:** `e.Medical/winHIS.Statistics/frmConfirmDiscountDoctorPointed.cs` (loại `XtraForm`)
- **Kích thước form:** 1185×583
- **Mở từ menu:** Báo cáo › PageGroup_BCao04 › Chiết khấu bác sỹ › Chiết khấu bác sỹ chỉ định
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colListFilter_EmployeeName | Bác sỹ chỉ định | `EmployeeName` |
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
| col_ListDetail_ServicePrice_Root | Đơn giá | `ServicePrice_Root` |
| col_ListDetail_ObjectName | Đối tượng | `ObjectName` |
| col_ListDetail_ObjectCode | ObjectCode | `ObjectCode` |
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
| splitContent | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1179×554 |
| groupSearchResult | GroupControl | DS Bác Sĩ Chỉ Định |  | 0,178 | 296×376 |
| groupSearchInfo | GroupControl | Dữ liệu tìm kiếm |  | 0,0 | 296×178 |
| Properties |  | DS Đã cập nhật |  |  |  |
| Properties |  | Lấy báo cáo theo User chỉ định |  |  |  |
| butClearFilter | SimpleButton | Clear |  | 215,143 | 77×26 |
| butSearchFilter | SimpleButton | Tìm kiếm |  | 131,143 | 82×26 |
| labelControl19 | LabelControl | BS Chỉ Định: |  | 17,51 | 66×14 |
| labelControl3 | LabelControl | Nhóm dịch vụ: |  | 4,72 | 79×14 |
| labelControl38 | LabelControl | Ngày CĐ: |  | 36,28 | 47×13 |
| labelControl39 | LabelControl | ~ |  | 185,28 | 8×13 |
| groupListPatient | GroupControl | Bệnh Nhân \| Chi Tiết Dịch Vụ Kỹ Thuật |  | 0,0 | 878×554 |
| butHuyDuyet | SimpleButton | Hủy Duyệt |  | 698,25 | 87×26 |
| butExcel | SimpleButton | Xuất Excel |  | 786,25 | 88×26 |
| Properties |  | Tất cả |  |  |  |
| butCapNhatCK_BS | SimpleButton | C.Nhật CK && BS |  | 575,25 | 122×26 |
| tabPageEdit | XtraTabPage | Cập nhật chiết khấu bác sỹ chỉ định |  |  | 1179×554 |
| tabPageReport | XtraTabPage | Thống kê báo cáo bác sỹ chỉ định |  |  | 1000×532 |
| pageDetail | XtraTabPage | Tổng Theo Ca |  |  | 654×503 |
| pageDiscount | XtraTabPage | Chi Tiết Chiết Khấu |  |  | 654×503 |
| pageGeneral | XtraTabPage | Tổng Hợp Chiết Khấu |  |  | 654×503 |
| groupControl1 | GroupControl | Dữ liệu thống kê chiết khấu |  | 0,0 | 340×532 |
| labelControl5 | LabelControl | Bác sỹ CĐ: |  | 44,50 | 57×14 |
| butPrint | SimpleButton | File Excel |  | 261,153 | 76×26 |
| cbDiscount | RadioButton | Chi phí CK |  | 175,130 | 79×18 |
| cbGeneral | RadioButton | Tổng hợp |  | 262,130 | 79×18 |
| cbDetail | RadioButton | CT SL Ca |  | 101,130 | 74×18 |
| labelControl4 | LabelControl | Nhóm dịch vụ: |  | 22,72 | 79×14 |
| labelControl2 | LabelControl | ~ |  | 216,28 | 8×13 |
| labelControl6 | LabelControl | Tiêu đề báo cáo: |  | 8,93 | 93×14 |
| labelControl1 | LabelControl | Ngày báo cáo: |  | 31,28 | 70×13 |
| butClear_BCChiTiet | SimpleButton | Clear |  | 100,153 | 76×26 |
| butSearchReport | SimpleButton | Thống kê |  | 177,153 | 83×26 |