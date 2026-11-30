# `frmVP_ThongKeDoanhThuNgay` — BC \| Thống kê doanh thu tổng hợp

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_ThongKeDoanhThuNgay.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống kê doanh thu tổng hợp
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_ReportDailyRevenue`, `pro_ReportDailyRevenueDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_result_AmountKCB | TT. KB | `AmountKCB` |
| col_result_PostingDate | Ngày | `PostingDate` |
| col_result_AmountCDHA | TT. CĐHA | `AmountCDHA` |
| col_result_AmountXN | TT. XN | `AmountXN` |
| col_result_AmountThuoc | TT. Thuốc | `AmountThuoc` |
| col_result_AmountTotal | Tổng VP | `AmountTotal` |
| col_result_AmountPTTT | TT. PTTT | `AmountPTTT` |
| col_result_AmountTC | TT. TC | `AmountTC` |
| col_result_AmountVC | TT. V.Chuyển | `AmountVC` |
| col_result_AmountGIUONG | TT. P.Giường | `AmountGIUONG` |
| col_result_AmountMAU | TT. Máu | `AmountMAU` |
| col_result_AmountKTC | TT KT.Cao | `AmountKTC` |
| col_result_AmountTDCN | TT TDCN | `AmountTDCN` |
| col_result_AmountKHAC | TT. Khác | `AmountKHAC` |
| col_result_BHYTPay | BHYT TT | `BHYTPay` |
| col_result_SYTTPay | SYT TT | `SYTTPay` |
| col_result_PatientPay | Thực thu VP | `PatientPay` |
| col_result_AmountRetail | Thực Thu Nhà Thuốc BL | `AmountRetail` |
| col_result_TotalReal | Tiền nộp | `TotalReal` |
| col_result_AmountTamUng | T.Ứng | `AmountTamUng` |
| col_result_AmountSalesOff | Miễn giảm/ Ưu đãi | `AmountSalesOff` |
| col_result_AmountDisparity | TT. Phụ Thu | `AmountDisparity` |
| col_result_AmountSalesOff_NT | Miễn giảm/ Ưu đãi Nhà Thuốc BL | `AmountSalesOff_NT` |
| col_result_AmountRetail_Total | Tổng CP Nhà Thuốc BL | `AmountRetail_Total` |
| col_result_Tong_CP | Tổng Chi Phí | `Tong_CP` |
| col_result_AmountTamUng_HoanUng | Hoàn Ứng | `AmountTamUng_HoanUng` |
| col_detail_Quantity | SL | `Quantity` |
| col_detail_AmountTotal | Tổng Cộng | `AmountTotal` |
| col_detail_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_detail_ServiceName | Dịch vụ | `ServiceName` |
| col_detail_ServiceCategoryCode | Mã loại DV | `ServiceCategoryCode` |
| col_detail_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_detail_ServiceGroupName | Nhóm VP PK | `ServiceGroupName` |
| col_detail_AmountDisparity | Phụ thu | `AmountDisparity` |
| col_detail_AmountSalesOff | Miễn giảm/ Ưu đãi CT | `AmountSalesOff` |
| col_detail_BHYTPay | BHYT | `BHYTPay` |
| col_detail_SYTPay | SYT | `SYTPay` |
| col_detail_ServiceModuleName | Nhóm DV Hệ Thống | `ServiceModuleName` |
| col_detail_Total_MienGiam_UuDai | Miễn giảm/ Ưu đãi TH | `Total_MienGiam_UuDai` |
| col_detail_Total_TamUng | Tạm Ứng | `Total_TamUng` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabPageTH | XtraTabPage | Tổng hợp |  |  | 795×406 |
| col_result_AmountNha | GridColumn | TT. N.Khoa |  |  |  |
| tabPageCT | XtraTabPage | Chi tiết DVKT && Thuốc |  |  | 795×406 |
| btnPrintGrid | SimpleButton | In theo Grid |  | 452,5 | 100×24 |
| butPrint | SimpleButton | In |  | 391,5 | 60×24 |
| butOK | SimpleButton | Lấy số liệu |  | 298,5 | 92×24 |
| labelControl4 | LabelControl | đến |  | 162,9 | 21×14 |
| labelControl2 | LabelControl | Từ ngày: |  | 5,9 | 50×14 |