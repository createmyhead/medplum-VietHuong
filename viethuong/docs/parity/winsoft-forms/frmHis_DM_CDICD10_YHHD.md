# `frmHis_DM_CDICD10_YHHD` — His \| DM ICD10 YHHĐ

- **Tiêu đề gốc trong mã:** Khai báo danh sách đơn vị tính
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DM_CDICD10_YHHD.cs` (loại `RibbonForm`)
- **Kích thước form:** 738×543
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › DM ICD10 YHHĐ
- **Phân hệ kế hoạch:** Danh mục dùng chung · Luồng Chung · Mục 4 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | RowID | `RowID` |
| col_DiagnosisName | Tên chẩn đoán | `DiagnosisName` |
| col_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| col_Hide | Hết HL | `Hide` |
| col_Treatment_Follow | Đ.Trị dài ngày | `Treatment_Follow` |
| col_isICD10_Write_HSBA | Y/c Lập HSBA | `isICD10_Write_HSBA` |
| col_isNot_ICD10_Main | Mã ICD Không làm mã chính | `isNot_ICD10_Main` |
| col_isNot_ICD10_Main_Warning | Mã ICD không kh. Khích làm mã chính | `isNot_ICD10_Main_Warning` |
| col_isICD10_M | Mã ICD cho nam | `isICD10_M` |
| col_isICD10_F | Mã ICD cho nữ | `isICD10_F` |
| col_isICD10_TV | Mã ICD mã hóa ng.Nhân tử vong | `isICD10_TV` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkHide | CheckBox | ICD hết HL |  | 554,11 | 78×17 |
| butPrint | SimpleButton | In danh sách |  | 638,5 | 97×28 |