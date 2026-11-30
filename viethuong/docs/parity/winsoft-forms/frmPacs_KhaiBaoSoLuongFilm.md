# `frmPacs_KhaiBaoSoLuongFilm` — Khai báo số lượng film X-Quang

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmPacs_KhaiBaoSoLuongFilm.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×765
- **Mở từ menu:** Cận lâm sàng › CDHA - Danh mục › Danh mục › Khai báo số lượng film chụp X-Quang
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã DVKT | `ServiceCode` |
| col_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| col_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_SoLuong_Film | Sô lượng Film/KQ | `SoLuong_Film` |
| col_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| rdMap | RadioButton | DVKT khai báo |  | 159,8 | 105×18 |
| rdNoneMap | RadioButton | DVKT chưa khai báo |  | 20,8 | 136×18 |