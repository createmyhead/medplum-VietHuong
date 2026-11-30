# `frmDuoc_DMThuoc_VTTH_BHYT` — Dược \| DM Thuốc thầu BHYT

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DMThuoc_VTTH_BHYT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1255×600
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Danh mục thuốc thầu BHYT
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ 0
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colItem_MaDauThau_PK | Mã theo kết quả đấu thầu (STT mã hóa theo KQĐT) | `MaDauThau_PK` |
| colItem_ItemCode_PK | Mã hàng hóa | `ItemCode_PK` |
| colItem_Hide | Ẩn/Hiện | `Hide` |
| colItem_TenDonViThau_PK | Tên đơn vị Thầu | `TenDonViThau_PK` |
| colItem_BHYTPrice | Giá BHYT theo kết quả thầu | `BHYTPrice` |
| colItem_Ngay_Hieu_Luc | Ngày hiệu lực | `Ngay_Hieu_Luc` |
| colItem_Nhom_TCKT_TCCN | Nhóm thầu | `Nhom_TCKT_TCCN` |
| colNhomThuocThau_Ma_NhomThuoc | Mã | `Ma_NhomThuoc` |
| colNhomThuocThau_Ten_NhomThuoc | Nhóm thuốc | `Ten_NhomThuoc` |
| colItem_ItemName_BYT_XML | Tên thuốc _AX | `ItemName_BYT_XML` |
| colItem_ActiceName_BYT_XML | Hoạt chất _AX | `ActiceName_BYT_XML` |
| colItem_ActiceCode | Mã hoạt chất | `ActiceCode` |
| colItem_UsageCode_BYT_XML | Mã đường dùng _AX | `UsageCode_BYT_XML` |
| colItem_ItemContent_BYT_XML | Hàm lượng _AX | `ItemContent_BYT_XML` |
| colItem_Rate_BHYT | % hưởng BHYT | `Rate_BHYT` |
| colItem_NgayNop_M16 | Ngày nộp M16 | `NgayNop_M16` |
| colItem_NgayDuyet_BHXH | Ngày Phê duyệt BHXH | `NgayDuyet_BHXH` |
| colItem_PheDuyet_BHXH | Số QĐ trúng thầu | `PheDuyet_BHXH` |
| colItem_SODKGP | Số đăng ký | `SODKGP` |
| colItem_MaBYT_PK | Mã BHYT (Mã AX) | `MaBYT_PK` |
| colItem_MA_GOITHAU | Gói Thầu | `MA_GOITHAU` |
| colGoiThau_Ma_GoiThau | Mã | `Ma_GoiThau` |
| colGoiThau_Ten_GoiThau | Gói thầu | `Ten_GoiThau` |
| colItem_SO_CVGUI_BHXH | STT Thuốc (CV) gửi BHXH | `SO_CVGUI_BHXH` |
| colItem_TTThau_4210 | TT Thầu 4210 | `TTThau_4210` |
| colItem_Hide_BV | Ẩn BV 01 | `Hide_BV` |
| colItem_is_Map | Map mã thầu qua DM Thuốc | `is_Map` |
| colItem_SoLuong | Số lượng | `SoLuong` |
| colItem_MaNhom_9324 | Mã nhóm 9324 | `MaNhom_9324` |
| colItem_MaDonViThau | ĐV Thầu | `MaDonViThau` |
| colTTThau_MaDonViThau | Mã | `MaDonViThau` |
| colTTThau_MaDonViThau_PK | Mã ĐV Thầu | `MaDonViThau_PK` |
| colTTThau_TenDonViThau | Tên nhà thầu | `TenDonViThau` |
| colItem_RowID | RowID | `RowID` |
| colItem_HANG_SX | Hãng SX | `HANG_SX` |
| colItem_NUOC_SX | Nước SX | `NUOC_SX` |
| colItem_MaNhom_BC | Nhóm Loại thuốc BC | `MaNhom_BC` |
| colNhom_BC_MaNhom_BC | Mã nhóm | `MaNhom_BC` |
| colNhom_BC_TenNhom_BC | Nhóm BC | `TenNhom_BC` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupMain | GroupControl | Danh mục thuốc & vật tư y tế theo đấu thầu |  | 0,0 | 1255×600 |
| btnImpExcel | SimpleButton | Import Excel |  | 1158,27 | 93×23 |
| chkHide | CheckBox | DM Không dùng |  | 957,30 | 101×17 |
| btnInGird | SimpleButton | In Gird |  | 1094,27 | 64×23 |