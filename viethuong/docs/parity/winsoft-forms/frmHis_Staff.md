# `frmHis_Staff` — His \| Khai báo nhân viên CCHN

- **Tiêu đề gốc trong mã:** frmStaff
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_Staff.cs` (loại `Form`)
- **Kích thước form:** 795×334
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Khai báo danh sách nhân viên CCHN
- **Phân hệ kế hoạch:** Đăng nhập, người dùng, phân quyền · Luồng Chung · Mục 3 · GĐ 0
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_staff_MaKhoa | MaKhoa | `MaKhoa` |
| colRef_Department_MaKhoa | Mã KP | `MaKhoa` |
| colRef_Department_TenKhoa | Tên khoa phòng | `TenKhoa` |
| col_staff_StaffCode | Mã NV | `StaffCode` |
| col_staff_StaffName | StaffName | `StaffName` |
| col_staff_StaffShortName | StaffShortName | `StaffShortName` |
| col_staff_DateBirth | DateBirth | `DateBirth` |
| col_staff_Address | Address | `Address` |
| col_staff_PhoneNumber | PhoneNumber | `PhoneNumber` |
| col_staff_Email | Email | `Email` |
| col_staff_HocVi | HocVi | `HocVi` |
| col_staff_LoaiHocVi | LoaiHocVi | `LoaiHocVi` |
| col_staff_ChucDanh | ChucDanh | `ChucDanh` |
| col_staff_MaCCHN | MaCCHN | `MaCCHN` |
| col_staff_NgayCapCCHN | NgayCapCCHN | `NgayCapCCHN` |
| col_staff_NoiCapCCHN | NoiCapCCHN | `NoiCapCCHN` |
| col_staff_HDLDTuNgay | HDLDTuNgay | `HDLDTuNgay` |
| col_staff_HDLDDenNgay | HDLDDenNgay | `HDLDDenNgay` |
| col_staff_ChungChi | ChungChi | `ChungChi` |
| col_staff_CCHNHospitalCode | Mã chuyên môn | `CCHNHospitalCode` |
| colRef_CCHN_CCHNHospitalCode | Mã CCHN | `CCHNHospitalCode` |
| colRef_CCHN_Content | Nội dung | `Content` |
| colRef_CCHN_Limit | Giới hạn | `Limit` |
| colRef_CCHN_ASK | Yêu cầu chuyên môn | `ASK` |
| col_staff_YeuCauChuyenMon | YeuCauChuyenMon | `YeuCauChuyenMon` |
| col_staff_ImagePerson | Hình Ảnh | `ImagePerson` |
| col_staff_RowID | RowID | `RowID` |
| col_staff_DT_Ma_BacSi | Đơn Thuốc Mã BS | `DT_Ma_BacSi` |
| col_staff_DT_MK_BacSi | Đơn Thuốc MK BS | `DT_MK_BacSi` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| gridBand1 | GridBand | Mã KP |  |  |  |
| gridBand2 | GridBand | Mã NV |  |  |  |
| gridBand3 | GridBand | Tên nhân viên |  |  |  |
| gridBand4 | GridBand | Tên viết tắt |  |  |  |
| gridBand5 | GridBand | Giới tính |  |  |  |
| gridBand6 | GridBand | Ngày sinh |  |  |  |
| gridBand7 | GridBand | Địa chỉ |  |  |  |
| gridBand8 | GridBand | Điện thoại |  |  |  |
| gridBand9 | GridBand | Email |  |  |  |
| gridBand10 | GridBand | Hàm vị / Học vị |  |  |  |
| gridBand11 | GridBand | Loại |  |  |  |
| gridBand12 | GridBand | Chức danh |  |  |  |
| gridBand13 | GridBand | Mã CCHN |  |  |  |
| gridBand14 | GridBand | Ngày cấp CCHN |  |  |  |
| gridBand15 | GridBand | Nơi cấp CCHN |  |  |  |
| gridBand16 | GridBand | Thời gian ký HĐ lao động |  |  |  |
| gridBand18 | GridBand | Từ ngày |  |  |  |
| gridBand17 | GridBand | đến ngày |  |  |  |
| gridBand19 | GridBand | Chứng chỉ theo điều kiện thanh toán của BHYT |  |  |  |
| gridBand20 | GridBand | Mã chuyên môn |  |  |  |
| gridBand21 | GridBand | Yêu cầu chuyên môn |  |  |  |
| gridBand22 | GridBand | Hình ảnh |  |  |  |
| gridBand23 | GridBand | RowID |  |  |  |
| gridBand26 | GridBand | Đơn Thuốc Quốc Gia |  |  |  |
| gridBand24 | GridBand | ĐT Mã BS |  |  |  |
| gridBand25 | GridBand | ĐT MK BS |  |  |  |
| gridBand27 | GridBand | ĐT Thêm BS |  |  |  |
| col_staff_DT_Them_BS | BandedGridColumn | ĐT Thêm BS |  |  |  |
| gridBand28 | GridBand | ĐT Xóa BS |  |  |  |
| col_staff_DT_Xoa_BS | BandedGridColumn | ĐT Xóa BS |  |  |  |
| gridColumn21 | BandedGridColumn | gridColumn21 |  |  |  |
| gridColumn20 | BandedGridColumn | gridColumn20 |  |  |  |
| btnInGird | SimpleButton | In Gird |  | 636,3 | 64×23 |
| btnImpExcel | SimpleButton | Import Excel |  | 701,3 | 92×23 |