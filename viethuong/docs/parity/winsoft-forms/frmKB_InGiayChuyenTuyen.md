# `frmKB_InGiayChuyenTuyen` — His \| In giấy chuyển tuyến

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_InGiayChuyenTuyen.cs` (loại `RibbonForm`)
- **Kích thước form:** 1155×487
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › In giấy chuyển tuyến
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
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
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_EThnicName | Dân tộc | `EThnicName` |
| col_CareerName | Nghề nghiệp | `CareerName` |
| col_EmployeeNameDoctor | Bác sỹ điều trị | `EmployeeNameDoctor` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_DepartmentName | Phòng điều trị | `DepartmentName` |
| col_PatientCode | ID BN | `PatientCode` |
| col_isUpdate | C.Nhật | `isUpdate` |
| col_isPrint | Đã In | `isPrint` |
| col_EmployeeName_Print | Người In | `EmployeeName_Print` |
| col_TimesPrint | Lần in | `TimesPrint` |
| col_EmployeeName_TTDV | TT Đơn Vị | `EmployeeName_TTDV` |
| col_Ma_TTDV_SoXoBHXH | Sổ xổ BHXH TT ĐV | `Ma_TTDV_SoXoBHXH` |
| colDepart_DepartmentCode | Mã KP | `DepartmentCode` |
| colDepart_DepartmentName | Khoa phòng | `DepartmentName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_Print | GridColumn | In |  |  |  |
| butOK | SimpleButton | Lấy số liệu |  | 612,3 | 99×25 |
| labelControl3 | LabelControl | Khoa phòng: |  | 282,7 | 70×14 |
| labelControl1 | LabelControl | ~ |  | 146,9 | 9×14 |
| labelControl2 | LabelControl | Ngày: |  | 6,9 | 31×14 |