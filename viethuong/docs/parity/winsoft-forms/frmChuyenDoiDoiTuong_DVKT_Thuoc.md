# `frmChuyenDoiDoiTuong_DVKT_Thuoc` — Chuyển đổi đối tượng DVKT - Thuốc, VTYT

- **Tiêu đề gốc trong mã:** Chuyển đổi đối tượng các DVKT - Thuốc, VTTH
- **File nguồn:** `e.Medical/winHIS.Entry/frmChuyenDoiDoiTuong_DVKT_Thuoc.cs` (loại `XtraForm`)
- **Kích thước form:** 998×597
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Chuyển đổi đối tượng DVKT - Thuốc, VTYT
- **Phân hệ kế hoạch:** Chỉ định dịch vụ kỹ thuật · Luồng A · Mục 5.3 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_CheckPatient_ThanhToanDot`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Check | Chọn | `Check` |
| col_ServiceName | Dịch vụ | `ServiceName` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_Quantity | SL | `Quantity` |
| col_Amount | Thành tiền | `Amount` |
| col_RowID | ID Chỉ Định | `RowID` |
| col_ReceiveID | Ma VV | `ReceiveID` |
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_Status | Th.Hiện | `Status` |
| col_Paid | Paid | `Paid` |
| col_ServiceGroupName | Nhóm  | `ServiceGroupName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_ServicePackageCode | ServicePackageCode | `ServicePackageCode` |
| col_ObjectCodeNew | Đối tượng mới | `ObjectCodeNew` |
| colsvObjectNew_ObjectCode | Mã | `ObjectCode` |
| colsvObjectNew_ObjectName | Đối tượng | `ObjectName` |
| col_Medical_ItemName | Tên thuốc | `ItemName` |
| col_Medical_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Medical_Quantity | SL | `Quantity` |
| col_Medical_MedicalRecordCode | MedicalCode | `MedicalRecordCode` |
| col_Medical_UnitPrice | Đơn giá | `UnitPrice` |
| col_Medical_SalesPrice | Giá Bán | `SalesPrice` |
| col_Medical_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_Medical_ItemCode | Mã Thuốc | `ItemCode` |
| col_Medical_RateBHYT | Tỉ lệ BHYT | `RateBHYT` |
| col_Medical_Amount | Thành tiền | `Amount` |
| col_Medical_DisparityPrice | Ph.Thu BHYT | `DisparityPrice` |
| col_Medical_RowID | RowID | `RowID` |
| col_Medical_Check | Chọn | `Check` |
| col_Medical_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_Medical_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| col_Medical_RowIDDetail | RowIDDetail | `RowIDDetail` |
| col_Medical_ListBHYT | ListBHYT | `ListBHYT` |
| col_Medical_TypeMedical | Loại Toa Thuốc | `TypeMedical` |
| col_Medical_TypeMedical_Name | Loại toa | `TypeMedical_Name` |
| col_Medical_RowIDInventoryGumshoe | RowIDInventoryGumshoe | `RowIDInventoryGumshoe` |
| col_Medical_ObjectCode | Đối tượng | `ObjectCode` |
| col_Medical_ObjectCodeNew | Đối tượng mới | `ObjectCodeNew` |
| colMedical_ObjectCode | ObjectCode | `ObjectCode` |
| colMedical_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbThanhToanDot | LabelControl | BỆNH NHÂN TT THEO ĐỢT. |  | 444,122 | 9×13 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN TT THEO ĐỢT VÀ ĐIỀU TRỊ TỦY. |  | 444,122 | 9×13 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN ĐIỀU TRỊ TỦY. |  | 444,122 | 9×13 |
| lbTileBHYT | LabelControl | BHYT  |  | 69,107 | 9×13 |
| lbTileBHYT | LabelControl | ... |  | 69,107 | 9×13 |
| lbThanhToanDot | LabelControl | ... |  | 444,122 | 9×13 |
| labelControl13 | LabelControl | Vào viện : |  | 412,12 | 55×14 |
| butFind | SimpleButton | Tìm |  | 348,9 | 55×20 |
| labelControl50 | LabelControl | Mã quyền lợi : |  | 615,99 | 76×14 |
| labelControl16 | LabelControl | Mã Bệnh Nhân : |  | 158,12 | 87×14 |
| labelControl4 | LabelControl | đến : |  | 424,100 | 29×14 |
| labelControl3 | LabelControl | Từ ngày  : |  | 187,100 | 58×14 |
| labelControl2 | LabelControl | Đối tượng BN : |  | 163,122 | 82×14 |
| labelControl9 | LabelControl | Ngày ra : |  | 408,78 | 45×13 |
| labelControl10 | LabelControl | Số thẻ BHYT : |  | 626,78 | 80×14 |
| labelControl1 | LabelControl | Ngày vào : |  | 192,78 | 53×13 |
| labelControl11 | LabelControl | Địa Chỉ : |  | 201,55 | 44×14 |
| labelControl8 | LabelControl | Ngày sinh : |  | 699,34 | 54×13 |
| labelControl6 | LabelControl | Họ tên : |  | 199,33 | 46×14 |
| labelControl7 | LabelControl | Giới tính : |  | 549,33 | 52×14 |
| tabpageServices | XtraTabPage | Dịch vụ |  |  | 992×383 |
| tabpageItems | XtraTabPage | Thuốc |  |  | 992×383 |
| butEdit | SimpleButton | Sửa |  | 408,4 | 81×25 |
| butCancel | SimpleButton | Thoát |  | 573,4 | 82×25 |
| butNew | SimpleButton | F1 - Tiếp |  | 326,4 | 81×25 |
| butSave | SimpleButton | Cập nhật |  | 490,4 | 82×25 |