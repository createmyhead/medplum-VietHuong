# `frmTheKho` — Dược \| Thẻ kho

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmTheKho.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Thẻ kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Report_TagGeneral`, `pro_ViewTagWarehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ItemCode | Mã thuốc | `ItemCode` |
| col_ItemName | Tên thuốc - vtyt | `ItemName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_AmountImport | Nhập | `AmountImport` |
| col_AmountExport | Xuất | `AmountExport` |
| col_AmountEnd | Tồn cuối | `AmountEnd` |
| col_ItemCategoryName | Loại | `ItemCategoryName` |
| col_GroupName | Nhóm | `GroupName` |
| col_AmountExists | Tồn | `AmountExists` |
| col_WorkingDate | Ngày | `WorkingDate` |
| col_ImportDate | Ngày nhập | `ImportDate` |
| col_ExportDate | Ngày xuất | `ExportDate` |
| col_Content | Nội dung | `Content` |
| col_Note | Ghi chú | `Note` |
| col_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| colList_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| colList_ItemCode | Mã thuốc | `ItemCode` |
| colList_ItemName | Tên thuốc | `ItemName` |
| colList_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colList_GroupName | Nhóm thuốc | `GroupName` |
| colList_CheckAll | Chọn | `CheckAll` |
| colList_ItemCode_PK | Mã thuốc | `ItemCode_PK` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupResult | GroupControl | Chi tiết nhập xuất thuốc |  | 378,0 | 621×526 |
| butPrint | SimpleButton | In |  | 193,494 | 81×27 |
| butCount | SimpleButton | Lấy dữ liệu |  | 106,494 | 86×27 |
| labelControl3 | LabelControl | Đến ngày : |  | 198,11 | 54×13 |
| labelControl2 | LabelControl | Từ ngày : |  | 6,11 | 47×13 |
| labelControl4 | LabelControl | Danh sách thuốc - VTTH |  | 9,55 | 133×13 |
| labelControl1 | LabelControl | Kho : |  | 28,33 | 25×13 |