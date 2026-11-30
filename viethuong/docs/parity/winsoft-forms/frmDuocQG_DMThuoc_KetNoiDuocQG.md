# `frmDuocQG_DMThuoc_KetNoiDuocQG` — DQG \| DM Thuốc kết nối dược QG

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS/frmDuocQG_DMThuoc_KetNoiDuocQG.cs` (loại `RibbonForm`)
- **Kích thước form:** 1255×600
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 04 › Kết nối dữ liệu chung quốc gia › DQG - DM Thuốc liên thông
- **Phân hệ kế hoạch:** Liên thông Đơn thuốc QG, Dược QG (GPP) · Luồng A · Mục 6.3 / 6.4 · GĐ A5
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colItem_RowID | RowID | `RowID` |
| colItem_Ma_Thuoc_DuocQG | Mã thuốc theo dược QG | `Ma_Thuoc_DuocQG` |
| colItem_Ten_Thuoc | Tên thuốc | `Ten_Thuoc` |
| colItem_So_Dang_Ky | Số ĐK | `So_Dang_Ky` |
| colItem_Hoat_Chat | Hoạt chất | `Hoat_Chat` |
| colItem_Ham_Luong | Hàm lượng | `Ham_Luong` |
| colItem_Quy_Cach_Dong_Goi | Quy cách đóng gói | `Quy_Cach_Dong_Goi` |
| colItem_Hang_San_xuat | Hãng sản xuất | `Hang_San_xuat` |
| colItem_Nuoc_San_xuat | Nước sản xuất | `Nuoc_San_xuat` |
| colItem_Don_Vi_Tinh | ĐVT | `Don_Vi_Tinh` |
| colItem_Ty_Le_Quy_Doi | Tỷ lệ Quy Đổi | `Ty_Le_Quy_Doi` |
| colItem_Hide | Ẩn / Hiện | `Hide` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupMain | GroupControl | Danh mục thuốc dược quốc gia |  | 0,0 | 1255×600 |
| btnImpExcel | SimpleButton | Import Excel |  | 1158,27 | 93×23 |
| chkHide | CheckBox | DM Không dùng |  | 991,30 | 101×17 |
| btnInGird | SimpleButton | In Gird |  | 1094,27 | 64×23 |