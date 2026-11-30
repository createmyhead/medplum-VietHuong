# `frmThongKeToaBS` — Thống kê cấp toa bác sĩ

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmThongKeToaBS.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê toa thuốc theo bác sỹ
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridCol_ItemCode | Mã thuốc | `ItemCode` |
| gridCol_ItemName | Thuốc - VTTH | `ItemName` |
| gridCol_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| gridCol_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| gridCol_Active | Hoạt chất | `Active` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Quantity | Số lượng | `Quantity` |
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Họ tên | `PatientName` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_Morning | Sáng | `Morning` |
| col_Noon | Trưa | `Noon` |
| col_Afternoon | Chiều | `Afternoon` |
| col_Evening | Tối | `Evening` |
| col_Instruction | Cách dùng | `Instruction` |
| col_Amount | Thành tiền | `Amount` |
| col_PostingDate | Ngày cấp | `PostingDate` |
| col_InDate | Ngày khám | `InDate` |
| col_Symptoms | Chẩn đoán | `Symptoms` |
| colGe_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colGe_PatientCode | Mã BN | `PatientCode` |
| colGe_PatientName | Họ và tên | `PatientName` |
| colGe_PatientAddress | Địa chỉ | `PatientAddress` |
| colGe_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colGe_PatientGenderName | Giới tính | `PatientGenderName` |
| colGe_Amount | T.Tiền | `Amount` |
| colGe_PostingDate | Ngày khám | `PostingDate` |
| colGe_InDate | Ngày vào | `InDate` |
| colGe_EmployeeName | BS Khám | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Tìm kiếm |  | 0,0 | 297×526 |
| chkGeneral | CheckBox | Mẫu thống kê tổng hợp |  | 57,165 | 157×18 |
| labelControl2 | LabelControl | Bác sỹ : |  | 15,97 | 38×13 |
| labelControl1 | LabelControl | Mã BN : |  | 15,118 | 37×13 |
| btnPrint | SimpleButton | In Danh Sách |  | 197,187 | 93×31 |
| butPrint | SimpleButton | In Grid |  | 120,187 | 76×31 |
| butCount | SimpleButton | Lấy dữ liệu |  | 26,187 | 93×31 |
| labelControl3 | LabelControl | Thuốc : |  | 15,141 | 36×13 |
| groupControl1 | GroupControl | Danh sách toa thuốc |  | 0,0 | 697×526 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 999×526 |