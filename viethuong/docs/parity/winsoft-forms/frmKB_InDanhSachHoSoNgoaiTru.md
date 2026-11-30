# `frmKB_InDanhSachHoSoNgoaiTru` — His \| Hồ sơ ngoại trú

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_InDanhSachHoSoNgoaiTru.cs` (loại `RibbonForm`)
- **Kích thước form:** 1021×487
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Hồ Sơ Bệnh Án Ngoại Trú
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmHoSoNgoaiTru_DieuChinh_KB`](frmHoSoNgoaiTru_DieuChinh_KB.md), [`frmHoSoNgoaiTru_DieuChinh_MAT`](frmHoSoNgoaiTru_DieuChinh_MAT.md), [`frmHoSoNgoaiTru_DieuChinh_RHM`](frmHoSoNgoaiTru_DieuChinh_RHM.md), [`frmHoSoNgoaiTru_DieuChinh_TMH`](frmHoSoNgoaiTru_DieuChinh_TMH.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_File_View_RecordCode`, `p_Medical_SurviveSign_Allow_RefCode`, `pro_MedicalCare_View`, `pro_MedicalTreatments_View`, `pro_ResultMedicalRecordForTreatments`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_search_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_search_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_search_PostingDate | Ngày | `PostingDate` |
| col_search_DepartmentName | Phòng khám | `DepartmentName` |
| col_search_EmployeeNameDoctor | Bác sĩ | `EmployeeNameDoctor` |
| col_search_EmployeeCodeDoctor | Mã Bác Sĩ | `EmployeeCodeDoctor` |
| col_search_ObjectCode | ObjectCode | `ObjectCode` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_TypeHSBA | Loại HSBA | `TypeHSBA` |
| col_search_KBHYT | Mã khoa | `KBHYT` |
| colKhoa_MaKhoa | Mã | `MaKhoa` |
| colKhoa_TenKhoa | Khoa | `TenKhoa` |
| colDepart_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colDepart_DepartmentName | Phòng khám | `DepartmentName` |
| colDepart_KBHYT | Mã KP BHYT | `KBHYT` |
| colDoctorFilter_EmployeeName | Họ và tên bác sỹ | `EmployeeName` |
| colObj_ObjectCode | ObjectCode | `ObjectCode` |
| colObj_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| cbxHoSoNgoaiTru |  | KB |  | 886,30 | 130×20 |
| cbxHoSoNgoaiTru |  | TMH |  | 886,30 | 130×20 |
| cbxHoSoNgoaiTru |  | MAT |  | 886,30 | 130×20 |
| cbxHoSoNgoaiTru |  | RHM |  | 886,30 | 130×20 |
| cbxHoSoNgoaiTru |  | YHCT |  | 886,30 | 130×20 |
| cbxHoSoNgoaiTru |  | KB |  | 886,30 | 130×20 |
| cbxHoSoNgoaiTru |  | KB |  | 886,30 | 130×20 |
| col_search_PrintHSBA | GridColumn | In |  |  |  |
| butPrintHSBA | SimpleButton | In HS |  | 505,27 | 80×26 |
| labelControl3 | LabelControl | Khoa: |  | 267,7 | 31×14 |
| labelControl50 | LabelControl | Phòng khám: |  | 510,7 | 72×14 |
| labelControl19 | LabelControl | Bác sỹ: |  | 10,32 | 38×14 |
| labelControl2 | LabelControl | Loại HS: |  | 836,31 | 44×14 |
| labelControl1 | LabelControl | Đối tượng: |  | 821,6 | 59×14 |
| Properties |  | Đã in |  |  |  |
| butSearchReciept | SimpleButton | Danh sách |  | 417,27 | 87×26 |
| lbFromDate | LabelControl | Ngày: |  | 17,8 | 31×14 |
| lbToDate | LabelControl | ~ |  | 152,9 | 8×13 |