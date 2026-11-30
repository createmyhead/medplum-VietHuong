# `frmLab_LoaiTraKetQuaXN` — XN \| Khai báo hình thức trả KQ XN

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmLab_LoaiTraKetQuaXN.cs` (loại `RibbonForm`)
- **Kích thước form:** 788×454
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Danh mục › Khai báo hình thức mô tả xét nghiệm
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã xét nghiệm | `ServiceCode` |
| col_ServiceName | Tên bộ xét nghiệm | `ServiceName` |
| col_ServiceCategoryName | Loại XN | `ServiceCategoryName` |
| col_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| colResult_ServiceCode | Mã XN | `ServiceCode` |
| colResult_TypeResult | Hình thức | `TypeResult` |
| colResult_ServiceCategoryName | Loại xét nghiệm | `ServiceCategoryName` |
| colResult_ServiceName | Xét nghiệm | `ServiceName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupList | GroupControl | Danh sách bộ xét nghiệm |  | 2,2 | 394×450 |
| butRemove | SimpleButton | Xóa |  | 35,216 | 84×30 |
| butAdd | SimpleButton | Thêm |  | 35,185 | 84×30 |
| group03 | GroupControl | Danh sách xét nghiệm trả kết quả |  | 2,2 | 231×450 |