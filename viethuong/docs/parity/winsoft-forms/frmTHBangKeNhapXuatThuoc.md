# `frmTHBangKeNhapXuatThuoc` — BC \| Bảng kê nhập thuốc

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmTHBangKeNhapXuatThuoc.cs` (loại `XtraForm`)
- **Kích thước form:** 1015×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc nhập - xuất kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_InvoiceNnumber | Số HĐ | `InvoiceNnumber` |
| col_InvoiceDate | Ngày HĐ | `InvoiceDate` |
| col_ImportDate | Ngày nhập kho | `ImportDate` |
| col_ItemCode | Mã thuốc _PM | `ItemCode` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_ItemCategoryName | Loại | `ItemCategoryName` |
| col_GroupName | Nhóm | `GroupName` |
| col_SL_QuiDoi | SL Qui Đổi | `SL_QuiDoi` |
| col_SL_Nhap | SL Nhập | `SL_Nhap` |
| col_DonGia_Nhap | Đ. Giá Nhập VAT | `DonGia_Nhap` |
| col_TT_Nhap | T.T Nhập | `TT_Nhap` |
| col_Shipment | Số lô | `Shipment` |
| col_DateEnd | Hạn dùng | `DateEnd` |
| col_VendorName | Đơn vị cung cấp | `VendorName` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_ItemCode_PK | Mã thuốc, VTTH | `ItemCode_PK` |
| col_Tax | % VAT | `Tax` |
| col_TotalTax | T.T  Sau VAT | `TotalTax` |
| col_UnitPriceNoVAT | Đ.G Nhập | `UnitPriceNoVAT` |
| col_SalesPrice | Đ.G Bán | `SalesPrice` |
| col_DateBegin | Ngày SX | `DateBegin` |
| col_ChietKhau | % CK | `ChietKhau` |
| col_TT_ChietKhau | T.T Chiết Khấu | `TT_ChietKhau` |
| col_EmployeeName | User Thực Hiện | `EmployeeName` |
| col_TT_VAT | T.T VAT | `TT_VAT` |
| col_WarehousingCode | Mã phiếu nhập | `WarehousingCode` |
| colCK_ImportDate | Ngày nhập | `ImportDate` |
| colCK_NgayXuat | Ngày Xuất | `NgayXuat` |
| colCK_ItemCode | Mã thuốc _PM | `ItemCode` |
| colCK_ItemName | Tên thuốc - vtyt | `ItemName` |
| colCK_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colCK_ItemCategoryName | Loại | `ItemCategoryName` |
| colCK_GroupName | Nhóm | `GroupName` |
| colCK_Quantity | SL Xuất | `Quantity` |
| colCK_UnitPrice | Đ. Giá | `UnitPrice` |
| colCK_Amount | Tổng Tiền | `Amount` |
| colCK_Shipment | Số lô | `Shipment` |
| colCK_DateEnd | Hạn dùng | `DateEnd` |
| colCK_DateBegin | Ngày SX | `DateBegin` |
| colCK_Note | Lý do | `Note` |
| colCK_ItemCode_PK | Mã HH PK | `ItemCode_PK` |
| colCK_KhoXuat | Kho Xuất | `KhoXuat` |
| colCK_EmployeeName | User Thực Hiện | `EmployeeName` |
| colCK_KhoNhan_NhaCC | Kho Nhận /  Nhà cung cấp | `KhoNhan_NhaCC` |
| colCK_KhoNhap | Kho Nhập ( Phiếu Nhập Kho) | `KhoNhap` |
| colCK_NhaCC | Nhà CC ( Phiếu Nhập Kho) | `NhaCC` |
| colCK_WarehousingCode | Mã phiếu nhập | `WarehousingCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Báo cáo |  | 0,0 | 1015×526 |
| page01 | XtraTabPage | Chi Tiết Thuốc Nhập Kho |  |  | 1005×439 |
| page02 | XtraTabPage | Chi Tiết Thuốc Xuất Chuyển Kho |  |  | 1005×439 |
| Properties |  | Xuất chuyển kho |  |  |  |
| butPrintBC | SimpleButton | In BC |  | 928,6 | 80×23 |
| lbRepository | LabelControl | Kho: |  | 649,11 | 22×13 |
| butCount | SimpleButton | Lấy dữ liệu |  | 844,6 | 83×23 |