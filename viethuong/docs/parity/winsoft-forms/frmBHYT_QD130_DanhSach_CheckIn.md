# `frmBHYT_QD130_DanhSach_CheckIn` — BH \| Đồng bộ Bảng check-In

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Entry/frmBHYT_QD130_DanhSach_CheckIn.cs` (loại `RibbonForm`)
- **Kích thước form:** 1021×487
- **Mở từ menu:** BHYT › BHYT › Giám Định BHYT › Đồng bộ danh sách Check In
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `p_130_checkin`, `p_130_checkin_update_Receive`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_MA_LK | MA_LK | `MA_LK` |
| col_STT | STT | `STT` |
| col_MA_BN | MA_BN | `MA_BN` |
| col_HO_TEN | HO_TEN | `HO_TEN` |
| col_SO_CCCD | SO_CCCD | `SO_CCCD` |
| col_NGAY_SINH | NGAY_SINH | `NGAY_SINH` |
| col_GIOI_TINH | GIOI_TINH | `GIOI_TINH` |
| col_MA_THE_BHYT | MA_THE_BHYT | `MA_THE_BHYT` |
| col_MA_DKBD | MA_DKBD | `MA_DKBD` |
| col_GT_THE_TU | GT_THE_TU | `GT_THE_TU` |
| col_GT_THE_DEN | GT_THE_DEN | `GT_THE_DEN` |
| col_MA_DOITUONG_KCB | MA_DOITUONG_KCB | `MA_DOITUONG_KCB` |
| col_NGAY_VAO | NGAY_VAO | `NGAY_VAO` |
| col_NGAY_VAO_NOI_TRU | NGAY_VAO_NOI_TRU | `NGAY_VAO_NOI_TRU` |
| col_LY_DO_VNT | LY_DO_VNT | `LY_DO_VNT` |
| col_MA_LY_DO_VNT | MA_LY_DO_VNT | `MA_LY_DO_VNT` |
| col_MA_LOAI_KCB | MA_LOAI_KCB | `MA_LOAI_KCB` |
| col_MA_CSKCB | MA_CSKCB | `MA_CSKCB` |
| col_MA_DICH_VU | MA_DICH_VU | `MA_DICH_VU` |
| col_TEN_DICH_VU | TEN_DICH_VU | `TEN_DICH_VU` |
| col_MA_THUOC | MA_THUOC | `MA_THUOC` |
| col_TEN_THUOC | TEN_THUOC | `TEN_THUOC` |
| col_MA_VAT_TU | MA_VAT_TU | `MA_VAT_TU` |
| col_TEN_VAT_TU | TEN_VAT_TU | `TEN_VAT_TU` |
| col_NGAY_YL | NGAY_YL | `NGAY_YL` |
| col_DU_PHONG | DU_PHONG | `DU_PHONG` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butExToXML | SimpleButton | Xuất XML && Ký số |  | 744,5 | 129×24 |
| butExToXML | SimpleButton | Xuất XML |  | 744,5 | 129×24 |
| chk_kyso_hs | CheckBox | Ký số HS |  | 666,8 | 74×18 |
| butExToXML | SimpleButton | Xuất XML && Ký số |  | 744,5 | 129×24 |
| btnDongBo_CheckIn | SimpleButton | Sync Bảng Check-In |  | 874,5 | 142×24 |
| chkDaGui | CheckBox | Đã Gửi |  | 254,8 | 62×18 |
| butSearchReciept | SimpleButton | Danh sách |  | 337,5 | 88×24 |
| lbFromDate | LabelControl | Ngày: |  | 4,9 | 29×13 |
| lbToDate | LabelControl | ~ |  | 139,9 | 8×13 |
| lbPath | LabelControl | Đường dẫn: |  | 10,9 | 65×14 |
| btnClearPath | SimpleButton | ... |  | 895,4 | 26×24 |
| butPathSave | SimpleButton | ... |  | 869,4 | 26×24 |
| butExport | SimpleButton | Xuất Excel |  | 922,4 | 94×24 |