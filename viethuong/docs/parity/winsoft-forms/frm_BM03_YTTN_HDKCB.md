# `frm_BM03_YTTN_HDKCB` — BM03 \| Hoạt động KCB và CLS

- **Tiêu đề gốc trong mã:** Tiêm vaccin dịch vụ ngoài CT.TCMR quốc gia
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_BM03_YTTN_HDKCB.cs` (loại `Form`)
- **Kích thước form:** 843×429
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM : 3/YTTN - Hoạt động KCB và CLS
- **Phân hệ kế hoạch:** Báo cáo (theo phân hệ nguồn) · Luồng A · Mục 7 · GĐ R
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn2 | Khoa/phòng | `KhoaPhong` |
| gridColumn3 | Giường lưu | `GiuongLuu` |
| gridColumn4 | Tổng số | `TongSo` |
| gridColumn5 | Nữ | `Nu` |
| gridColumn6 | BHYT | `BHYT` |
| gridColumn7 | YHCT (kể cả kết hợp YHHĐ) | `YHCT` |
| gridColumn8 | Trẻ em <15 tuổi | `TreEm` |
| gridColumn9 | Số lần xét nghiệm | `SoLanXN` |
| gridColumn10 | Số lần chụp Xquang | `SoLanXQ` |
| gridColumn11 | Số lần siêu âm | `SoLanSA` |
| gridColumn12 | Số lần chụp CT/MRI | `SoLanCT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In báo cáo |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |