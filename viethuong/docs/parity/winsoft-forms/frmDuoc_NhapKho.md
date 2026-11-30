# `frmDuoc_NhapKho` — Dược \| Nhập Kho

- **Tiêu đề gốc trong mã:** Phiếu Nhập Kho
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_NhapKho.cs` (loại `RibbonForm`)
- **Kích thước form:** 1204×595
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Nhập kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmDuoc_DMThuoc_VTTH`](frmDuoc_DMThuoc_VTTH.md)
- **Stored procedure (qua BLL/DAL):** `p_Warehousing_View_Code`, `pro_Del_GumshoeForHousingCode`, `pro_Del_WarehousingDetail`, `pro_Del_WarehousingDetailForItem`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportVendorDetail`, `pro_Ins_ExportWarehousing`, `pro_Ins_ExportWarehousingDetail`, `pro_Ins_Introducer`, `pro_Ins_InventoryGumshoe`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesForPatientsDetail`, `pro_Ins_MedicinesRetail`, `pro_Ins_MedicinesRetailDetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_Ins_WarehousingDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Details_RowID | RowID | `RowID` |
| col_Details_WarehousingCode | Code | `WarehousingCode` |
| col_Details_ItemCode | Thuốc - vật tư y tế | `ItemCode` |
| repSearch_ItemCode | Mã thuốc - VTTH | `ItemCode` |
| repSearch_ItemName | Thuốc - VTTH | `ItemName` |
| repSearch_ItemContent | Hàm lượng | `ItemContent` |
| repSearch_Active | Hoạt chất | `Active` |
| repSearch_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| repSearch_ItemCategoryName | Loại | `ItemCategoryName` |
| repSearch_UnitPrice | Giá mua | `UnitPrice` |
| repSearch_BHYTPrice | Giá BHYT | `BHYTPrice` |
| repSearch_SalesPrice | Giá DV | `SalesPrice` |
| repSearch_SafelyQuantity | Hạn mức tồn | `SafelyQuantity` |
| repSearch_UnitOfMeasureCode | Mã ĐVT | `UnitOfMeasureCode` |
| repSearch_Packed | Đóng gói | `Packed` |
| repSearch_QtyOfMeasure | SL Quy đổi | `QtyOfMeasure` |
| repSearch_QUYCACH | Quy cách | `QUYCACH` |
| repSearch_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| repSearch_PackedName | ĐVT Đóng Gói | `PackedName` |
| repSearch_Status | Status | `Status` |
| repSearch_Item_MaDauThau_PK | Mã ĐV Thầu | `MaDauThau_PK` |
| repSearch_Item_MaBYT_PK | Mã thuốc AX | `MaBYT_PK` |
| col_Details_Active | Hoạt chất | `Active` |
| col_Details_Packed | Đóng gói | `Packed` |
| col_Details_QtyOfMeasure | SL Quy Đổi Khai Bao | `QtyOfMeasure` |
| col_Details_Quantity | SL Quy Đổi | `Quantity` |
| col_Details_UnitOfMeasure | Đơn vị | `UnitOfMeasureCode` |
| view_UoM_Code | Mã ĐVT | `UnitOfMeasureCode` |
| view_UoM_Name | Tên ĐVT | `UnitOfMeasureName` |
| col_Details_UnitPrice | Giá mua có VAT | `UnitPrice` |
| col_Details_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_Details_SalesPrice | Giá dịch vụ | `SalesPrice` |
| col_Details_Amount | Thành tiền | `Amount` |
| col_Details_Tax | % VAT | `Tax` |
| col_Details_Scot | S. Tiền VAT | `Scot` |
| col_Details_TotalTax | T.Tiền Sau VAT_CK | `TotalTax` |
| col_Details_DateEnd | Hạn dùng | `DateEnd` |
| col_Details_Shipment | Số lô | `Shipment` |
| col_Details_UnitPriceNoVAT | Đơn giá | `UnitPriceNoVAT` |
| col_Details_PerSalesPrice | % Giá DV | `PerSalesPrice` |
| col_Details_QuantityInput | SL Nhập | `QuantityInput` |
| col_Details_QUYCACH | Quy cách | `QUYCACH` |
| col_Details_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_Details_MaDauThau_PK | Mã ĐV Thầu | `ItemCode_MaDauThau` |
| col_TTT_MaDauThau_PK | Mã ĐV Thầu | `MaDauThau_PK` |
| col_TTT_TenDonViThau_PK | Đơn vị thầu | `TenDonViThau_PK` |
| col_TTT_SO_CVGUI_BHXH | Số CV Gửi BHXH | `SO_CVGUI_BHXH` |
| col_TTT_MA_GOITHAU | Gói thầu | `MA_GOITHAU` |
| col_TTT_Nhom_TCKT_TCCN | Nhóm thầu | `Nhom_TCKT_TCCN` |
| col_TTT_BHYTPrice | Giá thầu | `BHYTPrice` |
| col_TTT_PheDuyet_BHXH | Số CV BHXH | `PheDuyet_BHXH` |
| col_TTT_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_TTT_Ngay_Hieu_Luc | Ngày hiệu lực | `Ngay_Hieu_Luc` |
| col_TTT_ItemName_BYT_XML | Thuốc - VTTH | `ItemName_BYT_XML` |
| col_TTT_ItemCode_MaDauThau | ItemCode_MaDauThau | `ItemCode_MaDauThau` |
| col_Details_UnitPrice_Thau | Giá DM Thầu | `UnitPrice_Thau` |
| col_Details_DateBegin | Ngày SX | `DateBegin` |
| col_Details_ChietKhau | %CK | `ChietKhau` |
| col_Details_TT_ChietKhau | TT C.Khấu | `TT_ChietKhau` |
| col_Details_ItemContent | Hàm lượng | `ItemContent` |
| col_Details_SODKGP | Số Đăng Ký | `SODKGP` |
| colNCC_VendorCode | Mã | `VendorCode` |
| colNCC_VendorName | Tên nhà cung cấp | `VendorName` |
| colNCC_VendorTaxNo | Mã số thuế | `VendorTaxNo` |
| colNCC_Phone | Điện thoại | `Phone` |
| colNCC_VendorAddress | Địa chỉ | `Address` |
| col_search_WarehousingCode | Mã Phiếu _PM | `WarehousingCode` |
| col_Search_ImportDate | Ngày nhập | `ImportDate` |
| col_Search_Seri | Ký hiệu | `Seri` |
| col_Search_InvoiceNnumber | Số hóa đơn | `InvoiceNnumber` |
| col_Search_VendorName | Nhà cung cấp | `VendorName` |
| col_Search_RepositoryName | Kho | `RepositoryName` |
| col_search_Status | Ghi tồn | `Status` |
| col_Search_FormNo | Mẫu Số | `FormNo` |
| col_Search_AmountVAT | Tiền VAT | `AmountVAT` |
| col_Search_AmountNoVAT | T.T Trước thuế | `AmountNoVAT` |
| col_Search_TotalAmountVAT | T.T Sau thuế | `TotalAmountVAT` |
| col_Search_Depreciated | T.T Khấu Hao | `Depreciated` |
| col_search_NumberOrder | Số Phiếu | `NumberOrder` |
| col_search_isLK_DuocQG | Dược QG | `isLK_DuocQG` |
| col_search_Amount_Discount | TT Ch.Khấu | `Amount_Discount` |
| col_search_isHD_DauVao | Hoá Đơn | `isHD_DauVao` |
| col_search_Note | Ghi chú | `Note` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grDetails | GroupControl | CHI TIẾT ĐƠN HÀNG |  | 0,120 | 1198×411 |
| col_Details_Remove | GridColumn | Xóa |  |  |  |
| butNewItem | SimpleButton | Thêm thuốc |  | 9,5 | 98×26 |
| butPrintPrescription | SimpleButton | In |  | 848,5 | 67×26 |
| butUpdateInventory | SimpleButton | Ghi sổ nhập |  | 618,5 | 91×26 |
| butIgnore | SimpleButton | Bỏ Qua |  | 778,5 | 69×26 |
| butImport | SimpleButton | Nhập mới |  | 530,5 | 87×26 |
| butDelete | SimpleButton | Hủy |  | 1128,5 | 67×26 |
| butUpdInfo | SimpleButton | C.Nhật TT Ph.Nhập |  | 987,5 | 140×26 |
| butEdit | SimpleButton | Sửa |  | 916,5 | 70×26 |
| butSave | SimpleButton | Lưu |  | 710,5 | 67×26 |
| grHeader | GroupControl | THÔNG TIN PHIẾU NHẬP |  | 0,0 | 1198×120 |
| Properties |  | CK Sau Thuế |  |  |  |
| Properties |  | HĐ Đầu vào |  |  |  |
| Properties |  | LT Dược QG |  |  |  |
| labelControl22 | LabelControl | Tổng CK: |  | 596,96 | 51×14 |
| labelControl21 | LabelControl | Tổng Thuế: |  | 421,96 | 66×14 |
| labelControl20 | LabelControl | Khấu hao : |  | 216,96 | 52×13 |
| labelControl14 | LabelControl | Nhân viên kiểm : |  | 7,52 | 79×13 |
| labelControl6 | LabelControl | BB Kiểm kê số : |  | 14,8 | 72×13 |
| labelControl7 | LabelControl | Ngày kiểm : |  | 30,31 | 56×13 |
| labelControl12 | LabelControl | Lý do nhập: |  | 430,74 | 57×13 |
| labelControl5 | LabelControl | Ngày HĐ: |  | 440,30 | 47×13 |
| labelControl9 | LabelControl | Số HĐ : |  | 778,74 | 37×13 |
| labelControl4 | LabelControl | Mẫu số : |  | 774,30 | 41×13 |
| labelControl8 | LabelControl | Nhà C.cấp: |  | 433,53 | 54×13 |
| labelControl3 | LabelControl | Ký hiệu : |  | 773,53 | 42×13 |
| labelControl18 | LabelControl | % |  | 195,96 | 11×13 |
| labelControl19 | LabelControl | Thuế : |  | 36,96 | 31×13 |
| labelControl15 | LabelControl | Kho nhập : |  | 216,74 | 52×13 |
| labelControl11 | LabelControl | Nguồn : |  | 29,74 | 38×13 |
| labelControl2 | LabelControl | Ng.Chứng từ : |  | 198,30 | 70×13 |
| labelControl13 | LabelControl | Ghi chú : |  | 861,96 | 42×13 |
| labelControl10 | LabelControl | Người giao : |  | 9,52 | 58×13 |
| labelControl1 | LabelControl | Số phiếu : |  | 19,30 | 48×13 |
| tabpage01 | XtraTabPage | Nhập mới |  |  | 1198×564 |
| tabpage02 | XtraTabPage | Danh sách phiếu đã nhập |  |  | 1198×564 |
| labelControl17 | LabelControl | Đến ngày: |  | 203,10 | 56×14 |
| labelControl16 | LabelControl | Từ ngày: |  | 14,10 | 50×14 |
| butSearch | SimpleButton | Tìm kiếm |  | 381,5 | 94×23 |