# `frmKB_ChiDinhDichVu_Truoc` — Chỉ Định Kỹ Thuật Cho Lần Thực Hiện Tiếp Theo Trong Đợt Điều Trị

- **Tiêu đề gốc trong mã:** Chỉ Định Kỹ Thuật Cho Lần Thực Hiện Tiếp Theo Trong Đợt Điều Trị
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_ChiDinhDichVu_Truoc.cs` (loại `XtraForm`)
- **Kích thước form:** 1093×568
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chỉ định dịch vụ kỹ thuật · Luồng A · Mục 5.3 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_His_ScheduleForDoctorBy2Time_View_AllowDoctor`, `p_Medical_SurviveSign_Allow_RefCode`, `p_Suggested_View_AppointmentForDate`, `pro_CheckTotalBHYT`, `pro_Del_SuggestedServiceReceipt`, `pro_Ins_SuggestedServiceReceipt_Appointment`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ReceiptID | ReceiptID | `ReceiptID` |
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_ServiceName | Tên dịch vụ | `ServiceName` |
| col_Content | Ghi chú | `Content` |
| col_Del | Chọn | `Del` |
| col_WorkDate | Ngày CĐ | `WorkDate` |
| col_DepartmentCode | Phòng TH | `DepartmentCode` |
| colRef_DepartmentCode | Mã KP | `DepartmentCode` |
| colRef_DepartmentName | Khoa phòng | `DepartmentName` |
| col_ReceiptID_NextDay | ReceiptID_NextDay | `ReceiptID_NextDay` |
| col_EmployeeCodeDoctor | BS CĐ | `EmployeeCodeDoctor` |
| col_cd_EmployeeCode | Mã | `EmployeeCode` |
| col_cd_EmployeeName | Họ và Tên | `EmployeeName` |
| col_Paid | T.T | `Paid` |
| col_Status | TH | `Status` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lnHanSuDungTheBHYT | LabelControl | Hạn SD thẻ:  |  | 758,12 | 31×14 |
| lbServices | LabelControl | Chỉ định DVKT cho các lần thực hiện tiếp theo |  | 3,5 | 255×14 |
| labelControl1 | LabelControl | Số ngày tiếp theo: |  | 898,5 | 103×14 |
| Properties |  | In A4 |  |  |  |
| butPrint | SimpleButton | In chỉ định |  | 503,5 | 98×26 |
| butSave | SimpleButton | Lưu |  | 371,5 | 68×26 |
| butDelete | SimpleButton | Xóa |  | 440,5 | 62×26 |
| butDeleteAll | SimpleButton | Hủy |  | 602,5 | 61×26 |
| butExit | SimpleButton | Thoát |  | 664,5 | 72×26 |
| lnHanSuDungTheBHYT | LabelControl | Ngày: |  | 758,12 | 31×14 |
| labelControl4 | LabelControl | Ngày: |  | 12,13 | 31×14 |
| Properties |  | Chọn tất cả |  |  |  |