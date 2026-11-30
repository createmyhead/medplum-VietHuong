# `frmVP_MapDanhMucMayCLS` — VP \| Khai báo máy thực hiện CLS

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_MapDanhMucMayCLS.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×765
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Map danh mục DVKT với máy thực hiện cận lâm sàng
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã DVKT | `ServiceCode` |
| col_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| col_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_MachineID | Máy thực hiện | `MachineID` |
| colMachine_RowID | ID | `RowID` |
| colMachine_MechineName | Tên máy | `MechineName` |
| colMachine_MachineInformation | Thông tin máy | `MachineInformation` |
| col_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colMap_ServiceCode | Mã DVKT | `ServiceCode` |
| colMap_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| colMap_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| colMap_MachineID | Máy thực hiện | `MachineID` |
| colMachine_Map_RowID | ID | `RowID` |
| colMachine_Map_MechineName | Tên máy | `MechineName` |
| colMachine_Map_MachineInformation | Thông tin máy | `MachineInformation` |
| colMap_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| colMap_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupService | GroupControl | Danh sách DVKT |  | 0,0 | 1024×393 |
| col_Add | GridColumn | Thêm |  |  |  |
| groupServiceMap | GroupControl | Danh sách DVKT khai báo máy CLS |  | 0,393 | 1024×372 |
| colMap_Remove | GridColumn | Xóa |  |  |  |
| colMap_Edit | GridColumn | C.Nhập |  |  |  |