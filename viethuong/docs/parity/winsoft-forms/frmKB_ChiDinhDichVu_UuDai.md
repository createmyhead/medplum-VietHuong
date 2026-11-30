# `frmKB_ChiDinhDichVu_UuDai` — Chỉ định ưu đãi dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)

- **Tiêu đề gốc trong mã:** Chỉ định ưu đãi dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ChiDinhDichVu_UuDai.cs` (loại `RibbonForm`)
- **Kích thước form:** 1086×595
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_SurviveSign_Allow_RefCode`, `p_suggested_view_for_patientReceiveid`, `pro_Del_SuggestedServiceReceipt`, `pro_GetServicePatient`, `pro_Ins_SuggestedServiceReceipt`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_ServiceName | Tên dịch vụ | `ServiceName` |
| col_Del | Chọn | `Del` |
| col_Quantity | SL | `Quantity` |
| col_DepartmentCode | Phòng Th. Hiện | `DepartmentCode` |
| gridColumn1 | Mã KP | `DepartmentCode` |
| gridColumn2 | Tên KP | `DepartmentName` |
| col_DisparityPrice | Chênh lệch | `DisparityPrice` |
| col_Status | Th.Hiện | `Status` |
| col_Paid | T.Toán | `Paid` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_ref_ObjectCode | Mã | `ObjectCode` |
| col_ref_ObjectName | Tên | `ObjectName` |
| col_UnitOf | ĐVT | `UnitOfMeasureCode` |
| col_RunNumber | STT | `RunNumber` |
| col_Promotions_Serial | Số Serial | `Promotions_Serial` |
| col_RowID | RowID | `RowID` |
| col_Amount | T.Tiền | `Amount` |
| col_ServicePrice | Đơn giá | `Price` |
| colEmployeeOrder_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colEmployeeOrder_EmployeeName | Bác sĩ chỉ định | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtPatientPay | TextEdit | 0 |  | 511,8 | 91×18 |
| Properties |  | A4 |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 865,6 | 65×23 |
| butNew | SimpleButton | F2 - Tiếp |  | 645,6 | 71×23 |
| labelControl4 | LabelControl | Ngày : |  | 6,10 | 32×13 |
| labelControl3 | LabelControl | T.Chi phí : |  | 137,10 | 49×13 |
| labelControl2 | LabelControl | BN chi trả: |  | 456,10 | 50×13 |
| butPrint | SimpleButton | F6 - In CĐ |  | 784,6 | 81×23 |
| labelControl1 | LabelControl | BHYT chi trả: |  | 285,10 | 62×13 |
| butSave | SimpleButton | F3 - Lưu |  | 716,6 | 68×23 |
| butDelete | SimpleButton | Xóa |  | 930,6 | 60×23 |
| butCancel | SimpleButton | Thoát |  | 990,6 | 58×23 |
| grMain | GroupControl | Danh sách dịch vụ |  | 0,260 | 1086×302 |
| TabPage_DVKT | XtraTabPage | Danh sách dịch vụ kỹ thuật - Ưu đãi |  |  | 1080×175 |
| labelControl5 | LabelControl | Bác sĩ chỉ định : |  | 7,7 | 73×13 |