# `frmTiemChung_ThucHien` — TC \| Tiêm Chủng

- **Tiêu đề gốc trong mã:** Xem - Danh Sách Tiêm Chủng
- **File nguồn:** `e.Medical/winHIS.Entry/frmTiemChung_ThucHien.cs` (loại `RibbonForm`)
- **Kích thước form:** 1368×630
- **Mở từ menu:** Tiêm Chủng › Tiêm chủng - Thực hiện › Tiêm chủng
- **Phân hệ kế hoạch:** Tiêm chủng · Luồng A · Mục 5.12 · GĐ A6
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_RealMedicinesDetail`, `pro_Del_RealMedicinesDetailItemCode`, `pro_Del_SuggestedServiceReceipt`, `pro_Ins_RealMedicinesForPatients`, `pro_Ins_RealMedicinesForPatientsDetail`, `pro_Ins_SuggestedServiceReceipt`, `pro_Ins_SurviveSign`, `pro_RealMedicinesEmergencyDetail`, `pro_RealMedicinesEmergencyDetail_ForRealID`, `pro_RptViewImmunization`, `pro_RptViewImmunizationDetail`, `pro_UpdPatients`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colHis_ImmunizationRecordDetailCode | Mã dịch vụ | `ImmunizationRecordDetailCode` |
| colHis_DateGiven | Ngày Tiêm | `DateGiven` |
| colHis_LotNo | Lô | `LotNo` |
| colHis_Note | Ghi chú | `Note` |
| colHis_ImmunizationRecordCode | RecordCode | `ImmunizationRecordCode` |
| colHis_DoseNoName | Mũi tiêm | `DoseNoName` |
| colHis_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colHis_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| colHis_ServiceCode | ServiceCode | `ServiceCode` |
| colHis_RowIDDoseNo | RowIDDoseNo | `RowIDDoseNo` |
| colHis_DayTimes | K/C Tiêm | `DayTimes` |
| colHis_DayTimesCome | DayTimesCome | `DayTimesCome` |
| colHis_EmployeeName | BS Chính | `EmployeeName` |
| colHis_EmployeeNameDoing | BS. Phụ | `EmployeeNameDoing` |
| colHis_Warning | Warning | `Warning` |
| colHis_ServiceName | Dịch vụ | `ServiceName` |
| colHis_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colHis_ReceiptID | ReceiptID | `ReceiptID` |
| col_List_ServiceName | Tên dịch vụ | `ServiceName` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | Giới tính | `GenderName` |
| col_List_CreateDate | Ngày | `CreateDate` |
| col_List_ReceiptID | Receipt_Code | `ReceiptID` |
| col_List_Status | Status | `Status` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_RefID | RefID | `RefID` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ServiceCode | Mã DV | `ServiceCode` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_DepartmentName | P.Chỉ định | `DepartmentName` |
| col_List_ImmunizationDate | Ngày T.Chủng | `ImmunizationDate` |
| col_List_ImmunizationRecordCode | ImmunizationRecordCode | `ImmunizationRecordCode` |
| col_List_Paid | Đã thu | `Paid` |
| col_Material_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_Material_ItemCode | Tên thuốc | `ItemCode` |
| search_ItemName | Tên thuốc - VTTH | `ItemName` |
| search_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| search_SalesPrice | Giá bán | `SalesPrice` |
| search_BHYTPrice | BHYTPrice | `BHYTPrice` |
| search_SafelyQuantity | Hạn mức | `SafelyQuantity` |
| search_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| search_ItemCode | ItemCode | `ItemCode` |
| search_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| search_AmountEnd | Tồn kho | `AmountEnd` |
| search_AmountVirtual | Xuất ảo | `AmountVirtual` |
| search_Status | Status | `Status` |
| col_Material_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_Material_Quantity | SL | `Quantity` |
| col_Material_UnitPrice | Đơn giá | `UnitPrice` |
| col_Material_Amount | T.Tiền | `Amount` |
| col_Material_RepositoryCode | Mã kho | `RepositoryCode` |
| col_Material_RepositoryName | Kho | `RepositoryName` |
| col_Material_RateBHYT | RateBHYT | `RateBHYT` |
| col_Material_ObjectCode | Đối tượng | `ObjectCode` |
| col_Material_Instruction | Cách dùng | `Instruction` |
| col_Material_RowID | RowID | `RowID` |
| col_Material_Status | Duyệt / TT | `Status` |
| col_Material_ItemName | ItemName | `ItemName` |
| col_Material_Chon | Check | `Chon` |
| col_Material_RealRowID | gridColumn1 | `RealRowID` |
| colDV_ServiceCode | Mã dịch vụ | `ServiceCode` |
| colDV_ServiceName | Tên dịch vụ | `ServiceName` |
| colDV_Quantity | SL | `Quantity` |
| colDV_ObjectCode | Đ.Tượng | `ObjectCode` |
| col_ref_ObjectCode | Mã | `ObjectCode` |
| col_ref_ObjectName | Tên | `ObjectName` |
| colDV_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colDV_Note | Ghi chú | `Note` |
| colDV_RowID | RowID | `RowID` |
| colDV_ServicePrice | Đơn giá | `ServicePrice` |
| colDV_IDDoseNo | Mũi tiêm | `IDDoseNo` |
| repColMuiTiem_RowID | RowID | `RowID` |
| repColMuiTiem_DoseNoName | Mũi tiêm | `DoseNoName` |
| colDV_AppointmentDate | Ngày hẹn | `AppointmentDate` |
| colDV_ReceiptID | ReceiptID | `ReceiptID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupThongTin_TiemNgua | GroupControl | TIÊM CHỦNG - VẮCCINE |  | 3,0 | 960×192 |
| groupThongTin_TiemNgua | GroupControl | TIÊM CHỦNG - Vaccine |  | 3,0 | 960×192 |
| groupThongTin_TiemNgua | GroupControl | Tiêm Chủng:  |  | 3,0 | 960×192 |
| groupThongTin_TiemNgua | GroupControl | Tiêm Chủng:  |  | 3,0 | 960×192 |
| lbTileBHYT | LabelControl | BHYT  |  | 271,91 | 10×14 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 266,64 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 266,64 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 266,64 | 49×22 |
| lbBMI | LabelControl | (  |  | 167,145 | 24×13 |
| lbBMI | LabelControl | (  |  | 167,145 | 24×13 |
| lbBMI | LabelControl | (  |  | 167,145 | 24×13 |
| lbBMI | LabelControl | (  |  | 167,145 | 24×13 |
| lbBMI | LabelControl | (  |  | 167,145 | 24×13 |
| lbBMI | LabelControl | (  |  | 167,145 | 24×13 |
| grPrevious | GroupControl | Các lần thực hiện trước |  | 0,286 | 400×344 |
| grpHistory | GroupControl | Lịch sử tiêm chủng |  | 0,187 | 400×157 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 400×187 |
| lbTileBHYT | LabelControl | -- |  | 271,91 | 10×14 |
| lbDiachi | LabelControl | Đ/c: |  | 22,116 | 21×13 |
| labelControl6 | LabelControl | KCB BĐ: |  | 3,164 | 40×13 |
| labelControl12 | LabelControl | S.Thẻ: |  | 6,140 | 37×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 215,68 | 48×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 79,91 | 54×14 |
| labelControl14 | LabelControl | - |  | 214,140 | 4×13 |
| labelControl15 | LabelControl | - |  | 317,69 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 98,67 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 91,44 | 42×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1368×630 |
| grWaitingList | GroupControl | Danh sách chờ tiêm chủng |  | 0,0 | 400×285 |
| labelControl11 | LabelControl | ~ |  | 178,32 | 8×13 |
| labelControl16 | LabelControl | Ngày: |  | 37,32 | 29×13 |
| CheckCompleted | RadioButton | Kết thúc |  | 236,3 | 73×18 |
| CheckDoing | RadioButton | Đang tiêm |  | 141,3 | 81×18 |
| checkWaiting | RadioButton | Chưa tiêm |  | 34,3 | 81×18 |
| grMain | GroupControl | Quản lý thông tin tiêm chủng |  | 0,0 | 963×630 |
| pageThuocVTYT | XtraTabPage | Thuốc && vật tư |  |  | 957×365 |
| pageChiDinhThemVacine | XtraTabPage | Chỉ định thêm hoặc hẹn mũi tiêm vắcxin |  |  | 957×365 |
| colDV_Del | GridColumn | xóa |  |  |  |
| groupThongTin_TiemNgua | GroupControl | Thông tin lâm sàng - Tiêm chủng |  | 3,0 | 960×192 |
| groupControl2 | GroupControl | Dấu hiệu sinh tồn |  | 752,19 | 208×163 |
| labelControl41 | LabelControl | BMI |  | 136,145 | 18×13 |
| lbBMI | LabelControl | (0.0) |  | 167,145 | 24×13 |
| labelControl10 | LabelControl | Nh.Tim (l/p): |  | 14,7 | 60×13 |
| labelControl9 | LabelControl | Nh.Độ (°C): |  | 9,76 | 65×14 |
| labelControl8 | LabelControl | HA (mmHg): |  | 16,31 | 58×13 |
| labelControl18 | LabelControl | Ch.Cao (Cm): |  | 8,99 | 66×13 |
| labelControl7 | LabelControl | C.Nặng (Kg): |  | 3,122 | 71×14 |
| labelControl4 | LabelControl | Lịch tiêm: |  | 393,63 | 53×14 |
| labelControl5 | LabelControl | Nội dung hẹn: |  | 12,120 | 78×14 |
| labelControl3 | LabelControl | Mũi tiêm: |  | 49,98 | 43×13 |
| labelControl19 | LabelControl | Lý do khám: |  | 34,63 | 58×13 |
| labelControl20 | LabelControl | Ngày hẹn: |  | 211,98 | 56×14 |
| labelControl1 | LabelControl | Dị ứng: |  | 406,27 | 40×14 |
| labelControl2 | LabelControl | Tiền sử: |  | 44,27 | 45×14 |
| labelControl13 | LabelControl | Ghi chú: |  | 51,160 | 39×13 |
| butPrintChiDinh | SimpleButton | In Chỉ Định |  | 587,7 | 90×26 |
| chkTheEnd | CheckBox | Kết thúc |  | 883,13 | 74×18 |
| butPrintVTTH | SimpleButton | Thuốc - VTTH |  | 471,7 | 115×26 |
| butCancel | SimpleButton | Hủy |  | 304,7 | 67×26 |
| butContinues | SimpleButton | Tiếp |  | 5,7 | 70×26 |
| butPrint | SimpleButton | F6 - In Phiếu |  | 372,7 | 98×26 |
| butEdit | SimpleButton | Sửa |  | 228,7 | 75×26 |
| butUndo | SimpleButton | Bỏ qua |  | 152,7 | 75×26 |
| butSave | SimpleButton | Lưu |  | 81,7 | 70×26 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |