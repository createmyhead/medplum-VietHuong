# `frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay` — KSK - Bảng kê chi phí phát sinh chi tiết CLS

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/iHealth/frmKSK_BC_BangKe_ChiPhiPhatSinhHangNgay.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - Bảng kê chi phí phát sinh chi tiết CLS
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | ID Bệnh Nhân | `PatientCode` |
| col_PatientName | Họ tên | `PatientName` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_CMND | CMND | `CMND` |
| col_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_DateIn | Ngày vào | `DateIn` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_Quantity | Số lượng | `Quantity` |
| col_ServiceName | Tên DVKT BYT | `ServiceName` |
| col_ServiceCode_Custom | Mã KT | `ServiceCode_Custom` |
| col_EmployeeNameDoctor_Medi | BS Khám | `EmployeeNameDoctor_Medi` |
| col_EmployeeNameDoctor_Rad | BS Đọc KQ CLS | `EmployeeNameDoctor_Rad` |
| col_EmployeeNameDoctor_Sur | BS Th.Hiện TT,PT | `EmployeeNameDoctor_Sur` |
| col_EmployeeNameDoctor_Lab | BS Trả KQ XN | `EmployeeNameDoctor_Lab` |
| col_DepartmentName | Phòng Th.Hiện | `DepartmentName` |
| col_Amount | T.Tiền | `Amount` |
| col_HourIn | Giờ vào | `HourIn` |
| col_PostingDate_Bank | Ngày thu | `PostingDate_Bank` |
| col_Hour_Bank | Giờ thu | `Hour_Bank` |
| col_EmployeeName_Receive | Người tiếp nhận | `EmployeeName_Receive` |
| col_DiscountDoctor | Cấp 1 | `DiscountDoctor` |
| col_DisCountDoctorDone | Cấp 2 | `DisCountDoctorDone` |
| col_DiscountNursing | Cấp 3 | `DiscountNursing` |
| col_Position_DoctorName | VTC1 | `Position_DoctorName` |
| col_Position_DoctorNameDone | VTC2 | `Position_DoctorNameDone` |
| col_Position_NursingName | VTC3 | `Position_NursingName` |
| col_EmployeeNameDoctor_Appoint | Người chỉ định | `EmployeeNameDoctor_Appoint` |
| col_CashierName | Thu Ngân | `CashierName` |
| col_Status_Name | Tình trạng | `Status_Name` |
| col_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_KSK_TenCongTy | Tên công ty/ Cơ quan | `KSK_TenCongTy` |
| col_KSK_TenGoiKham | Gói khám SK | `KSK_TenGoiKham` |
| col_KSK_NgayDuyet_GoiKham | Ngày duyệt gói KSK | `KSK_NgayDuyet_GoiKham` |
| col_KSK_HinhThuc_TT | Đối tượng chi trả | `KSK_HinhThuc_TT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkDaThucHien | CheckBox | Chưa  thực hiện |  | 428,9 | 103×17 |
| chkDaThanhToan | CheckBox | Đã TT V.Phí |  | 332,9 | 82×17 |
| labelControl28 | LabelControl | đến ngày : |  | 164,10 | 59×14 |
| labelControl23 | LabelControl | Từ ngày : |  | 3,9 | 54×14 |
| btnExcel | SimpleButton | File Excel |  | 632,4 | 89×26 |
| butOK | SimpleButton | Xem |  | 560,4 | 71×26 |