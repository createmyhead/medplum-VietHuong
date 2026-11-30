# `frmDuoc_DMDuongDung` — Dược \| Đường dùng thuốc

- **Tiêu đề gốc trong mã:** Khai báo đường dùng thuốc, vtyt
- **File nguồn:** `e.Medical/winHIS.Master/frmDuoc_DMDuongDung.cs` (loại `RibbonForm`)
- **Kích thước form:** 543×366
- **Mở từ menu:** Dược › Dược nhà thuốc › Danh mục › Đường dùng
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_Usage`, `pro_Ins_Usage`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_UsageCode | Mã | `UsageCode` |
| col_UsageName | Tên đường dùng | `UsageName` |
| col_BHYT_MaDuongDung | Mã Đ. Dùng (BYT) | `BHYT_MaDuongDung` |
| colUsage_UsageCode | Mã | `UsageCode` |
| colUsage_UsageName | Đường dùng | `UsageName` |
| col_STT | STT | `STT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnImpExcel | SimpleButton | Import Excel |  | 450,0 | 92×23 |