# `frmDuoc_DanhSachDuyetThuoc` — Dược \| Danh sách toa thuốc đã duyệt

- **Tiêu đề gốc trong mã:** frmDanhSachDuyetThuoc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_DanhSachDuyetThuoc.cs` (loại `Form`)
- **Kích thước form:** 1138×530
- **Mở từ menu:** Dược › Dược nhà thuốc › Duyệt - Cấp phát thuốc › Danh sách toa thuốc đã duyệt
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_MedicinesForPatients_DongY`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_PatientName | Họ và Tên | `PatientName` |
| col_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_ObjectCode | ObjectCode | `ObjectCode` |
| col_Done | Cấp phát | `Done` |
| col_RowID | RowID | `RowID` |
| col_EmployeeName | User duyệt toa thuốc | `EmployeeName` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_DepartmentName | Phòng khám | `DepartmentName` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_isDongY | Đông Y | `isDongY` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_Delete | GridColumn | Hủy |  |  |  |
| labelControl1 | LabelControl | ~ |  | 170,13 | 8×13 |
| labelControl2 | LabelControl | Từ ngày : |  | 12,12 | 54×14 |