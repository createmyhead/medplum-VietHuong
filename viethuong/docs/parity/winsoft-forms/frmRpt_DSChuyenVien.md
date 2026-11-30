# `frmRpt_DSChuyenVien` — Thống kê chuyển tuyến

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmRpt_DSChuyenVien.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê bệnh nhân chuyển tuyến
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_DSTransfer`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_HospitalTransfer | Nơi chuyển đến | `HospitalTransfer` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_DateIn | Ngày vào | `DateIn` |
| col_DateMedical | Ngày khám | `DateMedical` |
| col_Symptoms | Triệu chứng | `Symptoms` |
| col_LabResult | Các chỉ định | `LabResult` |
| col_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_DrugUsed | Thuốc đã cấp | `DrugUsed` |
| col_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_Result | Tính trạng CV | `Result` |
| col_Reason | Lí do CV | `Reason` |
| col_DateTransfer | Ngày chuyển viện | `DateTransfer` |
| col_NumberSave | Số lưu trữ | `NumberSave` |
| col_NumberTransfer | Số chuyển viện | `NumberTransfer` |
| col_TransferExpediency | Phương tiện  | `TransferExpediency` |
| col_TransferFullName | Người đi cùng | `TransferFullName` |
| col_EmployeeName | Nhân viên nhập | `EmployeeName` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_MaTheBH | Mã thẻ BHYT | `MaTheBH` |
| col_FromDate | Từ ngày | `FromDate` |
| col_ToDate | Đến ngày | `ToDate` |
| col_PatientName | Tên bệnh nhân | `PatientName` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_EThnicName | Dân tộc | `EThnicName` |
| col_CareerName | Nghề nghiệp | `CareerName` |
| col_EmployeeNameDoctor | Bác sỹ điều trị | `EmployeeNameDoctor` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_DepartmentName | Phòng điều trị | `DepartmentName` |
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_Reason_Medical | Lý do: Thuốc | `Reason_Medical` |
| col_Reason_Services | Lý do: DVKT | `Reason_Services` |
| col_Reason_TTB | Lý do: TTB | `Reason_TTB` |
| col_Reason_Other | Lý do: Khác | `Reason_Other` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butOK | SimpleButton | Lấy số liệu |  | 644,2 | 86×23 |
| butPrint | SimpleButton | Xuất Excel |  | 731,2 | 81×23 |