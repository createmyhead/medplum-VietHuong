# `frmUpdateInventory` — Dược \| Cập nhật phiếu nhập kho

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS.Master/frmUpdateInventory.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** Dược › Dược nhà thuốc › Cập nhật phiếu nhập › Cập nhật phiếu nhập kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Warehousing_Check_Status`, `p_Warehousing_Del_ALL_GhiTon`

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
| col_Details_TotalTax | T.Tiền Sau thuế | `TotalTax` |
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
| col_Details_Upd | Chọn | `Check` |
| col_Details_DateBegin | Ngày SX | `DateBegin` |
| col_Details_ChietKhau | CK | `ChietKhau` |
| col_Details_TT_ChietKhau | TT Chiết khấu | `TT_ChietKhau` |
| col_Details_SODKGP | Số ĐK GP | `SODKGP` |
| col_Details_VendorCode | Nhà CC | `VendorCode` |
| colItem_NCC_VendorCode | Mã | `VendorCode` |
| colItem_NCC_VendorName | Nhà CC | `VendorName` |
| col_Search_WarehousingCode | Mã Phiếu _PM | `WarehousingCode` |
| col_Search_ImportDate | Ngày nhập | `ImportDate` |
| col_Search_Seri | Ký hiệu | `Seri` |
| col_Search_InvoiceNnumber | Số hóa đơn | `InvoiceNnumber` |
| col_Search_VendorName | Nhà cung cấp | `VendorName` |
| col_Search_RepositoryName | Kho | `RepositoryName` |
| col_Search_Status | Ghi tồn | `Status` |
| col_Search_FormNo | Mẫu Số | `FormNo` |
| col_Search_AmountVAT | Tiền VAT | `AmountVAT` |
| col_Search_AmountNoVAT | T.T Trước thuế | `AmountNoVAT` |
| col_Search_TotalAmountVAT | T.T Sau thuế | `TotalAmountVAT` |
| col_Search_Depreciated | T.T Khấu Hao | `Depreciated` |
| col_Search_NumberOrder | Số Phiếu | `NumberOrder` |
| col_Search_isLK_DuocQG | Dược QG | `isLK_DuocQG` |
| col_Search_Amount_Discount | TT Ch.Khấu | `Amount_Discount` |
| col_Search_isHD_DauVao | Hoá Đơn | `isHD_DauVao` |
| col_Search_Note | Ghi chú | `Note` |
| col_Search_RepositoryCode | Mã kho | `RepositoryCode` |
| col_Search_isCK_SauVAT | CK Sau VAT | `isCK_SauVAT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl3 | GroupControl | Chi tiết phiếu nhập |  | 0,0 | 1024×313 |
| chkUpd_SoLuong | CheckBox | Cập nhật số lượng, ngày sx, hạn dùng, số lô, đơn giá, ... |  | 4,7 | 336×18 |
| butUpdInfo | SimpleButton | Cập nhật |  | 926,4 | 84×23 |
| col_Search_Cancel | GridColumn | Hủy Phiếu |  |  |  |
| labelControl16 | LabelControl | Từ ngày: |  | 3,12 | 50×14 |
| butSearch | SimpleButton | Tìm kiếm |  | 284,8 | 85×23 |
| labelControl17 | LabelControl | ~ |  | 153,12 | 8×13 |