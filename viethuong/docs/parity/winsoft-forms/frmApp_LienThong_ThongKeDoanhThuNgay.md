# `frmApp_LienThong_ThongKeDoanhThuNgay` — App \| Liên thông thống kê doanh thu tổng hợp

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmApp_LienThong_ThongKeDoanhThuNgay.cs` (loại `RibbonForm`)
- **Kích thước form:** 801×469
- **Mở từ menu:** Báo cáo › PageGroup_BCao07 › Báo cáo AppMobile › Liên thông báo cáo doanh thu ngày lên AppMobile
- **Phân hệ kế hoạch:** App quản lý, tiện ích khác · Luồng A · Mục 5.18 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_result_AmountKCB | TT. KB | `AmountKCB` |
| col_result_PostingDate | Ngày | `PostingDate` |
| col_result_AmountCDHA | TT. CĐHA | `AmountCDHA` |
| col_result_AmountXN | TT. XN | `AmountXN` |
| col_result_AmountThuoc | TT. Thuốc | `AmountThuoc` |
| col_result_AmountTotal | Tổng | `AmountTotal` |
| col_result_AmountPTTT | TT. PTTT | `AmountPTTT` |
| col_result_Tong_Luot_Kham_Moi | Lượt khám mới | `Tong_Luot_Kham_Moi` |
| col_result_Tong_Luot_Tai_Kham | Lượt tái khám | `Tong_Luot_Tai_Kham` |
| col_result_AmountKHAC | TT. Khác | `AmountKHAC` |
| col_result_Amount_BHYT_TT | BHYT TT | `Amount_BHYT_TT` |
| col_result_Amount_ThucThu | Thực thu | `Amount_ThucThu` |
| col_result_AmountSalesOff | Miễn giảm | `AmountSalesOff` |
| col_result_KCB | Tổng lượt khám | `KCB` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butSend_BCToApp | SimpleButton | Gửi doanh thu lên APP |  | 392,4 | 163×27 |
| butOK | SimpleButton | Lấy số liệu |  | 297,4 | 94×27 |
| labelControl4 | LabelControl | đến |  | 168,10 | 21×14 |
| labelControl2 | LabelControl | Từ ngày: |  | 5,10 | 50×14 |