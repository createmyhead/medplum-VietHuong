# `frmBaoCao_NXT_TH` — Dược \| BC nhập xuất tồn tổng hợp

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_NXT_TH.cs` (loại `XtraForm`)
- **Kích thước form:** 1320×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Nhập xuất tồn (Tổng hợp)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmDuoc_TheKhoChiTiet`](frmDuoc_TheKhoChiTiet.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_GroupName | Nhóm | `nhom_thuoc` |
| col_ItemCategoryName | Loại | `loai_thuoc` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_Active | Hoạt chất | `Active` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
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
| colLoaiThuoc_ItemCategoryName | Loại Thuốc | `ItemCategoryName` |
| colLoaiThuoc_ItemCategoryCode | Mã | `ItemCategoryCode` |
| col_lkupItemCode | ItemCode | `ItemCode` |
| col_lkupItemName | Thuốc - vtth | `ItemName` |
| col_lkupItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colKho_RepositoryCode | Mã Kho | `RepositoryCode` |
| colKho_RepositoryName | Kho | `RepositoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| gridBand1 | GridBand | Thông Tin Thuốc & VTYT |  |  |  |
| gridBand4 | GridBand | Tồn Đầu Kỳ |  |  |  |
| gridBand3 | GridBand | Nhập Trong Kỳ |  |  |  |
| gridBand2 | GridBand | Xuất Trong Kỳ |  |  |  |
| gridBand5 | GridBand | Điều Chỉnh Số Liệu Kho |  |  |  |
| gridBand6 | GridBand | Tồn Cuối |  |  |  |
| labelControl2 | LabelControl | L.Thuốc BC kho BC: |  | 340,56 | 109×14 |
| labelControl4 | LabelControl | Kho lẻ dự trù: |  | 372,35 | 77×14 |
| labelControl1 | LabelControl | Thuốc: |  | 20,56 | 39×14 |
| butPrintBC | SimpleButton | In B.Cáo |  | 852,39 | 95×32 |
| labelControl3 | LabelControl | Kho BC: |  | 14,35 | 43×14 |
| butPrint | SimpleButton | In Grid |  | 756,39 | 95×32 |
| butCount | SimpleButton | Lấy dữ liệu |  | 756,6 | 192×32 |