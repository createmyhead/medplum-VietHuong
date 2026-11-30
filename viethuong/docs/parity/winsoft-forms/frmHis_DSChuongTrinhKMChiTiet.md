# `frmHis_DSChuongTrinhKMChiTiet` — His \| Chi tiết chương trình Ưu đãi

- **Tiêu đề gốc trong mã:** frmChuongTrinhChiTiet
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DSChuongTrinhKMChiTiet.cs` (loại `Form`)
- **Kích thước form:** 1031×617
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo chi tiết chương trình ưu đãi
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmVP_MapChiTietDVKT_KhuyenMai`](frmVP_MapChiTietDVKT_KhuyenMai.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_CTDetail_Promotions_Code | Chương trình | `Promotions_Code` |
| col_CTDetail_ServiceGroup | Nhóm dịch vụ | `ServiceGroup` |
| col_CTDetail_ObjectCode | Đối tượng | `ObjectCode` |
| col_CTDetail_TyleDV | Tỷ lệ dịch vụ (%) | `TyleDV` |
| col_CTDetail_TyleBHYT | Tỷ lệ BHYT Đồng chi trả (%) | `TyleBHYT` |
| col_CTDetail_TylePhuThu | Tỷ lệ phụ thu (%) | `TylePhuThu` |
| col_CTDetail_RowID | RowID | `RowID` |
| colch_Promotions_Code | Mã | `Promotions_Code` |
| colch_Promotions_Name | Chương trình khuyến mãi | `Promotions_Name` |
| colch_FromDate | Từ ngày | `FromDate` |
| colch_ToDate | Đến ngày | `ToDate` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_Detail_Services | GridColumn | Chi tiết DV |  |  |  |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContent | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1031×587 |
| btnInGird | SimpleButton | In Gird |  | 965,3 | 64×23 |