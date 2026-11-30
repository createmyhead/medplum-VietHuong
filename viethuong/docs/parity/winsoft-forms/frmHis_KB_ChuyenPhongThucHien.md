# `frmHis_KB_ChuyenPhongThucHien` — Chọn phòng khám.

- **Tiêu đề gốc trong mã:** Chọn phòng khám.
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmHis_KB_ChuyenPhongThucHien.cs` (loại `RibbonForm`)
- **Kích thước form:** 453×258
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Suggested_view_CD_TiepNhan_KCB`, `pro_InsPatientWaiting`, `pro_Ins_SuggestedServiceReceipt`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Detail_ServiceName | Công khám | `ServiceName` |
| col_Detail_ServiceCode | Mã Dịch Vụ | `ServiceCode` |
| col_Detail_DepartmentName | Phòng khám | `DepartmentName` |
| col_Detail_ReceiptID | ID | `ReceiptID` |
| col_Detail_DepartmentCode | Mã KP | `DepartmentCode` |
| col_Detail_Paid | Paid | `Paid` |
| col_Detail_MaKP_BYT | MaKP_BYT | `MaKP_BYT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btChonkham | SimpleButton | Đồng ý |  | 274,225 | 83×30 |
| butiClose | SimpleButton | Thoát |  | 358,225 | 83×30 |
| groupControl1 | GroupControl | Chuyển đến phòng khám chuyên khoa khác |  | 0,0 | 453×258 |
| Properties |  | Chuyển phòng không tính công tiền công khám (0đ) |  |  |  |
| labelControl3 | LabelControl | Phòng khám : |  | 6,52 | 76×14 |
| labelControl2 | LabelControl | Công khám : |  | 13,29 | 69×14 |