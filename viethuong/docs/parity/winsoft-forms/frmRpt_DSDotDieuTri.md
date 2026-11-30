# `frmRpt_DSDotDieuTri` — His \| DS BN điều trị && Đồng bộ HSBA

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmRpt_DSDotDieuTri.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › DS bệnh nhân điều trị && Đồng bộ web HSBA
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecord_hsba_view_allow_receiveID_recordCode`, `pro_Rpt_KetQuaDieuTri`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_CreateDate | Ngày Vào | `CreateDate` |
| col_List_PatientName | Họ tên bệnh nhân | `PatientName` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_DiagnosisCode | C. Đoán Ban đầu | `DiagnosisCode` |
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
| col_Type_RowID | Mã | `RowID` |
| col_Type_TypeName | Loại bệnh nhân | `TypeName` |
| col_Part_RowID | Mã | `RowID` |
| col_Part_DepartmentCode | Mã Khoa Phòng | `DepartmentCode` |
| col_Part_DepartmentName | Khoa phòng | `DepartmentName` |
| col_Part_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| col_Part_Hide | Hide | `Hide` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Lọc Dữ Liệu |  | 0,0 | 880×487 |
| butXml | SimpleButton | Sync Web HSBA |  | 200,128 | 105×30 |
| labelControl19 | LabelControl | Loại bệnh nhân: |  | 5,81 | 88×14 |
| butOK | SimpleButton | Lấy số liệu |  | 50,128 | 85×30 |
| labelControl1 | LabelControl | Khoa phòng: |  | 32,107 | 61×13 |
| butPrint | SimpleButton | In |  | 136,128 | 63×30 |