# `rptTongKetADR` — (không tiêu đề)

- **Tiêu đề gốc trong mã:** —
- **File nguồn:** `e.Medical/winHIS.Reports.ADR/rptTongKetADR.cs` (loại `XtraReport`)
- **Kích thước form:** —
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Báo cáo (theo phân hệ nguồn) · Luồng A · Mục 7 · GĐ R
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtNhanXetTungThang | XRLabel | Số lượng báo cáo ARD ghi nhận ít nhất vào tháng  |  |  |  |
| txtNhanXetTuoi | XRLabel | Nhận thấy, ADR thường được ghi nhận nhiều nhất ở nhóm đối tượng  |  |  |  |
| txtNhanXetGioiTinh | XRLabel | Nhận thấy, ADR thường được ghi nhận nhiều nhất ở giới  |  |  |  |
| xrLabel9 | XRLabel | đã báo cáo |  |  |  |
| xrLabel10 | XRLabel | về trung tâm DI&ADR Quốc gia, trong đó: |  |  |  |
| lblCount | XRLabel | 98 |  |  |  |
| xrLabel7 | XRLabel | , Tiểu ban giám sát ADR của bệnh viện  |  |  |  |
| xrLabel6 | XRLabel | Từ ngày |  |  |  |
| lblFrom | XRLabel | 01/01/2016 |  |  |  |
| xrLabel8 | XRLabel | đến ngày |  |  |  |
| lblTo | XRLabel | 01/01/2016 |  |  |  |
| xrLabel1 | XRLabel | HỘI ĐỒNG THUỐC VÀ ĐIỀU TRỊ |  |  |  |
| xrLabel2 | XRLabel | TIỂU BAN GIÁM SÁT ADR |  |  |  |
| xrLabel3 | XRLabel | .............., ngày ... tháng ... năm .... |  |  |  |
| xrLabel4 | XRLabel | TỔNG KẾT BÁO CÁO PHẢN ỨNG CÓ HẠI CỦA THUỐC (ADR) |  |  |  |
| xrTableCell4 | XRTableCell | STT |  |  |  |
| xrTableCell5 | XRTableCell | Tháng |  |  |  |
| xrTableCell1 | XRTableCell | Số lượng báo cáo |  |  |  |
| xrTableCell6 | XRTableCell | Tỷ lệ (%) |  |  |  |
| xrLabel11 | XRLabel | 1. Số lượng báo cáo ADR theo từng tháng |  |  |  |
| xrLabel13 | XRLabel | Hình 1: Số lượng báo cáo ADR theo từng tháng |  |  |  |
| xrLabel12 | XRLabel | Số lượng ADR |  |  |  |
| xrLabel35 | XRLabel | Tổng |  |  |  |
| xrLabel24 | XRLabel | Bảng 1: Bảng tổng hợp số lượng báo cáo ADR theo từng tháng |  |  |  |
| xrTableCell13 | XRTableCell | STT |  |  |  |
| xrTableCell14 | XRTableCell | Tuổi  |  |  |  |
| xrTableCell15 | XRTableCell | Số lượng |  |  |  |
| xrTableCell16 | XRTableCell | Tỷ lệ (%) |  |  |  |
| xrLabel16 | XRLabel | 2.1 Tuổi : |  |  |  |
| xrLabel15 | XRLabel | 2. Thông tin về bệnh nhân trong các báo cáo ADR |  |  |  |
| txtNhanXetTuoi | XRLabel | Nhận thấy, ADR thường được ghi nhận nhiều nhất ở nhóm đối tượng >60 tuổi chiếm 43%. |  |  |  |
| xrLabel17 | XRLabel | Bảng 2: Thông tin về tuổi bệnh nhân trong các báo cáo ADR |  |  |  |
| xrTableCell25 | XRTableCell | STT |  |  |  |
| xrTableCell26 | XRTableCell | Giới tính |  |  |  |
| xrTableCell27 | XRTableCell | Số lượng |  |  |  |
| xrTableCell28 | XRTableCell | Tỷ lệ (%) |  |  |  |
| xrLabel19 | XRLabel | 2.2 Giới tính : |  |  |  |
| xrLabel20 | XRLabel | Bảng 3: Thông tin về giới tính của bệnh nhân trong các báo cáo ADR |  |  |  |
| txtNhanXetGioiTinh | XRLabel | Nhận thấy, ADR thường được ghi nhân nhiều ở giới Nữ chiếm 75%. |  |  |  |
| xrTableCell21 | XRTableCell | STT |  |  |  |
| xrTableCell22 | XRTableCell | Đường dùng |  |  |  |
| xrTableCell23 | XRTableCell | Số lượng |  |  |  |
| xrTableCell24 | XRTableCell | Tỷ lệ (%) |  |  |  |
| xrLabel23 | XRLabel | 3.1. Phân loại báo cáo ADR theo đường dùng thuốc: |  |  |  |
| xrLabel22 | XRLabel | 3. Thông tin về thuốc nghi ngờ gây ADR: |  |  |  |
| xrLabel25 | XRLabel | Bảng 4: Bảng phân loại báo cáo ADR theo đường dùng thuốc |  |  |  |
| txtDuongDung | XRLabel | Nhận thấy, phản ứng có hại xảy ra nhiều nhất khi dùng thuốc bằng Uống chiếm 71%. |  |  |  |
| xrTableCell37 | XRTableCell | STT |  |  |  |
| xrTableCell38 | XRTableCell | Mã phân loại ATC |  |  |  |
| xrTableCell39 | XRTableCell | Nhóm thuốc |  |  |  |
| xrTableCell40 | XRTableCell | Số lượng |  |  |  |
| xrTableCell41 | XRTableCell | Tỷ lệ (%) |  |  |  |
| xrLabel27 | XRLabel | 3.2.Phân loại các nhóm thuốc nghi ngờ ngây ADR theo ATC |  |  |  |
| xrLabel28 | XRLabel | Bảng 5: Bảng phân loại các nhóm nghi ngờ gây ADR theo ATC |  |  |  |
| txtNhanXetATC | XRLabel | Nhận thấy, nhóm thuốc  được ghi nhận nhiều nhất, chiếm tỷ lệ 71%,(12) trường hợp. |  |  |  |
| xrLabel30 | XRLabel | 3.3 Thuốc nghi ngờ gây ADR ghi nhận nhiều nhất: |  |  |  |
| xrTableCell47 | XRTableCell | STT |  |  |  |
| xrTableCell48 | XRTableCell | Tên thuốc |  |  |  |
| xrTableCell49 | XRTableCell | Số lượng |  |  |  |
| xrTableCell50 | XRTableCell | Tỷ lệ (%) |  |  |  |
| xrLabel31 | XRLabel | Bảng 6: Bảng thuốc nghi ngờ gây ADR ghi nhận nhiều nhất |  |  |  |
| xrLabel32 | XRLabel | KẾT LUẬN  |  |  |  |