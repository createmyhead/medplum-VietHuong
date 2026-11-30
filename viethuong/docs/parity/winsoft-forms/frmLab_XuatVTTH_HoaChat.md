# `frmLab_XuatVTTH_HoaChat` — Phát thuốc

- **Tiêu đề gốc trong mã:** Phát thuốc
- **File nguồn:** `e.Medical/winHIS.Entry/frmLab_XuatVTTH_HoaChat.cs` (loại `RibbonForm`)
- **Kích thước form:** 1131×600
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_GetServicePatient`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colMaterial_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colMaterial_Quantity | SL | `Quantity` |
| colMaterial_UnitPrice | Đơn giá | `UnitPrice` |
| colMaterial_Amount | Tổng | `Amount` |
| colMaterial_ItemCode | Vật tư tiêu hao - hóa chất | `ItemCode` |
| colItem_ItemCode | Mã | `ItemCode` |
| colItem_ItemName | Vật tư tiêu hao - hóa chất xn | `ItemName` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_UnitPrice | Đơn giá | `UnitPrice` |
| colItem_ItemCategoryName | Loại | `ItemCategoryName` |
| colItem_BHYTPrice | Đ. Giá BHYT | `BHYTPrice` |
| colItem_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_UsageCode | UsageCode | `UsageCode` |
| colItem_SalesPrice | Giá bán | `SalesPrice` |
| colItem_RepositoryCode | RepositoryCode | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_AmountEnd | Tồn Cuối | `AmountEnd` |
| colItem_ItemCode_PK | Mã hàng hóa | `ItemCode_PK` |
| colItem_ItemGroupName | Nhóm | `ItemGroupName` |
| colMaterial_RepositoryCode | Mã Kho | `RepositoryCode` |
| colMaterial_RepositoryName | Kho | `RepositoryName` |
| colMaterial_SalesPrice | SalesPrice | `SalesPrice` |
| colMaterial_BHYTPrice | BHYTPrice | `BHYTPrice` |
| colMaterial_UnitOfMeasureCode | Mã ĐVT | `UnitOfMeasureCode` |
| colMaterial_SuggestedID | SuggestedID | `SuggestedID` |
| colMaterial_RowIDInventoryGumshoe | RowIDInventoryGumshoe | `RowIDInventoryGumshoe` |
| col_List_PatientReceiveID | Id Tiếp nhận | `PatientReceiveID` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_PatientGenderName | Phái | `PatientGenderName` |
| col_List_ObjectCode | Mã Đối Tượng | `ObjectCode` |
| col_List_RowIDMedicines | RowIDMedicines | `RowIDMedicines` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_List_PatientType | PatientType | `PatientType` |
| colSugg_ReceiptID | ReceiptID | `ReceiptID` |
| colSugg_ServiceName | Dịch vụ | `ServiceName` |
| colSugg_ServiceGroupName | Nhóm | `ServiceGroupName` |
| colSugg_WorkDate | Ngày Th.Hiện | `WorkDate` |
| colSugg_StatusName | Tr. Thái | `StatusName` |
| colSugg_Status | Status | `Status` |
| colSugg_Paid | Th.Tiền | `Paid` |
| colSugg_ServiceCode | ServiceCode | `ServiceCode` |
| colSugg_EmployeeNameDoctor | Người chỉ định | `EmployeeNameDoctor` |
| colSugg_CreateDate | Ngày C.Định | `CreateDate` |
| colSugg_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| colSugg_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| colSugg_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colSugg_DepartmentName | Ph. Thực hiện | `DepartmentName` |
| colSugg_Quantity | SL | `Quantity` |
| colSugg_ServicePrice | Đ.Giá | `ServicePrice` |
| colSugg_Amount | T.Tiền | `Amount` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbGioitinh01 | LabelControl | Nữ |  | 430,25 | 12×17 |
| lbGioitinh01 | LabelControl | Nam |  | 430,25 | 12×17 |
| lbGioitinh01 | LabelControl | Khác |  | 430,25 | 12×17 |
| grMain | GroupControl | Chi tiết hóa chất, vật tư tiêu hao |  | 1,309 | 753×251 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1131×600 |
| grWaitingList | GroupControl | Danh sách chờ duyệt đơn thuốc |  | 0,0 | 372×600 |
| labelControl17 | LabelControl | ~ |  | 165,15 | 9×14 |
| labelControl18 | LabelControl | Ngày: |  | 28,15 | 31×14 |
| rdYes | RadioButton | Đã duyệt |  | 197,37 | 75×18 |
| rdNo | RadioButton | Chưa duyệt |  | 63,37 | 89×18 |
| butReload | SimpleButton | F5 - Tìm |  | 286,10 | 81×42 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 754×60 |
| lbKhoDuyet | LabelControl | KhoDuyet |  | 569,43 | 47×13 |
| lbPhongDuyet | LabelControl | PhongDuyet |  | 569,22 | 59×13 |
| lbTileBHYT | LabelControl |  0 %  |  | 9,41 | 34×16 |
| lbDiachi | LabelControl | Địa chỉ: |  | 138,45 | 39×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 373,24 | 48×14 |
| lbNamsinh | LabelControl | Năm sinh: |  | 490,25 | 47×13 |
| lbHoten | LabelControl | Họ tên: |  | 138,24 | 42×14 |
| lbDiachi01 | LabelControl | ... |  | 192,45 | 12×17 |
| lbGioitinh01 | LabelControl | ... |  | 430,25 | 12×17 |
| lbNamsinh01 | LabelControl | ... |  | 553,25 | 12×17 |
| lbHoten01 | LabelControl | ... |  | 192,25 | 12×17 |
| lbMabn01 | LabelControl | ...  |  | 49,25 | 16×17 |
| lbMabn | LabelControl | Mã bn: |  | 5,25 | 33×13 |
| Properties |  | In A5 |  |  |  |
| butPrinter | SimpleButton | In toa |  | 458,4 | 94×28 |
| butCancel | SimpleButton | Hủy duyệt toa |  | 312,4 | 119×28 |
| butOK | SimpleButton | Lưu |  | 209,4 | 97×28 |