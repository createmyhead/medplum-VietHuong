# `frmLab_HenTraKetQua` — Hẹn Trả Kết Quả Xét Nghiệm

- **Tiêu đề gốc trong mã:** Hẹn Trả Kết Quả Xét Nghiệm
- **File nguồn:** `e.Medical/winHIS.Entry/frmLab_HenTraKetQua.cs` (loại `RibbonForm`)
- **Kích thước form:** 835×611
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mả XN | `ServiceCode` |
| col_ServiceName |  Xét nghiệm | `ServiceName` |
| col_Chon | Hẹn | `Chon` |
| col_ReceiptID | ID Chỉ định | `ReceiptID` |
| col_Status | Tình Trạng | `Status` |
| col_SampleTransfer | Mẫu gửi | `SampleTransfer` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbPatientInfo | LabelControl | Thông Tin Bệnh Nhân |  | 3,30 | 117×13 |
| labelControl1 | LabelControl | Nội dung hẹn |  | 8,30 | 74×14 |
| labelControl4 | LabelControl | Mẫu gửi : |  | 480,17 | 51×14 |
| labelControl3 | LabelControl | Tình trạng T.Hiện : |  | 235,17 | 105×14 |
| butRefesh | SimpleButton | Lấy Dữ Liệu |  | 683,13 | 98×23 |
| butPrintPrescription | SimpleButton | In Phiếu Hẹn |  | 305,4 | 106×23 |
| butExit | SimpleButton | Thoát |  | 488,4 | 75×23 |
| butSave | SimpleButton | Lưu |  | 241,4 | 63×23 |
| labelControl16 | LabelControl | Ngày lấy mẫu : |  | 8,7 | 80×14 |
| labelControl17 | LabelControl | Ngày trả kết quả : |  | 240,7 | 100×14 |
| labelControl5 | LabelControl | ID Mẫu : |  | 485,8 | 46×14 |
| labelControl2 | LabelControl | Các xét nghiệm |  | 8,106 | 85×14 |
| butDelete | SimpleButton | Hủy Hẹn |  | 412,4 | 75×23 |
| groupBox1 | GroupBox | Lọc Dữ Liệu |  | 0,49 | 835×40 |
| labelControl6 | LabelControl | Xét nghiệm : |  | 15,17 | 71×14 |
| groupBox2 | GroupBox | Thông Tin Hẹn Trả Kết Quả |  | 0,95 | 835×482 |