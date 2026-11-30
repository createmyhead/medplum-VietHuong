# `frmChonphongkham` — Kh.Bệnh - P.Khám

- **Tiêu đề gốc trong mã:** Chọn phòng khám.
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmChonphongkham.cs` (loại `RibbonForm`)
- **Kích thước form:** 463×160
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Kh.Bệnh - P.Khám; Khám Bệnh › Khám bệnh - Nghiệp vụ › Lưu Bệnh (Cấp cứu); Khám Bệnh › Khám bệnh - Nghiệp vụ › Truyền Dịch; Xét nghiệm › XN - Kết quả xét nghiệm › Lấy mẫu - Trả kết quả XN; Tiêm Chủng › Tiêm chủng - Thực hiện › Tiêm chủng; YHCT - VLTL › VLTL - Y học cổ truyền › Châm Cứu YHCT; YHCT - VLTL › VLTL - Y học cổ truyền › Tập Vật Lý Trị Liệu
- **Phân hệ kế hoạch:** Tiếp đón, STT, LCD · Luồng A · Mục 5.1 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colNurse_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNurse_EmployeeName | ĐD, Thư ký y khoa, ktv, .. | `EmployeeName` |
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl1 | GroupControl | CHỌN PHÒNG && BÁC SỸ THỰC HIỆN |  | 0,0 | 463×160 |
| labelControl3 | LabelControl | Y tá (ĐD)/ KTV: |  | 110,92 | 89×14 |
| labelControl2 | LabelControl | Bác sĩ/ Người TH: |  | 104,67 | 95×14 |
| labelControl21 | LabelControl | Phòng: |  | 160,42 | 39×14 |
| butiClose | SimpleButton | Thoát |  | 363,118 | 82×30 |
| btChonkham | SimpleButton | Đồng Ý |  | 288,118 | 74×30 |