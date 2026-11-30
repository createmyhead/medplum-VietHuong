# `frm_KB_KhuyenMai` —  Thống kê khuyến mãi

- **Tiêu đề gốc trong mã:** Tình hình tiêm chủng
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_KB_KhuyenMai.cs` (loại `Form`)
- **Kích thước form:** 858×380
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê danh sách khuyến mãi
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_CreateDate | Ngày vào khám bệnh | `CreateDate` |
| col_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_Promotions_Code | Mã Ưu đãi | `Promotions_Code` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_Promotions_Name | Ch/Tr ưu đãi | `Promotions_Name` |
| col_EmployeeName | User nhận bệnh | `EmployeeName` |
| colPromotions_Promotions_Code | Mã ch.Trình | `Promotions_Code` |
| colPromotions_Promotions_Name | Chương trình | `Promotions_Name` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl2 | LabelControl | Ch/trình ưu đãi : |  | 328,12 | 79×13 |
| labelControl1 | LabelControl | đến ngày |  | 169,12 | 51×14 |
| labelControl38 | LabelControl | Từ ngày: |  | 12,12 | 50×14 |
| butPrint | SimpleButton | File Excel |  | 731,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 628,6 | 102×26 |