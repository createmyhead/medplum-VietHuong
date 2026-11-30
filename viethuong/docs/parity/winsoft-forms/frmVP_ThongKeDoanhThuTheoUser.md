# `frmVP_ThongKeDoanhThuTheoUser` — Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_ThongKeDoanhThuTheoUser.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_result_PostingDate | Ngày | `PostingDate` |
| col_result_EmployeeName_Cashier | Thu ngân | `EmployeeName_Cashier` |
| col_result_Total_Tong | Tổng Tiền | `Total_Tong` |
| col_result_Total_Mien | TT Miễn | `Total_Mien` |
| col_result_Total_KhuyenMai | TT Khuyến mãi | `Total_KhuyenMai` |
| col_result_Total_PhuThu | TT Phụ Thu | `Total_PhuThu` |
| col_result_Total_ThucThu | TT Thực Thu | `Total_ThucThu` |
| col_detail_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_detail_ServiceName | Dịch vụ | `ServiceName` |
| col_detail_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_detail_Quantity | Số lượng | `Quantity` |
| col_detail_Amount | Tổng | `Amount` |
| col_detail_EmployeeName_Cashier | Thu ngân | `EmployeeName_Cashier` |
| colNV_EmployeeCode | Mã | `EmployeeCode` |
| colNV_EmployeeName | Họ tên | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabPageTH | XtraTabPage | Tổng hợp |  |  | 795×412 |
| tabPageCT | XtraTabPage | Chi tiết DVKT && Thuốc |  |  | 795×412 |
| btnPrintGrid | SimpleButton | In theo Grid |  | 708,3 | 89×22 |
| butPrint | SimpleButton | In |  | 647,3 | 60×22 |
| butOK | SimpleButton | Lấy số liệu |  | 566,3 | 80×22 |
| Properties |  | Chi phí nhà thuốc |  |  |  |
| labelControl4 | LabelControl | đến |  | 155,7 | 18×13 |
| labelControl1 | LabelControl | Thu ngân: |  | 284,7 | 49×13 |
| labelControl2 | LabelControl | Từ ngày: |  | 5,7 | 44×13 |