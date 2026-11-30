# `frmPacs_DanhMucMay` — Danh sách máy XN, CĐHA,..

- **Tiêu đề gốc trong mã:** Danh sách phòng khám
- **File nguồn:** `e.Medical/winHIS.Master/frmPacs_DanhMucMay.cs` (loại `XtraForm`)
- **Kích thước form:** 674×362
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục máy XN, CĐHA, ...
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colMachine_Name | Tên máy | `MechineName` |
| colMachine_ServiceCategoryCode | Loại máy | `ServiceCategoryCode` |
| colMachine_Hide | Khóa | `Hide` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_Code | Viết tắt | `MechineCode` |
| colMachine_MachineInformation | Thông tin máy | `MachineInformation` |
| colMachine_ServiceMenuID | Module | `ServiceMenuID` |
| colServiceMenu_ID | ID | `ServiceMenuID` |
| colServiceMenu_Name | Module | `ServiceMenuName` |
| colMachine_isTraKQ | Trả KQ | `isTraKQ` |
| colMachine_Quantity | SL Ca Trả KQ | `Quantity` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Danh sách máy khóa |  |  |  |