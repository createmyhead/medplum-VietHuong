# `frmCSKHListSendSMS` —  CSKH - Gửi tin nhắn hẹn tái khám.

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Entry/frmCSKHListSendSMS.cs` (loại `RibbonForm`)
- **Kích thước form:** 1062×487
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Chăm sóc KH › Gửi tin nhắn SMS
- **Phân hệ kế hoạch:** CSKH: SMS, email, người giới thiệu · Luồng A · Mục 5.14 · GĐ A6
- **Mở các form:** [`frmKB_SendSMSContent`](frmKB_SendSMSContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_PatientReceive`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| collistSMS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| collistSMS_PatientCode | Mã bệnh nhân | `PatientCode` |
| collistSMS_PatientName | Họ & tên | `PatientName` |
| collistSMS_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| collistSMS_PatientGenderName | Giới tính | `PatientGenderName` |
| collistSMS_Content | Nội dung | `Content` |
| collistSMS_Result | T.Trạng | `Result` |
| collistSMS_WorkDate | Ngày Gửi | `WorkDate` |
| collistSMS_EmployeeName | Người gửi | `EmployeeName` |
| col_Type_RowID | Mã | `RowID` |
| col_Type_TypeName | Loại bệnh nhân | `TypeName` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_List_CreateDate | Ngày Vào | `CreateDate` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_PatientMobile | Điện thoại | `PatientMobile` |
| col_List_ObjectName | Đối Tượng | `ObjectName` |
| col_List_EThnicName | Dân tộc | `EThnicName` |
| col_List_CareerName | Nghề nghiệp | `CareerName` |
| col_List_PostingDate | Ngày khám | `PostingDate` |
| col_List_AppointmentDate | Ngày hẹn | `AppointmentDate` |
| col_List_DepartmentName | Phòng khám | `DepartmentName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Tìm Kiếm |  | 0,0 | 1062×487 |
| tabpage01 | XtraTabPage | Danh sách khách hàng |  |  | 738×436 |
| tabpage02 | XtraTabPage | Danh sách đã gửi SMS |  |  | 738×436 |
| btnPrintSMS | SimpleButton | In |  | 683,4 | 52×23 |
| groupAppointment | GroupControl | Nội Dung Hẹn Khám Bệnh |  | 5,143 | 301×316 |
| labelControl6 | LabelControl | : |  | 131,102 | 4×13 |
| labelControl3 | LabelControl | : |  | 131,76 | 4×13 |
| labelControl10 | LabelControl | : |  | 131,24 | 4×13 |
| labelControl12 | LabelControl | : |  | 131,50 | 4×13 |
| labelControl5 | LabelControl | (*) |  | 114,102 | 14×13 |
| labelControl2 | LabelControl | (*) |  | 114,76 | 14×13 |
| labelControl9 | LabelControl | (*) |  | 114,24 | 14×13 |
| labelControl7 | LabelControl | (*) |  | 114,50 | 14×13 |
| labelControl11 | LabelControl | Năm |  | 209,102 | 21×13 |
| labelControl13 | LabelControl | Nội dung tin SMS: |  | 6,131 | 98×14 |
| labelControl4 | LabelControl | Tháng |  | 81,102 | 30×13 |
| labelControl1 | LabelControl | Số ĐT đặt hẹn |  | 30,76 | 81×14 |
| labelControl8 | LabelControl | Hình thức tin nhắn |  | 8,24 | 103×14 |
| labelControl15 | LabelControl | Ngày tái khám |  | 43,50 | 68×13 |
| labelControl19 | LabelControl | Loại bệnh nhân : |  | 5,81 | 80×13 |
| butOK | SimpleButton | Lấy số liệu |  | 143,104 | 89×23 |
| butPrint | SimpleButton | In |  | 238,104 | 67×23 |