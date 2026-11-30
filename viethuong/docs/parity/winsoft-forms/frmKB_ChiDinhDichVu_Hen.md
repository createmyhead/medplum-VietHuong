# `frmKB_ChiDinhDichVu_Hen` — Chỉ định hẹn dịch vụ [kỹ thuật] (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)

- **Tiêu đề gốc trong mã:** Chỉ định hẹn dịch vụ [kỹ thuật] (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ChiDinhDichVu_Hen.cs` (loại `RibbonForm`)
- **Kích thước form:** 1186×595
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chỉ định dịch vụ kỹ thuật · Luồng A · Mục 5.3 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `View_SearchService`, `p_Medical_SurviveSign_Allow_RefCode`, `pro_Del_SuggestedServiceReceipt`, `pro_Ins_SuggestedServiceReceipt_Appointment`, `pro_ResultMedicalRecord`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_SuggestedID_Appointment | SuggestedID_Appointment | `SuggestedID_Appointment` |
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_ServiceName | Tên dịch vụ | `ServiceName` |
| col_Quantity | S.Lượng | `Quantity` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_ref_ObjectCode | Mã | `ObjectCode` |
| col_ref_ObjectName | Tên | `ObjectName` |
| col_ServicePrice | Số tiền | `ServicePrice` |
| col_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_DepartmentCode | Phòng Th. Hiện | `DepartmentCode` |
| gridColumn1 | Mã KP | `DepartmentCode` |
| gridColumn2 | Tên KP | `DepartmentName` |
| col_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_Note | Ghi chú | `Note` |
| col_Del | Chọn | `Del` |
| col_search_RowID | RowID | `RowID` |
| col_search_ServiceCode | Mã DV | `ServiceCode` |
| col_search_ServiceName | Dịch vụ | `ServiceName` |
| col_search_UnitPrice | Đơn giá | `UnitPrice` |
| col_search_DisparityPrice | Chênh lệch | `DisparityPrice` |
| col_search_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_DepartmentCode | Mã KP | `DepartmentCode` |
| col_search_DepartmentName | Phòng thực hiện | `DepartmentName` |
| colEmployeeOrder_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colEmployeeOrder_EmployeeName | Bác sĩ chỉ định | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | In A4 |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 931,6 | 65×23 |
| butNew | SimpleButton | F2 - Tiếp |  | 708,6 | 71×23 |
| labelControl4 | LabelControl | Ngày hẹn CLS: |  | 6,10 | 71×13 |
| butPrint | SimpleButton | F6 - In CĐ |  | 849,6 | 81×23 |
| butSave | SimpleButton | F3 - Lưu |  | 780,6 | 68×23 |
| butDelete | SimpleButton | Xóa |  | 997,6 | 62×23 |
| butCancel | SimpleButton | Thoát |  | 1060,6 | 61×23 |
| grMain | GroupControl | Danh sách dịch vụ |  | 0,316 | 1017×213 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1186×535 |
| toolStrip3 | ToolStrip | toolStrip3 |  | 0,0 | 163×16 |
| toolStripLabel2 | ToolStripLabel | Các lần chỉ định |  |  | 93×13 |
| labelControl5 | LabelControl | BS chỉ định : |  | 9,7 | 68×14 |