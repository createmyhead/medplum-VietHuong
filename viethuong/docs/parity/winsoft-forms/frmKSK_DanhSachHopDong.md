# `frmKSK_DanhSachHopDong` — Danh Sách HĐ

- **Tiêu đề gốc trong mã:** Danh Sách HĐ
- **File nguồn:** `e.Medical/iHealth/frmKSK_DanhSachHopDong.cs` (loại `XtraForm`)
- **Kích thước form:** 1475×681
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_CompanyCode | Mã công ty | `CompanyCode` |
| col_ContractCode | Mã hợp đồng | `ContractCode` |
| col_CompanyName | Tên công ty | `CompanyName` |
| col_ContractNumber | Sô HĐ | `ContractNumber` |
| col_ContractTitle | Tiêu đề | `ContractTitle` |
| col_DateOfSign | Ngày ký HĐ | `DateOfSign` |
| col_ContractPrice | Giá trị HĐ | `ContractPrice` |
| col_StartDate | Ngày hiệu lực | `StartDate` |
| col_EndDate | Ngày hết hiệu lực | `EndDate` |
| col_Signer | Người ký | `Signer` |
| col_ContractManager | Người phụ trách | `ContractManager` |
| col_EmployeeCode | Nhân viên tạo | `EmployeeCode` |
| colEmployee_EmployeeCode | Mã | `EmployeeCode` |
| colEmployee_EmployeeName | Người lập | `EmployeeName` |
| col_Serial | Số đợt TT | `Serial` |
| col_ContractContent | Nội dung | `ContractContent` |
| col_Hide | Khóa | `Hide` |
| col_CTy_Paid | CTY TT | `CTy_Paid` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| chkTimTuNgay | CheckBox | Tìm theo ngày |  | 462,7 | 94×17 |
| chkKhoa | CheckBox | Danh sách khóa |  | 354,7 | 102×17 |
| btnTim | SimpleButton | Tìm |  | 562,5 | 86×22 |
| labelControl2 | LabelControl | đến ngày |  | 180,11 | 45×13 |
| labelControl1 | LabelControl | Từ ngày |  | 12,11 | 40×13 |