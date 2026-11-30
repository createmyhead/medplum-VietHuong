# `frmHis_SchedulesForDoctor` — Khai báo lịch làm việc Bác sĩ, ĐD, KVT, ...

- **Tiêu đề gốc trong mã:** LỊCH LÀM VIỆC BÁC SĨ
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_SchedulesForDoctor.cs` (loại `Form`)
- **Kích thước form:** 1305×664
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo lịch làm việc Bác sĩ, ĐD, KVT, ...
- **Phân hệ kế hoạch:** Hẹn khám, đặt lịch online, app · Luồng A · Mục 5.13 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_DoctorCode | Mã | `EmployeeCode` |
| col_DoctorName | Tên bác sĩ | `EmployeeName` |
| colDoctor_DepartmentCode | Mã KP | `DepartmentCode` |
| colDoctor_DepartmentName | Khoa phòng | `DepartmentName` |
| colDoctor_search_EmployeeCode | Mã | `EmployeeCode` |
| colDoctor_search_EmployeeName | Tên bác sĩ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl1 | GroupControl | Lên lịch làm việc bác sỹ |  | 490,2 | 813×282 |
| btnCoppy | SimpleButton | Copy lịch LV |  | 311,146 | 95×30 |
| labelControl9 | LabelControl | Khoa/phòng: |  | 335,32 | 71×14 |
| labelControl7 | LabelControl | đến |  | 200,53 | 18×13 |
| btnDel | SimpleButton | Xóa |  | 733,246 | 75×30 |
| labelControl8 | LabelControl | Nội dung: |  | 353,56 | 53×14 |
| labelControl6 | LabelControl | Ngày LV: |  | 17,53 | 43×13 |
| btnNew | SimpleButton | Mới |  | 497,246 | 75×30 |
| labelControl4 | LabelControl | Bác sỹ: |  | 22,31 | 38×14 |
| labelControl5 | LabelControl | từ giờ: |  | 75,53 | 37×14 |
| btnEdit | SimpleButton | Sửa |  | 657,246 | 75×30 |
| btnSave | SimpleButton | Lưu |  | 573,246 | 83×30 |
| grTime | GroupControl | Xem lịch làm việc |  | 2,2 | 488×282 |
| labelControl3 | LabelControl | ~ |  | 192,29 | 8×13 |
| btnReset_Search | SimpleButton | Reset |  | 408,24 | 75×47 |
| btnView | SimpleButton | Xem |  | 332,24 | 75×46 |
| labelControl2 | LabelControl | Từ ngày: |  | 12,28 | 50×14 |
| labelControl1 | LabelControl | Bác sỹ: |  | 24,53 | 38×14 |