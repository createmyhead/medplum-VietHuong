# `frmHis_View_DSHenKhamBenhOnline` — eMedPro - DANH SÁCH KHÁCH HÀNG ĐĂNG KÝ HẸN ONLINE

- **Tiêu đề gốc trong mã:** eMedPro - DANH SÁCH KHÁCH HÀNG ĐĂNG KÝ HẸN ONLINE
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_View_DSHenKhamBenhOnline.cs` (loại `XtraForm`)
- **Kích thước form:** 1512×717
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Hẹn khám, đặt lịch online, app · Luồng A · Mục 5.13 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_AppOrder_Search_PatientsAppointmentOrder`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_STT | STT | `STT` |
| col_List_PostingDate | Ngày hẹn | `PostingDate` |
| col_List_PatientMobile | Điện thoại | `PatientMobile` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_PatientGenderName | Giới tính | `PatientGender` |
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
| col_List_PatientGender | PatientGender | `PatientGender` |
| col_List_Email | Email | `Email` |
| col_List_Appointment_Time | Thời gian | `Appointment_Time` |
| col_List_ProvincialCode | ProvincialCode | `ProvincialCode` |
| col_List_DistrictCode | DistrictCode | `DistrictCode` |
| col_List_WardCode | WardCode | `WardCode` |
| col_List_DoctorCode | DoctorCode | `DoctorCode` |
| col_List_isDone | Xác nhận KB | `isDone` |
| col_List_PatientCode | Mã BN | `PatientCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | BS hẹn TK |  |  |  |
| Properties |  | Đã xác nhận KB |  |  |  |
| labelControl28 | LabelControl | Họ và tên: |  | 207,8 | 58×14 |
| labelControl37 | LabelControl | Đ.Thoại: |  | 12,8 | 46×14 |
| labelControl31 | LabelControl | Ngày hẹn: |  | 525,8 | 56×14 |
| btnHenOnline_Tim | SimpleButton | Danh Sách Hẹn |  | 941,2 | 118×25 |