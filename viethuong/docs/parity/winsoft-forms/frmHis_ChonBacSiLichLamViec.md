# `frmHis_ChonBacSiLichLamViec` — Chọn Bác Sĩ Làm Việc

- **Tiêu đề gốc trong mã:** Chọn Bác Sĩ Làm Việc
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmHis_ChonBacSiLichLamViec.cs` (loại `RibbonForm`)
- **Kích thước form:** 541×165
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Hẹn khám, đặt lịch online, app · Luồng A · Mục 5.13 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Schedule_GetList_ForDepartment`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |
| colDoctor_StartTime | T.Gian Bắt Đầu | `StartTime` |
| colDoctor_EndTime | T.Gian Kết Thúc | `EndTime` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl1 | GroupControl | CHỌN BÁC SĨ THEO LỊCH LÀM VIỆC - e.Medical \| Y TẾ  ĐIỆN TỬ |  | 0,0 | 541×165 |
| labelControl2 | LabelControl | Bác sĩ: |  | 121,67 | 34×14 |
| labelControl21 | LabelControl | P.Khám: |  | 110,42 | 45×14 |
| butiClose | SimpleButton | Thoát |  | 452,117 | 82×30 |
| btChonkham | SimpleButton | Đồng Ý |  | 377,117 | 74×30 |