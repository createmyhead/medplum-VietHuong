# `frmChonPhong_MayThucHien` — T.Thuật - P.Thuật

- **Tiêu đề gốc trong mã:** Chọn phòng khám.
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmChonPhong_MayThucHien.cs` (loại `RibbonForm`)
- **Kích thước form:** 500×182
- **Mở từ menu:** PT- TT › PTTT  - Thực hiện › T.Thuật - P.Thuật; Cận lâm sàng › CDHA - Thực hiện › Siêu âm; Cận lâm sàng › CDHA - Thực hiện › Nội soi; Cận lâm sàng › CDHA - Thực hiện › X-Quang; Cận lâm sàng › CDHA - Thực hiện › CT Scanner; Cận lâm sàng › CDHA - Thực hiện › MRI; Cận lâm sàng › CDHA - Thực hiện › Điện Tim - TDCN; Cận lâm sàng › CDHA - Thực hiện › Đo mật độ xương
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy đọc trả KQ | `MechineName` |
| colNurse_02_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNurse_02_EmployeeName | ĐD, Thư ký y khoa, ktv, .. | `EmployeeName` |
| colNurse_01_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNurse_01_EmployeeName | ĐD, Thư ký y khoa, ktv, .. | `EmployeeName` |
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btChonkham | SimpleButton | Đồng ý |  | 222,142 | 74×30 |
| labelControl21 | LabelControl | Phòng: |  | 179,31 | 39×14 |
| butiClose | SimpleButton | Thoát |  | 297,142 | 82×30 |
| groupControl1 | GroupControl | CHỌN PHÒNG, BÁC SỸ THỰC HIỆN |  | 0,0 | 500×182 |
| labelControl4 | LabelControl | Máy thực hiện: |  | 136,120 | 82×14 |
| lb_dd_kvt_02 | LabelControl | Y tá (ĐD)/ KTV 2: |  | 118,96 | 100×14 |
| labelControl3 | LabelControl | Y tá (ĐD)/ KTV 1: |  | 118,75 | 100×14 |
| labelControl2 | LabelControl | Bác sĩ: |  | 184,53 | 34×14 |