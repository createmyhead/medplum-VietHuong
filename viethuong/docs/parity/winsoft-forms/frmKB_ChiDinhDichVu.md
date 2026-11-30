# `frmKB_ChiDinhDichVu` — Chỉ định dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)

- **Tiêu đề gốc trong mã:** Chỉ định dịch vụ (X-Quang, Siêu âm, Nọi soi, Xét nghiệm, ...)
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ChiDinhDichVu.cs` (loại `RibbonForm`)
- **Kích thước form:** 1267×640
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chỉ định dịch vụ kỹ thuật · Luồng A · Mục 5.3 · GĐ A1
- **Mở các form:** [`frmKB_ChiDinhDichVu_Truoc`](frmKB_ChiDinhDichVu_Truoc.md), [`frmKB_VLTL_XemThongSoKyThuat`](frmKB_VLTL_XemThongSoKyThuat.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmYHCT_View_PhacDoHuyet`](frmYHCT_View_PhacDoHuyet.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_SurviveSign_Allow_RefCode`, `p_RealMedicinesForPatients_View_DVKT_Kem_VTTH`, `p_ServicePackageDetail_View_Allow_ReceiveID`, `p_Suggested_view_GetService_VTTH_KT`, `p_suggested_view_for_patientReceiveid`, `p_suggested_view_for_patientReceiveid_his`, `pro_Del_RealMedicinesDetail`, `pro_Del_SuggestedServiceReceipt`, `pro_GetServicePatient`, `pro_Ins_RealMedicinesForPatientsDetail`, `pro_Ins_RealMedicinesForPatients_VTTH_DVKT`, `pro_Ins_SuggestedServiceReceipt`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecordForTreatments`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_RowID | RowID | `RowID` |
| col_search_ServiceCode | Mã DV | `ServiceCode` |
| col_search_ServiceName | Dịch vụ | `ServiceName` |
| col_search_UnitPrice | Đơn giá | `UnitPrice` |
| col_search_DisparityPrice | Phụ Thu | `DisparityPrice` |
| col_search_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_DepartmentCode | Mã KP | `DepartmentCode` |
| col_search_DepartmentName | Phòng thực hiện | `DepartmentName` |
| colCLS_ServiceName | Cận lâm sàng | `ServiceName` |
| colCLS_ObjectCode | Đối Tượng | `ObjectCode` |
| colDT_ObjectCode | Mã | `ObjectCode` |
| colDT_ObjectName | Đ.Tượng | `ObjectName` |
| colCLS_Del | Chọn | `Del` |
| colCLS_ServiceCode | ServiceCode | `ServiceCode` |
| colCLS_Quantity | SL | `Quantity` |
| colCLS_DepartmentCode | Ph. TH | `DepartmentCode` |
| colPhong_DepartmentName | P. Thực hiện | `DepartmentName` |
| colPhong_DepartmentCode | Mã | `DepartmentCode` |
| colCLS_DisparityPrice | Phụ Thu | `DisparityPrice` |
| colCLS_Status | Th.Hiện | `Status` |
| colCLS_Paid | T.T | `Paid` |
| colCLS_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| colCLS_RunNumber | STT | `RunNumber` |
| colCLS_Content | Ghi chú | `Content` |
| colCLS_RowID | RowID | `RowID` |
| colCLS_ViewVLTL | ViewVLTL | `ViewVLTL` |
| colCLS_Amount | T.Tiền | `Amount` |
| colCLS_ServicePrice | Đ.Giá | `Price` |
| col_Detail_ServiceName | Dịch vụ | `ServiceName` |
| col_Detail_ServiceCode | Mã dịch vụ | `ServicePackageName` |
| col_Detail_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_Check | Chọn | `Check` |
| col_Service_Package_Code | Mã gói | `ServicePackageCode` |
| col_Service_Package_Name | Tên gói | `ServicePackageName` |
| colEmployeeOrder_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colEmployeeOrder_EmployeeName | Bác sĩ chỉ định | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Chọn tất cả |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 1026,5 | 90×28 |
| butHandPoint_TT | SimpleButton | CĐ Trước |  | 931,5 | 94×28 |
| butNew | SimpleButton | F2 - Tiếp |  | 571,5 | 94×28 |
| labelControl4 | LabelControl | Ngày: |  | 7,10 | 32×15 |
| butPrint | SimpleButton | F6 - In CĐ |  | 837,5 | 94×28 |
| butLayLaiCD | SimpleButton | Lấy lại CĐ |  | 748,5 | 89×28 |
| butSave | SimpleButton | F3 - Lưu |  | 665,5 | 83×28 |
| butDelete | SimpleButton | Xóa |  | 1116,5 | 70×28 |
| butCancel | SimpleButton | Thoát |  | 1186,5 | 78×28 |
| Properties |  | Giá DV |  |  |  |
| labelControl3 | LabelControl | Tổng: |  | 53,477 | 33×16 |
| labelControl1 | LabelControl | BH TT: |  | 47,502 | 39×15 |
| grMain | GroupControl | Danh sách dịch vụ |  | 0,257 | 1005×320 |
| colCLS_btn_ViewVLTL | GridColumn | VLTL |  |  |  |
| colCLS_btn_ViewYHCT | GridColumn | YHCT |  |  |  |
| colCLS_Remove | GridColumn | Xóa |  |  |  |
| btChonGoi | SimpleButton | Chọn |  | 472,0 | 66×20 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1267×577 |
| TabPage_DVKT | XtraTabPage | Danh sách dịch vụ kỹ thuật |  |  | 999×144 |
| TabPage_Goi | XtraTabPage | Danh sách gói |  |  | 999×144 |
| col_Detail_ServicePackageCode | GridColumn | Mã gói |  |  |  |
| labelControl11 | LabelControl | Diễn biến: |  | 16,32 | 59×17 |
| labelControl24 | LabelControl | ICD 10: |  | 28,59 | 47×17 |
| toolStrip_Control | ToolStrip | Tùy chọn |  | 2,2 | 44×25 |
| toolStripSplit_Option | ToolStripSplitButton | Tùy chọn |  |  | 32×22 |
| toolOption_InA4 | ToolStripMenuItem | In A4 |  |  | 252×22 |
| toolOption_InPhieuCDKhongLayDonGia | ToolStripMenuItem | In phiếu CĐ không có đơn giá |  |  | 252×22 |
| labelControl5 | LabelControl | BS CĐ: |  | 81,7 | 38×15 |
| toolStrip3 | ToolStrip | toolStrip3 |  | 0,0 | 257×20 |
| toolStripLabel2 | ToolStripLabel | Các lần chỉ định |  |  | 107×17 |
| lbThuThem | LabelControl | BN TT: |  | 45,553 | 41×15 |
| labelControl6 | LabelControl | Tạm Ứng: |  | 28,526 | 58×16 |