# `frmKB_ChiDinhDichVu_KSK_CDThem` — Chỉ định dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)

- **Tiêu đề gốc trong mã:** Chỉ định dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ChiDinhDichVu_KSK_CDThem.cs` (loại `RibbonForm`)
- **Kích thước form:** 1267×640
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `View_SearchService`, `p_Medical_SurviveSign_Allow_RefCode`, `p_suggested_view_for_patientReceiveid`, `p_suggested_view_for_patientReceiveid_his`, `pro_Del_SuggestedServiceReceipt`, `pro_GetServicePatient`, `pro_Ins_SuggestedServiceReceipt`, `pro_ResultMedicalRecord`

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
| col_ObjectCode | Đ.Tượng | `ObjectCode` |
| col_ref_ObjectCode | Mã | `ObjectCode` |
| col_ref_ObjectName | Tên | `ObjectName` |
| col_UnitOf | ĐVT | `UnitOfMeasureCode` |
| col_RunNumber | STT | `RunNumber` |
| col_Content | Ghi chú | `Content` |
| col_RowID | RowID | `RowID` |
| col_ViewVLTL | ViewVLTL | `ViewVLTL` |
| col_Amount | T.Tiền | `Amount` |
| col_ServicePrice | Đơn giá | `Price` |
| col_KSK_CTy_TypePaid | HT Thanh Toán | `KSK_CTy_TypePaidCode` |
| col_httt_TypePaidName | Hình thức TT | `TypePaidName` |
| col_httt_TypePaidCode | TypePaidCode | `TypePaidCode` |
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
| txtAmount_DV | TextEdit | 0 |  | 91,496 | 154×22 |
| Properties |  | Chọn tất cả |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 943,5 | 90×28 |
| butNew | SimpleButton | F2 - Tiếp |  | 672,5 | 94×28 |
| labelControl4 | LabelControl | Ngày: |  | 7,10 | 31×14 |
| butPrint | SimpleButton | F6 - In CĐ |  | 849,5 | 94×28 |
| butSave | SimpleButton | F3 - Lưu |  | 766,5 | 83×28 |
| butDelete | SimpleButton | Xóa |  | 1033,5 | 70×28 |
| butCancel | SimpleButton | Thoát |  | 1103,5 | 78×28 |
| labelControl3 | LabelControl | Tổng: |  | 43,444 | 37×17 |
| labelControl2 | LabelControl | D.Vụ: |  | 45,499 | 35×17 |
| labelControl1 | LabelControl | TC BHYT: |  | 22,471 | 55×16 |
| grMain | GroupControl | Danh sách dịch vụ |  | 0,321 | 1005×256 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1267×577 |
| TabPage_DVKT | XtraTabPage | Danh sách dịch vụ kỹ thuật |  |  | 999×261 |
| toolStrip_Control | ToolStrip | Tùy chọn |  | 2,2 | 44×25 |
| toolStripSplit_Option | ToolStripSplitButton | Tùy chọn |  |  | 32×22 |
| toolOption_InA4 | ToolStripMenuItem | In A4 |  |  | 275×24 |
| toolOption_InPhieuCDKhongLayDonGia | ToolStripMenuItem | In phiếu CĐ không có đơn giá |  |  | 275×24 |
| labelControl5 | LabelControl | BS chỉ định: |  | 79,6 | 64×14 |
| toolStrip3 | ToolStrip | toolStrip3 |  | 0,0 | 257×17 |
| toolStripLabel2 | ToolStripLabel | Các lần chỉ định |  |  | 102×14 |
| lbThuThem | LabelControl | Công nợ: |  | 10,552 | 64×17 |
| labelControl6 | LabelControl | Tạm Ứng: |  | 14,524 | 62×17 |