# `frmDuoc_ThongKeSoNhapHang` — Dược \| Thống kê sổ nhập hàng

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_ThongKeSoNhapHang.cs` (loại `XtraForm`)
- **Kích thước form:** 1170×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thống kê sổ nhập hàng
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_SoPhieu | Số Phiếu | `SoPhieu` |
| col_NhaCC | Nhà cung cấp | `NhaCC` |
| col_SoHD | Số HĐ | `SoHD` |
| col_NgayHD | Ngày HĐ | `NgayHD` |
| col_NgayNhapKho | Ngày nhập kho | `NgayNhapKho` |
| col_MaThuoc | Mã Thuốc | `MaThuoc` |
| col_TenThuoc | Tên thuốc - vtyt | `TenThuoc` |
| col_DVT | ĐVT | `DVT` |
| col_Shipment | Số lô | `Shipment` |
| col_DateEnd | Hạn dùng | `DateEnd` |
| col_SoLuong | SL Nhập | `SoLuong` |
| col_DonGiaMua | Đ.G Mua | `DonGiaMua` |
| col_ThanhTien | Thành Tiền | `ThanhTien` |
| col_VAT | % VAT | `VAT` |
| col_ThanhhTien_VAT | T.Tiền VAT | `ThanhhTien_VAT` |
| col_TongThanhTien | Tổng Thành Tiền | `TongThanhTien` |
| col_KyHieu_HD | Ký Hiệu | `KyHieu_HD` |
| col_Kho | Kho | `Kho` |
| col_ChietKhau | % CK | `ChietKhau` |
| col_TT_ChietKhau | TT Chiết Khấu | `TT_ChietKhau` |
| col_LoaiThuoc | Loại hàng hoá | `LoaiThuoc` |
| col_NhomThuoc | Nhóm hàng hoá | `NhomThuoc` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | THỐNG KÊ |  | 0,0 | 1170×526 |
| butExcel_MauKeToan | SimpleButton | Mẫu CT KT |  | 1061,4 | 103×26 |
| butExcel | SimpleButton | Mẫu kho dược |  | 953,4 | 108×26 |
| lbRepository | LabelControl | Kho: |  | 649,11 | 22×13 |
| butGetData | SimpleButton | Lấy dữ liệu |  | 854,4 | 99×26 |