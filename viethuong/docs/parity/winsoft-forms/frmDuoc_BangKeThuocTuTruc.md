# `frmDuoc_BangKeThuocTuTruc` — Dược \| BC Thống kê thuốc xuất tủ trực

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_BangKeThuocTuTruc.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê xuất thuốc tủ trực
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_RealMedicinesDetail`, `pro_Report_View_RealMedicinesTH`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| val | Giới tính | `PatientGender` |
| colTH_ItemCode | ItemCode | `ItemCode` |
| colTH_ItemName | Thuốc - VTTH | `ItemName` |
| colTH_TotalQuantity | Số Lượng | `TotalQuantity` |
| colTH_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| colTH_ItemContent | Hàm lượng | `ItemContent` |
| colTH_Active | Hoạt chất | `Active` |
| colTH_RepositoryName | Kho | `RepositoryName` |
| colCT_PatientCode | Mã BN | `PatientCode` |
| colCT_PatientName | Họ tên | `PatientName` |
| colCT_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colCT_DepartmentName | Phòng khám | `DepartmentName` |
| colCT_DateApproved | Ngày Cấp | `DateApproved` |
| colCT_ItemCode | Mã Thuốc | `ItemCode` |
| colCT_ItemName | Tên thuốc - Dịch truyền | `ItemName` |
| colCT_Quantity | Số lượng | `Quantity` |
| colCT_UnitPrice | Đơn giá | `UnitPrice` |
| colCT_Amount | Thành Tiền | `Amount` |
| colCT_EmployeeNameDoctor | User Chỉ Định | `EmployeeNameDoctor` |
| colCT_ObjectName | Đối Tượng | `ObjectName` |
| colCT_ServiceName | DVKT | `ServiceName` |
| colCT_UnitPrice_VAT | Đ.G VAT | `UnitPrice_VAT` |
| colCT_Amount_VAT | T.T VAT | `Amount_VAT` |
| colCT_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| colCT_ItemContent | Hàm lượng | `ItemContent` |
| colCT_Active | Hoạt chất | `Active` |
| colCT_PatientAddress | Địa chỉ | `PatientAddress` |
| colCT_RepositoryName | Kho | `RepositoryName` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| colKho_RepositoryCode | Mã kho | `RepositoryCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkDaThanhToan | CheckBox | Đã thanh toán VP |  | 600,12 | 111×17 |
| butCount | SimpleButton | Lấy dữ liệu |  | 714,4 | 93×31 |
| tab01 | XtraTabPage | Thống kê tổng hợp |  |  | 993×457 |
| tab02 | XtraTabPage | Thống kê chi tiết thuốc |  |  | 993×457 |
| butPrint_Grid | SimpleButton | In Grid |  | 808,4 | 95×31 |
| labelControl4 | LabelControl | Kho: |  | 262,14 | 25×14 |
| labelControl6 | LabelControl | ~ |  | 145,14 | 9×14 |
| labelControl7 | LabelControl | Ngày: |  | 6,14 | 31×14 |