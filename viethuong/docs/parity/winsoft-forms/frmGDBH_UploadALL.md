# `frmGDBH_UploadALL` — Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_UploadALL.cs` (loại `RibbonForm`)
- **Kích thước form:** 1043×487
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmBHYT_UploadHSGDBHYT`](frmBHYT_UploadHSGDBHYT.md), [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `pro_Bang1_4210`, `pro_Bang1_9324`, `pro_Bang2_4210`, `pro_Bang2_9324`, `pro_Bang3_4210`, `pro_Bang3_9324`, `pro_Bang4_4210`, `pro_Bang5_4210`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTongHS | LabelControl | Tổng hồ sơ:  |  | 45,400 | 82×14 |
| lbTongHS | LabelControl | Tổng hồ sơ: 0 |  | 45,400 | 82×14 |
| groupControl2 | GroupControl | Thông Tin Kết Xuất File XML |  | 0,0 | 1043×487 |
| lbTongHS | LabelControl | Tổng hồ sơ : 0 |  | 45,400 | 82×14 |
| tabpage_XML1 | XtraTabPage | XML1 - Tổng HS Bệnh Nhân |  |  | 731×402 |
| tabpage_XML2 | XtraTabPage | XML2 - Chi Tiết Thuốc |  |  | 731×402 |
| tabpage_XML3 | XtraTabPage | XML3 - Chi Tiết DVKT |  |  | 731×402 |
| tabpage_XML4 | XtraTabPage | XML4 - Hồ Sơ Cận Lâm Sàng |  |  | 731×402 |
| tabpage_XML5 | XtraTabPage | XML5 - Chi Tiết Diễn Biến |  |  | 731×402 |
| lbPath | LabelControl | Đường dẫn: |  | 10,9 | 65×14 |
| btnClearPath | SimpleButton | ... |  | 611,4 | 26×24 |
| butPathSave | SimpleButton | ... |  | 585,4 | 26×24 |
| butExport | SimpleButton | Xuất Excel |  | 638,4 | 94×24 |
| Properties |  | Theo tháng quyết toán |  |  |  |
| labelControl4 | LabelControl | Năm QT: |  | 157,119 | 42×13 |
| labelControl2 | LabelControl | Tháng QT: |  | 2,119 | 51×13 |
| rdGiamDinh | RadioButton | Đã GĐ |  | 219,190 | 59×18 |
| rdDaDuyet | RadioButton | Đã duyệt |  | 137,190 | 75×18 |
| rdChuaDuyet | RadioButton | Chưa duyệt |  | 47,190 | 89×18 |
| btnSendGD | SimpleButton | Gửi Hồ Sơ Giám Định |  | 0,430 | 302×32 |
| butExToXML | SimpleButton | Xuất XML |  | 165,213 | 94×29 |
| labelControl1 | LabelControl | Mã LK: |  | 21,146 | 32×13 |
| btnCheckFileXML | SimpleButton | Kiểm tra XML |  | 57,213 | 108×29 |
| Properties |  | Xuất File XML4, XMl5 |  |  |  |