# `frmHis_HSBA_TraCuu` — Tra cứu HSBA

- **Tiêu đề gốc trong mã:** TRA CỨU HỒ SƠ BỆNH ÁN
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_HSBA_TraCuu.cs` (loại `XtraForm`)
- **Kích thước form:** 1301×641
- **Mở từ menu:** HSBA › Tra cứu hồ sơ bệnh án › Tra cứu HSBA
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| coldepart_DepartmentCode | Mã KP | `DepartmentCode` |
| coldepart_DepartmentName | Khoa phòng | `DepartmentName` |
| col_PatientCode | Mã BN | `MABN` |
| col_PatientName | Tên bệnh nhân | `HOTEN` |
| col_PatientGender | G.Tính | `GIOITINH` |
| col_PatientBirthyear | Năm | `NAMSINH` |
| col_PatientMobile | Điện thoại | `SO_DIENTHOAI` |
| col_PatientAge | Tuổi | `TUOI` |
| col_PatientAddress | Địa chỉ | `DIACHI` |
| col_PatientEmail | Email | `EMAIL` |
| col_CMND | CMND | `CMND` |
| col_DepartmentName | Khoa / Phòng khám | `TEN_KP` |
| col_MA_VAOVIEN | MA_VAOVIEN | `MA_VAOVIEN` |
| col_NGAY_KB | Ngày khám | `NGAY_KB` |
| col_DANTOC | Dân tộc | `DANTOC` |
| col_NGHENGHIEP | Nghề nghiệp | `NGHENGHIEP` |
| col_TEN_DOITUONG | Đối tượng | `TEN_DOITUONG` |
| col_MA_HOSO | MA_HOSO | `MA_HOSO` |
| col_isOLD | isOLD | `isOLD` |
| col_TYPE_HS | Loại HS | `TYPE_HS` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupPatientInfo | GroupControl | Thông Tin Tìm Kiếm |  | 0,0 | 1301×144 |
| butRefresh | SimpleButton | Refresh |  | 645,114 | 73×25 |
| butSearch | SimpleButton | Tìm kiếm |  | 561,114 | 83×25 |
| labelControl21 | LabelControl | Đối tượng: |  | 586,92 | 59×14 |
| labelControl9 | LabelControl | N.Sinh / Tuổi: |  | 1132,27 | 76×14 |
| labelControl8 | LabelControl | Ngày sinh: |  | 983,28 | 51×13 |
| labelControl42 | LabelControl | Nghề nghiệp: |  | 22,49 | 74×14 |
| labelControl51 | LabelControl | MST: |  | 72,93 | 24×13 |
| labelControl13 | LabelControl | Email: |  | 265,71 | 28×13 |
| labelControl43 | LabelControl | D.Tộc: |  | 256,49 | 37×14 |
| labelControl44 | LabelControl | Q. Tịch: |  | 401,49 | 44×14 |
| labelControl63 | LabelControl | CMND: |  | 260,93 | 33×13 |
| labelControl62 | LabelControl | Công Ty: |  | 601,71 | 44×13 |
| labelControl1 | LabelControl | Ph. Khám: |  | 755,93 | 49×13 |
| labelControl12 | LabelControl | Điện thoại: |  | 37,71 | 59×14 |
| labelControl7 | LabelControl | Giới tính: |  | 827,27 | 48×14 |
| labelControl11 | LabelControl | Địa chỉ: |  | 606,49 | 39×14 |
| labelControl6 | LabelControl | Họ và tên: |  | 235,27 | 58×14 |
| labelControl5 | LabelControl | Mã bệnh nhân: |  | 14,27 | 82×14 |
| groupResult | GroupControl | Kết Quả Tìm Kiếm |  | 0,144 | 1301×497 |