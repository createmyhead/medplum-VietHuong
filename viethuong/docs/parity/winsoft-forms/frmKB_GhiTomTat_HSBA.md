# `frmKB_GhiTomTat_HSBA` — KB - TÓM TẮT HSBA

- **Tiêu đề gốc trong mã:** KB - TÓM TẮT HSBA
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_GhiTomTat_HSBA.cs` (loại `XtraForm`)
- **Kích thước form:** 1182×776
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecord_TomTat_HSBA_Del`, `p_MedicalRecord_TomTat_HSBA_IU`, `p_MedicalRecord_TomTat_HSBA_View_By_MedicalRecordCode`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 751,15 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 751,15 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 751,15 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 1084,42 | 10×14 |
| grpThongTinKham | GroupControl | THÔNG TIN CHI TIẾT |  | 0,90 | 1182×686 |
| label10 | Label | - Hướng điều trị và các chế độ tiếp theo: |  | 10,601 | 257×14 |
| labelControl3 | LabelControl | , ghi rõ ph. pháp: |  | 848,550 | 96×14 |
| labelControl26 | LabelControl | , ghi rõ: |  | 197,550 | 43×14 |
| Properties |  | Có |  |  |  |
| Properties |  | Có |  |  |  |
| Properties |  | Không |  |  |  |
| Properties |  | Không |  |  |  |
| labelControl4 | LabelControl | Ph.Thuật, TT: |  | 668,550 | 79×14 |
| labelControl2 | LabelControl | Nội khoa: |  | 28,550 | 51×14 |
| butNew | SimpleButton | Mới |  | 350,10 | 86×30 |
| butPrint | SimpleButton | In |  | 611,10 | 86×30 |
| butEdit | SimpleButton | Sửa |  | 524,10 | 86×30 |
| butSave | SimpleButton | Lưu |  | 437,10 | 86×30 |
| butCancel | SimpleButton | Hủy Phiếu |  | 698,10 | 86×30 |
| labelControl6 | LabelControl | (có giá trị chẩn đoán trong quá trình điều trị): |  | 311,404 | 251×14 |
| labelControl1 | LabelControl | (Đặc điểm khởi phát, các triệu chứng lâm sàng, diễn biến bệnh, ...): |  | 322,208 | 374×14 |
| label8 | Label | - Chẩn đoán vào viện: |  | 10,2 | 141×14 |
| label9 | Label | - Tình trạng ra viện: |  | 10,575 | 129×14 |
| label1 | Label | - Phương pháp điều trị (tương ứng với chẩn đoán): |  | 10,526 | 324×14 |
| label7 | Label | - Tóm tắt kết quả xét nghiệm, cận lâm sàng có giá trị chẩn đoán: |  | 10,427 | 406×14 |
| label6 | Label | - Những dấu hiệu lâm sàng chính được ghi nhận |  | 10,355 | 302×14 |
| label5 | Label | - Tiền sử bệnh: |  | 10,288 | 99×14 |
| label4 | Label | - Tóm tắt quá trình bệnh lý và diễn biến lâm sàng |  | 10,208 | 311×14 |
| label3 | Label | - Lý do vào viện: |  | 10,140 | 109×14 |
| label2 | Label | - Chẩn đoán ra viện: |  | 10,71 | 131×14 |
| labelControl20 | LabelControl | KCB BĐ: |  | 504,67 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 120,67 | 37×14 |
| labelControl19 | LabelControl | - |  | 309,67 | 4×13 |
| lbDiachi | LabelControl | Đ/c: |  | 136,43 | 21×13 |
| lbTileBHYT | LabelControl | -- |  | 1084,42 | 10×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 921,19 | 54×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 700,19 | 48×14 |
| labelControl16 | LabelControl | - |  | 802,19 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 583,19 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 114,19 | 42×14 |