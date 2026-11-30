# `frmKSK_DanhSachKSK_TienSuBenh` — KSK \| Nhập Tiền Sử Bệnh - DHST

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Entry/frmKSK_DanhSachKSK_TienSuBenh.cs` (loại `RibbonForm`)
- **Kích thước form:** 1021×487
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Nhập Tiền Sử Bệnh - DHST KSK
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmKSK_NhapTienSuBenhChiTiet`](frmKSK_NhapTienSuBenhChiTiet.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_search_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_search_PatientCode | Mã BN | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_PatientGenderName | Phái | `PatientGenderName` |
| col_search_PatientBirthday | Ngày Sinh | `PatientBirthday` |
| col_search_PatientAddress | Địa chỉ | `PatientAddress` |
| col_search_CreateDate | Ngày Vào | `CreateDate` |
| col_search_CompanyInfo | Công Ty | `CompanyInfo` |
| col_search_KSK_ContractCode | KSK_ContractCode | `KSK_ContractCode` |
| col_search_KSK_StaffCode | KSK_StaffCode | `KSK_StaffCode` |
| col_search_ObjectCode | ObjectCode | `ObjectCode` |
| col_search_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_search_Add_TienSuBenh | GridColumn | Tiền Sử Bệnh |  |  |  |
| chkDaNhap | CheckBox | Đã nhập |  | 254,8 | 71×18 |
| butSearchReciept | SimpleButton | Danh sách |  | 337,4 | 88×24 |
| lbFromDate | LabelControl | Ngày: |  | 4,9 | 29×13 |
| lbToDate | LabelControl | ~ |  | 139,9 | 8×13 |