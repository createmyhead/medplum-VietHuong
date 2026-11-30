# `frmKB_PhieuLuongGia_PHCN` — PHCN - PHIẾU LƯỢNG GIÁ

- **Tiêu đề gốc trong mã:** PHCN - PHIẾU LƯỢNG GIÁ
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhieuLuongGia_PHCN.cs` (loại `XtraForm`)
- **Kích thước form:** 1182×776
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecord_PhieuLuongGia_Del`, `p_MedicalRecord_PhieuLuongGia_IU`, `p_MedicalRecord_PhieuLuongGia_View_By_MedicalRecordCode`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 751,15 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 751,15 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 751,15 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 1084,42 | 10×14 |
| grpThongTinKham | GroupControl | THÔNG TIN CHI TIẾT |  | 0,103 | 1182×673 |
| butNew | SimpleButton | Mới |  | 350,10 | 86×30 |
| butPrint | SimpleButton | In |  | 611,10 | 86×30 |
| butEdit | SimpleButton | Sửa |  | 524,10 | 86×30 |
| butSave | SimpleButton | Lưu |  | 437,10 | 86×30 |
| butCancel | SimpleButton | Hủy Phiếu |  | 698,10 | 86×30 |
| labelControl7 | LabelControl | (tình trạng hôn nhân, trình độ học vấn, tình trạng việc làm, thể lực, tâm lý, sở thích, lối sống, thói quen, kỹ năng xử lý tình huống, tính cách,...) |  | 127,530 | 795×14 |
| labelControl5 | LabelControl | (chuẩn bị bữa ăn, công việc nội trợ, dọn dẹp nơi sinh hoạt/nhà cửa, đi chợ, mua sắm, tham gia hoạt động xã hội...) |  | 354,355 | 636×14 |
| labelControl4 | LabelControl | (rối loạn muốt, tiết niệu, sinh dục, các giác quan) |  | 165,272 | 271×14 |
| labelControl3 | LabelControl | (định hướng; tập trung chú ý; trí nhớ; thờ ơ lãng quên; chức năng điều hành; giao tiếp, ngôn ngữ) |  | 172,193 | 548×14 |
| labelControl2 | LabelControl | (mức độ độc lập trong hoạt động, ăn uống; tắm rửa; vệ sinh cá nhân; mặc quần áo; sử dụng nhà vệ sinh; kiểm soát đại tiện - tiểu tiện. ) |  | 243,113 | 754×14 |
| label8 | Label | 1.1 Vận động và di chuyển |  | 10,31 | 171×14 |
| label7 | Label | 4. Yếu tố cá nhân |  | 9,530 | 115×14 |
| label6 | Label | 3. Yếu tố môi trường |  | 11,432 | 137×14 |
| label5 | Label | 2. Sự tham gia các hoạt động trong gia đình và xã hội |  | 12,355 | 341×14 |
| label4 | Label | 1.4 Các chức năng khác |  | 10,272 | 152×14 |
| label3 | Label | 1.3 Nhận thức, giao tiếp  |  | 10,193 | 161×14 |
| label2 | Label | 1.2 Chức năng sinh hoạt hàng ngày  |  | 10,113 | 232×14 |
| labelControl1 | LabelControl | (thay đổi vị trí, tư thế, di chuyển độc lập hay cần dụng cụ trợ giúp, người trợ giúp đi lại )\r\n |  | 183,31 | 488×14 |
| label1 | Label | 1. Hoạt động chức năng |  | 10,9 | 157×14 |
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