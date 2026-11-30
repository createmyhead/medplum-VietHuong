# `frm_KB_InGiayNghiHuongBHXH` — His \| Cấp giấy nghỉ hưởng BHXH

- **Tiêu đề gốc trong mã:** Tình hình tiêm chủng
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_KB_InGiayNghiHuongBHXH.cs` (loại `Form`)
- **Kích thước form:** 1129×415
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cấp giấy nghỉ hưởng BHXH
- **Phân hệ kế hoạch:** Danh mục, cấu hình, tiện ích · Luồng Chung · Mục 4 / 9 · GĐ 0
- **Mở các form:** [`frm_KB_InGiayNghiHuongBHXH_ChiTiet`](frm_KB_InGiayNghiHuongBHXH_ChiTiet.md)
- **Stored procedure (qua BLL/DAL):** `pro_PatientWaiting_CapGiayNghiBHXH`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | ID BN | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientGenderName | G.Tính | `PatientGenderName` |
| col_PostingDate | Ngày KB | `PostingDate` |
| col_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_EmployeeNameDoctor | BS Khám | `EmployeeNameDoctor` |
| col_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_DepartmentName | Khoa/Phòng | `DepartmentName` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| col_PatientType | PatientType | `PatientType` |
| col_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_FullName_Father | Họ và tên cha | `FullName_Father` |
| col_FullName_Mother | Họ và tên mẹ | `FullName_Mother` |
| col_Serial_BHYT | Số serial | `Serial_BHYT` |
| col_CompanyInfo | Thông Tin Đ.Vị | `CompanyInfo` |
| col_PatientBirthday | Ngày Sinh | `PatientBirthday` |
| col_PatientGender | G.Tính | `PatientGender` |
| col_TenCha | TenCha | `TenCha` |
| col_ChaMeNCS_Loai | ChaMeNCS_Loai | `ChaMeNCS_Loai` |
| col_OffDay | OffDay | `OffDay` |
| col_OffDay_From | OffDay_From | `OffDay_From` |
| col_OffDay_To | OffDay_To | `OffDay_To` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_TenKhoa | Khoa in BV01 | `TenKhoa` |
| col_WorkDate | Ngày Cấp | `WorkDate` |
| col_EmployeeName_Input | User cấp | `EmployeeName_Input` |
| col_Serial | Số Thẻ BHYT | `Serial` |
| col_SoXoBHXH | Số xổ BHXH | `SoXoBHXH` |
| col_Ma_TTDV_SoXoBHXH | TTDV Số xổ BHXH | `Ma_TTDV_SoXoBHXH` |
| col_NguoiDaiDien | Người đại diện | `NguoiDaiDien` |
| col_CCCD_NGAYCAP | CCCD_NgayCap | `cccd_so_ngaycap` |
| colDepartmentCode | Mã KP | `DepartmentCode` |
| colDepartmentName | Khoa phòng | `DepartmentName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In Grid |  | 855,4 | 84×24 |
| Properties |  | BN Không thẻ |  |  |  |
| butPrintGiayNghiBHXH | SimpleButton | In Giấy Nghỉ |  | 1021,4 | 103×24 |
| Properties |  | Đã cấp |  |  |  |
| labelControl2 | LabelControl | Kh.Phòng: |  | 285,9 | 57×14 |
| labelControl1 | LabelControl | ~ |  | 168,9 | 9×14 |
| labelControl38 | LabelControl | Ngày khám: |  | 4,9 | 64×14 |
| butRefesh | SimpleButton | Danh sách |  | 754,4 | 101×24 |