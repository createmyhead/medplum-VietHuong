# `frmVP_DMDichVu` — VP \| Khai Báo Dịch Vụ Kỹ Thuật

- **Tiêu đề gốc trong mã:** Khai báo công khám - giá viện phí
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_DMDichVu.cs` (loại `RibbonForm`)
- **Kích thước form:** 1173×598
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo dịch vụ kỹ thuật
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md), [`frmVP_VTTHKemTheo`](frmVP_VTTHKemTheo.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Service`, `pro_Ins_Service`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceGroupCode | Nhóm viện phí | `ServiceGroupCode` |
| view_Service_Group_Code | Mã nhóm viện phí | `ServiceGroupCode` |
| view_Service_Group_Name | Tên nhóm dịch vụ | `ServiceGroupName` |
| col_ServiceCategoryCode | Loại viện phí | `ServiceCategoryCode` |
| colCateView_ServiceGroupCode | Nhóm | `ServiceGroupCode` |
| colCateView_ServiceCategoryCode | Mã loại | `ServiceCategoryCode` |
| colCateView_ServiceCategoryName | Nội dung | `ServiceCategoryName` |
| col_ServiceCode | Mã viện phí | `ServiceCode` |
| col_Service_Name | Tên dịch vụ | `ServiceName` |
| col_department_Code | P Th.Hiện | `DepartmentCode` |
| col_Hide | Khóa | `Hide` |
| col_PatientType | Loại BN | `PatientType` |
| col_Serial | STT | `Serial` |
| col_UnitOf | ĐVT | `UnitOfMeasureCode` |
| col_SampleTransfer | Gửi mẫu | `SampleTransfer` |
| col_Service_MaTuongDuong_BHYT | Mã T.Đương BHYT | `MaTuongDuong_BHYT` |
| col_Service_MaCK_BHYT | Mã Chuyên Khoa BHYT | `MaCK_BHYT` |
| col_Service_MaDK_BHYT | Mã DVKT 9324_AX | `MaDK_BHYT` |
| col_Note | Ghi chú | `Note` |
| col_SOQDPK | Số QĐPK | `SOQDPK` |
| col_ServiceCode_Map | Mã DV đồng bộ | `ServiceCode_Map` |
| col_ServiceCode_Custom | Mã DV PK | `ServiceCode_Custom` |
| col_MaTT37_BHYT | Mã TT37 | `MaTT37_BHYT` |
| col_Assure | Giấy cam đoan | `Assure` |
| col_Consultation | BB Hội chẩn | `Consultation` |
| col_ServiceName_BHYT | Tên DVKT 9324_ AX | `ServiceName_BHYT` |
| col_NhomCKBYT_Code | Mã nhóm CK BYT | `NhomCKBYT_Code` |
| col_MaPhanNhomCKBYT | Mã phân nhóm CK BYT | `MaPhanNhomCKBYT` |
| col_MaPhanLoai_PTTT | Mã phân loại PTTT | `MaPhanLoai_PTTT` |
| col_MaNhomTT_BHYT | Mã nhóm BHYT 9324_AX | `MaNhomTT_BHYT` |
| colNhomBC_GroupID | Mã Nhóm | `GroupID` |
| colNhomBC_GroupName | Nhóm BC BHYT | `GroupName` |
| col_Non_BHYT | BHYT không TT | `Non_BHYT` |
| col_So_CV | Số CV | `So_CV` |
| col_Ngay_CV | Ngày CV | `Ngay_CV` |
| col_So_CV_SYT | Số CV SYT | `So_CV_SYT` |
| col_Ngay_Duyet_SYT | Ngày Duyệt SYT | `Ngay_Duyet_SYT` |
| col_So_CV_BHYT | Số CV BHYT | `So_CV_BHYT` |
| col_Ngay_Duyet_BHYT | Ngày duyệt BHYT | `Ngay_Duyet_BHYT` |
| col_TenTT37_BHYT | Tên theo TT37  | `TenTT37_BHYT` |
| col_PhanTuyen_BYT | Phân tuyến BYT | `PhanTuyen_BYT` |
| col_MaKP_BYT | Mã KP BYT | `MaKP_BYT` |
| colKP_BHYT_MaKhoa | Mã Khoa | `MaKhoa` |
| colKP_BHYT_TenKhoa | Tên Khoa | `TenKhoa` |
| col_ServiceName_PK | Tên dịch vụ kỹ thuật viết tắt (thu gọn) | `ServiceName_PK` |
| col_HandPoint | C.Định trước theo đợt (VLTL, RHM) | `HandPoint` |
| col_HandPointAppointment | C.Định hẹn TK | `HandPointAppointment` |
| col_is_ItemAttach | is_ItemAttach | `is_ItemAttach` |
| col_IDGroupPrint | Nhóm in | `IDGroupPrint` |
| colGroupPrint_RowID | RowID | `RowID` |
| colGroupPrint_GroupPrinterCode | Mã nhóm | `GroupPrinterCode` |
| colGroupPrint_GroupPrinterName | Nhóm in | `GroupPrinterName` |
| col_HandPoint_Luot | C.Định trước theo lượt (TMH) | `HandPoint_Luot` |
| col_MATT50_BHYT | Mã TT50 | `MaTT50_BHYT` |
| col_TENTT50_BHYT | Tên TT 50 | `TenTT50_BHYT` |
| col_Rate_BHYT | % CĐ Lần 2 | `Rate_BHYT` |
| colBHYT_MaTuongDuong | Mã tương đương | `MaTuongDuong` |
| colBHYT_Ma_TT50 | Mã TT-50 | `Ma_TT50` |
| colBHYT_Ten_TT50 | Tên theo TT-50 | `Ten_TT50` |
| colBHYT_MaPT_TT | Mã PT-TT | `MaPT_TT` |
| colBHYT_Ma_TT37 | Mã TT-37 | `Ma_TT37` |
| colBHYT_Ten_TT37 | Tên TT-37 | `Ten_TT37` |
| colBHYT_STT | STT | `STT` |
| colBHYT_MaCK | Mã chuyên khoa | `MaCK` |
| colBHYT_Note | Ghi chú | `Note` |
| col_isEKip_xml | eKip xml | `isEKip_xml` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkKhoa | CheckBox | Dịch vụ khoá |  | 926,11 | 87×17 |
| btnImportExcel | SimpleButton | Dữ liệu Excel |  | 1074,8 | 94×23 |