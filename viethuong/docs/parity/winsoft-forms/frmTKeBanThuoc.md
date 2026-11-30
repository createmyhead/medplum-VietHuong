# `frmTKeBanThuoc` — Dược \| BC Thống kê doanh thu thuốc bán lẻ

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmTKeBanThuoc.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê doanh thu thuốc bán lẻ
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_bc_duoc_tk_doanhthu_nhathuoc`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RetailCode | Mã phiếu | `RetailCode` |
| col_IDate | Ngày bán | `IDate` |
| col_FullName | Họ tên | `FullName` |
| col_Birthyear | Sinh năm | `Birthyear` |
| col_Address | Địa chỉ | `Address` |
| col_Diagnosis | Chẩn đoán | `Diagnosis` |
| col_NumberOfDrugCoal | Số thang | `NumberOfDrugCoal` |
| col_SerialNumber | Số hiệu | `SerialNumber` |
| col_InvoiceNumber | Số hóa đơn | `InvoiceNumber` |
| col_ExportDate | Ngày bán | `ExportDate` |
| col_TotalAmount | Tổng | `TotalAmount` |
| col_TotalAmountReal | Thực thu | `TotalAmountReal` |
| col_RateSurcharge | Phụ thu (%) | `RateSurcharge` |
| col_TotalSurcharge | Tiền phụ thu | `TotalSurcharge` |
| col_Cash | Tiền mặt | `Cash` |
| col_ExcessCash | Thừa thiếu (+/-) | `ExcessCash` |
| col_ExcessCashRial | Thừa thiếu (+/-) Rial | `ExcessCashRial` |
| col_VoucherCard | Thẻ Voucher | `VoucherCard` |
| col_OcherCard | Thẻ KM | `OcherCard` |
| col_IntroName | Người giới thiệu | `IntroName` |
| col_ReasonCancel | Lý do hủy | `ReasonCancel` |
| col_EmployeeName | User Cập nhật | `EmployeeName` |
| col_CashierName | Thu ngân | `EmployeeName_Cashier` |
| col_TotalDiscount | Miễn giảm | `TotalDiscount` |
| colTH_ExportDate | Ngày bán | `ExportDate` |
| colTH_TotalAmount | Tổng | `TotalAmount` |
| colTH_TotalAmountReal | Thực thu | `TotalAmountReal` |
| colTH_TotalDiscount | Miễn giảm | `TotalDiscount` |
| colTH_Cash | Tiền mặt | `Cash` |
| colTH_ExcessCash | Thừa thiếu (+/-) | `ExcessCash` |
| colTH_ExcessCashRial | Thừa thiếu (+/-) Rial | `ExcessCashRial` |
| colTH_EmployeeName_Cashier | Thu ngân | `EmployeeName_Cashier` |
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

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Thống kê doanh thu nhà thuốc |  | 0,0 | 999×526 |
| xtraTabPage1 | XtraTabPage | Báo cáo chi tiết ngày |  |  | 989×493 |
| butPrintBC | SimpleButton | In Báo Cáo |  | 890,6 | 81×23 |
| butPrint | SimpleButton | In Grid |  | 820,6 | 69×23 |
| butCount | SimpleButton | Lấy dữ liệu |  | 735,6 | 84×23 |
| Properties |  | Hóa đơn hủy |  |  |  |
| xtraTabPage2 | XtraTabPage | Báo cáo tổng hợp ngày |  |  | 989×493 |
| butBCPrintTH | SimpleButton | In Báo Cáo |  | 896,7 | 81×23 |
| Properties |  | Hóa đơn hủy |  |  |  |
| butPrintTH | SimpleButton | In Grid |  | 835,7 | 60×23 |
| butCountTH | SimpleButton | Lấy dữ liệu |  | 751,7 | 83×23 |
| xtraTabPage3 | XtraTabPage | Báo cáo tổng hợp (Lãi suất) |  |  | 989×493 |
| simpleButton1 | SimpleButton | In Grid |  | 735,6 | 89×26 |
| butPrintTHMonth | SimpleButton | In Báo Cáo |  | 825,6 | 81×26 |
| butCountTHMonth | SimpleButton | Lấy dữ liệu |  | 649,6 | 85×26 |