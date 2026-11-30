# `frmHis_DMQuanHuyen` — Danh mục quận/huyện

- **Tiêu đề gốc trong mã:** Danh sách phòng khám
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DMQuanHuyen.cs` (loại `XtraForm`)
- **Kích thước form:** 921×482
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã › Danh mục Quận/Huyện
- **Phân hệ kế hoạch:** Danh mục dùng chung · Luồng Chung · Mục 4 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Provincial_View_Code`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_DistrictCode | Mã Quận/Huyện | `DistrictCode` |
| col_DistrictName | Tên Quận/Huyện | `DistrictName` |
| col_STT | STT | `STT` |
| col_ProvincialCode | Tỉnh/Thành | `ProvincialCode` |
| col_DistrictCode_BHYT | Mã theo BHYT | `DistrictCode_BHYT` |
| col_Hide | Ẩn | `Hide` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh mục Quận/Huyện |  | 0,0 | 921×482 |
| chk_DM_Hide | CheckBox | DM Ẩn |  | 857,3 | 55×17 |