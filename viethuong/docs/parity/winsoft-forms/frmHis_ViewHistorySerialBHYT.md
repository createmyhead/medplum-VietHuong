# `frmHis_ViewHistorySerialBHYT` — Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân

- **Tiêu đề gốc trong mã:** Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_ViewHistorySerialBHYT.cs` (loại `XtraForm`)
- **Kích thước form:** 959×396
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Họ và Tên | `PatientName` |
| col_PatientBirthDay | Ngày sinh | `PatientBirthDay` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_Serial | Số thẻ BHYT | `Serial` |
| col_KCBBDName | Nơi đăng ký KCB BD | `KCBBDName` |
| col_KCBBDCodeFull | Mã nơi ĐK KCB BĐ | `KCBBDCodeFull` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl2 | LabelControl | Danh sách bệnh nhân TRÙNG MÃ THẺ BHYT - Vui lòng chọn một mã bệnh nhân đúng HSBA |  | 4,3 | 659×19 |
| col_Selected | GridColumn | Chọn |  |  |  |