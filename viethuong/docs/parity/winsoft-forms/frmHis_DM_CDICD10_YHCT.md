# `frmHis_DM_CDICD10_YHCT` — His \| DM ICD10 YHCT

- **Tiêu đề gốc trong mã:** Khai báo danh sách đơn vị tính
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DM_CDICD10_YHCT.cs` (loại `RibbonForm`)
- **Kích thước form:** 738×543
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DM ICD10 YHCT
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | RowID | `RowID` |
| col_DiagnosisName | Tên chẩn đoán | `DiagnosisName` |
| col_DiagnosisCode | Mã ICD10 YHCT | `DiagnosisCode` |
| col_MaICD10 | Mã ICD10 YHHĐ | `MaICD10` |
| colYHHD_DiagnosisCode | Mã | `DiagnosisCode` |
| colYHHD_DiagnosisNameFull | ICD10 YHHĐ | `DiagnosisNameFull` |
| col_Hide | Hết HL | `Hide` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkHide | CheckBox | ICD hết HL |  | 554,11 | 78×17 |
| butPrint | SimpleButton | In danh sách |  | 638,5 | 97×28 |