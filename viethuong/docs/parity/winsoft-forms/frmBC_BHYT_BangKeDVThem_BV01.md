# `frmBC_BHYT_BangKeDVThem_BV01` — BHYT - Danh Sách DVKT Chỉ Định Từ Duyệt BV01

- **Tiêu đề gốc trong mã:** Thống Kê Danh Sách DVKT Chỉ Định Thêm Kiểm Duyệt BV01
- **File nguồn:** `e.Medical/winHIS.Statistics/frmBC_BHYT_BangKeDVThem_BV01.cs` (loại `Form`)
- **Kích thước form:** 1157×540
- **Mở từ menu:** Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Danh sách BN chỉ định DVKT từ kiểm duyệt BV01
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_NGAY | Ngày | `NGAY` |
| col_SO_LUONG | Số lượng | `SO_LUONG` |
| col_THANH_TIEN | Thành tiền | `THANH_TIEN` |
| col_THANH_TIEN_THUC_TE | T.Tiền thực tế | `THANH_TIEN_THUC_TE ` |
| col_details_NGAY | Ngày | `NGAY` |
| col_details_MA_BENH_NHAN | Mã bệnh nhân | `MA_BENH_NHAN` |
| col_details_TEN_BENH_NHAN | Họ và tên | `TEN_BENH_NHAN` |
| col_details_MA_BHYT | Mã BHYT | `MA_BHYT` |
| col_details_TEN_DICH_VU_THEM | Tên dịch vụ thêm | `TEN_DICH_VU_THEM` |
| col_details_THANH_TIEN | Thành tiền | `THANH_TIEN` |
| col_details_THANH_TIEN_THUC_TE | T.Tiền Thực tế | `THANH_TIEN_THUC_TE` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabTongHop | XtraTabPage | Bảng kê tổng hợp |  |  | 1147×462 |
| tabChiTiet | XtraTabPage | Bảng kê chi tiết |  |  | 1147×462 |
| btn_XuatExcel1 | SimpleButton | Xuất Excel |  | 757,12 | 95×27 |
| butCount | SimpleButton | Lấy dữ liệu |  | 656,12 | 95×27 |