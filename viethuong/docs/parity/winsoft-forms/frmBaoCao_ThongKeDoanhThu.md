# `frmBaoCao_ThongKeDoanhThu` — VP \| Thống kê doanh thu theo bệnh nhân

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_ThongKeDoanhThu.cs` (loại `RibbonForm`)
- **Kích thước form:** 965×475
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Viện phí tài chính › Thống kê doanh thu chi tiết bệnh nhân
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_ChartVP_DoanhThuNgay`, `pro_ChartVP_DoanhThuThang`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDV_ServiceCode | Mã | `ServiceCode` |
| colDV_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| colCate_ServiceCategoryCode | Mã loại | `ServiceCategoryCode` |
| colCate_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| colService_ServiceGroupCode | Mã | `ServiceGroupCode` |
| colService_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| col_List_PostingDate | Ngày thu | `PostingDate` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientCode | Mã BN | `PatientCode` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_Total_KCB | T.T Khám | `Total_KCB` |
| col_List_Total_CDHA | T.T CĐHA | `Total_CDHA` |
| col_List_Total_XN | T.T X.Nghiệm | `Total_XN` |
| col_List_Total_PTTT | T.T PTTT | `Total_PTTT` |
| col_List_Total_TDCN | T.T TDCN | `Total_TDCN` |
| col_List_Total_NHAKHOA | T.T N.Khoa | `Total_NHAKHOA` |
| col_List_Total_VC | T.T V.Chuyển | `Total_VC` |
| col_List_Total_KHAC | T.T Khác | `Total_KHAC` |
| col_List_Total_THUOC_VTYT | T.T Thuốc & VTYT | `Total_THUOC_VTYT` |
| col_List_TotalAll | Tổng | `TotalAll` |
| col_List_Total_BHYT_TT | BHYT Trả | `Total_BHYT_TT` |
| col_List_Total_BN_TT | BN ĐCT | `Total_BN_TT` |
| col_List_Total_MienGiam | Miễn giảm + Ưu đãi | `Total_MienGiam` |
| col_List_Total_PhuThu | T.T Phụ Thu | `Total_PhuThu` |
| col_List_TotalReal | Thực thu | `TotalReal` |
| col_List_CashierName | Người Thu | `CashierName` |
| col_List_Note | Ghi Chú | `Note` |
| col_List_isNhaThuoc | Nhà Thuốc | `isNhaThuoc` |
| col_List_Total_TamUng | Tạm Ứng | `Total_TamUng` |
| col_List_Total_HoanUng | Hoàn Ứng | `Total_HoanUng` |
| colCT_ServiceGroupName | Nhóm DV PK | `GroupName` |
| colCT_ServiceCategoryName | Loại viện phí | `CategoryName` |
| colCT_PatientName | Tên bệnh nhân | `PatientName` |
| colCT_PatientGenderName | Giới tính | `PatientGenderName` |
| colCT_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colCT_PostingDate | Ngày thu | `PostingDate` |
| colCT_Amount | T. Tiền | `Amount` |
| colCT_PatientCode | Mã BN | `PatientCode` |
| colCT_ServiceName | Dịch vụ | `ServiceName` |
| colCT_ObjectName | Đối tượng | `ObjectName` |
| colCT_Quantity | SL | `Quantity` |
| colCT_ServicePrice | Đ. Giá | `ServicePrice` |
| colCT_BHYT_TT | BHYT TT | `BHYT_TT` |
| colCT_BN_TT | BN TT | `BN_TT` |
| colCT_SYT_TT | SYT TT | `SYT_TT` |
| colCT_Total_MienGiam_UuDai | Miễn giảm/ Ưu đãi | `Total_MienGiam_UuDai` |
| colCT_Amount_DisparityPrice | Phụ Thu | `Amount_DisparityPrice` |
| colCT_KhoaPhong_CD | Nơi CĐ | `KhoaPhong_CD` |
| colCT_ServiceModuleName | Nhóm DV Hệ Thống | `ServiceModuleName` |
| colCT_Total_TamUng | Tạm Ứng | `Total_TamUng` |
| colCT_isNhaThuoc | Nhà Thuốc | `isNhaThuoc` |
| colCT_isTuTruc | Tủ Trực | `isTuTruc` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl7 | LabelControl | DV kỹ thuật: |  | 9,74 | 60×13 |
| btnExcel | SimpleButton | Excel |  | 716,60 | 69×26 |
| btClear | SimpleButton | Mới |  | 661,32 | 90×26 |
| butPrintGrid | SimpleButton | In Grid |  | 786,60 | 68×26 |
| pageList | XtraTabPage | TỔNG HỢP |  |  | 959×353 |
| pageDetails | XtraTabPage | CHI TIẾT |  |  | 959×353 |
| pageDashboard | XtraTabPage | Xem Chart && Dashboard |  |  | 959×353 |
| groupForMonth | GroupControl | Biểu đồ theo tháng |  | 452,0 | 434×265 |
| val7 |  | Thống Kê Doanh Thu Tháng |  |  |  |
| groupForDate | GroupControl | Biểu đồ theo ngày |  | 0,0 | 446×265 |
| val12 |  | Thống Kê Doanh Thu Ngày |  |  |  |
| labelControl4 | LabelControl | Loại DV: |  | 30,54 | 39×13 |
| labelControl3 | LabelControl | Nhóm DV : |  | 19,32 | 50×13 |
| cbBI | RadioButton | Biểu đồ |  | 553,71 | 66×18 |
| cbDetail | RadioButton | Chi tiết |  | 553,50 | 64×18 |
| cbList | RadioButton | Tổng hợp |  | 553,29 | 79×18 |
| butPrint | SimpleButton | In |  | 661,60 | 54×26 |
| butOK | SimpleButton | Lấy số liệu |  | 752,32 | 102×26 |
| Properties |  | CP Thuốc bán lẻ |  |  |  |
| Properties |  | Chưa T.Toán |  |  |  |