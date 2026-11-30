# `frmPhanTichSST` — Dược \| Sai sót thuốc

- **Tiêu đề gốc trong mã:** Các phân tích liên quan ABC
- **File nguồn:** `e.Medical/winHIS.ADR_SST/frmPhanTichSST.cs` (loại `XtraForm`)
- **Kích thước form:** 1111×516
- **Mở từ menu:** Dược › Dược nhà thuốc › ADR/ Sai sót thuốc › Sai sót thuốc
- **Phân hệ kế hoạch:** Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN · Luồng A · Mục 5.16 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_bc_Id | Id | `Id` |
| col_bc_MaSoBaoCao | Mã số | `MaSoBaoCao` |
| col_bc_NgayNhapPhieu | Ngày nhập | `NgayNhapPhieu` |
| col_bc_TenDonVi | Nơi báo cáo | `NoiBaoCao` |
| col_th_Ghichu | Ghi chú | `Ghichu` |
| col_bc_TongLuotKham | Tổng lượt khám | `TongLuotKham` |
| col_chitiet_NgayBaoCao | Ngày báo cáo | `NgayBaoCao` |
| col_chitiet_NguoiBaoCao | Người báo cáo | `NguoiBaoCao` |
| col_chitiet_ThoiGianXayRaSuCo | Thời gian xảy ra sự cố | `ThoiGianXayRaSuCo` |
| col_chitiet_KhoaPhong_DiaDiemXayRa | Địa điểm xảy ra sự cố | `KhoaPhong_DiaDiemXayRa` |
| col_chitiet_MoTaSuCo | Mô tả sự cố | `MoTaSuCo` |
| col_chitiet_HauQuaXayRa | Hậu quả xảy ra | `HauQuaXayRa` |
| col_chitiet_CachXuTriTucThoi | Cách xử trí tức thời | `CachXuTriTucThoi` |
| col_chitiet_CapBaoCao | Cấp báo cáo | `CapBaoCao` |
| col_chitiet_GiaiPhapKhacPhuc | Giải pháp khắc phục và phòng ngừa | `GiaiPhapKhacPhuc` |
| col_chitiet_TrachNhiem | Trách nhiệm | `TrachNhiem` |
| col_chitiet_DanhGiaLai | Đánh giá lại | `DanhGiaLai` |
| col_chitiet_Ghichu | Ghi chú | `Ghichu` |
| col_chitiet_HinhThucSaiSot | Hình thức sai xót | `HinhThucSaiSot` |
| col_chitiet_PhanLoai | Phân loại | `PhanLoai` |
| col_th_STT | STT | `STT` |
| col_th_KhoaPhong | Khoa/Phòng | `KhoaPhong` |
| col_th_TruongHop | Số trường hợp | `SoLuong` |
| col_th_Tyle | Tỷ lệ (%) | `TyLe` |
| gridColumn1 | STT | `STT` |
| gridColumn2 | Hình thức sai sót liên quan đến thuốc | `HinhThuc` |
| gridColumn3 | Số trường hợp | `SoLuong` |
| gridColumn4 | Tỷ lệ (%) | `TyLe` |
| gridColumn5 | STT | `STT` |
| col_th_PhanLoai | Phân loại | `PhanLoai` |
| col_th_Nhom | Nhóm | `Nhom` |
| gridColumn6 | Số trường hợp | `SoLuong` |
| gridColumn7 | Tỷ lệ (%) | `TyLe` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabPage01 | XtraTabPage | Phiếu |  |  | 798×510 |
| tabPage_Phieu | XtraTabPage | Danh sách phiếu |  |  | 788×478 |
| btnDelete | SimpleButton | Xóa |  | 715,6 | 69×23 |
| btnAddNew | SimpleButton | Thêm |  | 435,6 | 69×23 |
| btnEdit | SimpleButton | Sửa |  | 505,6 | 69×23 |
| btnSave | SimpleButton | Lưu |  | 575,6 | 69×23 |
| btnCancel | SimpleButton | Bỏ qua |  | 645,6 | 69×23 |
| labelControl5 | LabelControl | Ghi chú : |  | 49,78 | 42×13 |
| labelControl4 | LabelControl | Tổng lượt khám : |  | 10,54 | 81×13 |
| labelControl3 | LabelControl | Đơn vị báo cáo : |  | 388,29 | 79×13 |
| labelControl8 | LabelControl | * Thông Tin Phiếu |  | 6,4 | 105×16 |
| labelControl1 | LabelControl | Mã số báo cáo : |  | 15,29 | 76×13 |
| labelControl2 | LabelControl | Ngày nhập : |  | 211,29 | 59×13 |
| tabPage_ChiTietPhieu | XtraTabPage | Chi tiết phiếu |  |  | 788×478 |
| groupControl1 | GroupControl | groupControl1 |  | 0,0 | 788×34 |
| btnDelAll | SimpleButton | Xóa tất cả |  | 702,6 | 82×23 |
| btnCancelChitiet | SimpleButton | Bỏ qua |  | 618,6 | 82×23 |
| btnAddFromExcel | SimpleButton | Thêm dữ liệu từ file excel |  | 5,6 | 150×23 |
| btnSaveGrid | SimpleButton | Lưu |  | 535,6 | 82×23 |
| tabPage02 | XtraTabPage | Sai sót liên quan đến thuốc tại khoa/phòng |  |  | 798×510 |
| btnPrintExcel_01 | SimpleButton | In Excel |  | 559,3 | 75×24 |
| btnReport_01 | SimpleButton | Xuất báo cáo |  | 455,3 | 103×24 |
| labelControl11 | LabelControl | Từ ngày : |  | 8,8 | 47×13 |
| btnView_01 | SimpleButton | Xem |  | 385,3 | 69×24 |
| labelControl10 | LabelControl | Đến ngày : |  | 187,8 | 54×13 |
| tabPage03 | XtraTabPage | Hình thức sai sót liên quan đến thuốc |  |  | 798×510 |
| btnPrintExcel02 | SimpleButton | In Excel |  | 532,6 | 75×24 |
| btnReport02 | SimpleButton | Xuất báo cáo |  | 428,6 | 103×24 |
| labelControl13 | LabelControl | Từ ngày : |  | 11,11 | 47×13 |
| btnView02 | SimpleButton | Xem |  | 358,6 | 69×24 |
| labelControl12 | LabelControl | Đến ngày : |  | 183,11 | 54×13 |
| tabPage04 | XtraTabPage | Phân loại sai sót liên quan đến mức độ nghiêm trọng |  |  | 798×510 |
| btnPrintExcel | SimpleButton | In Excel |  | 497,6 | 75×24 |
| btnReport03 | SimpleButton | Xuất báo cáo |  | 393,6 | 103×24 |
| labelControl15 | LabelControl | Từ ngày : |  | 5,11 | 47×13 |
| btnView03 | SimpleButton | Xem |  | 323,6 | 69×24 |
| labelControl14 | LabelControl | đến ngày : |  | 160,11 | 52×13 |
| tabPage05 | XtraTabPage | Tổng kết báo cáo sai sót liên quan đến thuốc |  |  | 798×510 |
| btnExport | SimpleButton | Xuất file Word |  | 166,77 | 111×24 |
| label7 | Label | Từ ngày : |  | 14,16 | 54×13 |
| label8 | Label | Đến ngày : |  | 8,46 | 61×13 |