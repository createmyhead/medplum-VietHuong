# `frmDuoc_BaoCaoLaiSuat` — Dược \| Báo cáo lãi suất

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_BaoCaoLaiSuat.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Báo cáo lãi suất nhà thuốc
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Month_MM | Tháng | `MM` |
| col_Month_TotalSale | Tổng tiền bán | `TotalSale` |
| col_Month_TotalBuy | Tổng tiền mua | `TotalBuy` |
| col_Month_ItemCode | Mã Thuốc | `ItemCode` |
| col_Month_ItemName | Thuốc | `ItemName` |
| col_Month_TotalInterest | Lãi suất | `TotalInterest` |
| col_Month_ItemCategoryName | Loại | `ItemCategoryName` |
| col_Month_GroupName | Nhóm | `GroupName` |
| col_Month_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Month_QuantityExport | Số lượng | `QuantityExport` |
| col_Month_SalePrice | Gía Bán | `SalePrice` |
| col_Month_UnitPriceNoVat | Giá Mua | `UnitPriceNoVat` |
| col_Month_NguonXuat | Nguồn xuất kho | `NguonXuat` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Báo cáo lãi suất nhà thuốc |  | 0,0 | 999×526 |
| chkALL | CheckBox | Toa Duyệt + Nguồn xuất khác |  | 649,10 | 193×18 |
| labelControl3 | LabelControl | Kho : |  | 25,39 | 25×13 |
| butPrintGrid | SimpleButton | In theo Grid |  | 721,33 | 89×26 |
| butPrintTHMonth | SimpleButton | In |  | 644,33 | 76×26 |
| butCountTHMonth | SimpleButton | Lấy dữ liệu |  | 561,33 | 82×26 |
| chk_ChuaThanhToan | CheckBox | Chưa thanh toán |  | 388,37 | 119×18 |