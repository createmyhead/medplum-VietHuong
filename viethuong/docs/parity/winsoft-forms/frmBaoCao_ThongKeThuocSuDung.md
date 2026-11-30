# `frmBaoCao_ThongKeThuocSuDung` — Báo cáo & Thống kê tình hình sử dụng thuốc.

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê tình hình sử dụng thuốc.
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_ThongKeThuocSuDung.cs` (loại `RibbonForm`)
- **Kích thước form:** 1025×595
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_StatisticMedicinesForPatients`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_DateApproved | Ngày cấp | `DateApproved` |
| col_ItemCategoryName | Phân loại | `ItemCategoryName` |
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_TotalQuantity | Số lượng | `TotalQuantity` |
| col_ItemName | Tên thuốc | `ItemName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl1 | GroupControl | Thông số |  | 0,0 | 218×595 |
| butPrint | SimpleButton | In |  | 154,81 | 58×23 |
| butOk | SimpleButton | Lấy số liệu |  | 65,81 | 85×23 |
| labelControl2 | LabelControl | Dến ngày : |  | 6,58 | 53×13 |
| labelControl1 | LabelControl | Từ ngày : |  | 12,36 | 47×13 |
| groupControl2 | GroupControl | Dữ liệu |  | 0,0 | 802×595 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1025×595 |