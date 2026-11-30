# `frmVP_KhaiBao_MaChiSo_CLS` — VP \| Khai báo mã chỉ số CLS

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_KhaiBao_MaChiSo_CLS.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×765
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo mã chỉ số CLS theo QĐ 7603/QĐ-BYT
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_DMDC_BYT_ChiSoXN_CLS_CT_View_By_ModuleCode`, `p_Service_Map_ChiSo_CLS_View`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã DVKT | `ServiceCode` |
| col_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| col_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_Ma_ChiSoXN_CLS | Mã chỉ số CLS | `Ma_ChiSoXN_CLS` |
| col_machiso_RowID | RowID | `RowID` |
| col_machiso_Ma_XN_CLS | Mã | `Ma_XN_CLS` |
| col_machiso_Ten_XN_CLS | Tên chỉ số | `Ten_XN_CLS` |
| col_machiso_GhiChu | Ghi chú | `GhiChu` |
| col_machiso_NoiDung | Diễn giải | `NoiDung` |
| col_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colMap_ServiceCode | Mã DVKT | `ServiceCode` |
| colMap_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| colMap_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| colMap_Ma_ChiSoXN_CLS | Mã chỉ số CLS | `Ma_ChiSoXN_CLS` |
| col_machiso_map_RowID | RowID | `RowID` |
| col_machiso_map_Ma_XN_CLS | Mã | `Ma_XN_CLS` |
| col_machiso_map_Ten_XN_CLS | Tên chỉ số | `Ten_XN_CLS` |
| col_machiso_map_GhiChu | Ghi chú | `GhiChu` |
| col_machiso_map_NoiDung | Nội dung | `NoiDung` |
| colMap_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| colMap_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupService | GroupControl | Danh sách DVKT |  | 0,0 | 1024×393 |
| col_Add | GridColumn | Thêm |  |  |  |
| groupServiceMap | GroupControl | Danh sách DVKT đã khai báo |  | 0,393 | 1024×372 |
| colMap_Remove | GridColumn | Xóa |  |  |  |
| colMap_Edit | GridColumn | C.Nhật |  |  |  |