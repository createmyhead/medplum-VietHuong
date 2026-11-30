# `frmDuoc_ThongKeToaDuyetKhongCapPhat` — Dược \| Thống Kê Toa Duyệt Không Cấp Phát

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_ThongKeToaDuyetKhongCapPhat.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê toa duyệt không cấp phát
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colItem_ItemCode | ItemCode | `ItemCode` |
| colItem_ItemName | Thuốc - VTTH | `ItemName` |
| colItem_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colItem_UnitPrice | Đơn giá | `UnitPrice` |
| colItem_ItemCategoryName | Loại | `ItemCategoryName` |
| colItem_BHYTPrice | Giá BHYT | `BHYTPrice` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_UsageName | Đường dùng | `UsageName` |
| colItem_SalesPrice | Giá bán | `SalesPrice` |
| colItem_ItemCode_PK | Mã Hàng Hoá | `ItemCode_PK` |
| colCT_PatientCode | Mã BN | `PatientCode` |
| colCT_PostingDate | Ngày duyệt | `PostingDate` |
| colCT_PatientName | Họ tên | `PatientName` |
| colCT_PatientAddress | Địa chỉ | `PatientAddress` |
| colCT_ItemCode | Mã hàng hóa | `ItemCode` |
| colCT_ItemName | Tên thuốc - vtyt | `ItemName` |
| colCT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colCT_Quantity | Số lượng | `Quantity` |
| colCT_UnitPrice | Đơn giá | `UnitPrice` |
| colCT_Amount | T.Tiền | `Amount` |
| colCT_EmployeeName | User duyệt | `EmployeeName` |
| colCT_RepositoryName | Kho | `RepositoryName` |
| colCT_DepartmentName | Khoa/Phòng | `DepartmentName` |
| colTH_ItemCode | Mã hàng hóa | `ItemCode` |
| colTH_ItemName | Tên thuốc - vtyt | `ItemName` |
| colTH_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colTH_Quantity | Số lượng | `Quantity` |
| colTH_UnitPrice | Đơn giá | `UnitPrice` |
| colTH_Amount | T.Tiền | `Amount` |
| colTH_RepositoryName | Kho | `RepositoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In |  | 836,4 | 70×29 |
| labelControl4 | LabelControl | ~ |  | 152,13 | 7×15 |
| labelControl2 | LabelControl | Ngày : |  | 10,12 | 35×15 |
| butCount | SimpleButton | Lấy dữ liệu |  | 732,4 | 103×29 |
| labelControl3 | LabelControl | Thuốc : |  | 268,12 | 41×15 |
| tabPage_TH | XtraTabPage | Tổng hợp |  |  | 993×454 |
| tabPage_CT | XtraTabPage | Chi tiết theo bệnh nhân |  |  | 993×454 |