# `frm_BM06_YTTN_BTN` — BM06 \| Tình hình bệnh truyền nhiễm

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_BM06_YTTN_BTN.cs` (loại `RibbonForm`)
- **Kích thước form:** 1022×469
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM : 6/YTTN - Tình hình bệnh truyền nhiễm
- **Phân hệ kế hoạch:** Báo cáo (theo phân hệ nguồn) · Luồng A · Mục 7 · GĐ R
- **Mở các form:** [`frmBC_DMDC_BenhTruyenNhiem`](frmBC_DMDC_BenhTruyenNhiem.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_th_STT | STT | `STT` |
| col_th_TenBenh | Tên bệnh | `TenBenh` |
| col_th_SoCa_Mac | Mắc | `SoCa_Mac` |
| col_th_SoCa_TuVong | Tử vong | `SoCa_TuVong` |
| colDM_RowID | ID | `RowID` |
| colDM_TenBenh | Tên bệnh | `TenBenh` |
| colDM_STT | STT | `STT` |
| colDM_MaICD10_Map | ICD10 Map | `MaICD10_Map` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupMain | GroupControl | Bảng kê tình hình bệnh truyền nhiễm gây dịch |  | 0,0 | 1022×469 |
| pageBaoCao | XtraTabPage | Thống Kê Báo Cáo |  |  | 1012×417 |
| grb_STT | GridBand | STT |  |  |  |
| grb_Name | GridBand | Tên bệnh |  |  |  |
| grb_Total | GridBand | Tổng số |  |  |  |
| grb_Mac | GridBand | Mắc |  |  |  |
| grb_Die | GridBand | Tử vong |  |  |  |
| rdBHYT_DV | RadioButton | Cả 2 |  | 224,83 | 47×17 |
| rdDichVu | RadioButton | Dịch vụ |  | 141,83 | 60×17 |
| rdBHYT | RadioButton | BHYT |  | 67,83 | 50×17 |
| btnPrint | SimpleButton | In báo cáo |  | 173,115 | 89×26 |
| butOK | SimpleButton | Lấy số liệu |  | 77,115 | 94×26 |
| pageDanhMuc | XtraTabPage | DM Bệnh Truyền Nhiễm |  |  | 1012×417 |