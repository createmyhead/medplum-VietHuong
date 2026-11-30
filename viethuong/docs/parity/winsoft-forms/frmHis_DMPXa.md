# `frmHis_DMPXa` — Danh mục phường/xã

- **Tiêu đề gốc trong mã:** Danh sách phòng khám
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DMPXa.cs` (loại `XtraForm`)
- **Kích thước form:** 921×482
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo T/T.Phố, Q/Huyện, P/Xã › Danh mục Phường/Xã
- **Phân hệ kế hoạch:** Danh mục dùng chung · Luồng Chung · Mục 4 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Provincial_View_Code`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_WardCode | Mã P.Xã | `WardCode` |
| col_WardName | Tên P.Xã | `WardName` |
| col_STT | STT | `STT` |
| col_ProvincialCode | Tỉnh/Thành | `ProvincialCode` |
| col_tt_ProvincialCode | Mã | `ProvincialCode` |
| col_tt_ProvincialName | Tỉnh/ Thành phố | `ProvincialName` |
| col_DistrictCode | Quận, huyện | `DistrictCode` |
| col_qh_DistrictCode | Mã | `DistrictCode` |
| col_qh_DistrictName | Quận/ Huyện | `DistrictName` |
| col_ShortFor | Viết tắt | `ShortFor` |
| col_WardCode_BHYT | Mã theo BHYT | `WardCode_BHYT` |
| col_Hide | Ẩn | `Hide` |
| col_qh_ProvincialCode | Mã Tỉnh | `ProvincialCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh mục phường/xã |  | 0,0 | 921×482 |
| chk_DM_Hide | CheckBox | DM Ẩn |  | 864,2 | 55×17 |