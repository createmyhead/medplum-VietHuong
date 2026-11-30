# `frmXN_BC_ThongKeDoanhThu` — XN \| Thống kê doanh thu

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmXN_BC_ThongKeDoanhThu.cs` (loại `RibbonForm`)
- **Kích thước form:** 1167×531
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Báo cáo XN › Thống kê doanh thu xét nhiệm
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDV_ServiceCode | Mã | `ServiceCode` |
| colDV_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| colCate_ServiceCategoryCode | Mã loại | `ServiceCategoryCode` |
| colCate_ServiceCategoryName | Loại DVKT | `ServiceCategoryName` |
| colService_ServiceGroupCode | Mã | `ServiceGroupCode` |
| colService_ServiceGroupName | Nhóm DVKT | `ServiceGroupName` |
| col_List_ten_loai_dvkt | Loại DVKT | `ten_loai_dvkt` |
| col_List_ten_dvkt | Dịch vụ kỹ thuật | `ten_dvkt` |
| col_List_so_luong | Số lượng | `so_luong` |
| col_List_don_gia | Đơn giá | `don_gia` |
| col_List_tong_tien | T. Tiền | `tong_tien` |
| colCT_ngay | Ngày | `ngay_cd` |
| colCT_ma_bn | Mã BN | `ma_bn` |
| colCT_hoten | Tên bệnh nhân | `hoten` |
| colCT_gioi_tinh | Giới tính | `gioi_tinh` |
| colCT_nam_sinh | Năm sinh | `nam_sinh` |
| colCT_nhom_dvkt | Nhóm viện phí | `nhom_dvkt` |
| colCT_loai_dvkt | Loại viện phí | `loai_dvkt` |
| colCT_doituong | Đối tượng | `doituong` |
| colCT_ten_dvkt | Dịch vụ | `ten_dvkt` |
| colCT_so_luong | SL | `so_luong` |
| colCT_tong_tien | T.Tiền | `tong_tien` |
| colCT_don_gia | Đ. Giá | `don_gia` |
| colCT_dvt | ĐVT | `dvt` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl7 | LabelControl | DV kỹ thuật: |  | 6,34 | 60×13 |
| btnExcel | SimpleButton | Excel |  | 1019,28 | 75×26 |
| btClear | SimpleButton | Mới |  | 800,28 | 64×26 |
| butPrintGrid | SimpleButton | In Grid |  | 1095,28 | 68×26 |
| pageList | XtraTabPage | TỔNG HỢP |  |  | 1161×441 |
| pageDetails | XtraTabPage | CHI TIẾT |  |  | 1161×441 |
| labelControl4 | LabelControl | Loại DV: |  | 850,9 | 39×13 |
| labelControl3 | LabelControl | Nhóm DV: |  | 649,9 | 47×13 |
| rdDS_ThanhToan | RadioButton | T.Toán |  | 437,31 | 65×18 |
| rdDS_ThucHien | RadioButton | Thực hiện |  | 342,31 | 81×18 |
| butPrint | SimpleButton | In |  | 950,28 | 68×26 |
| butOK | SimpleButton | Lấy số liệu |  | 865,28 | 84×26 |
| rdDS_ThucHien_ChuaThanhToan | RadioButton | Th.Hiện && Chưa T.Toán |  | 638,31 | 156×18 |
| rdDS_ThucHien_ThanhToan | RadioButton | Th.Hiện && T.Toán |  | 508,31 | 124×18 |