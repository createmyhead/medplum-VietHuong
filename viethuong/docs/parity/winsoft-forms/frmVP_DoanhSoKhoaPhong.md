# `frmVP_DoanhSoKhoaPhong` —  VP \| Thống kê doanh số khoa - phòng

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmVP_DoanhSoKhoaPhong.cs` (loại `RibbonForm`)
- **Kích thước form:** 1074×546
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống Kê Doanh số theo Khoa - Phòng
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colTH_DepartmentName_CD | Khoa/Phòng | `DepartmentName_CD` |
| colTH_ServiceGroupName | Chi Tiết Nhóm DV P.Khám | `ServiceGroupName` |
| colTH_Quantity_BH | Số lượt BH | `Quantity_BH` |
| colTH_Quantity_DV | Số lượt DV | `Quantity_DV` |
| colTH_Amount_BH | T. Tiền BH | `Amount_BH` |
| colTH_Amount_DV | T. Tiền DV | `Amount_DV` |
| colTH_BHYTPay | T. Tiền BHYT T.Toán | `BHYTPay` |
| colTH_Amount_Real | Thực Thu | `Amount_Real` |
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
| colCT_KHOA_PHONG | Khoa / Phòng | `KHOA_PHONG` |
| colCT_NHOM_DVKT | NHOM_DVKT | `NHOM_DVKT` |
| colCT_NHOM_DVKT_TEN | Nhóm viện phí PK | `NHOM_DVKT_TEN` |
| colCT_Loai_DVKT_Ten | Loại viện phí | `Loai_DVKT_Ten` |
| colCT_DoiTuong_DV | Đối tượng | `DoiTuong_DV` |
| colCT_ServiceModuleName | Nhóm DVKT Hệ Thống | `ServiceModuleName` |
| colKhoa_MaKhoa | Mã | `MaKhoa` |
| colKhoa_TenKhoa | Khoa | `TenKhoa` |
| colPhong_DepartmentCode | Mã | `DepartmentCode` |
| colPhong_DepartmentName | Phòng | `DepartmentName` |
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
| colTH_Mien_Giam | M.Giảm | `Mien_Giam` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông tin tìm kiếm |  | 0,0 | 1074×546 |
| pageReport_TH | XtraTabPage | Báo cáo TH |  |  | 1064×431 |
| pageReport_CT | XtraTabPage | Báo cáo CT |  |  | 1064×431 |
| butPrint | SimpleButton | In |  | 956,8 | 81×37 |
| Properties |  | Báo cáo Khoa |  |  |  |
| Properties |  | Chưa T.Toán |  |  |  |
| btnPrintGrid | SimpleButton | Excel Grid |  | 855,8 | 100×37 |
| butOK | SimpleButton | Xem số liệu |  | 761,8 | 93×37 |
| labelControl1 | LabelControl | Khoa: |  | 388,35 | 31×14 |
| labelControl3 | LabelControl | Phòng: |  | 30,35 | 39×14 |