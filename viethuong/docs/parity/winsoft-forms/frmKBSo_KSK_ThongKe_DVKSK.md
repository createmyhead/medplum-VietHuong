# `frmKBSo_KSK_ThongKe_DVKSK` — BC \| Thống kê DV KSK (Sổ KSK)

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSo_KSK_ThongKe_DVKSK.cs` (loại `XtraForm`)
- **Kích thước form:** 1194×644
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Thống kê chỉ định dịch vụ KSK (Sổ KSK)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_baocao_view_tk_dvksk_soksk`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Result_stt | STT | `stt` |
| col_Result_ngay_kham | Ngày khám | `ngay_kham` |
| col_Result_soksk | Số KSK | `soksk` |
| col_Result_soksk_full | Số ksk đầy đủ | `soksk_full` |
| col_Result_mabn | Mã bệnh nhân | `mabn` |
| col_Result_ho_ten | Họ và tên | `ho_ten` |
| col_Result_dia_chi | Địa chỉ | `dia_chi` |
| col_Result_so_dt | Số đt | `so_dt` |
| col_Result_gioi_tinh | Giới tính | `gioi_tinh` |
| col_Result_ngay_sinh | Ngày sinh | `ngay_sinh` |
| col_Result_noi_dung | Nội dung | `noi_dung` |
| col_Result_don_gia | Đơn giá | `don_gia` |
| col_Result_so_luong | SL | `so_luong` |
| col_Result_thanh_tien | Thành tiền | `thanh_tien` |
| col_Result_phan_loai | Phân loại | `phan_loai` |
| col_Result_thu_ngan | Thu ngân | `thu_ngan` |
| col_Result_ghi_chu | Ghi chú | `ghi_chu` |
| col_Result_da_xong | Đã xong | `da_xong` |
| col_Result_bacsi_tongke | BS Tổng kết | `Note` |
| col_Result_ngay_cd | Ngày CĐ | `ngay_cd` |
| col_Result_ngay_th | Ngày TH | `ngay_th` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrintGrid | SimpleButton | In Grid |  | 760,8 | 68×22 |
| butPrint | SimpleButton | In BC |  | 829,8 | 67×22 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 675,8 | 84×22 |