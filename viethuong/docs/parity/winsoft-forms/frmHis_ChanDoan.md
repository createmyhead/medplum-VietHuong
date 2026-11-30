# `frmHis_ChanDoan` — Chẩn đoán ICD-10

- **Tiêu đề gốc trong mã:** Danh mục chẩn đoán bệnh - ICD 10
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_ChanDoan.cs` (loại `RibbonForm`)
- **Kích thước form:** 769×366
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Danh mục › Danh mục › Chẩn đoán bệnh chính ICD-10
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Diagnosis`, `pro_Ins_Diagnosis`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | STT | `RowID` |
| col_Hide | Khoá | `Hide` |
| col_DiagnosisCode | Mã ICD-10 | `DiagnosisCode` |
| col_DiagnosisName | Tên - nội dung chẩn đoán bệnh | `DiagnosisName` |
| col_isOrgin | isOrgin | `isOrgin` |
| col_Treatment_Follow | Điều trị dài ngày | `Treatment_Follow` |
