# `frmHis_DMKhoaphong` — His \| Danh mục khoa phòng

- **Tiêu đề gốc trong mã:** Danh sách phòng khám
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DMKhoaphong.cs` (loại `XtraForm`)
- **Kích thước form:** 1117×466
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Danh mục khoa phòng
- **Phân hệ kế hoạch:** Danh mục dùng chung · Luồng Chung · Mục 4 · GĐ 0
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Department`, `pro_Ins_Department`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_DepartmentCode | Mã KP | `DepartmentCode` |
| col_List_DepartmentName | Tên khoa phòng | `DepartmentName` |
| col_List_ServiceGroupCode | Nhóm dịch vụ | `ServiceGroupCode` |
| col_List_Hide | Khóa | `Hide` |
| col_List_IdBv | Loại khoa | `IdBv` |
| col_List_KBHYT | Mã khoa BHYT | `KBHYT` |
| col_List_Floor_ | Tầng | `Floor_` |
| col_List_Serial | Số phòng | `Serial` |
| col_List_MACCHN_BS | Mã BS CCHN | `EmployeeCode_BS` |
| colmacchn_MaCCHN | Mã CCHN | `MaCCHN` |
| colmacchn_EmployeeName | Họ và tên | `EmployeeName` |
| colmacchn_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_List_MAKHOA_QD130 | Mã khoa QD130 | `MAKHOA_QD130` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh mục khoa - Phòng khám |  | 0,0 | 1117×466 |
| btnRefesh | SimpleButton | btnRefesh |  | 1075,0 | 42×35 |
| chkKhoa | CheckBox | DS Khoá |  | 1000,7 | 72×18 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 2,39 | 1113×425 |
| col_List_Depart_RowID | GridColumn | RowID |  |  |  |
| groupControl1 | GroupControl | Kho Xuất Thuốc |  | 0,0 | 1113×115 |
| butPrint | SimpleButton | In DS |  | 4,36 | 97×28 |
| butSave | SimpleButton | Lưu |  | 4,8 | 97×27 |