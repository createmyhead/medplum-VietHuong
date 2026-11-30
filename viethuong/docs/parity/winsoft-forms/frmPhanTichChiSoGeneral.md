# `frmPhanTichChiSoGeneral` —  Phân tích chỉ số

- **Tiêu đề gốc trong mã:** Các phân tích liên quan ABC
- **File nguồn:** `e.Medical/winHIS.VenABC/frmPhanTichChiSoGeneral.cs` (loại `XtraForm`)
- **Kích thước form:** 1111×516
- **Mở từ menu:** Dược › Dược nhà thuốc › P.Tích VEN/ABC › Phân tích chỉ số
- **Phân hệ kế hoạch:** Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN · Luồng A · Mục 5.16 · GĐ A6
- **Mở các form:** [`frmPhanTichChiSoKeDon`](frmPhanTichChiSoKeDon.md), [`frmPhanTichChiSoSuDungTrongBenhVien`](frmPhanTichChiSoSuDungTrongBenhVien.md), [`frmPhanTichChiSoSuDungTrongBenhVienTungNgay`](frmPhanTichChiSoSuDungTrongBenhVienTungNgay.md), [`frmPhanTichChiSoToanDien`](frmPhanTichChiSoToanDien.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_chiso_TongToa | Tổng đơn thuốc | `TongToa` |
| col_chiso_TongThuocTrongToa | Tổng thuốc trong đơn | `TongThuocTrongToa` |
| col_chiso_SLThuocTrongToa_G | Số thuốc Generic trong đơn | `SLThuocTrongToa_G` |
| col_chiso_SLThuocTrongToa_B | Số thuốc biết dược trong đơn | `SLThuocTrongToa_B` |
| col_chiso_TongToa_KS | Số đơn thuốc có kháng sinh | `TongToa_KS` |
| col_chiso_TongToa_Tiem | Số đơn thuốc tiêm | `TongToa_Tiem` |
| col_chiso_TongToa_Vit | Số đơn thuốc có Vitamin | `TongToa_Vit` |
| col_chiso_SLThuocTrongToa_TT45 | Số đơn thuốc trong TT45/BYT được kê | `SLThuocTrongToa_TT45` |
| col_toandien_TongLuot | Tổng số lượt | `TongLuot` |
| col_toandien_TongLuotKhongThuoc | Tổng số lượt không có thuốc | `TongLuotKhongThuoc` |
| col_toandien_TongToa | Tổng số đơn thuốc | `TongToa` |
| col_toandien_TongGiaTriThuoc | Tổng giá trị sử dụng | `TongGiaTriThuoc` |
| col_toandien_TongGiaTri_KS | Tổng giá trị sử dụng thuốc kháng sinh | `TongGiaTri_KS` |
| col_toandien_TongGiaTri_Tiem | Tổng giá trị sử dụng thuốc tiêm | `TongGiaTri_Tiem` |
| col_toandien_TongGiaTri_Vit | Tổng giá trị sử dụng Vitamin | `TongGiaTri_Vit` |
| col_benhvien_TongSoLuot | Tổng số lượt | `TongSoLuot` |
| col_benhvien_TongSoNgayNamVien | Tổng số ngày nằm viện | `TongSoNgayNamVien` |
| col_benhvien_TongSoThuoc | Tổng số thuốc | `TongSoThuoc` |
| col_benhvien_TongSoThuoc_KS | Tổng số thuốc kháng sinh | `TongSoThuoc_KS` |
| col_benhvien_TongSoThuoc_Tiem | Tổng số thuốc tiêm | `TongSoThuoc_Tiem` |
| col_benhvien_TongGiaTriThuoc | Tổng giá trị thuốc | `TongGiaTriThuoc` |
| col_benhvienDate_TongSoLuot | Tổng số lượt | `TongSoLuot` |
| col_benhvienDate_TongSoNgayNamVien | Tổng số ngày nằm viện | `TongSoNgayNamVien` |
| col_benhvienDate_TongSoThuoc | Tổng số thuốc | `TongSoThuoc` |
| col_benhvienDate_TongSoThuoc_KS | Tổng số thuốc kháng sinh | `TongSoThuoc_KS` |
| col_benhvienDate_TongSoThuoc_Tiem | Tổng số thuốc tiêm | `TongSoThuoc_Tiem` |
| col_benhvienDate_TongGiaTriThuoc | Tổng giá trị thuốc | `TongGiaTriThuoc` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabPage01 | XtraTabPage | Chỉ số kê đơn |  |  | 772×510 |
| grpInfoSearch | GroupControl | Lọc dữ liệu |  | 2,2 | 768×34 |
| btnView_ChiSo | SimpleButton | Lấy dữ liệu |  | 597,5 | 84×23 |
| rdImpFileExcel_ChiSo | RadioButton | File excel |  | 275,8 | 69×17 |
| rdRepository_ChiSo | RadioButton | Dữ liệu HIS |  | 518,8 | 78×17 |
| btnImpFileExcel_ChiSo | SimpleButton | Lấy dữ liệu |  | 428,5 | 87×23 |
| btnFileExcelTemplate_ChiSo | SimpleButton | File mẫu |  | 347,5 | 80×23 |
| btnPhanTich_ChiSo | SimpleButton | Phân tích |  | 682,5 | 84×23 |
| label7 | Label | Ngày : |  | 3,10 | 39×13 |
| label8 | Label | ~ |  | 150,10 | 15×13 |
| tabPage02 | XtraTabPage | Chỉ số lựa chọn sử dụng thuốc toàn diện |  |  | 772×510 |
| groupFilter | GroupControl | Lọc dữ liệu |  | 2,2 | 768×34 |
| btnView_ToanVien | SimpleButton | Lấy dữ liệu |  | 596,4 | 84×23 |
| rdImpFileExcel_ToanVien | RadioButton | File excel |  | 274,7 | 69×17 |
| rdRepository_ToanVien | RadioButton | Dữ liệu HIS |  | 517,7 | 78×17 |
| btnImpFileExcel_ToanVien | SimpleButton | Lấy dữ liệu |  | 427,4 | 87×23 |
| btnFileExcelTemplate_ToanVien | SimpleButton | File mẫu |  | 346,4 | 80×23 |
| btnPhanTich_ToanVien | SimpleButton | Phân tích |  | 681,4 | 84×23 |
| label1 | Label | Ngày : |  | 2,9 | 39×13 |
| label2 | Label | ~ |  | 149,9 | 15×13 |
| tabPage03 | XtraTabPage | Chỉ số lựa chọn sử dụng thuốc trong bệnh viện |  |  | 772×510 |
| groupControl2 | GroupControl | Lọc dữ liệu |  | 2,2 | 768×34 |
| btnView_TrongVien | SimpleButton | Lấy dữ liệu |  | 596,6 | 84×23 |
| rdImpFileExcel_TrongVien | RadioButton | File excel |  | 274,9 | 69×17 |
| rdRepository_TrongVien | RadioButton | Dữ liệu HIS |  | 517,9 | 78×17 |
| btnImpFileExcel_TrongVien | SimpleButton | Lấy dữ liệu |  | 427,6 | 87×23 |
| btnFileExcelTemplate_TrongVien | SimpleButton | File mẫu |  | 346,6 | 80×23 |
| btnPhanTich_TrongVien | SimpleButton | Phân tích |  | 681,6 | 84×23 |
| label3 | Label | Ngày : |  | 2,11 | 39×13 |
| label4 | Label | ~ |  | 149,11 | 15×13 |
| tabPage04 | XtraTabPage | Chỉ số lựa chọn sử dụng thuốc trong bệnh viện theo ngày |  |  | 772×510 |
| groupControl3 | GroupControl | Lọc dữ liệu |  | 2,2 | 768×34 |
| btnView_Ngay | SimpleButton | Lấy dữ liệu |  | 478,6 | 84×23 |
| rdImpFileExcel_Ngay | RadioButton | File excel |  | 156,9 | 69×17 |
| rdRepository_Ngay | RadioButton | Dữ liệu HIS |  | 399,9 | 78×17 |
| btnImpFileExcel_Ngay | SimpleButton | Lấy dữ liệu |  | 309,6 | 87×23 |
| btnFileExcelTemplate_Ngay | SimpleButton | File mẫu |  | 228,6 | 80×23 |
| btnPhanTich_Ngay | SimpleButton | Phân tích |  | 563,6 | 84×23 |
| label5 | Label | Ngày : |  | 3,11 | 39×13 |