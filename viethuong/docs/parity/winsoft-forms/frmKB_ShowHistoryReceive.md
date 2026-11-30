# `frmKB_ShowHistoryReceive` — Chọn phòng khám.

- **Tiêu đề gốc trong mã:** Chọn phòng khám.
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ShowHistoryReceive.cs` (loại `RibbonForm`)
- **Kích thước form:** 694×323
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Tiếp đón, STT, LCD · Luồng A · Mục 5.1 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colHistory_PatientCode | PatientCode | `PatientCode` |
| colHistory_Title | Ngày vào | `Title` |
| colHistory_Info | Phòng khám | `Info` |
| colHistory_RefID | RefID | `RefID` |
| colHistory_OutDate | Ngày Ra | `OutDate` |
| colHistory_EmployeeNameDoctor | BS. Khám | `EmployeeNameDoctor` |
| colHistory_Status | Kết H.Sơ | `Status` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupInfo | GroupControl | Bệnh nhân tiếp nhận nhiều lần trong ngày:  |  | 0,0 | 694×323 |
| groupInfo | GroupControl | Bệnh Nhân Tiếp Nhận Nhiều Lần Trong Ngày: |  | 0,0 | 694×323 |
| lbNote_Content | LabelControl | Có thể chọn lại đợt điều trị tiếp tục khám chữa bệnh cho bệnh nhân. |  | 61,14 | 420×17 |
| lbNote | LabelControl | Lưu Ý: |  | 7,13 | 48×19 |
| butClosed | SimpleButton | Thoát |  | 596,28 | 82×31 |