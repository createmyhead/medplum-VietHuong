# `frmDuoc_DMThuoc_VTTH` — Dược \| Danh mục Thuốc - VTYT

- **Tiêu đề gốc trong mã:** Khai báo danh sách thuốc, vật tư y tế
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DMThuoc_VTTH.cs` (loại `RibbonForm`)
- **Kích thước form:** 899×467
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Thuốc && Vật tư y tế
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Career`, `pro_Del_Country`, `pro_Del_DiagnosisAbbreviations`, `pro_Del_Introducer`, `pro_Del_Items`, `pro_Del_Laboratory`, `pro_Del_LaboratoryPackage`, `pro_Del_MedicinesForPatients`, `pro_Del_Producer`, `pro_Del_RepositoryCatalog`, `pro_Del_SampleHeader`, `pro_Del_SampleLine`, `pro_Del_TemplateDescription`, `pro_Del_UnitOfRaw`, `pro_Del_UnitValues`, `pro_Ins_Items`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCode | Mã Hệ Thống | `ItemCode` |
| col_ItemName | Tên hàng hóa | `ItemName` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_Active | Hoạt chất | `Active` |
| col_UsageCode | Đường dùng | `UsageCode` |
| view_UsageCode | Mã | `UsageCode` |
| view_UsageName | Tên | `UsageName` |
| col_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| view_UoMCode | Mã | `UnitOfMeasureCode` |
| view_UoM_Name | Tên | `UnitOfMeasureName` |
| col_Packed | ĐVT Đóng gói (Nh.Kho) | `Packed` |
| view_Packed_Name | Đơn Vị Tính | `UnitOfMeasureName` |
| view_Packed_UnitOfMeasureCode | Mã ĐVT | `UnitOfMeasureCode` |
| col_QtyOfMeasure | SL Quy đổi Nhập kho | `QtyOfMeasure` |
| col_SalesPrice | Giá dịch vụ | `SalesPrice` |
| col_Unit_Price | Giá mua | `UnitPrice` |
| col_BHYTPrice | Giá BHYT | `BHYTPrice` |
| col_ItemCategoryCode | Phân loại | `ItemCategoryCode` |
| colLoai_ItemCategoryName | Loại | `ItemCategoryName` |
| colLoai_ItemCategoryCode | Mã | `ItemCategoryCode` |
| col_Status | Ẩn/Hiện | `Status` |
| col_SafelyQuantity | Hạn mức tồn | `SafelyQuantity` |
| col_ListBHYT | DM BHYT | `ListBHYT` |
| col_RepositoryCode | Kho | `RepositoryCode` |
| col_CountryCode | Nước sản xuất | `CountryCode` |
| colRepCountry_CountryCode | Mã | `CountryCode` |
| colRepCountry_CountryName | Nước Sản Xuất | `CountryName` |
| col_ProducerCode | Hãng sản xuất | `ProducerCode` |
| colRefProduct_ProducerCode | Mã | `ProducerCode` |
| colRefProduct_ProducerName | Hãng Sản Xuất | `ProducerName` |
| colRefProduct_Hide | Hide | `Hide` |
| col_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_ListService | DM Dịch vụ | `ListService` |
| col_QUYCACH | Quy cách đóng gói | `QUYCACH` |
| col_UnitOfMeasureCode_Medi | ĐV kê toa | `UnitOfMeasureCode_Medi` |
| viewMedi_UoMCode | Mã | `UnitOfMeasureCode` |
| viewMedi_UoMName | Đơn vị | `UnitOfMeasureName` |
| col_QtyOfMeasure_Medi | SL Quy đổi K.Toa | `QtyOfMeasure_Medi` |
| col_DosageForms | Dạng bào chế | `DosageForms` |
| col_ItemCode_PK | Mã hàng hóa | `ItemCode_PK` |
| col_Active_Code | Mã ATC | `Active_Code` |
| col_QtyContent_Medi | Hàm lượng quy đổi kê toa | `QtyContent_Medi` |
| col_MaDauThau_PK | Mã theo kết quả đấu thầu (STT mã hóa theo KQĐT) | `MaDauThau_PK` |
| col_MaBYT_PK | Mã thuốc 9324_AX | `MaBYT_PK` |
| col_Note | Ghi chú | `Note` |
| col_GroupPrinterCode | Nhóm in | `GroupPrinterCode` |
| colRef_GroupPrinterCode | Mã nhóm | `GroupPrinterCode` |
| colRef_GroupPrinterName | Nhóm in | `GroupPrinterName` |
| col_Converted_Medi | Q.Đổi SL Kê Toa | `Converted_Medi` |
| col_KeDonBacSy | Kê đơn BS | `KeDonBacSy` |
| col_SalesPrice_Retail | Giá Bán Sỉ | `SalesPrice_Retail` |
| col_SODKGP | Số Đăng Ký | `SODKGP` |
| col_GroupCode | Nhóm | `GroupCode` |
| colNhom_GroupCode | Mã | `GroupCode` |
| colNhom_GroupName | Nhóm | `GroupName` |
| colLoai_GroupCode | GroupCode | `GroupCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkHide | CheckBox | DM không dùng |  | 433,9 | 113×18 |
| chkHide | CheckBox | DM đang dùng |  | 433,9 | 113×18 |
| groupMain | GroupControl | Danh mục thuốc & vật tư y tế |  | 0,0 | 899×467 |
| btnInMaVach | SimpleButton | In Barcode |  | 701,6 | 92×26 |
| btnImpExcel | SimpleButton | Import Excel |  | 793,6 | 102×26 |
| chkHide | CheckBox | DM không dùng |  | 433,9 | 113×18 |
| btnInGird | SimpleButton | In Gird |  | 575,6 | 64×26 |
| butPrint | SimpleButton | In DM |  | 639,6 | 62×26 |