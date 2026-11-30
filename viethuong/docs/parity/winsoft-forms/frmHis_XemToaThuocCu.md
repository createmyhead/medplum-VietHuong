# `frmHis_XemToaThuocCu` — LS - ĐƠN THUỐC

- **Tiêu đề gốc trong mã:** LS - ĐƠN THUỐC
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_XemToaThuocCu.cs` (loại `XtraForm`)
- **Kích thước form:** 1174×531
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_ResultMedicalRecordForTreatments`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_Date_Of_Issues | N. cấp | `DateOfIssues` |
| col_Noon | Tr | `Noon` |
| col_Morning | S | `Morning` |
| col_Afternoon | C | `Afternoon` |
| col_Evening | T | `Evening` |
| col_Quantity | Tổng | `Quantity` |
| col_Instruction | Cách dùng | `Instruction` |
| col_Unit_Price | Đơn giá | `UnitPrice` |
| col_Amount | T.Tiền | `Amount` |
| col_Stutus | Trạng thái | `Status` |
| col_RepositoryCode | Mã kho | `RepositoryCode` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_ItemName | Tên thuốc | `ItemName` |
| col_RowID | RowID | `RowID` |
| col_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| col_UsageCode | Đ.Dùng | `UsageCode` |
| col_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| col_DoseOf | DoseOf | `DoseOf` |
| col_DoseOfPills | DoseOfPills | `DoseOfPills` |
| col_ObjectCode | ObjectCode | `ObjectCode` |
| col_RateBHYT | RateBHYT | `RateBHYT` |
| col_UnitOfMeasureCode_Medi | ĐVT K.Toa | `UnitOfMeasureName` |
| col_Converted_Medi | Converted_Medi | `Converted_Medi` |
| col_KeDonBacSy | BS KĐ | `KeDonBacSy` |
| col_Hide | Khóa DM | `Hide` |
| searchBHYT_ItemName | Thuốc - VTTH | `ItemName` |
| searchBHYT_Active | Hoạt Chất | `Active` |
| searchBHYT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| searchBHYT_SalesPrice | Giá bán | `SalesPrice` |
| searchBHYT_BHYTPrice | Giá BHYT | `BHYTPrice` |
| searchBHYT_SafelyQuantity | Hạn mức | `SafelyQuantity` |
| searchBHYT_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| searchBHYT_ItemCode | ItemCode | `ItemCode` |
| searchBHYT_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| searchBHYT_AmountEnd | Tồn kho | `AmountEnd` |
| searchBHYT_AmountVirtual | Tồn ảo | `AmountVirtual` |
| searchBHYT_Note | Ghi chú | `Note` |
| searchBHYT_ListBHYT | Thuốc BHYT | `ListBHYT` |
| searchBHYT_RepositoryName | Kho | `RepositoryName` |
| searchBHYT_RepositoryCode | RepositoryCode | `RepositoryCode` |
| searchBHYT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| searchBHYT_SODKGP | Số DKGP | `SODKGP` |
| searchBHYT_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnOK | SimpleButton | Copy toa |  | 1018,5 | 79×46 |
| btnThoat | SimpleButton | Thoát |  | 1098,5 | 73×46 |
| labelControl24 | LabelControl | ICD 10: |  | 8,8 | 39×15 |