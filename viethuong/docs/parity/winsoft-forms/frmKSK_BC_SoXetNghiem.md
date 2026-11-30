# `frmKSK_BC_SoXetNghiem` — KSK \| BC Sổ Xét Nghiệm KSK

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/iHealth/frmKSK_BC_SoXetNghiem.cs` (loại `RibbonForm`)
- **Kích thước form:** 970×469
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Báo cáo KSK › KSK - Sổ trả kết quả xét nghiệm
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_CompanyName | Tên công ty/ Cơ quan | `CompanyName` |
| col_ContractNumber | Số HĐ | `ContractNumber` |
| col_StaffCode | Mã NV | `StaffCode` |
| col_StaffName | Họ tên | `StaffName` |
| col_Sex | Giới tính | `Sex` |
| col_ServiceCode_Custom | Mã KT | `ServiceCode_Custom` |
| col_ServiceName | Tên DVKT | `ServiceName` |
| col_ketqua | Kết quả | `ketqua` |
| col_PatientCode | Mã BN Duyệt | `PatientCode` |
| col_PositionName | Chức vụ | `PositionName` |
| col_StaffCode_PK | Mã NV CTy | `StaffCode_PK` |
| col_BirthDay | Ngày Sinh | `BirthDay` |
| col_PostingDate | Ngày KQ | `PostingDate` |
| col_Phonenumber | Mobile | `Phonenumber` |
| col_CMND | CMND | `CMND` |
| col_Address_ | Địa chỉ | `Address_` |
| col_DepartmentName | Phòng ban | `DepartmentName` |
| col_HoKhau | Hộ khẩu | `HoKhau` |
| colCTy_CompanyCode | Mã | `CompanyCode` |
| colCTy_CompanyName | Công Ty | `CompanyName` |
| colHD_ContractCode | Mã | `ContractCode` |
| colHD_ContractNumber | Số HĐ | `ContractNumber` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | Công ty: |  | 6,13 | 47×14 |
| labelControl2 | LabelControl | Hợp đồng: |  | 488,13 | 58×14 |
| btnExcel | SimpleButton | File Excel |  | 864,5 | 89×30 |
| butOK | SimpleButton | Xem |  | 792,5 | 71×30 |