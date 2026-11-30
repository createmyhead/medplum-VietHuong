# `frmLab_MapDichVu_OngMau` — XN-Map Ống XN Theo Dịch Vụ

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmLab_MapDichVu_OngMau.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×765
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Danh mục › Khai báo ống đựng mẫu theo dịch vụ xét nghiệm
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
| colResult_RowID_Sample | Ống mẫu xn | `RowID_Sample` |
| colResult_ServiceCategoryName | Loại XN | `ServiceCategoryName` |
| colResult_ServiceName | Xét nghiệm | `ServiceName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupList | GroupControl | Danh sách kỹ thuật xét nghiệm |  | 0,0 | 509×765 |
| butRemove | SimpleButton | Remove |  | 113,266 | 84×30 |
| butAdd | SimpleButton | Add |  | 3,266 | 84×30 |
| group03 | GroupControl | Danh sách kỹ thuật xét nghiệm theo ống mẫu |  | 200,0 | 310×765 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitMian | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1024×765 |