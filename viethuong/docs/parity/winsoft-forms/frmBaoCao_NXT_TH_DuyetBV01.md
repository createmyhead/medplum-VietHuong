# `frmBaoCao_NXT_TH_DuyetBV01` — Dược \| Báo cáo nhập xuất tồn (tổng hợp) duyệt BV01

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_NXT_TH_DuyetBV01.cs` (loại `XtraForm`)
- **Kích thước form:** 1320×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Nhập xuất tồn (Tổng hợp) duyệt BV01
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_lkupItemCode | ItemCode | `ItemCode` |
| col_lkupItemName | Thuốc - vtth | `ItemName` |
| col_lkupItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |
| col_GroupName | Nhóm | `nhom_thuoc` |
| col_ItemCategoryName | Loại | `loai_thuoc` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_BH_STT_Thuoc | STT | `BH_STT_Thuoc` |
| col_STT_BYT | STT_BYT | `BH_MaThuoc_AX` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_BH_DVT | ĐVT | `BH_DVT` |
| col_BH_DonGia | Đơn Giá | `BH_DonGia` |
| col_ItemCode | Mã thuốc PM | `ItemCode` |
| col_Tong_SL_DauKy | SL Đầu Kỳ | `tong_sl_dauky` |
| col_Tong_TT_DauKy | G.Trị Đầu Kỳ | `tong_tt_dauky` |
| col_nguon_nhapkho_sl | SL Nhập Kho | `nguon_nhapkho_sl` |
| col_nguon_nhapkho_tt | G.Trị  Nhập Kho | `nguon_nhapkho_tt` |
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
| labelControl1 | LabelControl | Thuốc: |  | 284,34 | 39×14 |
| labelControl3 | LabelControl | Kho BC: |  | 7,34 | 43×14 |
| Properties |  | Tồn >0 |  |  |  |
| butExportExcel_BH | SimpleButton | Excel mẫu BH |  | 910,8 | 111×40 |
| butPrintBC | SimpleButton | In B.Cáo |  | 825,8 | 84×40 |
| butPrint | SimpleButton | In Grid |  | 745,8 | 79×40 |
| butCount | SimpleButton | Lấy dữ liệu |  | 649,8 | 95×40 |
| gridBand1 | GridBand | Thông Tin Thuốc & VTYT |  |  |  |
| gridBand4 | GridBand | Tồn Đầu Kỳ |  |  |  |
| gridBand3 | GridBand | Nhập Trong Kỳ |  |  |  |
| gridBand2 | GridBand | Xuất Trong Kỳ |  |  |  |
| gridBand5 | GridBand | Điều Chỉnh Số Liệu Kho |  |  |  |
| gridBand6 | GridBand | Tồn Cuối |  |  |  |