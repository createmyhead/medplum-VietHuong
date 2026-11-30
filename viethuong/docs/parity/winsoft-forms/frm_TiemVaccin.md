# `frm_TiemVaccin` — Tiêm vaccin dịch vụ ngoài CT.TCMR quốc gia

- **Tiêu đề gốc trong mã:** Tiêm vaccin dịch vụ ngoài CT.TCMR quốc gia
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_TiemVaccin.cs` (loại `Form`)
- **Kích thước form:** 843×356
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Tiêm chủng · Luồng A · Mục 5.12 · GĐ A6
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn2 | Tên Vaccin | `ServiceName` |
| gridColumn3 | Mũi tiêm | `MuiTiem` |
| gridColumn4 | Trẻ <1 tuổi | `TreDuoi1t` |
| gridColumn5 | Trẻ <1-5 tuổi | `TreDuoi1Den5t` |
| gridColumn6 | Trẻ <1 tuổi & người lớn | `TreDuoi1tVaNL` |
| gridColumn7 | Phản ứng sau tiêm | `PhanUng` |
| gridColumn8 | Ghi chú | `GhiChu` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |
| butPrint | SimpleButton | File Excel |  | 752,6 | 81×26 |