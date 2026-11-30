# `frmDuoc_BangKeThuocXB` — Dược \| BC Thống kê thuốc bán lẻ

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_BangKeThuocXB.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê thuốc xuất bán lẻ
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Report_View_RetailForPatients`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_item_ItemName | Thuốc - VTTH | `ItemName` |
| col_item_ItemCode | Mã Thuốc | `ItemCode` |
| col_item_ItemCategoryName | Loại | `ItemCategoryName` |
| col_item_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colBN_ItemName | Tên thuốc - vtyt | `ItemName` |
| colBN_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colBN_ItemCategoryName | Loại | `ItemCategoryName` |
| colBN_GroupName | Nhóm | `GroupName` |
| colBN_DateEnd | Hạn dùng | `DateEnd` |
| colBN_Shipment | Lô SX | `Shipment` |
| colBN_RetailCode | Mã Phiếu | `RetailCode` |
| colBN_FullName | Họ tên | `FullName` |
| colBN_Birthyear | Năm sinh | `Birthyear` |
| colBN_QuantityExport | Số lượng | `QuantityExport` |
| colBN_UnitPrice | Đơn giá | `UnitPrice` |
| colBN_Amount | Thành tiền | `Amount` |
| colBN_Instruction | Cách dùng | `Instruction` |
| colBN_DateOfIssues | Ngày cấp | `DateOfIssues` |
| colBN_ExportDate | Ngày xuất bán | `ExportDate` |
| colBN_EmployeeName | User | `EmployeeName` |
| colBN_Paid | Tình trạng | `Paid` |
| colBN_IDate | Ngày cập nhật | `IDate` |
| colBN_RepositoryName | Kho xuất | `RepositoryName` |
| colTH_ma_hh | Mã HH | `ma_hh` |
| colTH_ten_hh | Tên thuốc, Vật tư, hóa chất | `ten_hh` |
| colTH_ham_luong | Hàm lượng | `ham_luong` |
| colTH_dvt | ĐVT | `dvt` |
| colTH_hoat_chat | Hoạt chất | `hoat_chat` |
| colTH_dongia_mua | Đ.Gía Vốn | `dongia_mua` |
| colTH_dongia_ban | Đ.Giá Bán | `dongia_ban` |
| colTH_thanh_tien | T.Tiền Bán | `thanh_tien` |
| colTH_sl_ban | SL Bán | `sl_ban` |
| colTH_VAT | VAT | `VAT` |
| colTH_sl_tra | SL Trả | `sl_tra` |
| colTH_thanh_tien_tra | T.Tiền Trả | `thanh_tien_tra` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Toa Hủy |  |  |  |
| butPrint | SimpleButton | File excel |  | 917,7 | 78×24 |
| butSearch | SimpleButton | Lấy dữ liệu |  | 827,7 | 89×24 |
| labelControl3 | LabelControl | Thuốc: |  | 380,12 | 39×14 |
| labelControl4 | LabelControl | Đến ngày: |  | 188,13 | 56×14 |
| labelControl2 | LabelControl | Từ ngày: |  | 17,13 | 50×14 |
| xtraTabPage1 | XtraTabPage | Tổng Hợp Theo Thuốc |  |  | 993×457 |
| xtraTabPage2 | XtraTabPage | Chi Tiết Thuốc Theo HĐ |  |  | 993×457 |