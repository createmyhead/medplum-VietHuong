# `frmHis_BC_Popupdate_QTBHYT` — Mẫu 19 - VTYT

- **Tiêu đề gốc trong mã:** Chọn phòng khám.
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmHis_BC_Popupdate_QTBHYT.cs` (loại `RibbonForm`)
- **Kích thước form:** 440×357
- **Mở từ menu:** Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 19 - VTYT; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 20 - Thuốc; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 21 - DVKT; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 79a - KCB; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 79a - Tổng Hợp; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 79a TH - TT 102/2018/BTC; Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Mẫu 80a
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_BM19`, `pro_BM20_3360`, `pro_BM21_3360`, `pro_BM21_CV_285_2019`, `pro_BM_79a`, `pro_BM_79aTH_QT_BHYT_TT102_2018`, `pro_BM_79a_QT_BHYT`, `pro_BM_79a_QT_BHYT_TH`, `pro_BM_79a_QT_xml`, `pro_BM_79a_xml`, `pro_BM_80a`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grReport | GroupControl | Chọn ngày xem báo cáo |  | 0,0 | 440×357 |
| Properties |  | Mẫu 79a CT full |  |  |  |
| Properties |  | Không nhóm theo mã KCB BĐ |  |  |  |
| Properties |  | Mẫu 79a CT - TT 102/2018/BTC |  |  |  |
| Properties |  | Mẫu BC theo 3360 |  |  |  |
| Properties |  | Cấu trúc file nộp BC Tháng |  |  |  |
| labelControl4 | LabelControl | Năm QT: |  | 199,155 | 49×14 |
| labelControl3 | LabelControl | chữ số thập phân |  | 194,179 | 97×14 |
| labelControl1 | LabelControl | Làm tròn: |  | 47,180 | 53×14 |
| labelControl2 | LabelControl | Tháng QT: |  | 40,155 | 60×14 |
| rdForMonth_QT | RadioButton | Theo tháng quyết toán |  | 108,128 | 155×18 |
| rdForDay | RadioButton | Theo ngày ra viện |  | 108,26 | 124×18 |
| butClosed | SimpleButton | Thoát |  | 233,318 | 82×27 |
| butAgree | SimpleButton | Xem |  | 152,318 | 80×27 |