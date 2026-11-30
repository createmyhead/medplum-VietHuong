# `frmVLTL_PTTT` — Phẫu Thuật - Thủ Thuật

- **Tiêu đề gốc trong mã:** Phẫu Thuật - Thủ Thuật
- **File nguồn:** `e.Medical/winHIS.Entry/frmVLTL_PTTT.cs` (loại `XtraForm`)
- **Kích thước form:** 1009×622
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colHis_RowID | Mã dịch vụ | `RowID` |
| colHis_WorkDate | Ngày  | `WorkDate` |
| colHis_DiagnosisCustomOn | Chẩn đoán | `DiagnosisCustomOn` |
| col_Taibien_RowID | RowID | `RowID` |
| col_Taibien_Names | Tai biến | `Names` |
| col_TinhHinh_RowID | RowID | `RowID` |
| col_TinhHinh_Names | Tình hình | `Names` |
| colLoaiPTTT_MaPT_TT | Mã loại PT | `MaPT_TT` |
| colLoaiPTTT_Ten | Loại PT-TT | `Ten` |
| col_PPVoCam_RowID | RowID | `RowID` |
| col_PPVoCam_Names | Phương pháp | `Names` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbBMI | LabelControl | (  |  | 104,30 | 24×13 |
| lbBMI | LabelControl | (  |  | 104,30 | 24×13 |
| lbBMI | LabelControl | (  |  | 104,30 | 24×13 |
| lbBMI | LabelControl | (  |  | 104,30 | 24×13 |
| lbBMI | LabelControl | (  |  | 104,30 | 24×13 |
| lbBMI | LabelControl | (  |  | 104,30 | 24×13 |
| butClose | SimpleButton | Kết Thúc |  | 712,4 | 82×23 |
| butNew | SimpleButton | Mới |  | 172,4 | 75×23 |
| butCancel | SimpleButton | Hủy |  | 448,4 | 61×23 |
| butPrint_XacNhan | SimpleButton | Phiếu xác nhận |  | 600,4 | 111×23 |
| butPrint | SimpleButton | In T.Trình |  | 510,4 | 89×23 |
| butEdit | SimpleButton | Sửa |  | 386,4 | 61×23 |
| butUndo | SimpleButton | Bỏ qua |  | 310,4 | 75×23 |
| butSave | SimpleButton | Lưu |  | 248,4 | 61×23 |
| groupHistory | GroupControl | Lịch sử thực hiện |  | 731,0 | 278×592 |
| groupControl3 | GroupControl | Thông tin lâm sàng - Phẩu thủ thuật (PTT) |  | 0,0 | 479×208 |
| labelControl20 | LabelControl | : |  | 112,141 | 4×13 |
| labelControl21 | LabelControl | : |  | 112,98 | 4×13 |
| labelControl37 | LabelControl | : |  | 112,164 | 4×13 |
| labelControl38 | LabelControl | : |  | 112,77 | 4×13 |
| labelControl39 | LabelControl | : |  | 112,54 | 4×13 |
| labelControl40 | LabelControl | : |  | 112,30 | 4×13 |
| labelControl19 | LabelControl | Tai biến : |  | 299,142 | 44×13 |
| labelControl6 | LabelControl | Loại PTTT : |  | 52,120 | 64×14 |
| labelControl17 | LabelControl | Tình hình |  | 65,142 | 43×13 |
| labelControl16 | LabelControl | P.Pháp vô cảm |  | 27,98 | 81×14 |
| labelControl13 | LabelControl | Ghi chú |  | 73,165 | 35×13 |
| labelControl11 | LabelControl | CĐ sau PTT |  | 52,76 | 56×13 |
| labelControl1 | LabelControl | CĐ trước PTT |  | 32,54 | 76×14 |
| labelControl2 | LabelControl | Phẩu thủ thuật lúc |  | 5,30 | 103×14 |
| labelControl3 | LabelControl | Giờ : |  | 186,30 | 22×13 |
| labelControl5 | LabelControl | Giờ : |  | 367,30 | 22×13 |
| labelControl4 | LabelControl | Đến : |  | 268,30 | 27×13 |
| pageTuongTrinh | XtraTabPage | Tường trình PTT |  |  | 725×349 |
| groupControl2 | GroupControl | Sinh hiệu |  | 481,0 | 250×208 |
| labelControl42 | LabelControl | : |  | 86,30 | 4×13 |
| labelControl43 | LabelControl | : |  | 86,55 | 4×13 |
| labelControl44 | LabelControl | : |  | 86,124 | 4×13 |
| labelControl45 | LabelControl | : |  | 86,79 | 4×13 |
| labelControl46 | LabelControl | : |  | 86,147 | 4×13 |
| labelControl47 | LabelControl | : |  | 86,170 | 4×13 |
| labelControl41 | LabelControl | Chỉ số BMI |  | 27,30 | 56×14 |
| lbBMI | LabelControl | (0.0) |  | 104,30 | 24×13 |
| labelControl10 | LabelControl | Nhịp tim (l/p) |  | 10,55 | 73×14 |
| labelControl9 | LabelControl | Nhiệt độ (°C) |  | 9,124 | 74×14 |
| labelControl8 | LabelControl | HA (mmHg) |  | 29,79 | 54×13 |
| labelControl18 | LabelControl | Chiều cao (Cm) |  |  | 84×14 |
| labelControl7 | LabelControl | Cân nặng (Kg) |  | 4,170 | 79×14 |