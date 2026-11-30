# `frmHis_GetSetCardBHYT` — VP \| Nhận trả thẻ BHYT

- **Tiêu đề gốc trong mã:** frmGetSetCard
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_GetSetCardBHYT.cs` (loại `XtraForm`)
- **Kích thước form:** 808×521
- **Mở từ menu:** Viện phí › VP - Phiếu thu › Nhận trả thẻ BHYT
- **Phân hệ kế hoạch:** Tiếp đón, STT, LCD · Luồng A · Mục 5.1 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_th_isCheck | Chọn | `isCheck` |
| col_th_PatientCode | Mã BN | `PatientCode` |
| col_th_PatientName | Họ tên | `PatientName` |
| col_th_CreateDate | Ngày vào viện | `CreateDate` |
| col_th_Serial | Thẻ BHYT | `Serial` |
| col_th_HanThe | Hạn thẻ | `HanThe` |
| col_th_SetCard | Nhận thẻ BHYT/CMND | `SetCard` |
| col_th_GetCard | Trả thẻ BHYT/CMND | `GetCard` |
| col_th_Note | Ghi chú | `Note` |
| col_th_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_th_BarCode | BarCode | `BarCode` |
| col_th_STT | STT | `STT` |
| col_th_DateSetCard | Ngày nhận | `DateSetCard` |
| col_th_DateGetCard | Ngày trả | `DateGetCard` |
| col_th_EmployeeNameGet | Người trả | `EmployeeNameGet` |
| col_th_EmployeeCodeSet | EmployeeCodeSet | `EmployeeCodeSet` |
| col_th_EmployeeCodeGet | EmployeeCodeGet | `EmployeeCodeGet` |
| col_th_CardBHYT_CMND | Số thẻ / CMND | `CardBHYT_CMND` |
| col_th_EmployeeNameSet | Người nhận thẻ | `EmployeeNameSet` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnSearch | SimpleButton | Danh sách |  | 444,4 | 82×23 |
| Properties |  | D.Sách trả thẻ |  |  |  |
| labelControl1 | LabelControl | đến ngày : |  | 175,8 | 59×14 |
| labelControl23 | LabelControl | Từ ngày : |  | 12,8 | 54×14 |