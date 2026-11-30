# `frmVP_DoanhThuBSChiDinh` — BC \| Thống kê số ca bác sĩ chỉ định

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_DoanhThuBSChiDinh.cs` (loại `RibbonForm`)
- **Kích thước form:** 1074×546
- **Mở từ menu:** Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê số ca bác sĩ chỉ định
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colTH_EmployeeNameDoctor_CD | Bác Sĩ | `EmployeeNameDoctor_CD` |
| colTH_ServiceGroupName | Chi Tiết Nhóm DVKT | `ServiceGroupName` |
| colTH_Quantity_BH | Số lượt BH | `Quantity_BH` |
| colTH_Quantity_DV | Số lượt DV | `Quantity_DV` |
| colTH_Amount_BH | T. Tiền BH | `Amount_BH` |
| colTH_Amount_DV | T. Tiền DV | `Amount_DV` |
| colTH_BHYTPay | T. Tiền BHYT T.Toán | `BHYTPay` |
| colTH_Amount_Real | Tổng | `Amount_Real` |
| colCT_MA_BN | Mã BN | `MA_BN` |
| colCT_HO_TEN | Họ & tên | `HO_TEN` |
| colCT_NAM_SINH | Năm sinh | `NAM_SINH` |
| colCT_GIOI_TINH | G.Tính | `GIOI_TINH` |
| colCT_NGAY_VAO | Ngày vào | `NGAY_VAO` |
| colCT_NGAY_TT | Ngày thanh toán | `NGAY_TT` |
| colCT_TEN_DVKT | Dịch vụ kỹ thuật + thuốc | `TEN_DVKT` |
| colCT_DVT | ĐVT | `DVT` |
| colCT_SO_LUONG | Số lượng | `SO_LUONG` |
| colCT_THANH_TIEN | T.Tiền | `THANH_TIEN` |
| colCT_THANH_TIEN_PT | T.Tiền PThu | `THANH_TIEN_PT` |
| colCT_BHYT_THANHTOAN | BHYT Chi trả | `BHYT_THANHTOAN` |
| colCT_SYT_THANHTOAN | SYT Chi trả | `SYT_THANHTOAN` |
| colCT_BN_THANHTOAN | BN Chi trả | `BN_THANHTOAN` |
| colCT_MIEN_GIAM | Miễn giảm CT | `MIEN_GIAM` |
| colCT_THUC_THU | Thực thu | `THUC_THU` |
| colCT_NGUOI_CD_KEDON | Người CĐ - Kê Đơn | `NGUOI_CD_KEDON` |
| colCT_NHOM_DVKT | NHOM_DVKT | `NHOM_DVKT` |
| colCT_NHOM_DVKT_TEN | Nhóm viện phí | `NHOM_DVKT_TEN` |
| colCT_Loai_DVKT_Ten | Loại viện phí | `Loai_DVKT_Ten` |
| colCT_DoiTuong_DV | Đối tượng | `DoiTuong_DV` |
| colService_ServiceGroupcode | Mã | `ServiceGroupCode` |
| colService_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| colDoctor_EmployeeCode | Mã bác sỹ | `EmployeeCode` |
| colDoctor_EmployeeName | Họ và Tên | `EmployeeName` |
| col_result_PatientCode | Mã BN | `PatientCode` |
| col_result_PatientName | Họ và tên | `PatientName` |
| col_result_PatientAge | Tuổi | `PatientAge` |
| col_result_ObjectName | Đối tượng | `ObjectName` |
| col_result_PatientGenderName | Giới tính | `PatientGenderName` |
| col_result_ServiceName | Dịch vụ | `ServiceName` |
| col_result_ServicePrice | Giá | `ServicePrice` |
| col_result_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_result_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_result_ServiceGroupName | Nhóm dịch vụ | `ServiceGroupName` |
| col_result_WorkDate | Ngày | `WorkDate` |
| col_result_DepartmentName | Phòng thực hiện | `DepartmentName` |
| col_result_DepartmentNameOrder | Phòng chỉ định | `DepartmentNameOrder` |
| col_result_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_result_PatientAddress | Địa chỉ | `PatientAddress` |
| col_result_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_result_EmployeeNameOrder | BS Chỉ định | `EmployeeNameOrder` |
| col_result_Quantity | SL | `Quantity` |
| col_result_Amount_DisparityPrice | T.Tiền | `Amount_DisparityPrice` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông tin tìm kiếm |  | 0,0 | 1074×546 |
| pageReport_TH | XtraTabPage | Báo cáo TH |  |  | 1064×432 |
| pageReport_CT | XtraTabPage | Báo cáo CT |  |  | 1064×432 |
| butPrint | SimpleButton | In |  | 960,6 | 81×37 |
| Properties |  | CP Thuốc bán lẻ |  |  |  |
| Properties |  | Chưa T.Toán |  |  |  |
| btnPrintGrid | SimpleButton | Excel Grid |  | 859,6 | 100×37 |
| butOK | SimpleButton | Xem số liệu |  | 765,6 | 93×37 |
| labelControl3 | LabelControl | Nhóm: |  | 13,36 | 36×14 |
| labelControl19 | LabelControl | Bác sĩ: |  | 235,36 | 34×14 |