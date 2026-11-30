# `frmKSK_ThemMoiNhanVien_FileExcel` — Nhập danh sách nhân viên từ file Excel

- **Tiêu đề gốc trong mã:** Nhập danh sách nhân viên từ file Excel
- **File nguồn:** `e.Medical/iHealth/frmKSK_ThemMoiNhanVien_FileExcel.cs` (loại `XtraForm`)
- **Kích thước form:** 1373×638
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_th_StaffCode_PK | Mã NV CTy | `ma_nv_cty` |
| col_th_StaffName | Họ Tên NV | `ho_ten_nv` |
| col_th_Sex | Giới Tính | `gioi_tinh` |
| col_th_PositionCode | Chức vụ | `chuc_vu` |
| col_th_DepartmentCode | Phòng ban | `phong_ban` |
| col_th_CMND | CMND | `cmnd` |
| col_th_Ngay_Cap | Ngày cấp | `ngay_cap` |
| col_th_NoiCap | Nơi cấp | `noi_cap` |
| col_th_Address_ | Địa chỉ nhân viên | `dia_chi` |
| col_th_Phonenumber | Điện thoại | `dien_thoai` |
| col_th_BirthDay | Ngày sinh | `ngay_sinh` |
| col_th_MaGoi | Gói khám | `ma_goi` |
| colGoi_ServicePackageCode | ServicePackageCode | `ServicePackageCode` |
| colGoi_ServicePackageCode_Custom | Mã gói | `ServicePackageCode_Custom` |
| colGoi_ServicePackageName | Gói khám | `ServicePackageName` |
| col_th_PatientCode | Mã BN | `ma_bn` |
| col_th_NgheNghiep | Nghề nghiệp | `ma_nghe_nghiep` |
| colNN_CareerCode | Mã | `CareerCode` |
| colNN_CareerName | Nghề nghiệp | `CareerName` |
| col_th_Ma_Dan_Toc | Dân Tộc | `ma_dan_toc` |
| colDT_EThnicID | ID | `EThnicID` |
| colDT_EThnicName | Dân Tộc | `EThnicName` |
| col_th_Ma_Quoc_Tich | Quốc Tịch | `ma_quoc_tich` |
| colQT_NationalityID | ID | `NationalityID` |
| colQT_NationalityName | Quốc Tịch | `NationalityName` |
| col_th_hokhau_tt | HK Thường Trú | `hokhau_tt` |
| col_th_ngay_bdlv | Ngày BDLV | `ngay_bdlv` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| btnCreateData | SimpleButton | Tạo dữ liệu |  | 291,10 | 113×30 |
| btnGetData | SimpleButton | Lấy dữ liệu từ excel |  | 141,10 | 146×30 |
| btnViewTemp | SimpleButton | Xem excel mẫu |  | 10,10 | 125×30 |