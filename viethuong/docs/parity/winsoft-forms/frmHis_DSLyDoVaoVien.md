# `frmHis_DSLyDoVaoVien` — His \| Khai báo lý do vào viện

- **Tiêu đề gốc trong mã:** frmHis_DSLyDoVaoVien
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DSLyDoVaoVien.cs` (loại `Form`)
- **Kích thước form:** 1075×608
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo lý do vào viện
- **Phân hệ kế hoạch:** Danh mục dùng chung · Luồng Chung · Mục 4 · GĐ 0
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_lydo_RowID | RowID | `RowID` |
| col_ReasonCode | Mã lý do | `ReasonCode` |
| col_ReasonName | Lý do | `ReasonName` |
| col_MaKhoa_BHYT | Chuyên khoa | `MaKhoa_BHYT` |
| colDepart_MaKhoa | Mã Khoa | `MaKhoa` |
| colDepart_TenKhoa | Tên khoa | `TenKhoa` |
| col_CCHNHospitalCode | CCHN | `CCHNHospitalCode` |
| col_STT | STT | `STT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnInGird | SimpleButton | In Gird |  | 915,4 | 64×23 |
| btnImpExcel | SimpleButton | Import Excel |  | 980,4 | 92×23 |