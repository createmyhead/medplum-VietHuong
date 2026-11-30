# `frmVP_BangKeTrongNgay` — VP \| Bảng Kê CP phát sinh hàng ngày

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_BangKeTrongNgay.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Bảng kê chi phí phát sinh hàng ngày
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_ReportDailyInvoice_ForPatient`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | ID Bệnh Nhân | `PatientCode` |
| col_PatientName | Họ tên | `PatientName` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_CMND | CMND | `CMND` |
| col_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_DateIn | Ngày vào | `DateIn` |
| col_Serial | Thẻ BHYT | `Serial` |
| col_StartDate | Từ ngày | `StartDate` |
| col_EndDate | Đến ngày | `EndDate` |
| col_RateBHYT | %BHYT | `RateBHYT` |
| col_RateSYT | %SYT | `RateSYT` |
| col_Promotions_Name | Ch.Trình Ưu đãi | `Promotions_Name` |
| col_SetGetCard | Nhận/Trả (thẻ/CMND) | `SetGetCard` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_Quantity | Số lượng | `Quantity` |
| col_ServiceName | Tên DVKT BYT | `ServiceName` |
| col_ServiceCode_Custom | Mã KT | `ServiceCode_Custom` |
| col_ServiceGroupName | Nhóm KT | `ServiceGroupName` |
| col_EmployeeNameDoctor_Medi | BS Khám | `EmployeeNameDoctor_Medi` |
| col_EmployeeNameDoctor_Rad | BS Đọc KQ CLS | `EmployeeNameDoctor_Rad` |
| col_EmployeeNameDoctor_Sur | BS Th.Hiện TT,PT | `EmployeeNameDoctor_Sur` |
| col_EmployeeNameDoctor_Lab | BS Trả KQ XN | `EmployeeNameDoctor_Lab` |
| col_DepartmentName | Phòng Th.Hiện | `DepartmentName` |
| col_BHYTPay | BHYT Trả | `BHYTPay` |
| col_PatientPay | BN đồng chi trả | `PatientPay` |
| col_SYTPay | SYT Trả | `SYTPay` |
| col_Promotions_BHYT_Rate | % Ưu đãi BN ĐC.Trả | `Promotions_BHYT_Rate` |
| col_Promotions_PThu_Rate | % Ưu đãi Ph.Thu | `Promotions_PThu_Rate` |
| col_Promotions_DV_Rate | % Ưu đãi D.Vụ | `Promotions_DV_Rate` |
| col_PKPromotions_Amount | T.T Ưu đãi | `PKPromotions_Amount` |
| col_PKPromotions_Amount_Disparity | T.T Ưu đãi P.Thu | `PKPromotions_Amount_Disparity` |
| col_Amount | T.Tiền | `Amount` |
| col_Amount_Disparity | T.Tiền P.Thu | `Amount_Disparity` |
| col_HourIn | Giờ vào | `HourIn` |
| col_PostingDate_Bank | Ngày thu | `PostingDate_Bank` |
| col_Hour_Bank | Giờ thu | `Hour_Bank` |
| col_EmployeeName_Receive | Người tiếp nhận | `EmployeeName_Receive` |
| col_QuantityMoto | SL Xe miễn phí (tam an) | `QuantityMoto` |
| col_Exemptions | Miễn giảm đặc biệt | `Exemptions` |
| col_TenKhoa | Tên khoa phòng  | `TenKhoa` |
| col_PKPromotions_Amount_BHYT | TT  Ưu đãi BNĐC Trả | `PKPromotions_Amount_BHYT` |
| col_PKPromotions_Amount_DV | TT Ưu đãi DV | `PKPromotions_Amount_DV` |
| col_DiscountDoctor | Cấp 1 (tam an) | `DiscountDoctor` |
| col_DisCountDoctorDone | Cấp 2 (tam an) | `DisCountDoctorDone` |
| col_DiscountNursing | Cấp 3 (tam an) | `DiscountNursing` |
| col_Position_DoctorName | VTC1 (tam an) | `Position_DoctorName` |
| col_Position_DoctorNameDone | VTC2(Tam an) | `Position_DoctorNameDone` |
| col_Position_NursingName | VTC3 (tam an) | `Position_NursingName` |
| col_Amount_DV | T.Tiền DV | `Amount_DV` |
| col_EmployeeNameDoctor_Appoint | Người chỉ định | `EmployeeNameDoctor_Appoint` |
| col_CashierName | Thu Ngân | `CashierName` |
| col_Status_Name | Tình trạng | `Status_Name` |
| col_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_DVT | ĐVT | `DVT` |
| col_PatientAddress | Địa Chỉ | `PatientAddress` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkNot_Paid | CheckBox | Chưa TT V.Phí |  | 332,9 | 110×20 |
| labelControl28 | LabelControl | đến ngày: |  | 164,10 | 57×16 |
| labelControl23 | LabelControl | Từ ngày: |  | 8,9 | 52×16 |
| btnExcel | SimpleButton | File Excel |  | 525,4 | 89×26 |
| butOK | SimpleButton | Xem |  | 453,4 | 71×26 |