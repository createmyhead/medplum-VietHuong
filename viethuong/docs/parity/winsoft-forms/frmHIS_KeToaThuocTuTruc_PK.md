# `frmHIS_KeToaThuocTuTruc_PK` — Xuất thuốc & VTYT tiêu hao cho bệnh nhân

- **Tiêu đề gốc trong mã:** Xuất thuốc & VTYT tiêu hao cho bệnh nhân
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmHIS_KeToaThuocTuTruc_PK.cs` (loại `RibbonForm`)
- **Kích thước form:** 1452×685
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_RealMedicines_Get_DataDetailFor_RealRowID`, `p_RealMedicines_Get_History_Detail`, `p_RealMedicines_Upd_DataDetailFor_Instruction`, `pro_Del_RealMedicinesDetail`, `pro_Del_RealMedicinesDetailItemCode`, `pro_Ins_RealMedicinesForPatients`, `pro_Ins_RealMedicinesForPatientsDetail`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_RealMedicinesEmergency`, `pro_RealMedicinesEmergencyDetail`, `pro_RealMedicinesEmergencyDetail_ForRealID`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_His_BS_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_BS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_BS_ItemCode | ItemCode | `ItemCode` |
| col_His_BS_Quantity | SL | `Quantity` |
| col_His_BS_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_BS_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_BS_RowID | RowID | `RowID` |
| col_His_BS_DateOfIssues | Ng.Cấp | `DateOfIssues` |
| col_His_BS_DateApproved | Ngày kê toa | `DateApproved` |
| col_His_BS_UsageName | Đường dùng | `UsageName` |
| col_Material_RealRowID | Medicines | `RealRowID` |
| col_Material_ItemCode | Tên thuốc | `ItemCode` |
| colItem_ItemCode | ItemCode | `ItemCode` |
| colItem_ItemName | Thuốc - vtth | `ItemName` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_AmountEnd | Tồn | `AmountEnd` |
| colItem_SalesPrice | Giá bán | `SalesPrice` |
| colItem_BHYTPrice | Giá BHYT | `BHYTPrice` |
| colItem_SafelyQuantity | Hạn mức tồn | `SafelyQuantity` |
| colItem_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| colItem_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| colItem_AmountVirtual | Tồn ảo | `AmountVirtual` |
| colItem_RateBHYT | Tỉ lệ BHYT | `RateBHYT` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_RepositoryCode | RepositoryCode | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_Note | Ghi chú | `Note` |
| colItem_ListBHYT | BHYT | `ListBHYT` |
| col_Material_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| colDVT_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| colDVT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Material_Quantity | SL | `Quantity` |
| col_Material_UnitPrice | Đơn giá | `UnitPrice` |
| col_Material_Amount | T.Tiền | `Amount` |
| col_Material_RepositoryCode | Mã kho | `RepositoryCode` |
| col_Material_RepositoryName | Kho | `RepositoryName` |
| col_Material_RateBHYT | RateBHYT | `RateBHYT` |
| col_Material_ObjectCode | Đối tượng | `ObjectCode` |
| col_Material_Instruction | Cách dùng | `Instruction` |
| col_Material_RowID | RowID | `RowID` |
| col_Material_SalesPrice | Gía bán | `SalesPrice` |
| col_Material_ItemName | ItemName | `ItemName` |
| col_Material_Chon | Chọn | `Chon` |
| col_Material_New | Mới | `New` |
| col_Material_BHYTPrice | BHYTPrice | `BHYTPrice` |
| col_Material_ListBHYT | ListBHYT | `ListBHYT` |
| col_Material_Usage | Đ.Dùng | `UsageCode` |
| colDD_UsageCode | Mã | `UsageCode` |
| colDD_UsageName | ĐVT | `UsageName` |
| col_Material_Paid | Paid | `Paid` |
| col_Material_Morning | S | `Morning` |
| col_Material_Noon | Tr | `Noon` |
| col_Material_Afternoon | Ch | `Afternoon` |
| col_Material_Evening | T | `Evening` |
| col_Material_DateOfIssues | N.Cấp | `DateOfIssues` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_HoTen | TextEdit | Mã BN:  |  | 0,27 | 1452×20 |
| grHistoryMedical | GroupControl | Toa Thuốc |  | 0,0 | 367×636 |
| col_Material_Remove | GridColumn | Xóa |  |  |  |
| butPrintPrescription | SimpleButton | F6 - In Toa |  | 856,604 | 108×28 |
| butSave | SimpleButton | F3 - Lưu |  | 575,604 | 100×28 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,49 | 1452×636 |
| groupInfoMedical | GroupControl | Chi Tiết Toa Thuốc |  | 0,0 | 1080×636 |
| butEdit | SimpleButton | Sửa |  | 675,604 | 91×28 |
| butCancel | SimpleButton | Hủy |  | 766,604 | 90×28 |
| labelControl1 | LabelControl | Ngày: |  | 6,611 | 31×14 |
| butExit | SimpleButton | Thoát |  | 965,604 | 92×28 |
| butNew | SimpleButton | F2 -Mới |  | 484,604 | 91×28 |