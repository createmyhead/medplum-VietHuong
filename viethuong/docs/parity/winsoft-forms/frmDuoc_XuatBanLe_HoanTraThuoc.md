# `frmDuoc_XuatBanLe_HoanTraThuoc` — NT \| Nhận Hoàn Trả Toa Nhà Thuốc

- **Tiêu đề gốc trong mã:** Xuất bán lẻ
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_XuatBanLe_HoanTraThuoc.cs` (loại `RibbonForm`)
- **Kích thước form:** 1160×601
- **Mở từ menu:** Dược › Dược nhà thuốc › Nhà Thuốc › Nhận hoàn trả toa bán lẻ nhà thuốc
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colToaBan_RetailCode | Số phiếu | `RetailCode` |
| colToaBan_ExportDate | Ngày xuất | `ExportDate` |
| colToaBan_FullName | Họ tên | `FullName` |
| colToaBan_Birthyear | Năm Sinh | `Birthyear` |
| colToaBan_Address | Địa chỉ | `Address` |
| colToaBan_Diagnosis | Chẩn đoán | `Diagnosis` |
| colToaBan_NumberOfDrugCoal | NumberOfDrugCoal | `NumberOfDrugCoal` |
| colToaBan_SerialNumber | SerialNumber | `SerialNumber` |
| colToaBan_InvoiceNumber | InvoiceNumber | `InvoiceNumber` |
| colToaBan_Paid | Thu | `Paid` |
| colToaBan_PatientCode | PatientCode | `PatientCode` |
| colToaBan_PatientGender | Giới tính | `PatientGender` |
| colToaBan_PatientAge | Tuổi | `PatientAge` |
| colToaBan_PatientMonth | Tháng | `PatientMonth` |
| colToaBan_TotalAmountReal | Thực Thu | `TotalAmountReal` |
| colToaBan_TotalAmount | Tổng Tiền | `TotalAmount` |
| colToaBan_TotalDiscount | Miễn Giảm | `TotalDiscount` |
| colToaBan_CashierCode | CashierCode | `CashierCode` |
| col_search_RetailCode | Mã Phiếu | `RetailCode` |
| col_search_ExportDate | Ngày Hoàn Trả | `ExportDate` |
| col_search_FullName | Họ tên | `FullName` |
| col_search_Birthyear | Năm Sinh | `Birthyear` |
| col_search_Address | Địa chỉ | `Address` |
| col_search_Diagnosis | Chẩn đoán | `Diagnosis` |
| col_search_NumberOfDrugCoal | NumberOfDrugCoal | `NumberOfDrugCoal` |
| col_search_SerialNumber | SerialNumber | `SerialNumber` |
| col_search_InvoiceNumber | InvoiceNumber | `InvoiceNumber` |
| col_search_Paid | HT | `Paid` |
| col_search_PatientCode | PatientCode | `PatientCode` |
| col_search_PatientGender | Giới tính | `PatientGender` |
| col_search_PatientAge | Tuổi | `PatientAge` |
| col_search_PatientMonth | Tháng | `PatientMonth` |
| col_search_TotalAmountReal | Tổng Tiền | `TotalAmountReal` |
| col_search_CashierCode | CashierCode | `CashierCode` |
| col_search_SoPhieu | Số Phiếu | `SoPhieu` |
| colPrinter_PrintCode | PrintCode | `PrintCode` |
| colPrinter_PrintName | Giấy in | `PrintName` |
| col_Out_RetailCode | Mã bệnh án | `RetailCode` |
| col_Out_ItemCode | Mã Thuốc && VTTH | `ItemCode` |
| col_Out_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_Out_UnitPrice | Đ.Giá | `UnitPrice` |
| col_Out_Amount | T.Tiền | `Amount` |
| col_Out_Status | Trạng thái | `Status` |
| col_Out_DateOfIssues | N.Cấp | `DateOfIssues` |
| col_Out_Morning | S | `Morning` |
| col_Out_Noon | Tr | `Noon` |
| col_Out_Afternoon | C | `Afternoon` |
| col_Out_Evening | T | `Evening` |
| col_Out_Quantity | SL Bán | `Quantity` |
| col_Out_Instruction | Cách dùng | `Instruction` |
| col_Out_RepositoryCode | Mã kho | `RepositoryCode` |
| col_Out_RepositoryName | Kho | `RepositoryName` |
| col_Out_RateBHYT | Tỉ lệ BHYT | `RateBHYT` |
| col_Out_ItemName | Thuốc && VTTH | `ItemName` |
| col_Out_Active | Hoạt chất | `Active` |
| col_Out_ItemContent | Hàm lượng | `ItemContent` |
| col_Out_UsageCode | Đ.Dùng | `UsageCode` |
| colDD_UsageName | Đường dùng | `UsageName` |
| colDD_UsageCode | Mã | `UsageCode` |
| col_Out_RowID | RowID | `RowID` |
| col_Out_Converted_Medi | Converted_Medi | `Converted_Medi` |
| col_Out_ItemCategoryCode | Loại Thuốc | `ItemCategoryCode` |
| colLoaiThuoc_ItemCategoryCode | Mã | `ItemCategoryCode` |
| colLoaiThuoc_ItemCategoryName | Loại Thuốc | `ItemCategoryName` |
| col_Out_Quantity_HT | SL Trả | `Quantity_HT` |
| col_Out_Amount_HT | T.Tiền HT | `Amount_HT` |
| col_Out_STT | STT | `STT` |
| col_Out_Quantity_KeToa | SL KeToa | `Quantity_KeToa` |
| search_ItemName | Tên thuốc | `ItemName` |
| search_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| search_SalesPrice | Giá dịch vụ | `SalesPrice` |
| search_BHYTPrice | Giá BHYT | `BHYTPrice` |
| search_SafelyQuantity | SL Tồn | `SafelyQuantity` |
| search_ItemCategoryName | Phân loại | `ItemCategoryName` |
| search_ItemCode | ItemCode | `ItemCode` |
| search_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| search_AmountEnd | Tồn hiện tại | `AmountEnd` |
| search_AmountVirtual | Xuất ảo | `AmountVirtual` |
| search_Actice | Hoạt chất | `Active` |
| search_SalesPrice_Retail | Giá bán sỉ | `SalesPrice_Retail` |
| search_ItemContent | Hàm lượng | `ItemContent` |
| search_Converted_Medi | Converted_Medi | `Converted_Medi` |
| search_DosageForms | Dạng báo chế | `DosageForms` |
| col_gt_IntroCode | Mã | `IntroCode` |
| col_gt_IntroName | Họ & tên | `IntroName` |
| col_gt_sex | Giới tính | `Sex` |
| col_gt_Mobile | Mobile | `Mobile` |
| col_gt_IDCard | Card | `IDCard` |
| col_gt_Address | Địa chỉ | `Address` |
| col_gt_Birthday | Ngày sinh | `Birthday` |
| col_gt_CareerCode | CareerCode | `CareerCode` |
| col_gt_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_gt_Note | Ghi chú | `Note` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl16 | LabelControl | Ngày: |  | 12,10 | 29×13 |
| grDanhsach | GroupControl | Danh Sách Đã Thu |  | 0,0 | 360×601 |
| tabSearch01 | XtraTabPage | DS Toa Thuốc Hoàn Trả |  |  | 350×511 |
| tabSearch02 | XtraTabPage | DS Toa Xuất Bán |  |  | 350×511 |
| butReload | SimpleButton | Tìm |  | 292,7 | 62×22 |
| labelControl34 | LabelControl | ~ |  | 164,10 | 8×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1160×601 |
| groupControl1 | GroupControl | Thông tin xuất bán |  | 0,0 | 795×601 |
| labelControl21 | LabelControl | Giấy in: |  | 593,578 | 39×14 |
| labelControl12 | LabelControl | Ngày cấp: |  | 18,121 | 54×14 |
| labelControl3 | LabelControl | VAT: |  | 688,99 | 23×13 |
| labelControl6 | LabelControl | Số hiệu: |  | 666,56 | 45×14 |
| labelControl10 | LabelControl | Số HĐ: |  | 673,76 | 38×14 |
| butXuatKho_InPhieuThu | SimpleButton | Xuất hoàn trả && In Phiếu |  | 299,573 | 167×24 |
| lbNamSinh | LabelControl | ns |  | 312,1 | 15×18 |
| labelControl35 | LabelControl | N.Sinh: |  | 562,33 | 35×13 |
| labelControl24 | LabelControl | Giới tính: |  | 663,32 | 48×14 |
| labelControl20 | LabelControl | Bác sỹ: |  | 34,76 | 38×14 |
| labelControl14 | LabelControl | Chi tiết toa: |  | 7,143 | 65×14 |
| search_UsageCode | GridColumn | Đường Dùng |  |  |  |
| labelControl26 | LabelControl | Thẻ khuyến mãi |  |  | 75×13 |
| labelControl28 | LabelControl | Thẻ Voucher |  |  | 60×13 |
| labelControl13 | LabelControl | Tổng tiền: |  | 71,10 | 71×17 |
| labelControl25 | LabelControl | Người giới thiệu |  |  | 74×13 |
| labelControl7 | LabelControl | Tỉ lệ miễn: |  | 287,10 | 69×17 |
| labelControl9 | LabelControl | Thực thu: |  | 563,10 | 68×17 |
| labelControl11 | LabelControl | Ghi chú: |  | 190,121 | 39×13 |
| labelControl5 | LabelControl | Chẩn đoán: |  | 10,99 | 62×14 |
| labelControl4 | LabelControl | Địa chỉ: |  | 33,56 | 39×14 |
| labelControl2 | LabelControl | Họ && tên: |  | 176,32 | 54×14 |
| labelControl1 | LabelControl | Mã BN: |  | 38,33 | 34×13 |
| butCancel | SimpleButton | Hủy |  | 466,573 | 71×24 |
| butNew | SimpleButton | F1 - Mới |  | 76,573 | 81×24 |
| butEdit | SimpleButton | Sửa |  | 157,573 | 71×24 |
| butSave | SimpleButton | F3 - Lưu |  | 228,573 | 71×24 |