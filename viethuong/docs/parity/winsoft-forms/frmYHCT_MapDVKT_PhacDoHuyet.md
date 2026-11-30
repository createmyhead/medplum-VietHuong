# `frmYHCT_MapDVKT_PhacDoHuyet` — YHCT - Map DVKT & Phác đồ huyệt

- **Tiêu đề gốc trong mã:** Khai báo bộ xét nghiệm
- **File nguồn:** `e.Medical/winHIS.Master/frmYHCT_MapDVKT_PhacDoHuyet.cs` (loại `RibbonForm`)
- **Kích thước form:** 1142×521
- **Mở từ menu:** YHCT - VLTL › VLTL - Danh mục › Danh mục › YHCT - Map DVKT && phát đồ huyệt
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã DVKT | `ServiceCode` |
| col_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| col_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| col_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| col_ServiceGroupCode | Nhóm DVKT | `ServiceGroupCode` |
| colGroup_ServiceGroupCode | Mã | `ServiceGroupCode` |
| colGroup_ServiceGroupName | Nhóm | `ServiceGroupName` |
| colHuyet_RowID | ID | `RowID` |
| colHuyet_Names | Huyệt cơ thể | `Names` |
| colHuyet_STT | STT | `STT` |
| col_RowID | ID | `RowID` |
| col_Names | Tư thế | `Names` |
| col_RowSTT | STT | `STT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Đã khai báo thông số huyệt |  |  |  |
| labelControl1 | LabelControl | Nhóm DVKT: |  | 4,6 | 59×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| groupControl_PPHuyet | GroupControl | HUYỆT CHÂM CỨU |  | 399,0 | 384×521 |
| groupControl_VungCoThe | GroupControl | VÙNG CHÂM CỨU |  | 0,0 | 399×521 |
| col_Remove | GridColumn | Xóa |  |  |  |