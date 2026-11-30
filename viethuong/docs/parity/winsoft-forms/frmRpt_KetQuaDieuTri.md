# `frmRpt_KetQuaDieuTri` — BC \| DS Bệnh nhân điều trị KB

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmRpt_KetQuaDieuTri.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Danh sách bệnh nhân điều trị khám bệnh
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Rpt_KetQuaDieuTri`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_CreateDate | Ngày Vào | `CreateDate` |
| col_List_PatientName | Họ tên bệnh nhân | `PatientName` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientGenderName | Giới tính | `PatientGenderName` |
| col_List_DiagnosisCode | C. Đoán ban đầu | `DiagnosisCode` |
| col_List_DiagnosisNameIn | ICD10 Vào | `DiagnosisNameIn` |
| col_List_ObjectName | Đối Tượng | `ObjectName` |
| col_List_DiagnosisNameOut | ICD10 Ra | `DiagnosisNameOut` |
| col_List_ResultName | Xử Trí | `ResultsName` |
| col_List_PatientAddress | Địa Chỉ | `PatientAddress` |
| col_List_AdvicesOut | T.Trạng Ra Về | `AdvicesOut` |
| col_List_EmployeeNameDoctor | BS Điều Trị | `EmployeeNameDoctor` |
| col_List_DepartmentName | Phòng Khám | `DepartmentName` |
| col_List_PatientMobile | Số ĐT | `PatientMobile` |
| col_List_NgayTaiKham | Ngày TK | `NgayTaiKham` |
| col_List_DateOfIssues | Ngày Cấp | `DateOfIssues` |
| col_Type_RowID | Mã | `RowID` |
| col_Type_TypeName | Loại bệnh nhân | `TypeName` |
| col_Part_RowID | Mã | `RowID` |
| col_Part_DepartmentCode | Mã Khoa Phòng | `DepartmentCode` |
| col_Part_DepartmentName | Khoa phòng | `DepartmentName` |
| col_Part_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| col_Part_Hide | Hide | `Hide` |
| col_List_Ten_TNTT | TNTT | `Ten_TNTT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Vào Viện |  | 0,0 | 880×487 |
| butPrintGrid | SimpleButton | In Grid |  | 238,148 | 68×30 |
| Properties |  | DS Hẹn tái khám |  |  |  |
| labelControl19 | LabelControl | Loại bệnh nhân: |  | 5,81 | 88×14 |
| butOK | SimpleButton | Lấy số liệu |  | 74,148 | 89×30 |
| labelControl1 | LabelControl | Khoa phòng: |  | 32,102 | 61×13 |
| butPrint | SimpleButton | In |  | 164,148 | 73×30 |