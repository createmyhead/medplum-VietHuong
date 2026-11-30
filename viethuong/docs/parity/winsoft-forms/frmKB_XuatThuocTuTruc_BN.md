# `frmKB_XuatThuocTuTruc_BN` — His \| Xuất Tủ Trực && Vật Tư BN

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_XuatThuocTuTruc_BN.cs` (loại `RibbonForm`)
- **Kích thước form:** 1285×595
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Xuất thuốc tủ Trực && Vật Tư
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDepart_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colDepart_DepartmentName | Phòng khám | `DepartmentName` |
| colDepart_KBHYT | Mã KP BHYT | `KBHYT` |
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

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl50 | LabelControl | Phòng khám: |  | 155,11 | 72×14 |
| Properties |  | DS Đã xuất thuốc |  |  |  |
| butSearchReciept | SimpleButton | Danh sách |  | 662,5 | 87×26 |
| lbFromDate | LabelControl | Ngày: |  | 17,11 | 31×14 |
| col_search_TuTruc | GridColumn | Thuốc && VTTH |  |  |  |