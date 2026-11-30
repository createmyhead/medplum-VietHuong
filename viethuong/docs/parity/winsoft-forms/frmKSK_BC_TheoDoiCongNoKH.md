# `frmKSK_BC_TheoDoiCongNoKH` — KSK \| BC Theo dõi công nợ KH

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/iHealth/frmKSK_BC_TheoDoiCongNoKH.cs` (loại `RibbonForm`)
- **Kích thước form:** 970×469
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - Theo dõi công nợ KH
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_CompanyName | Tên công ty/ Cơ quan | `CompanyName` |
| col_ContractNumber | Số HĐ | `ContractNumber` |
| col_StaffCode | Mã NV | `StaffCode` |
| col_PatientName | Họ tên | `PatientName` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_ServiceCode_Custom | Mã KT | `ServiceCode_Custom` |
| col_ServiceName | Tên DVKT BYT | `ServiceName` |
| col_Quantity | Số lượng | `Quantity` |
| col_DonGia_GoiKham | Đ.Giá gói khám | `DonGia_GoiKham` |
| col_TT_GoiKham | TT Gói KSK | `TT_GoiKham` |
| col_DonGia_DV | Đ.Giá dịch vụ | `DonGia_DM` |
| col_TT_DV | TT Gói DV | `DonGia_DM` |
| col_TT_TH_GoiKSK | TT Thực Hiện Gói KSK | `TT_TH_GoiKSK` |
| col_TT_TH_TuTra | TT Thực Hiện Tự Trả | `TT_TH_TuTra` |
| col_KSK_HinhThuc_TT | Ghi chú HT Thanh Toán | `KSK_HinhThuc_TT` |
| col_Status_Name | Tình trạng | `Status_Name` |
| col_DepartmentName | Phòng Th.Hiện | `DepartmentName` |
| col_HourIn | Giờ vào | `HourIn` |
| col_PostingDate_Bank | Ngày thu | `PostingDate_Bank` |
| col_EmployeeName_Receive | Người duyệt gói khám | `EmployeeName_Receive` |
| col_DiscountDoctor | Cấp 1 | `DiscountDoctor` |
| col_DisCountDoctorDone | Cấp 2 | `DisCountDoctorDone` |
| col_DiscountNursing | Cấp 3 | `DiscountNursing` |
| col_Position_DoctorName | VTC1 | `Position_DoctorName` |
| col_Position_DoctorNameDone | VTC2 | `Position_DoctorNameDone` |
| col_Position_NursingName | VTC3 | `Position_NursingName` |
| col_EmployeeNameDoctor_Appoint | Người chỉ định | `EmployeeNameDoctor_Appoint` |
| col_CashierName | Thu Ngân | `CashierName` |
| col_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_KSK_TenGoiKham | Gói khám SK | `KSK_TenGoiKham` |
| col_KSK_NgayDuyet_GoiKham | Ngày duyệt gói KSK | `KSK_NgayDuyet_GoiKham` |
| colCTy_CompanyCode | Mã | `CompanyCode` |
| colCTy_CompanyName | Công Ty | `CompanyName` |
| colHD_ContractCode | Mã | `ContractCode` |
| colHD_ContractNumber | Số HĐ | `ContractNumber` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | Công ty: |  | 6,13 | 47×14 |
| labelControl2 | LabelControl | Hợp đồng: |  | 488,13 | 58×14 |
| btnExcel | SimpleButton | File Excel |  | 864,5 | 89×30 |
| butOK | SimpleButton | Xem |  | 792,5 | 71×30 |