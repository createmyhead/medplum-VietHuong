# `frmPatientDetail` — Nhập ADR

- **Tiêu đề gốc trong mã:** Nhập ADR
- **File nguồn:** `e.Medical/winHIS.ADR_SST/frmPatientDetail.cs` (loại `XtraForm`)
- **Kích thước form:** 1355×713
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Tiếp đón, STT, LCD · Luồng A · Mục 5.1 · GĐ A1
- **Mở các form:** [`frmEntryEmail`](frmEntryEmail.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ThongTinThuoc_MaPhanLoai | Mã phân loại ATC | `MaPhanLoaiATC` |
| col_ThongTinThuoc_TenThuoc | Thuốc (tên gốc và tên thương mại) | `TenThuoc` |
| col_ThongTinThuoc_DangBaoChe | Dạng bào chế, hàm lượng | `DangBaoChe` |
| col_ThongTinThuoc_NhaSanXuat | Nhà Sản Xuất | `NhaSanXuat` |
| col_ThongTinThuoc_SoLo | Số Lô | `SoLo` |
| col_ThongTinThuoc_LieuDung1Lan | Liều dùng một lần | `LieuDung1Lan` |
| col_ThongTinThuoc_SoLanDung1Ngay | Số lần dùng trong ngày | `SoLanDung1Ngay` |
| col_ThongTinThuoc_DuongDung | Đường dùng | `DuongDung` |
| col_ThongTinThuoc_NgayDTBatDau | Ngày bắt đầu | `NgayDT_BatDau` |
| col_ThongTinThuoc_NgayDTKetThuc | Ngày kết thúc ĐT | `NgayDT_KetThuc` |
| col_ThongTinThuoc_LyDoDungThuoc | Lý do dùng thuốc | `LyDoDungThuoc` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | BÁO CÁO PHẢN ỨNG CÓ HẠI CỦA THUỐC |  | 21,14 | 296×19 |
| labelControl2 | LabelControl | THÔNG TIN VỀ NGƯỜI BÁO CÁO, BỆNH NHÂN VÀ  |  | 21,39 | 305×16 |
| labelControl3 | LabelControl | ĐƠN VỊ BÁO CÁO SẼ ĐƯỢC BẢO MẬT |  | 62,63 | 223×16 |
| groupControl3 | GroupControl | B. THÔNG TIN VỀ PHẢN ỨNG CÓ HẠI (ADR) |  | 12,166 | 695×496 |
| Properties |  | Tử vong không liên quan đến thuốc |  |  |  |
| Properties |  | Đe dọa tính mạng |  |  |  |
| Properties |  | Hồi phục không có di chứng |  |  |  |
| Properties |  | Không nghiêm trọng |  |  |  |
| Properties |  | Không rõ |  |  |  |
| Properties |  | Hồi phục có di chứng |  |  |  |
| Properties |  | Dị tật thai nhi |  |  |  |
| Properties |  | Đang hồi phục |  |  |  |
| Properties |  | Tàn tật, vĩnh viễn/nặng nề |  |  |  |
| Properties |  | Chưa hồi phục |  |  |  |
| Properties |  | Tử vong do ADR |  |  |  |
| Properties |  | Nhập viện/Kéo dài thời gian nhập viện |  |  |  |
| Properties |  | Tử vong |  |  |  |
| labelControl17 | LabelControl | (dị ứng, thai nghén, nghiện thuốc lá, nghiện rượu, bệnh \r\ngan, bệnh thận...) |  | 360,168 | 303×28 |
| labelControl12 | LabelControl | (tính từ lần dùng cuối cùng của thuốc nghi ngờ) |  | 358,59 | 253×14 |
| labelControl11 | LabelControl | 6. Phản ứng xuất hiện sau bao lâu: |  | 359,39 | 187×14 |
| labelControl18 | LabelControl | 10. Cách xử trí phản ứng: |  | 360,246 | 131×14 |
| labelControl16 | LabelControl | 9. Tiền sử:  |  | 360,148 | 58×14 |
| labelControl15 | LabelControl | 8. Các xét nghiệm liên quan đến phản ứng: |  | 359,88 | 230×14 |
| labelControl5 | LabelControl | 12. Kết quả sau khi xử trí phản ứng: |  | 16,373 | 188×14 |
| labelControl4 | LabelControl | 11. Mức độ nghiêm trọng của phản ứng: |  | 16,307 | 211×14 |
| labelControl13 | LabelControl | 7. Mô tả biểu hiện ADR: |  | 16,67 | 127×14 |
| labelControl14 | LabelControl | 5. Ngày xuất hiện phản ứng:\r\n |  | 16,39 | 149×14 |
| groupControl2 | GroupControl | A. THÔNG TIN NGƯỜI BỆNH |  | 12,93 | 695×57 |
| Properties |  | Nữ |  |  |  |
| Properties |  | Nam |  |  |  |
| labelControl10 | LabelControl | 4. Cân nặng: |  | 575,33 | 65×14 |
| labelControl9 | LabelControl | 3. Giới tính: |  | 422,33 | 59×14 |
| labelControl8 | LabelControl | 2. Ngày sinh: |  | 249,33 | 66×14 |
| labelControl7 | LabelControl | 1. Họ và tên BN:  |  | 5,33 | 85×14 |
| groupControl4 | GroupControl | sss |  | 387,14 | 320×65 |
| lbcMaSoBaoCaoCuaDonVi | LabelControl | 01 |  | 164,25 | 14×14 |
| lbcTenDonVi | LabelControl | Benh Vien Quan 11 |  | 95,5 | 101×14 |
| labelControl19 | LabelControl | Mã số báo cáo (do trung tâm quốc gia quản lý):  |  | 23,45 | 247×14 |
| labelControl20 | LabelControl | Mã số báo cáo của đơn vị:  |  | 23,25 | 135×14 |
| labelControl21 | LabelControl | Nơi báo cáo:  |  | 23,6 | 66×14 |
| groupControl1 | GroupControl | C. THÔNG TIN VỀ THUỐC NGHI NGỜ GÂY ADR |  | 727,93 | 616×569 |
| btnLuu | SimpleButton | Lưu |  | 732,668 | 64×23 |
| btnThoat | SimpleButton | Thoát |  | 802,668 | 73×23 |
| btnXuat | SimpleButton | Xuất file |  | 881,668 | 88×23 |
| btnMail | SimpleButton | Gửi mail |  | 975,668 | 66×23 |