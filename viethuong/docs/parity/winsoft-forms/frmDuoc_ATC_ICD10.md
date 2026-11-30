# `frmDuoc_ATC_ICD10` — Dược \| DM ATC - ICD10 

- **Tiêu đề gốc trong mã:** Khai báo hoạt chất ...
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_ATC_ICD10.cs` (loại `RibbonForm`)
- **Kích thước form:** 775×366
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Danh mục ATC - ICD
- **Phân hệ kế hoạch:** Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN · Luồng A · Mục 5.16 · GĐ A6
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Active_Code | Mã ATC | `Active_Code` |
| colActive_Active_Code | Mã | `Active_Code` |
| colActice_Active_Name | Tên hoạt chất | `Active_Name` |
| col_Active_Name | Hoạt chất | `Active_Name` |
| col_ICD10 | Mã ICD | `ICD10` |
| colICD_DiagnosisCode | Mã ICD | `DiagnosisCode` |
| colICD_DiagnosisName | Tên ICD10 | `DiagnosisName` |
| col_ICD10_Name | Tên ICD | `ICD10_Name` |
| col_IsClosed | Cấm kết nối | `IsClosed` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| FindTextBox |  | \ |  |  |  |
| FindTextBox |  | \ |  |  |  |
| btnInGird | SimpleButton | In Gird |  | 614,0 | 67×23 |
| btnImpExcel | SimpleButton | Import Excel |  | 682,0 | 92×23 |