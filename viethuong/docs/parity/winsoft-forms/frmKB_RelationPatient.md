# `frmKB_RelationPatient` — Tiền sử bệnh bản thân và gia đình

- **Tiêu đề gốc trong mã:** Tiền sử bệnh bản thân và gia đình
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_RelationPatient.cs` (loại `RibbonForm`)
- **Kích thước form:** 898×593
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** CSKH: SMS, email, người giới thiệu · Luồng A · Mục 5.14 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_BT_TenBenh | Tên bệnh | `TenBenh` |
| col_BT_NamPhatHien | Năm phát hiện | `NamPhatHien` |
| col_BT_PhatHienBenhNghe | Ghi chú | `Note` |
| col_BT_RowID | RowID | `RowID` |
| col_BT_PatientCode | PatientCode | `PatientCode` |
| col_BT_LoaiBenh | Loại | `LoaiBenh` |
| col_GD_RowIDMenu | Quan hệ GĐ | `RowIDMenu` |
| col_GD_RowID | RowID | `RowID` |
| col_GD_RelationContent | Nội dung | `RelationContent` |
| col_GD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_GD_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_GD_Age | Tuổi | `Age` |
| col_GD_CareerName | Nghề nghiệp | `CareerName` |
| col_GD_MedicalHistory | Tiền sử bệnh | `MedicalHistory` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butExit | SimpleButton | Thoát |  | 415,4 | 75×25 |
| page_TS_BanThan | XtraTabPage | Tiền sử bản thân |  |  | 888×470 |
| col_BT_Remove | GridColumn | Xóa |  |  |  |
| page_TS_GiaDinh | XtraTabPage | Tiền sử gia đình |  |  | 888×470 |
| col_GD_Remove | GridColumn | Xóa |  |  |  |