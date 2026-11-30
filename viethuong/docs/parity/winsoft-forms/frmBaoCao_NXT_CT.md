# `frmBaoCao_NXT_CT` — Dược \| BC nhập xuất tồn chi tiết

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_NXT_CT.cs` (loại `XtraForm`)
- **Kích thước form:** 1320×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Nhập xuất tồn (Chi tiết)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmDuoc_TheKhoChiTiet`](frmDuoc_TheKhoChiTiet.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colLoaiThuoc_ItemCategoryName | Loại Thuốc | `ItemCategoryName` |
| colLoaiThuoc_ItemCategoryCode | Mã | `ItemCategoryCode` |
| col_lkupItemCode | ItemCode | `ItemCode` |
| col_lkupItemName | Thuốc - vtth | `ItemName` |
| col_lkupItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| col_GroupName | Nhóm | `nhom_thuoc` |
| col_ItemCategoryName | Loại | `loai_thuoc` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_hoat_chat | Hoạt Chất | `hoat_chat` |
| col_ItemContent | Hàm Lượng | `ItemContent` |
| col_SODKGP | Số ĐK | `SODKGP` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_UnitPrice | Đơn Giá | `UnitPrice` |
| col_Shipment | Số Lô | `Shipment` |
| col_DateEnd | Hạn Dùng | `DateEnd` |
| col_TenNCC | Nhà CC | `TenNCC` |
| col_So_HD | Số HĐ | `So_HD` |
| col_Ngay_HD | Ngày HĐ | `Ngay_HD` |
| col_KyHieu_HD | Ký hiệu HĐ | `KyHieu_HD` |
| col_ItemCode | Mã thuốc PM | `ItemCode` |
| col_Tong_SL_DauKy | SL Đầu Kỳ | `tong_sl_dauky` |
| col_Tong_TT_DauKy | G.Trị Đầu Kỳ | `tong_tt_dauky` |
| col_tongnhap_sl_trongky | SL Nhập Kho | `tongnhap_sl_trongky` |
| col_tongnhap_tt_trongky | G.Trị  Nhập Kho | `tongnhap_tt_trongky` |
| col_nhan_ck_sl | SL Nhận CK | `nhan_ck_sl` |
| col_nhan_ck_tt | G.Trị Nhận CK | `nhan_ck_tt` |
| col_nhapkho_bn_ht_sl | SL BN Hoàn Trả | `nhapkho_bn_ht_sl` |
| col_nhapkho_bn_ht_tt | G.Trị BN Hoàn Trả | `nhapkho_bn_ht_tt` |
| col_TongXuat_SL_TrongKy | SL xuất trong kỳ | `tongxuat_sl_trongky` |
| col_TongXuat_TT_TrongKy | G.Trị  Xuất trong kỳ | `tongxuat_tt_trongky` |
| col_xuat_ck_sl | SL Luân chuyển kho | `xuat_ck_sl` |
| col_xuat_ck_tt | G.Trị Luân chuyển kho | `xuat_ck_tt` |
| col_tongdieuchinh_sl | SL Đ.Chỉnh | `tongdieuchinh_sl` |
| col_tongdieuchinh_tt | G.Trị điều chỉnh | `tongdieuchinh_tt` |
| col_TongTCuoi_SL | SL Tồn cuối | `tongtoncuoi_sl` |
| col_TongTCuoi_TT | G.Trị Tồn cuối | `tongtoncuoi_tt` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Tất cả |  |  |  |
| labelControl2 | LabelControl | L.Thuốc BC kho BC: |  | 338,56 | 109×14 |
| labelControl1 | LabelControl | Thuốc: |  | 19,56 | 39×14 |
| butPrintBC | SimpleButton | In B.Cáo |  | 837,39 | 84×32 |
| labelControl4 | LabelControl | Kho lẻ dự trù: |  | 370,34 | 77×14 |
| labelControl3 | LabelControl | Kho BC: |  | 15,34 | 43×14 |
| butPrint | SimpleButton | In Grid |  | 757,39 | 79×32 |
| butCount | SimpleButton | Lấy dữ liệu |  | 757,6 | 164×32 |
| gridBand1 | GridBand | Thông Tin Thuốc & VTYT |  |  |  |
| gridBand4 | GridBand | Tồn Đầu Kỳ |  |  |  |
| gridBand3 | GridBand | Nhập Trong Kỳ |  |  |  |
| gridBand2 | GridBand | Xuất Trong Kỳ |  |  |  |
| gridBand5 | GridBand | Điều Chỉnh Số Liệu Kho |  |  |  |
| gridBand6 | GridBand | Tồn Cuối |  |  |  |