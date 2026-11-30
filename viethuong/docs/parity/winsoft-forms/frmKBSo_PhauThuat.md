# `frmKBSo_PhauThuat` — BC \| Sổ TT-PT (MS: 12/BV-01)

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSo_PhauThuat.cs` (loại `XtraForm`)
- **Kích thước form:** 1393×793
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ thủ thuật (MS:12/BV-01)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Result_MaBN | Mã số | `PatientCode` |
| col_Result_PostingDate | Ngày | `PostingDate` |
| col_Result_HoTen | Họ và tên | `HoTen` |
| col_Result_GenderFeMale | Nữ | `GenderFeMale` |
| col_Result_GenderMale | Nam | `GenderMale` |
| col_Result_DiaChi | Địa chỉ | `DiaChi` |
| col_Result_NgheNghiep | Nghề nghiệp | `NgheNghiep` |
| col_Result_SoThe_BHYT | Số thẻ BHYT | `SoThe_BHYT` |
| col_Result_PhongChiDinh | P.Chỉ định | `PhongChiDinh` |
| col_Result_ChanDoanTruoc_TT | Chuẩn đoán trước TT | `ChanDoanTruoc_TT` |
| col_Result_ChanDoanSau_TT | Chẩn đoán sau TT | `ChanDoanSau_TT` |
| col_Result_PhuongPhap_TT | PP thủ thuật | `PhuongPhap_TT` |
| col_Result_PhuongPhap_VoCam | Phương pháp vô cảm | `PhuongPhap_VoCam` |
| col_Result_NgayGioRa_TT | Ngày giờ TT | `NgayGioRa_TT` |
| col_Result_Loai_TT | Loại thủ thuật | `Loai_TT` |
| col_Result_BS_TT | Bác sĩ thủ thuật | `BS_TT` |
| col_Result_BS_GayMeTe | Bác sĩ gây Tê/Mê | `BS_GayMeTe` |
| col_Result_GhiChu | Ghi chú | `Note` |
| colObj_ObjectCode | ObjectCode | `ObjectCode` |
| colObj_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkDaThucHien | CheckBox | Đã thực hiện |  | 348,44 | 112×22 |
| labelControl2 | LabelControl | Loại: |  | 772,15 | 30×18 |
| labelControl1 | LabelControl | Đối tượng: |  | 10,47 | 68×18 |
| butPrintGrid | SimpleButton | In Grid |  | 644,42 | 79×27 |
| butPrint | SimpleButton | In BC |  | 564,42 | 78×27 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 465,42 | 98×27 |