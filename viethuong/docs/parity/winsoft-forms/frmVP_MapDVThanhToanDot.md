# `frmVP_MapDVThanhToanDot` — Danh Sách Dịch Vụ Thanh Toán Theo Đợt

- **Tiêu đề gốc trong mã:** Danh Sách Dịch Vụ Thanh Toán Theo Đợt
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmVP_MapDVThanhToanDot.cs` (loại `RibbonForm`)
- **Kích thước form:** 1040×722
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colMap_ServiceGroupName | Nhóm viện phí | `ServiceGroupName` |
| colMap_ServiceCategoryName | Loại viện phí | `ServiceCategoryName` |
| colMap_ServiceCode | Mã viện phí | `ServiceCode` |
| colMap_ServiceName | Tên dịch vụ | `ServiceName` |
| colMap_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| colMap_MaKP_BYT | Mã KP BYT | `MaKP_BYT` |
| colMap_ServiceName_BHYT | Tên DVKT BHYT | `ServiceName_BHYT` |
| colMap_TenTT37_BHYT | Tên DVKT theo TT 37 | `TenTT37_BHYT` |
| colMap_isDieuTriTuy | ĐT Tủy | `isDieuTriTuy` |
| col_lst_ServiceGroupName | Nhóm viện phí | `ServiceGroupName` |
| col_lst_ServiceCategoryName | Loại viện phí | `ServiceCategoryName` |
| col_lst_ServiceCode | Mã viện phí | `ServiceCode` |
| col_lst_ServiceName | Tên dịch vụ | `ServiceName` |
| col_lst_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_lst_MaKP_BYT | Mã KP BYT | `MaKP_BYT` |
| col_lst_ServiceName_BHYT | Tên DVKT BHYT | `ServiceName_BHYT` |
| col_lst_TenTT37_BHYT | Tên DVKT theo TT 37 | `TenTT37_BHYT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupBox_Map | GroupBox | DANH SÁCH CÁC DỊCH VỤ THANH TOÁN THEO ĐỢT |  | 2,377 | 1036×285 |
| colMap_Remove | GridColumn | Xóa |  |  |  |
| col_lst_Add | GridColumn | Thêm |  |  |  |