# `frmVP_GioiHanThoiGianChiDinh` — VP \| Khai báo giới hạn thời gian chỉ định DVKT

- **Tiêu đề gốc trong mã:** Khai báo gới hạn thời gian chỉ định dịch vụ
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_GioiHanThoiGianChiDinh.cs` (loại `XtraForm`)
- **Kích thước form:** 666×358
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo giới hạn thời gian chỉ định DVKT
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Note | Ghi chú | `Note` |
| col_Service_Code | Dịch vụ kỹ thuật | `ServiceCode` |
| volView_ServiceCode | ServiceCode | `ServiceCode` |
| colView_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |
| colView_ServiceName | Tên dịch vụ kỹ thuật | `ServiceName` |
| col_Quantity_Time | Thời gian CĐ(Ngày) | `Quantity_Time` |
| col_ServiceCode_Custom | Mã DVKT | `ServiceCode_Custom` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Khai báo gới hạn thời gian chỉ định dịch vụ |  | 0,0 | 666×358 |
| btnImportExcel | SimpleButton | Dữ liệu Excel |  | 570,0 | 94×22 |
| butPrint | SimpleButton | In |  | 519,0 | 51×22 |