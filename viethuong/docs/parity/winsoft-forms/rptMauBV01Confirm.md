# `rptMauBV01Confirm` — (không tiêu đề)

- **Tiêu đề gốc trong mã:** —
- **File nguồn:** `e.Medical/winHIS.Reports/rptMauBV01Confirm.cs` (loại `XtraReport`)
- **Kích thước form:** —
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbGroupTotalSTT | XRTableCell | Cộng  |  |  |  |
| xrLabel8 | XRLabel | I. Hành chính: |  |  |  |
| xrLabel22 | XRLabel | II. Chi phí khám, chữa bệnh: |  |  |  |
| xrLabel90 | XRLabel | Người bệnh\r\n(Đồng) |  |  |  |
| xrLabel91 | XRLabel | Khác\r\n(Đồng) |  |  |  |
| xrLabel93 | XRLabel | Nguồn thanh toán (đồng) |  |  |  |
| xrLabel94 | XRLabel | Thành tiền\r\n(đồng) |  |  |  |
| xrLabel95 | XRLabel | Đơn giá\r\n(đồng) |  |  |  |
| xrLabel96 | XRLabel | Số lượng |  |  |  |
| xrLabel23 | XRLabel | Đơn vị \r\ntính |  |  |  |
| xrLabel24 | XRLabel | Nội dung |  |  |  |
| xrLabel61 | XRLabel | Số tiền ghi bằng chữ: |  |  |  |
| xrLabel64 | XRLabel | Ngày ... tháng ... năm ... |  |  |  |
| xrLabel65 | XRLabel | (Ký, ghi rõ họ tên) |  |  |  |
| xrLabel66 | XRLabel | GIÁM ĐỊNH BHYT |  |  |  |
| xrLabel60 | XRLabel | XÁC NHẬN CỦA NGƯỜI BỆNH |  |  |  |
| xrLabel63 | XRLabel | (Ký, ghi rõ họ tên) |  |  |  |
| xrLabel58 | XRLabel | KẾ TOÁN VIỆN PHÍ |  |  |  |
| xrLabel59 | XRLabel | (Ký, ghi rõ họ tên) |  |  |  |
| xrLabel55 | XRLabel | (Ký, ghi rõ họ tên) |  |  |  |
| xrLabel34 | XRLabel | NGƯỜI LẬP BẢNG KÊ |  |  |  |
| xrLabel70 | XRLabel | xrLabel70 |  |  |  |
| xrLabel32 | XRLabel | - Nguồn khác: |  |  |  |
| xrLabel21 | XRLabel | - Số tiền người bệnh trả: |  |  |  |
| xrLabel20 | XRLabel | - Số tiền Quỹ BHYT thanh toán: |  |  |  |
| xrLabel16 | XRLabel | - Tổng chi phí đợt điều trị: |  |  |  |
| xrTableCell9 | XRTableCell | Tổng chi phí các khoản (Cộng I + II + III + ...) : |  |  |  |
| lbGroupTotalSTT | XRTableCell | Tổng Cộng  |  |  |  |
| xrLabel51 | XRLabel | Quỹ BHYT\r\n(Đồng) |  |  |  |
| xrLabel54 | XRLabel | (12) Mã (ICD-10) |  |  |  |
| xrLabel47 | XRLabel | ngày |  |  |  |
| xrLabel27 | XRLabel | giờ |  |  |  |
| xrLabel3 | XRLabel | giờ |  |  |  |
| xrLabel99 | XRLabel | Không có thẻ BHYT |  |  |  |
| cbNu | XRCheckBox | Nữ |  |  |  |
| cbNam | XRCheckBox | Nam |  |  |  |
| xrLabel7 | XRLabel | BẢNG KÊ CHI PHÍ KHÁM BỆNH, CHỮA BỆNH NGOẠI TRÚ |  |  |  |
| xrLabel6 | XRLabel | 01/ BV |  |  |  |
| xrLabel5 | XRLabel | Mã số người bệnh :  |  |  |  |
| xrLabel113 | XRLabel | Số khám bệnh :  |  |  |  |
| xrLabel4 | XRLabel | Mẫu số :  |  |  |  |
| xrLabel1 | XRLabel | KHOA KHÁM BỆNH |  |  |  |
| xrLabel12 | XRLabel | Địa chỉ: |  |  |  |
| xrLabel57 | XRLabel | Cấp cứu |  |  |  |
| xrLabel56 | XRLabel | (8) |  |  |  |
| xrLabel52 | XRLabel | (7) |  |  |  |
| xrLabel53 | XRLabel | Kết thúc đợt điều trị : |  |  |  |
| xrLabel62 | XRLabel | Đúng tuyến: |  |  |  |
| xrLabel108 | XRLabel | ngày |  |  |  |
| xrLabel73 | XRLabel | Nơi chuyển đến |  |  |  |
| xrLabel82 | XRLabel | (11) |  |  |  |
| xrLabel80 | XRLabel | (9) Trái tuyến |  |  |  |
| xrLabel13 | XRLabel | Có thẻ BHYT |  |  |  |
| xrLabel17 | XRLabel | Đến khám: |  |  |  |
| xrLabel19 | XRLabel | Tổng số ngày điều trị: |  |  |  |
| xrLabel75 | XRLabel | (1) |  |  |  |
| xrLabel76 | XRLabel | (2) |  |  |  |
| xrLabel77 | XRLabel | (3) |  |  |  |
| xrLabel78 | XRLabel | (6) |  |  |  |
| xrLabel14 | XRLabel | Chẩn đoán: |  |  |  |
| xrLabel79 | XRLabel | (10) |  |  |  |
| xrLabel11 | XRLabel | Giới tính: |  |  |  |
| xrLabel9 | XRLabel | Họ và tên người bệnh: |  |  |  |
| xrLabel44 | XRLabel | Mã số của cơ sở đăng ký KCB ban đầu: |  |  |  |
| xrLabel43 | XRLabel | (5) |  |  |  |
| xrLabel41 | XRLabel | Cơ sở đăng ký KCB BHYT ban đầu: |  |  |  |
| xrLabel40 | XRLabel | (4) |  |  |  |
| xrLabel10 | XRLabel | Năm sinh: |  |  |  |
| xrLabel37 | XRLabel | đến: |  |  |  |
| xrLabel2 | XRLabel | Mã thẻ BHYT: |  |  |  |
| xrLabel36 | XRLabel | Giá trị từ: |  |  |  |
| lbNames | XRLabel | PHÒNG KHÁM ĐA KHOA VIỆT AN |  |  |  |
| xrLabel35 | XRLabel | ........................... |  |  |  |
| lbSoYTe | XRLabel | SỞ Y TẾ |  |  |  |