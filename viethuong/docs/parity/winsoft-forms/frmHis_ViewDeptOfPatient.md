# `frmHis_ViewDeptOfPatient` — Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân

- **Tiêu đề gốc trong mã:** Xem chi tiết nợ dịch vụ - thuốc của bệnh nhân
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_ViewDeptOfPatient.cs` (loại `XtraForm`)
- **Kích thước form:** 749×266
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_NgayTiepNhan | Ngày | `CreateDate` |
| col_NhomDichVu | Nhóm | `ServiceGroupName` |
| col_DichVu | Dịch vụ /Thuốc/Vật tư | `ServiceName` |
| col_Gia | T.Tiền | `ServicePrice` |
| Col_PhuThu | Phụ thu | `DisparityPrice` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtTongTien | LabelControl | 0 |  | 606,2 | 140×23 |
| labelControl1 | LabelControl | Tổng tiền chưa thanh toán : |  | 361,2 | 239×23 |