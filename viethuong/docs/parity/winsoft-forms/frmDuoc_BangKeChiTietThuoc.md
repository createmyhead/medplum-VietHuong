# `frmDuoc_BangKeChiTietThuoc` — Dược \| BC TK thuốc xuất chi tiết cho bệnh nhân

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_BangKeChiTietThuoc.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc xuất chi tiết theo bệnh nhân
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_MedicinesForPatients`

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
| col_PatientCode | Mã BN | `PatientCode` |
| col_PostingDate | Ngày | `PostingDate` |
| col_PatientName | Họ tên | `PatientName` |
| col_Serial | Số BHYT | `Serial` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_ItemCode_PK | Mã hàng hóa | `ItemCode_PK` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Quantity | Số lượng | `Quantity` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_Amount | T.Tiền | `Amount` |
| col_Status | Tình trạng | `Status` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_NguonXuat | Nguồn Xuất | `NguonXuat` |
| col_DepartmentName | Khoa/Phòng | `DepartmentName` |
| col_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| col_Active | Hoạt chất | `Active` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| colKho_RepositoryCode | Mã kho | `RepositoryCode` |
| colTH_PostingDate | Ngày | `PostingDate` |
| colTH_ItemCode_PK | Mã hàng hóa | `ItemCode_PK` |
| colTH_ItemName | Tên thuốc - vtyt | `ItemName` |
| colTH_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colTH_Quantity | Số lượng | `Quantity` |
| colTH_UnitPrice | Đơn giá | `UnitPrice` |
| colTH_Amount | T.Tiền | `Amount` |
| colTH_RepositoryName | Kho | `RepositoryName` |
| colTH_NguonXuat | Nguồn Xuất | `NguonXuat` |
| colTH_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| colTH_Active | Hoạt chất | `Active` |
| colTH_ItemContent | Hàm lượng | `ItemContent` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | Kho: |  | 262,14 | 25×14 |
| butPrint | SimpleButton | In |  | 924,8 | 70×24 |
| labelControl4 | LabelControl | ~ |  | 145,14 | 9×14 |
| labelControl2 | LabelControl | Ngày: |  | 6,14 | 31×14 |
| butCount | SimpleButton | Lấy dữ liệu |  | 833,8 | 90×24 |
| labelControl3 | LabelControl | Thuốc: |  | 479,14 | 39×14 |
| chkMau_BCTongHop | CheckBox | Mẫu TH |  | 759,12 | 68×18 |
| chkDaTT | CheckBox | Đã TT |  | 710,12 | 60×18 |
| tabPage_TH | XtraTabPage | Tổng hợp |  |  | 993×457 |
| tabPage_CT | XtraTabPage | Chi tiết theo bệnh nhân |  |  | 993×457 |