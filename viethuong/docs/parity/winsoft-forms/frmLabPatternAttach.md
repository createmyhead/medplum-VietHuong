# `frmLabPatternAttach` — XN \| Khai báo Mẫu KQ XN đính kèm

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmLabPatternAttach.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Danh mục › Mẫu KQ đính kèm/ Tên ống mẫu theo loại XN
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCategoryCode | Loại xét nghiệm | `ServiceCategoryCode` |
| col_ServiceCategoryName | Loại xét nghiệm | `ServiceCategoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| pnTemplate | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1024×600 |
| groupList | GroupControl | Xét nghiệm khai mẫu |  | 0,0 | 355×600 |
| grDetails | GroupControl | Chi tiết mẫu |  | 0,0 | 664×600 |
| butDelete | SimpleButton | Hủy |  | 172,3 | 75×23 |
| butEdit | SimpleButton | Sửa |  | 96,3 | 75×23 |
| butSave | SimpleButton | Lưu |  | 20,3 | 75×23 |
| lbNoiDung | LabelControl | Nội dung  |  | 25,110 | 45×13 |
| labelControl1 | LabelControl | Bệnh phẩm |  | 25,29 | 53×13 |
| lbTenMau | LabelControl | Tên mẫu mô tả |  | 25,69 | 71×13 |