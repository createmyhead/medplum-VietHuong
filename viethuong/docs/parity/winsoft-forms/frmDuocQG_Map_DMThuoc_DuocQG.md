# `frmDuocQG_Map_DMThuoc_DuocQG` — DQG \| Map DM Thuốc PK & DM Dược QG

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS/frmDuocQG_Map_DMThuoc_DuocQG.cs` (loại `RibbonForm`)
- **Kích thước form:** 1250×609
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - Map DM Thuốc PK Với DM Thuốc DQG
- **Phân hệ kế hoạch:** Liên thông Đơn thuốc QG, Dược QG (GPP) · Luồng A · Mục 6.3 / 6.4 · GĐ A5
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_ItemName | Tên hàng hóa | `ItemName` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_Active | Hoạt chất | `Active` |
| col_UsageName | Đường dùng | `UsageName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_SalesPrice | Giá dịch vụ | `SalesPrice` |
| col_Unit_Price | Giá mua | `UnitPrice` |
| col_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_ItemCategoryName | Phân loại | `ItemCategoryName` |
| col_Status | Ẩn/Hiện | `Status` |
| col_CountryName | Nước sản xuất | `CountryName` |
| col_ProducerName | Hãng sản xuất | `ProducerName` |
| col_QUYCACH | Quy cách đóng gói | `QUYCACH` |
| col_ItemCode_PK | Mã hàng hóa | `ItemCode_PK` |
| col_MaDauThau_PK | Mã theo kết quả đấu thầu (STT mã hóa theo KQĐT) | `MaDauThau_PK` |
| col_MaBYT_PK | Mã thuốc 9324 | `MaBYT_PK` |
| col_Ma_Thuoc_DuocQG | Mã thuốc dược QG | `Ma_Thuoc_DuocQG` |
| colDuocQG_Ma_Thuoc_DuocQG | Mã Dược QG | `Ma_Thuoc_DuocQG` |
| colDuocQG_Ten_Thuoc | Tên Thuốc | `Ten_Thuoc` |
| colDuocQG_So_Dang_Ky | Số ĐK | `So_Dang_Ky` |
| colDuocQG_Hoat_Chat | Hoạt Chất | `Hoat_Chat` |
| colDuocQG_Ham_Luong | Hàm Lượng | `Ham_Luong` |
| colDuocQG_Quy_Cach_Dong_Goi | Quy Cách Đóng Gói | `Quy_Cach_Dong_Goi` |
| colDuocQG_Nuoc_San_xuat | Nước SX | `Nuoc_San_xuat` |
| colDuocQG_Hang_San_xuat | Hãng SX | `Hang_San_xuat` |
| colDuocQG_Don_Vi_Tinh | ĐVT | `Don_Vi_Tinh` |
| col_SODKGP | Số ĐKGP | `SODKGP` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkHide | CheckBox | DM không dùng |  | 1084,9 | 95×17 |
| chkHide | CheckBox | DM đang dùng |  | 1084,9 | 95×17 |
| groupMain | GroupControl | Danh mục thuốc & vật tư y tế |  | 0,0 | 1250×609 |
| chkHide | CheckBox | DM đang dùng |  | 1084,9 | 95×17 |
| btnInGird | SimpleButton | In Gird |  | 1181,6 | 64×23 |