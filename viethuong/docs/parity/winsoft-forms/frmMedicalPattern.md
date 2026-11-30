# `frmMedicalPattern` — His \| Khai báo mẫu hồ sơ khám bệnh

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmMedicalPattern.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo mẫu hồ sơ khám bệnh
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmKB_ViewContent`](frmKB_ViewContent.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalPattern_View_Allow_TypeHSBA`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| collist_TypeHSBA | Mã HS | `TypeHSBA` |
| collist_Title | Tiêu đề | `Title` |
| collist_RowID | RowID | `RowID` |
| collist_MA_KHOA | MA_KHOA | `MA_KHOA` |
| colKB_ColumnName | Cột hồ sơ bệnh án | `ColumnName` |
| colKB_ColumnValue | Nội dung | `ColumnValue` |
| colBK_ColumnKeys | Keys | `ColumnKeys` |
| colKhoa_STT_MaKhoa | Mã Khoa | `MaKhoa` |
| colKhoa_STT_TenKhoa | Khoa | `TenKhoa` |
| colLoaiHS_TypeHSBA | Loại HS | `TypeHSBA` |
| colLoaiHS_TypeName | Hồ sơ ngoại trú | `TypeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| pnTemplate | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1024×600 |
| groupList | GroupControl | Danh sách mẫu khám bệnh |  | 0,0 | 355×600 |
| grDetails | GroupControl | Chi tiết hồ sơ |  | 0,0 | 664×600 |
| colKB_Edit | GridColumn | Sửa |  |  |  |
| labelControl1 | LabelControl | Tiêu đề: |  | 15,35 | 45×16 |
| labelControl2 | LabelControl | Khoa: |  | 414,9 | 32×16 |
| labelControl61 | LabelControl | Hồ sơ KB: |  | 3,9 | 57×16 |
| butNew | SimpleButton | Mới |  | 137,5 | 75×30 |
| butDelete | SimpleButton | Hủy |  | 362,5 | 75×30 |
| butEdit | SimpleButton | Sửa |  | 287,5 | 75×30 |
| butSave | SimpleButton | Lưu |  | 212,5 | 75×30 |