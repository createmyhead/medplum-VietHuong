# `frmVP_DMGia` — VP \| Khai báo giá viện phí

- **Tiêu đề gốc trong mã:** Khai báo công khám - giá viện phí
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_DMGia.cs` (loại `RibbonForm`)
- **Kích thước form:** 1230×483
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo giá dịch vụ kỹ thuật
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_ServicePrice`, `pro_Ins_ServicePrice`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | Row | `RowID` |
| col_ServiceCode | Dịch vụ sử dụng | `ServiceCode` |
| view_ServiceCode | Tên viện phí | `ServiceCode` |
| view_ServiceName | Mã viện phí | `ServiceName` |
| col_UnitPrice | Đơn giá | `UnitPrice` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| gview_ObjectCode | Mã | `ObjectCode` |
| gview_ObjectName | Tên | `ObjectName` |
| col_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_DateOfApplication | Ngày Áp Dụng | `DateOfApplication` |
| col_Hide | Khóa | `Hide` |
| col_EmployeeCode | UerLogin | `EmployeeCode` |
| col_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_PerDiscountIntro | % G.Thiệu | `PerDiscountIntro` |
| col_DiscountIntro | BS G.Thiệu | `DiscountIntro` |
| col_PerDiscountDoctorDone | % T.Hiện | `PerDiscountDoctorDone` |
| col_DiscountDoctorDone | BS Thực hiện (Cấp 2) | `DiscountDoctorDone` |
| col_PerDiscountDoctor | % Chỉ Định | `PerDiscountDoctor` |
| col_DiscountDoctor | BS Chỉ định (Cấp 1) | `DiscountDoctor` |
| col_DateOfApplicationEnd | Ngày K.Thúc | `DateOfApplicationEnd` |
| col_DiscountNursing | Điều dưỡng (Cấp 3) | `DiscountNursing` |
| col_Position_DoctorDone | VTCV cấp 2 | `Position_DoctorDone` |
| col_Position_Doctor | VTCV cấp 1 | `Position_Doctor` |
| col_Position_Nursing | VTCV cấp 3 | `Position_Nursing` |
| col_DisparityPrice_Overtime | Phụ thu Ng.Giờ | `DisparityPrice_Overtime` |
| col_DisparityPrice_Other | P.Thu Tr.Giờ Khác CSKCB | `DisparityPrice_Other` |
| col_DisparityPrice_Other_Overtime | P.Thu Ng.Giờ Khác CSKCB | `DisparityPrice_Other_Overtime` |
| col_lst_ServiceGroupName | Nhóm viện phí | `ServiceGroupName` |
| col_lst_ServiceCategoryName | Loại viện phí | `ServiceCategoryName` |
| col_lst_ServiceCode | Mã viện phí | `ServiceCode` |
| col_lst_ServiceName | Tên dịch vụ | `ServiceName` |
| col_lst_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_lst_MaKP_BYT | Mã KP BYT | `MaKP_BYT` |
| col_lst_ServiceName_BHYT | Tên DVKT BHYT | `ServiceName_BHYT` |
| col_lst_TenTT37_BHYT | Tên DVKT theo TT 37 | `TenTT37_BHYT` |
| col_lst_ServiceName_PK | Tên DVKT Viết Tắt | `ServiceName_PK` |
| view_Service_Group_Code | Mã nhóm viện phí | `ServiceGroupCode` |
| view_Service_Group_Name | Tên nhóm dịch vụ | `ServiceGroupName` |
| view_groupSerive | Nhóm | `ServiceGroupCode` |
| col_categoryCode | Mã loại | `ServiceCategoryCode` |
| col_categoryName | Nội dung | `ServiceCategoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl1 | GroupControl | Áp Giá Dịch Vụ |  | 0,0 | 1230×483 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 2,23 | 1226×458 |
| tool_GiaDV | ToolStrip | toolStrip1 |  | 0,0 | 589×25 |
| toolStripLabel1 | ToolStripLabel | Bảng dịch vụ |  |  | 78×22 |
| tStripPrint | ToolStripButton | In bảng giá dịch vụ |  |  | 23×22 |
| toolbtnRefesh | ToolStripButton | Load dữ liệu |  |  | 23×22 |
| toolbtnImportExcel | ToolStripButton | Import excel |  |  | 23×22 |
| tool_GiaDV_ChiTiet | ToolStrip | Khai báo giá cho dịch vụ |  | 2,2 | 628×25 |
| toolStripLabel2 | ToolStripLabel | Chi tiết giá theo đối tượng |  |  | 154×22 |