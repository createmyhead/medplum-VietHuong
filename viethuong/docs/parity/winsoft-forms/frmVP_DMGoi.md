# `frmVP_DMGoi` — VP \| Khai Báo Gói Dịch Vụ

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_DMGoi.cs` (loại `RibbonForm`)
- **Kích thước form:** 940×550
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo gói dịch vụ kỹ thuật
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_ServicePackage`, `pro_Del_ServicePackageDetail`, `pro_Ins_ServicePackage`, `pro_Ins_ServicePackageDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| coldetail_ServicePackageCode | Mã gói | `ServicePackageCode` |
| coldetail_ServiceCode | Viện phí | `ServiceCode` |
| grid_ref_ServiceCode | Mã VP | `ServiceCode` |
| grid_ref_ServiceName | Tên viện phí | `ServiceName` |
| grid_ref_ServiceCategoryName | Loại Dịch Vụ, Kỹ thuật, .. | `ServiceCategoryName` |
| grid_ref_ServiceGroupName | Nhóm dịch vụ, kỹ thuật, ... | `ServiceGroupName` |
| coldetail_RowID | ID | `RowID` |
| coldetail_Serial | STT | `Serial` |
| coldetail_ServicePrice | Giá Dịch Vụ | `ServicePrice` |
| col_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_ServicePackageName | Tên gói | `ServicePackageName` |
| col_Hide | Ẩn | `Hide` |
| col_isGoiKSK | KSK | `isGoiKSK` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grDetails | GroupControl | Chi tiết dịch vụ trong gói |  | 0,0 | 424×550 |
| coldetail_Remove | GridColumn | Xóa |  |  |  |
| grList | GroupControl | Danh sách gói |  | 0,0 | 511×550 |
| chkHide | CheckBox | DS Ẩn |  | 352,7 | 57×18 |
| col_Remove | GridColumn | Xóa |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| pnTemplate | SplitContainerControl | splitContainerControl1 |  | 0,0 | 940×550 |