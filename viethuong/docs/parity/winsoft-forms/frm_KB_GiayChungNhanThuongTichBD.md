# `frm_KB_GiayChungNhanThuongTichBD` — GIẤY CHỨNG NHẬN THƯƠNG TÍCH

- **Tiêu đề gốc trong mã:** GIẤY CHỨNG NHẬN THƯƠNG TÍCH
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_KB_GiayChungNhanThuongTichBD.cs` (loại `RibbonForm`)
- **Kích thước form:** 788×623
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecord_GiayCN_TTBD_IU`, `p_MedicalRecord_GiayCN_TTBD_ViewData`, `p_medicalrecord_hsba_view_phuongphapdieutri`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butNew | SimpleButton | Mới |  | 170,5 | 66×30 |
| butPrint | SimpleButton | In |  | 319,5 | 66×30 |
| butCancel | SimpleButton | Hủy |  | 526,5 | 75×30 |
| butEdit | SimpleButton | Sửa |  | 386,5 | 66×30 |
| butExit | SimpleButton | Thoát |  | 453,5 | 72×30 |
| butSave | SimpleButton | F3 - Lưu |  | 237,5 | 81×30 |
| labelControl13 | LabelControl | Các lần in trước |  | 0,0 | 179×18 |
| labelControl19 | LabelControl | - Bác sỹ điều trị: |  | 12,507 | 96×18 |
| labelControl6 | LabelControl | - Tình trạng thương tích lúc ra viện: |  | 12,417 | 205×16 |
| labelControl5 | LabelControl | - Tình trạng thương tích lúc vào viện: |  | 12,321 | 214×16 |
| labelControl3 | LabelControl | - Điều trị: |  | 12,243 | 54×16 |
| labelControl2 | LabelControl | - Chẩn đoán: |  | 12,162 | 72×16 |
| labelControl1 | LabelControl | - Lý do vào viện: |  | 12,84 | 96×16 |
| labelControl14 | LabelControl | Ngày ra viện: |  | 251,59 | 71×15 |
| labelControl16 | LabelControl | Số : |  | 13,7 | 33×18 |
| labelControl18 | LabelControl | ---------------------------------------------------------------------------------- |  | 11,32 | 592×18 |
| labelControl4 | LabelControl | - Ngày vv: |  | 12,59 | 56×15 |