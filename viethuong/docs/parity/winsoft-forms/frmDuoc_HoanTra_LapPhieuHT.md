# `frmDuoc_HoanTra_LapPhieuHT` — Dược \| Hoàn trả lập phiếu HT

- **Tiêu đề gốc trong mã:** Phiếu Nhập Kho
- **File nguồn:** `e.Medical/winHIS.Entry/frmDuoc_HoanTra_LapPhieuHT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1014×595
- **Mở từ menu:** Dược › Dược nhà thuốc › Quản lý kho › Hoàn trả - Lập phiếu hoàn trả kho
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Details_ItemCode | Mã Thuốc | `ItemCode` |
| col_Details_ItemCode_PK | Mã thuốc | `ItemCode_PK` |
| col_Details_ItemName | Thuốc - vật tư y tế | `ItemName` |
| col_Details_Active_Name | Hoạt chất | `Active_Name` |
| col_Details_ItemContent | Hàm lượng | `ItemContent` |
| col_Details_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Details_UsageName | Đường dùng | `UsageName` |
| col_Details_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| col_Details_GroupName | Nhóm thuốc | `GroupName` |
| col_Details_CountryName | Nước sx | `CountryName` |
| col_Details_ProducerName | Hãng sx | `ProducerName` |
| col_Details_Amount_Exp | SL xuất | `Amount_Exp` |
| col_Details_AmountEnd_Exp | Tồn kho xuất | `AmountEnd_Exp` |
| col_Details_Amount_Requets | SL H.Trả | `Amount_Requets` |
| col_Details_Amount_Duyet | SL Duyệt | `Amount_Duyet` |
| col_Details_AmountEnd_Imp | SL Tồn Kho Nhận | `AmountEnd_Imp` |
| col_Details_Note | Ghi chú | `Note` |
| colDuTru_RepositoryName | Kho dự trù | `RepositoryName` |
| colXuat_RepositoryCode | Mã | `RepositoryCode` |
| colXuat_RepositoryName | Kho xuất | `RepositoryName` |
| col_search_Vote_No | Số phiếu | `Vote_No` |
| col_Search_WorkDate | Ngày dự trù | `WorkDate` |
| col_Search_RepositoryCode_Exp | Kho xuất (kho hoàn trả) | `RepositoryCode_Exp` |
| col_Search_RepositoryCode_Imp | Kho nhận | `RepositoryCode_Imp` |
| col_Search_Note | Ghi chú | `Note` |
| col_Search_RowID | RowID | `RowID` |
| col_Search_Status_ | Trạng thái | `Status_` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butChuyen | SimpleButton | Hủy chuyển |  | 772,4 | 101×25 |
| butChuyen | SimpleButton | Chuyển |  | 772,4 | 101×25 |
| grDetails | GroupControl | Chi tiết thuốc - VTTH |  | 0,34 | 1008×497 |
| Properties |  | Danh sách thuốc hoàn trả |  |  |  |
| butPrint | SimpleButton | In |  | 874,4 | 65×25 |
| butEdit | SimpleButton | Sửa |  | 558,4 | 65×25 |
| butIgnore | SimpleButton | Bỏ Qua |  | 624,4 | 73×25 |
| butImport | SimpleButton | Mới |  | 492,4 | 65×25 |
| butDelete | SimpleButton | Hủy |  | 940,4 | 65×25 |
| butChuyen | SimpleButton | Chuyển |  | 772,4 | 101×25 |
| butSave | SimpleButton | Lưu |  | 698,4 | 73×25 |
| grHeader | GroupControl | Thông dự trù thuốc |  | 0,0 | 1008×34 |
| labelControl15 | LabelControl | Kho hoàn trả: |  | 175,11 | 75×14 |
| labelControl12 | LabelControl | Kho nhận: |  | 488,11 | 56×14 |
| labelControl2 | LabelControl | Ngày trả: |  | 8,11 | 50×14 |
| labelControl13 | LabelControl | Ghi chú: |  | 796,12 | 39×13 |
| colDuTru_RepositoryCode | GridColumn | Mã |  |  |  |
| tabpage01 | XtraTabPage | Lập Phiếu Hoàn Trả |  |  | 1008×564 |
| tabpage02 | XtraTabPage | Danh Sách Phiếu Hoàn Trả |  |  | 1008×564 |
| labelControl17 | LabelControl | Đến ngày: |  | 203,10 | 56×14 |
| labelControl16 | LabelControl | Từ ngày: |  | 15,10 | 50×14 |
| butSearch | SimpleButton | Tìm kiếm |  | 396,6 | 84×23 |