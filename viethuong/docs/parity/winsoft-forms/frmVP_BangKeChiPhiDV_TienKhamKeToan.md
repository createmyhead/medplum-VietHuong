# `frmVP_BangKeChiPhiDV_TienKhamKeToan` — VP \| Bảng Kê CP Dịch Vụ - Thuốc + Vật Tư Y Tế mẫu Kế Toán

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_BangKeChiPhiDV_TienKhamKeToan.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống Kê Doanh Thu Dịch Vụ - Thuốc Vật Tư Y Tế mẫu Kế Toán
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_STT | STT | `STT` |
| col_HienThiTrenSo | Hiển thị trên sổ | `HienThiTrenSo` |
| col_HinhThucBanHang | Hình thức bán hàng | `HinhThucBanHang` |
| col_PhuongThuc_TT | Phương thức thanh toán | `PhuongThuc_TT` |
| col_KiemPhieuXuatKho | Kiêm phiếu xuất kho | `KiemPhieuXuatKho` |
| col_LapKemHD | Lập kèm hóa đơn | `LapKemHD` |
| col_DaLapHD | Đã lập hóa đơn | `DaLapHD` |
| col_NgayHachToan | Ngày hạch toán (*) | `NgayHachToan` |
| col_NgayChungTu | Ngày chứng từ (*) | `NgayChungTu` |
| col_SoCT | Số chứng từ (*) | `SoCT` |
| col_SoPhieuXuat | Số phiếu xuất | `SoPhieuXuat` |
| col_LyDoXuat | Lý do xuất | `LyDoXuat` |
| col_MaSo | Mẫu số  | `MaSo` |
| col_KyHieu | Ký hiệu | `KyHieu` |
| col_SoHD | Số hóa đơn | `SoHD` |
| col_MaKH | Mã khách hàng | `MaKH` |
| col_TenKH | Tên khách hàng | `TenKH` |
| col_DaiChi | Địa chỉ | `DaiChi` |
| col_MaSoThue | Mã số thuế | `MaSoThue` |
| col_DienGiai | Diễn giải | `DienGiai` |
| col_NopTK | Nộp vào TK | `NopTK` |
| col_NVBanHang | NV bán hàng | `NVBanHang` |
| col_MaHang | Mã hàng (*) | `MaHang` |
| col_TenHang | Tên hàng hoá, dịch vụ | `TenHang` |
| col_DVT | ĐVT | `DVT` |
| col_SoLuong | Số lượng | `SoLuong` |
| col_DonGia | Đơn giá | `DonGia` |
| col_ThanhTien | Thành tiền | `ThanhTien` |
| col_ThanhTien_ThucThu | Thành tiền thực thu | `ThanhTien_ThucThu` |
| col_TyLeCK | Tỷ lệ CK (%) | `TyLeCK` |
| col_TienCK | Tiền chiết khấu | `TienCK` |
| col_TK_ChietKhau | TK chiết khấu | `TK_ChietKhau` |
| col_GiaTinhThue_XK | Giá tính thuế XK | `GiaTinhThue_XK` |
| col_PTram_XK | % thuế XK | `PTram_XK` |
| col_TienThue_XK | Tiền thuế XK | `TienThue_XK` |
| col_TK_ThueXK | TK thuế XK | `TK_ThueXK` |
| col_PTram_ThueGTGT | % thuế GTGT | `PTram_ThueGTGT` |
| col_TienThue_GTGT | Tiền thuế GTGT | `TienThue_GTGT` |
| col_TK_Thue_GTGT | TK thuế GTGT | `TK_Thue_GTGT` |
| col_HH_KhongToKhai_GTGT | HH không TH trên tờ khai thuế GTGT | `HH_KhongToKhai_GTGT` |
| col_Kho | Kho | `Kho` |
| col_TK_GiaVon | TK giá vốn | `TK_GiaVon` |
| col_TK_Kho | TK Kho | `TK_Kho` |
| col_DonGiaVon | Đơn giá vốn | `DonGiaVon` |
| col_TienVon | Tiền vốn | `TienVon` |
| col_HH_NoiBo | Hàng hóa giữ hộ/bán hộ | `HH_NoiBo` |
| col_TT_BHYT_Tra | BHYT TT | `TT_BHYT_Tra` |
| col_TT_MienGiam | TT Miễn giảm | `TT_MienGiam` |
| col_SoLo | Số Lô | `SoLo` |
| col_HanDung | Hạn Dùng | `HanDung` |
| col_KyHieu_NK | Ký hiệu Nhập | `KyHieu_NK` |
| col_SoHoaDon_NK | Số HĐ Nhập | `SoHoaDon_NK` |
| col_NhaCungCap_NK | Nhà cung cấp | `NhaCungCap_NK` |
| col_DonGia_SauThue | Đơn giá sau thuế | `DonGia_SauThue` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Chi phí nhà thuốc |  |  |  |
| labelControl28 | LabelControl | đến ngày: |  | 164,10 | 55×14 |
| labelControl23 | LabelControl | Từ ngày: |  | 8,9 | 50×14 |
| btnExcel | SimpleButton | File Excel |  | 515,4 | 89×26 |
| butOK | SimpleButton | Xem |  | 443,4 | 71×26 |