# `frmPacs_OpenFileSave` — Chọn file hình ảnh CLS

- **Tiêu đề gốc trong mã:** Chọn file hình ảnh CLS
- **File nguồn:** `e.Medical/winHIS.Entry/frmPacs_OpenFileSave.cs` (loại `RibbonForm`)
- **Kích thước form:** 562×313
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | RowID | `RowID` |
| col_PathImage | Đường dẫn file | `PathImage` |
| col_RadiologyRowID | RadiologyRowID | `RadiologyRowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnSave | SimpleButton | Đồng ý |  | 243,2 | 83×27 |
| labelControl2 | LabelControl | Đường dẫn file :  |  | 4,30 | 81×13 |
| groupHeader | GroupControl | Chọn file hình ảnh |  | 0,24 | 562×52 |
| col_Delete | GridColumn | Xóa |  |  |  |