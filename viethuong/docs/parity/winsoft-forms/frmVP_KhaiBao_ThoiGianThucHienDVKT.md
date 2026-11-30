# `frmVP_KhaiBao_ThoiGianThucHienDVKT` — VP \| Khai báo thời gian thực hiện DVKT (YHCT, VLTL, CLS)

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_KhaiBao_ThoiGianThucHienDVKT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×765
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo thời gian thực hiện DVKT (PHCN, YHCT, CLS)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã DVKT | `ServiceCode` |
| col_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| col_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_Note | Khoản th.gian thực hiện | `Note` |
| col_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colMap_ServiceCode | Mã DVKT | `ServiceCode` |
| colMap_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| colMap_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| colMap_Note | Khoản th.gian thực hiện | `Note` |
| colMap_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| colMap_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupService | GroupControl | Danh sách DVKT |  | 0,0 | 1024×393 |
| col_Add | GridColumn | Thêm |  |  |  |
| groupServiceMap | GroupControl | Danh sách DVKT khai báo cảnh báo |  | 0,393 | 1024×372 |
| colMap_Remove | GridColumn | Xóa |  |  |  |
| colMap_Edit | GridColumn | C.Nhật |  |  |  |