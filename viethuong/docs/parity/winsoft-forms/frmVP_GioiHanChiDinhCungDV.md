# `frmVP_GioiHanChiDinhCungDV` — VP \| Khai báo giới hạn cấm chỉ định đồng thời

- **Tiêu đề gốc trong mã:** Khai báo gới hạn thời gian chỉ định dịch vụ
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_GioiHanChiDinhCungDV.cs` (loại `XtraForm`)
- **Kích thước form:** 1102×649
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo DVKT không cho phép chỉ định đồng thời
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_lst_ServiceGroupName | Nhóm viện phí | `ServiceGroupName` |
| col_lst_ServiceCategoryName | Loại viện phí | `ServiceCategoryName` |
| col_lst_ServiceCode | Mã viện phí | `ServiceCode` |
| col_lst_ServiceName | Tên dịch vụ | `ServiceName` |
| col_lst_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_lst_MaKP_BYT | Mã KP BYT | `MaKP_BYT` |
| col_lst_ServiceName_BHYT | Tên DVKT BHYT | `ServiceName_BHYT` |
| col_lst_TenTT37_BHYT | Tên DVKT theo TT 37 | `TenTT37_BHYT` |
| view_Service_Group_Code | Mã nhóm viện phí | `ServiceGroupCode` |
| view_Service_Group_Name | Tên nhóm dịch vụ | `ServiceGroupName` |
| view_groupSerive | Nhóm | `ServiceGroupCode` |
| col_categoryCode | Mã loại | `ServiceCategoryCode` |
| col_categoryName | Nội dung | `ServiceCategoryName` |
| colDe_Note | Ghi chú | `Note` |
| colDe_ServiceCode | Dịch vụ kỹ thuật | `ServiceCode` |
| colDe_ServiceCode_Limit | DVKT cấm chỉ định | `ServiceCode_Limit` |
| volViewLimit_ServiceCode | ServiceCode | `ServiceCode` |
| volViewLimit_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| volViewLimit_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| colDe_RowID | RowID | `RowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Khai báo gới hạn thời gian chỉ định dịch vụ |  | 0,0 | 1102×649 |
| Properties |  | DS đã khai báo |  |  |  |
| btnImportExcel | SimpleButton | Dữ liệu Excel |  | 1006,0 | 94×22 |
| butPrint | SimpleButton | In |  | 955,0 | 51×22 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1098×624 |
| groupControl1 | GroupControl | Danh sách DVKT không được phép chỉ định cùng lúc |  | 0,0 | 522×624 |