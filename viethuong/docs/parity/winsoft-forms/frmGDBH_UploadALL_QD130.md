# `frmGDBH_UploadALL_QD130` — BH \| Kết xuất dữ liệu gửi GĐ_BHXH

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmGDBH_UploadALL_QD130.cs` (loại `RibbonForm`)
- **Kích thước form:** 1317×602
- **Mở từ menu:** BHYT › BHYT › Giám Định BHYT › Gửi hồ sơ GĐ BHXH
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmBHYT_UploadHSGDBHYT_130`](frmBHYT_UploadHSGDBHYT_130.md), [`frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID`](frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID.md)
- **Stored procedure (qua BLL/DAL):** `p_130_xml1`, `p_130_xml10`, `p_130_xml11`, `p_130_xml12`, `p_130_xml13`, `p_130_xml14`, `p_130_xml15`, `p_130_xml2`, `p_130_xml3`, `p_130_xml4`, `p_130_xml5`, `p_130_xml6`, `p_130_xml7`, `p_130_xml8`, `p_130_xml9`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTongHS | LabelControl | Tổng HS:  |  | 45,515 | 82×14 |
| lbTongHS | LabelControl | Tổng HS: 0 |  | 45,515 | 82×14 |
| groupControl2 | GroupControl | Thông Tin Kết Xuất File XML QĐ_3176 |  | 0,0 | 1317×602 |
| lbTongHS | LabelControl | Tổng hồ sơ : 0 |  | 45,515 | 82×14 |
| tabpage_XML1 | XtraTabPage | XML1 - Tổng HS Bệnh Nhân |  |  | 1005×517 |
| tabpage_XML2 | XtraTabPage | XML2 - Chi Tiết Thuốc |  |  | 1005×517 |
| tabpage_XML3 | XtraTabPage | XML3 - Chi Tiết DVKT |  |  | 1005×517 |
| tabpage_XML4 | XtraTabPage | XML4 - Hồ Sơ Cận Lâm Sàng |  |  | 1005×517 |
| tabpage_XML5 | XtraTabPage | XML5 - Chi Tiết Diễn Biến |  |  | 1005×517 |
| tabpage_XML11 | XtraTabPage | XML11 - Giấy nghỉ việc hưởng BHXH |  |  | 1005×517 |
| tabpage_XML13 | XtraTabPage | XML13 - Giấy chuyển tuyến BHYT |  |  | 1005×517 |
| tabpage_XML6 | XtraTabPage | XML6 - HIV/AIDS |  |  | 1005×517 |
| tabpage_XML7 | XtraTabPage | XML7 - Giấy ra viện |  |  | 1005×517 |
| tabpage_XML8 | XtraTabPage | XML8 - Tóm tắt hồ sơ bệnh án |  |  | 1005×517 |
| tabpage_XML9 | XtraTabPage | XML9 - Giấy chứng sinh |  |  | 1005×517 |
| tabpage_XML10 | XtraTabPage | XML10 - Giấy chứng nhận nghỉ dưỡng thai |  |  | 1005×517 |
| tabpage_XML12 | XtraTabPage | XML12 - Giám định y khoa |  |  | 1005×517 |
| tabpage_XML14 | XtraTabPage | XML14 - Giấy hẹn khám lại |  |  | 1005×517 |
| tabpage_XML15 | XtraTabPage | XML15 - Điều trị bệnh lao |  |  | 1005×517 |
| lbPath | LabelControl | Đường dẫn: |  | 10,9 | 65×14 |
| btnClearPath | SimpleButton | ... |  | 885,4 | 26×24 |
| butPathSave | SimpleButton | ... |  | 859,4 | 26×24 |
| butExport | SimpleButton | Xuất Excel |  | 912,4 | 94×24 |
| Properties |  | Theo tháng quyết toán |  |  |  |
| labelControl4 | LabelControl | Năm QT: |  | 128,108 | 42×13 |
| labelControl2 | LabelControl | Tháng QT: |  | 2,108 | 51×13 |
| rdGiamDinh | RadioButton | Đã GĐ |  | 236,213 | 59×18 |
| rdLuuBV_ChuaGD | RadioButton | Lưu BV, chưa gửi GĐ |  | 51,213 | 141×18 |
| rdChuaDuyet | RadioButton | Lưu BV01 |  | 51,237 | 79×18 |
| btnSendGD | SimpleButton | Gửi HS GĐ |  | 154,319 | 142×32 |
| btnXuatFile_HSSK_VNeID | SimpleButton | Xuất File HSSK |  | 21,319 | 132×32 |
| butExToXML | SimpleButton | Xuất XML |  | 154,284 | 142×32 |
| labelControl1 | LabelControl | Mã LK: |  | 21,135 | 32×13 |
| btnCheckFileXML | SimpleButton | Kiểm tra XML |  | 21,284 | 132×32 |