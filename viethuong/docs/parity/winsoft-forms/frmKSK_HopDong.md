# `frmKSK_HopDong` — KSK - Tạo hợp đồng, gói khám

- **Tiêu đề gốc trong mã:** —
- **File nguồn:** `e.Medical/iHealth/frmKSK_HopDong.cs` (loại `XtraForm`)
- **Kích thước form:** 1305×648
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Khai báo hợp đồng - Gói Khám
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmKSK_Company`](frmKSK_Company.md), [`frmKSK_DanhSachHopDong`](frmKSK_DanhSachHopDong.md), [`frmKSK_DuyetChiTietGoiDVNhanVien`](frmKSK_DuyetChiTietGoiDVNhanVien.md), [`frmKSK_PayContract`](frmKSK_PayContract.md), [`frmKSK_ThemMoiNhanVien_FileExcel`](frmKSK_ThemMoiNhanVien_FileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colNV_StaffCode | Mã | `StaffCode` |
| colNV_StaffName | Tên NV | `StaffName` |
| colNV_Sex | Giới | `Sex` |
| colNV_CompanyCode | Công ty | `CompanyCode` |
| colNV_PositionCode | Chức vụ | `PositionCode` |
| colNV_DepartmentCode | Phòng ban | `DepartmentCode` |
| colNV_CMND | CMND | `CMND` |
| colNV_NgayCap | Ngày cấp | `NgayCap` |
| colNV_NoiCap | Nơi cấp | `NoiCap` |
| colNV_Address_ | Địa chỉ nhân viên | `Address_` |
| colNV_ThuongTru | HK Thường trú | `ThuongTru` |
| colNV_Phonenumber | Số ĐT | `Phonenumber` |
| colNV_BirthDay | Ngày sinh | `BirthDay` |
| colNV_MaGoi | Tên gói | `MaGoi` |
| colGoi_ServicePackageCode | ServicePackageCode | `ServicePackageCode` |
| colGoi_ServicePackageCode_Custom | Mã gói | `ServicePackageCode_Custom` |
| colGoi_ServicePackageName | Tên gói | `ServicePackageName` |
| colNV_RowID | RowID | `RowID` |
| colNV_PatientCode | Mã BN | `PatientCode` |
| colNV_ContractCode | Hợp đồng | `ContractCode` |
| colNV_CareerCode | Nghề nghiệp | `CareerCode` |
| colNN_CareerCode | Mã | `CareerCode` |
| colNN_CareerName | Nghề nghiệp | `CareerName` |
| colNV_EThnicID | Dân Tộc | `EThnicID` |
| colDT_EThnicID | ID | `EThnicID` |
| colDT_EThnicName | Dân Tộc | `EThnicName` |
| colNV_NationalityID | Quốc Tịch | `NationalityID` |
| colQT_NationalityID | ID | `NationalityID` |
| colQT_NationalityName | Quốc Tịch | `NationalityName` |
| colNV_StaffCode_PK | Mã NV CTy | `StaffCode_PK` |
| colNV_Ngay_BDLV | Ngày bắt đầu LV | `Ngay_BDLV` |
| col_CompanyCode | CompanyCode | `CompanyCode` |
| col_CompanyName | Tên công ty | `CompanyName` |
| col_TaxCode | Mã số thuế | `TaxCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtSoDotTT | SpinEdit | 1 |  | 454,105 | 55×20 |
| groupControl1 | GroupControl | THÔNG TIN CHI TIẾT HỢP ĐỒNG KSK |  | 0,0 | 1305×648 |
| btnThemMoiNV_Excel | SimpleButton | Lấy dữ liệu từ file Excel |  | 1139,9 | 152×28 |
| colNV_Del | GridColumn | Xóa |  |  |  |
| btnThanhToan | SimpleButton | Thanh toán HĐ |  | 1097,6 | 105×31 |
| btnKhaiBaoChiTietGoi | SimpleButton | Chi tiết gói Nh.Viên |  | 946,6 | 150×31 |
| btnNew | SimpleButton | Tạo mới |  | 17,6 | 86×31 |
| btnDelALLStaff | SimpleButton | Hủy DS NV |  | 1203,6 | 91×31 |
| btnCancel | SimpleButton | Hủy |  | 278,6 | 86×31 |
| btnEdit | SimpleButton | Sửa |  | 191,6 | 86×31 |
| btnLuu | SimpleButton | Lưu |  | 104,6 | 86×31 |
| Properties |  | CTy chi trả tất cả DVKT phát sinh |  |  |  |
| labelControl10 | LabelControl | Công ty: |  | 76,15 | 42×13 |
| labelControl1 | LabelControl | Tiêu đề: |  | 72,83 | 46×14 |
| btnThemCty | SimpleButton | Thêm mới CTy |  | 615,8 | 129×27 |
| labelControl2 | LabelControl | Người ký: |  | 66,38 | 52×14 |
| labelControl3 | LabelControl | Số hợp đồng: |  | 43,107 | 75×14 |
| btnTim | SimpleButton | Tìm HĐ |  | 527,8 | 86×27 |
| labelControl4 | LabelControl | Ngày ký: |  | 227,108 | 43×13 |
| labelControl5 | LabelControl | Ngày bắt đầu: |  | 534,38 | 77×14 |
| labelControl6 | LabelControl | G.Trị HĐ: |  | 512,107 | 50×14 |
| labelControl8 | LabelControl | Nội dung: |  | 750,8 | 53×14 |
| labelControl7 | LabelControl | Đợt T.Toán: |  | 382,107 | 68×14 |
| labelControl12 | LabelControl | Người phụ trách HĐ: |  | 5,61 | 113×14 |
| labelControl11 | LabelControl | Ngày kết thúc: |  | 531,61 | 82×14 |