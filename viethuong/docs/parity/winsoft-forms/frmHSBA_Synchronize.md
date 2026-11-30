# `frmHSBA_Synchronize` — Upload HSBA Online

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmHSBA_Synchronize.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** HSBA › Tra cứu hồ sơ bệnh án › Hồ sơ khám bệnh (Online)
- **Phân hệ kế hoạch:** Đồng bộ HSBA cloud (Medplum thay thế) · Luồng Chung · Mục 6.11 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`, `pro_ResultRadiology`, `pro_RptViewSurgeries`, `pro_RptViewSurgeriesForSuggestedID`, `pro_View_Treatment_Info`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_CreateDate | Ngày Vào | `CreateDate` |
| col_List_PatientName | Họ tên bệnh nhân | `PatientName` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_DiagnosisCode | C. Đoán sơ bộ | `DiagnosisCode` |
| col_List_DiagnosisNameIn | ICD10 Vào | `DiagnosisNameIn` |
| col_List_ObjectName | Đối Tượng | `ObjectName` |
| col_List_DiagnosisNameOut | ICD10 Ra | `DiagnosisNameOut` |
| col_List_ResultName | Xử Trí | `ResultsName` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_AdvicesOut | T.Trạng Ra Về | `AdvicesOut` |
| col_List_Chon | Chọn | `Chon` |
| col_List_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_List_EmployeeNameDoctor | BS Điều Trị | `EmployeeNameDoctor` |
| col_List_DepartmentName | Phòng Khám | `DepartmentName` |
| col_List_MaKhoa | MaKhoa | `MaKhoa` |
| col_List_PatientMobile | Điện thoại | `PatientMobile` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Lọc Dữ Liệu |  | 0,0 | 880×487 |
| Properties |  | Đã upload |  |  |  |
| labelControl1 | LabelControl | đến ngày |  | 165,14 | 51×14 |
| labelControl38 | LabelControl | Từ ngày: |  | 8,14 | 50×14 |
| butSyncCloud | SimpleButton | Sync HSBA |  | 557,6 | 105×30 |
| butOK | SimpleButton | Lấy số liệu |  | 407,6 | 85×30 |
| butPrint | SimpleButton | In |  | 493,6 | 63×30 |
| Properties |  | ALL |  |  |  |