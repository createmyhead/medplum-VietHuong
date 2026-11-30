# `frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu` — NT \| Kê toa đông y

- **Tiêu đề gốc trong mã:** Xuất bán lẻ
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_XuatBanLe_KeToa_DongY_PhieuThu.cs` (loại `RibbonForm`)
- **Kích thước form:** 1228×601
- **Mở từ menu:** Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ; Dược › Dược nhà thuốc › Nhà Thuốc › Kê toa bán lẻ && Xuất phiếu thu
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmDuoc_CapNhatToaThuocBanLe`](frmDuoc_CapNhatToaThuocBanLe.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmLyDoHuyPhieuThu`](frmLyDoHuyPhieuThu.md), [`frmReportEditGeneral`](frmReportEditGeneral.md), [`frmToaBacSiPK`](frmToaBacSiPK.md)
- **Stored procedure (qua BLL/DAL):** `p_Inventory_View_ListItemsRefForRepCode`, `p_MedicalPrescription_RetailDetail_View_DT_BanLe`, `p_MedicinesForPatients_Wait_Browse_Detail_View`, `pro_DelAll_MedicinesRetail`, `pro_Del_Retail_SubRep`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_MedicinesRetailDetailSub`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`, `pro_UpdAmountRealRetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_RetailCode | Số phiếu | `RetailCode` |
| col_search_ExportDate | Ngày xuất | `ExportDate` |
| col_search_FullName | Họ tên | `FullName` |
| col_search_Birthyear | Năm Sinh | `Birthyear` |
| col_search_Address | Địa chỉ | `Address` |
| col_search_Diagnosis | Chẩn đoán | `Diagnosis` |
| col_search_NumberOfDrugCoal | NumberOfDrugCoal | `NumberOfDrugCoal` |
| col_search_SerialNumber | SerialNumber | `SerialNumber` |
| col_search_InvoiceNumber | InvoiceNumber | `InvoiceNumber` |
| col_search_Paid | Thu | `Paid` |
| col_search_PatientCode | PatientCode | `PatientCode` |
| col_search_PatientGender | Giới tính | `PatientGender` |
| col_search_PatientAge | Tuổi | `PatientAge` |
| col_search_PatientMonth | Tháng | `PatientMonth` |
| col_search_TotalAmountReal | Thực Thu | `TotalAmountReal` |
| col_search_TotalAmount | Tổng Tiền | `TotalAmount` |
| col_search_TotalDiscount | Miễn Giảm | `TotalDiscount` |
| col_search_CashierCode | CashierCode | `CashierCode` |
| col_search_SoPhieu | Số Phiếu | `SoPhieu` |
| col_search_RowID_HinhThucTT | HT T.Toán | `RowID_HinhThucTT` |
| col_search_EmployeeName_Cashier | Thu Ngân | `EmployeeName_Cashier` |
| col_search_SoPhieu_HUY | S.Phiếu Huỷ | `SoPhieu_HUY` |
| col_search_CancelDate | Ngày Huỷ | `CancelDate` |
| col_search_EmployeeName_Cancel | User Huỷ | `EmployeeName_Cancel` |
| colBN_List_MedicalRecordCode | Receipt_Code | `MedicalRecordCode` |
| colBN_List_PatientReceiveID | Id Tiếp nhận | `PatientReceiveID` |
| colBN_List_DepartmentName | Phòng khám | `DepartmentName` |
| colBN_List_PatientCode | Mã số | `PatientCode` |
| colBN_List_PatientName | Họ và tên | `PatientName` |
| colBN_List_PatientGenderName | Giới | `PatientGenderName` |
| colBN_List_PatientBirthyear | Năm | `PatientBirthyear` |
| colBN_List_PatientAge | Tuổi | `PatientAge` |
| colBN_List_PatientAddress | Địa chỉ | `PatientAddress` |
| colBN_List_ObjectCode | Mã Đối Tượng | `ObjectCode` |
| colBN_List_ObjectName | Đối tượng | `ObjectName` |
| colBN_List_RowIDMedicinesFor | RowIDMedicinesFor | `RowIDMedicinesFor` |
| colBN_List_DateApproved | Ngày duyệt | `DateApproved` |
| colBN_List_DiagnosisName | DiagnosisName | `DiagnosisName` |
| colBN_List_DiagnosisCustom | DiagnosisCustom | `DiagnosisCustom` |
| colBN_List_PatientBirthday | Ngày Sinh | `PatientBirthday` |
| colBN_List_PatientGender | PatientGender | `PatientGender` |
| colBN_List_EmployeeCodeDoctor | Mã BS | `EmployeeCodeDoctor` |
| colBN_List_EmployeeNameDoctor | Tên BS | `EmployeeNameDoctor` |
| colBN_List_RowID_General | RowID_General | `RowID_General` |
| colBN_List_PatientMobile | Mobile | `PatientMobile` |
| colToaMau_SamplePrescriptionName | Toa Thuốc Mẫu | `SamplePrescriptionName` |
| colToaMau_SamplePrescriptionCode | Mã Toa Thuốc | `SamplePrescriptionCode` |
| colPrinter_PrintCode | PrintCode | `PrintCode` |
| colPrinter_PrintName | Giấy in | `PrintName` |
| col_Out_RetailCode | Mã bệnh án | `RetailCode` |
| col_Out_ItemCode | Tên thuốc | `ItemCode` |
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
| search_UnitOfMeasureCode_Medi | Đ.Vị Dùng | `UnitOfMeasureCode_Medi` |
| col_Out_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| col_Out_UnitPrice | Đ.Giá | `UnitPrice` |
| col_Out_Amount | T.Tiền | `Amount` |
| col_Out_Status | Trạng thái | `Status` |
| col_Out_DateOfIssues | N.Cấp | `DateOfIssues` |
| col_Out_Morning | S | `Morning` |
| col_Out_Noon | Tr | `Noon` |
| col_Out_Afternoon | C | `Afternoon` |
| col_Out_Evening | T | `Evening` |
| col_Out_Quantity | Tổng | `Quantity` |
| col_Out_Instruction | Cách dùng | `Instruction` |
| col_Out_RepositoryCode | Mã kho | `RepositoryCode` |
| col_Out_RepositoryName | Kho | `RepositoryName` |
| col_Out_RateBHYT | Tỉ lệ BHYT | `RateBHYT` |
| col_Out_ItemName | Tên thuốc | `ItemName` |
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
| col_Out_UnitOfMeasureCode_Medi | Đ.Vị Dùng | `UnitOfMeasureCode_Medi` |
| col_DVDung_UnitOfMeasureCode | Mã ĐVT | `UnitOfMeasureCode` |
| col_DVDung_UnitOfMeasureName | Đơn vị dùng | `UnitOfMeasureName` |
| colHTTT_RowID_HinhThucTT | RowID | `RowID_HinhThucTT` |
| colHTTT_Name_HinhThucTT | Hình thức TT | `Name_HinhThucTT` |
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
| txtSohieu | TextBox | KH BL:  |  | 784,51 | 74×21 |
| txtHoten | TextEdit | KL |  | 238,30 | 375×20 |
| txtThang | TextEdit | 00 |  |  | 19×20 |
| col_search_Viewhsba | GridColumn | Hsba |  |  |  |
| labelControl16 | LabelControl | Ngày: |  | 12,6 | 29×13 |
| grDanhsach | GroupControl | Danh Sách Đã Thu |  | 0,0 | 360×601 |
| tabSearch01 | XtraTabPage | DS Toa Xuất Bán |  |  | 350×499 |
| tabSearch02 | XtraTabPage | DS Toa Bác Sĩ PK |  |  | 350×499 |
| colBN_List_Show | GridColumn | Ẩn |  |  |  |
| Properties |  | Toa đã xuất phiếu thu |  |  |  |
| Properties |  | Toa thuốc đã hủy |  |  |  |
| butReload | SimpleButton | Tìm |  | 292,3 | 62×39 |
| labelControl34 | LabelControl | ~ |  | 164,6 | 8×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1228×601 |
| groupControl1 | GroupControl | Thông tin xuất bán |  | 0,0 | 863×601 |
| butInPhieuHuy | SimpleButton | In Ph.Huỷ |  | 613,571 | 89×26 |
| butPrintToaThuoc | SimpleButton | In T.Thuốc |  | 228,571 | 95×26 |
| Properties |  | Giá Bán Sỉ |  |  |  |
| labelControl21 | LabelControl | Giấy in: |  | 677,576 | 39×14 |
| butUpdate | SimpleButton | C.Nhật |  | 789,571 | 71×26 |
| labelControl12 | LabelControl | Ngày cấp: |  | 18,121 | 54×14 |
| labelControl3 | LabelControl | VAT: |  | 756,99 | 23×13 |
| labelControl6 | LabelControl | Số hiệu: |  | 734,56 | 45×14 |
| labelControl10 | LabelControl | Số HĐ: |  | 741,76 | 38×14 |
| butXuatKho_InPhieuThu | SimpleButton | Xuất kho && In P.Thu |  | 323,571 | 148×26 |
| lbNamSinh | LabelControl | ns |  | 312,1 | 15×18 |
| labelControl35 | LabelControl | N.Sinh: |  | 633,33 | 35×13 |
| labelControl24 | LabelControl | Giới tính: |  | 731,32 | 48×14 |
| labelControl20 | LabelControl | Bác sỹ: |  | 34,76 | 38×14 |
| labelControl14 | LabelControl | Chi tiết toa: |  | 7,143 | 65×14 |
| search_UsageCode | GridColumn | Đường Dùng |  |  |  |
| col_Out_Remove | GridColumn | Xóa |  |  |  |
| labelControl8 | LabelControl | Hình thức TT: |  | 2,13 | 83×14 |
| labelControl26 | LabelControl | Thẻ khuyến mãi |  |  | 75×13 |
| labelControl28 | LabelControl | Thẻ Voucher |  |  | 60×13 |
| labelControl13 | LabelControl | T.Tiền: |  | 191,12 | 47×17 |
| labelControl25 | LabelControl | Người giới thiệu |  |  | 74×13 |
| labelControl7 | LabelControl | Tỉ lệ miễn: |  | 393,12 | 69×17 |
| labelControl9 | LabelControl | Thực thu: |  | 647,12 | 68×17 |
| labelControl15 | LabelControl | Ghi chú: |  | 494,140 | 39×13 |
| labelControl17 | LabelControl | Toa mẫu: |  | 616,120 | 52×14 |
| labelControl11 | LabelControl | Ghi chú: |  | 190,121 | 39×13 |
| labelControl5 | LabelControl | Chẩn đoán: |  | 10,99 | 62×14 |
| labelControl4 | LabelControl | Địa chỉ: |  | 33,56 | 39×14 |
| labelControl2 | LabelControl | Họ && tên: |  | 176,32 | 54×14 |
| labelControl1 | LabelControl | Mã BN: |  | 38,33 | 34×13 |
| butCancel | SimpleButton | Hủy |  | 542,571 | 71×26 |
| butToaThuoc | SimpleButton | Toa B.Sỹ |  | 3,571 | 77×26 |
| butNew | SimpleButton | F1 - Mới |  | 86,571 | 71×26 |
| butEdit | SimpleButton | Sửa |  | 471,571 | 71×26 |
| butSave | SimpleButton | F3 - Lưu |  | 157,571 | 71×26 |