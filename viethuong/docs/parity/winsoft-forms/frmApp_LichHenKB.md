# `frmApp_LichHenKB` — His \| Quản lý lịch hẹn

- **Tiêu đề gốc trong mã:** THÔNG TIN HẸN KHÁM BỆNH
- **File nguồn:** `e.Medical/winHIS.Entry/frmApp_LichHenKB.cs` (loại `RibbonForm`)
- **Kích thước form:** 1261×677
- **Mở từ menu:** Tiếp nhận › Tiếp nhận - Nhận bệnh › Hẹn Khám Bệnh › Quản Lý Lịch Hẹn
- **Phân hệ kế hoạch:** Hẹn khám, đặt lịch online, app · Luồng A · Mục 5.13 · GĐ A6
- **Mở các form:** [`frmApp_ChiTietHenKB`](frmApp_ChiTietHenKB.md)
- **Stored procedure (qua BLL/DAL):** `p_AppOrder_CapNhat_PatientsAppointment_BSHenTK`, `p_AppOrder_Search_PatientsAppointmentOrder`, `p_AppOrder_View_ListPatientsAppointmentOrder`, `p_LogSMS_IU`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_STT | STT | `STT` |
| col_List_PostingDate | Ngày hẹn | `PostingDate` |
| col_List_PatientMobile | Điện thoại | `PatientMobile` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_PatientGender | Giới tính | `PatientGender` |
| col_List_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_List_EmployeeNameDoctor | Bác Sĩ | `EmployeeNameDoctor` |
| col_List_TenKhoa | Chuyên khoa | `TenKhoa` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_EThnicName | Dân tộc | `EThnicName` |
| col_List_CareerName | Nghề nghiệp | `CareerName` |
| col_List_RowID | RowID | `RowID` |
| col_List_isSMS | Gửi SMS | `isSMS` |
| col_List_isBHYT | BN BHYT | `isBHYT` |
| col_List_PostingDate_Start | PostingDate_Start | `PostingDate_Start` |
| col_List_PostingDate_End | PostingDate_End | `PostingDate_End` |
| col_List_PatientName_UnSign | PatientName_UnSign | `PatientName_UnSign` |
| col_List_CareerCode | CareerCode | `CareerCode` |
| col_List_EThnicID | EThnicID | `EThnicID` |
| col_List_NationalityID | NationalityID | `NationalityID` |
| col_List_Email | Email | `Email` |
| col_List_Appointment_Time | Thời gian | `Appointment_Time` |
| col_List_isDone | Xác nhận KB | `isDone` |
| col_List_isHenTK | Hẹn TK | `isHenTK` |
| colKP_MaKhoa | Mã KP | `MaKhoa` |
| colKP_TenKhoa | Khoa Phòng | `TenKhoa` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnTraCuu_SendSMS | SimpleButton | Gửi SMS |  | 1150,15 | 98×40 |
| tabPage01 | XtraTabPage | QUẢN LÝ ĐĂNG KÝ HẸN KHÁM |  |  | 1255×621 |
| schedulerControl_Appointment | SchedulerControl | LỊCH ĐĂNG KÝ HẸN KHÁM BỆNH |  | 0,0 | 1007×621 |
| labelControl1 | LabelControl | Ngày Hẹn Khám Bệnh |  | 11,6 | 119×14 |
| tabPage02 | XtraTabPage | TRA CỨU LỊCH HẸN BỆNH NHÂN |  |  | 1255×621 |
| Properties |  | BS hẹn TK |  |  |  |
| Properties |  | Đã xác nhận KB |  |  |  |
| Properties |  | Gửi SMS |  |  |  |
| Properties |  | Có BHYT |  |  |  |
| labelControl16 | LabelControl | Khoa: |  | 41,37 | 33×16 |
| labelControl15 | LabelControl | Bác sĩ: |  | 243,37 | 38×16 |
| labelControl38 | LabelControl | Từ ngày: |  | 531,15 | 50×14 |
| labelControl39 | LabelControl | ~ |  | 698,15 | 9×14 |
| labelControl28 | LabelControl | Họ và tên: |  | 223,15 | 58×14 |
| labelControl37 | LabelControl | Đ.Thoại: |  | 28,15 | 46×14 |
| btnTraCuu_FileExcel | SimpleButton | Xuất DS |  | 1003,15 | 106×40 |
| btnTraCuu_TimKiem | SimpleButton | Tìm Kiếm |  | 890,15 | 112×40 |