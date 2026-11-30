# `frmBC_DMDC_BenhTruyenNhiem` — Map ICD10 THEO BỆNH TRUYỀN NHIỄM

- **Tiêu đề gốc trong mã:** Map ICD10 THEO BỆNH TRUYỀN NHIỄM
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBC_DMDC_BenhTruyenNhiem.cs` (loại `XtraForm`)
- **Kích thước form:** 931×480
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB · Luồng A · Mục 5.17 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| col_DiagnosisName | Tên bệnh theo ICD10 | `DiagnosisName` |
| colMap_MaICD10 | Mã ICD10 | `MaICD10` |
| colMap_TenICD10 | Tên bệnh theo ICD10 | `TenICD10` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitMian | SplitContainerControl | splitContainerControl1 |  | 0,0 | 931×480 |
| groupList | GroupControl | Danh Mục ICD10 |  | 0,0 | 506×480 |
| group03 | GroupControl | Danh Sách ICD10 đã Map Theo Bệnh Truyền Nhiễm |  | 106,0 | 314×480 |
| butRemove | SimpleButton | Xóa |  | 10,344 | 84×30 |
| butAdd | SimpleButton | Thêm |  | 10,314 | 84×30 |