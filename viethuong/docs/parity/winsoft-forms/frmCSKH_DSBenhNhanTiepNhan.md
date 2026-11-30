# `frmCSKH_DSBenhNhanTiepNhan` —  CSKH - Danh sách khách hàng đăng ký khám.

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Entry/frmCSKH_DSBenhNhanTiepNhan.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Chăm sóc KH › Danh sách bệnh nhân ĐK Khám
- **Phân hệ kế hoạch:** CSKH: SMS, email, người giới thiệu · Luồng A · Mục 5.14 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_PatientReceive`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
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
| col_Type_RowID | Mã | `RowID` |
| col_Type_TypeName | Loại bệnh nhân | `TypeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Tìm Kiếm |  | 0,0 | 880×487 |
| butExportToExcel | SimpleButton | Excel |  | 226,104 | 61×23 |
| labelControl19 | LabelControl | Loại KCB: |  | 12,81 | 50×14 |
| butOK | SimpleButton | Lấy số liệu |  | 65,104 | 92×23 |
| butPrint | SimpleButton | In |  | 158,104 | 67×23 |