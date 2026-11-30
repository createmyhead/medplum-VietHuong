# `frmHis_PhanQuyen` — His \| Quản lý User

- **Tiêu đề gốc trong mã:** Bảng mô tả ký hiệu
- **File nguồn:** `e.Medical/winHIS.Security/frmHis_PhanQuyen.cs` (loại `XtraForm`)
- **Kích thước form:** 1182×562
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Quản trị hệ thống › Khai báo user và phân quyền
- **Phân hệ kế hoạch:** Đăng nhập, người dùng, phân quyền · Luồng Chung · Mục 3 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_Employee`, `pro_Del_MenuSecurity`, `pro_Ins_Employee`, `pro_Ins_MenuSecurity`, `pro_Upd_EmployeePermiss`, `pro_Upd_EmployeeRepository`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_EmployeeCode | Mã nv | `EmployeeCode` |
| col_EmployeeName | Họ tên | `EmployeeName` |
| col_Employee_Sex | Giới tính | `Sex` |
| col_EmployeeMobile | Điện thoại | `Mobile` |
| col_EmployeeIDCard | TAX/CCCD | `IDCard` |
| col_Address | Địa chỉ | `Address` |
| col_Birthday | Ngày sinh | `Birthday` |
| col_PositionCode | Chức danh | `PositionCode` |
| col_Username | Tên đăng nhập | `Username` |
| col_Password | Mật khẩu | `Password` |
| col_OffWork | Nghỉ việc | `OffWork` |
| col_DepartmentCode | Phòng | `DepartmentCode` |
| col_EmployeeGroupID | Nhóm | `EmployeeGroupID` |
| col_StaffCode | Mã BS/CCHN | `StaffCode` |
| colRef_Staff_StaffCode | Mã Nhân viên | `StaffCode` |
| colRef_Staff_StaffName | Họ và tên | `StaffName` |
| colRef_MaCCHN | Mã CCHN | `MaCCHN` |
| col_ImageSignature | Chữ ký | `ImageSignature` |
| col_STT | STT | `STT` |
| col_TC_TT_Check | Tr Cứu TT | `TC_TT_Check` |
| col_TC_TT_Names | Tr Cứu TT họ và tên | `TC_TT_Names` |
| col_TC_TT_TK | Tr Cứu TK | `TC_TT_TK` |
| col_TC_TT_MK | Tr Cứu MK | `TC_TT_MK` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbQuyen | ToolStripLabel | Chức năng sử dụng ( |  |  | 128×22 |
| btnInGird | SimpleButton | In Gird |  | 1110,4 | 69×26 |
| butReload | SimpleButton | Danh Sách |  | 1014,4 | 95×26 |
| Properties |  | Nghỉ việc |  |  |  |
| xtabpage1 | XtraTabPage | Quản lý nhân viên |  |  | 1176×499 |
| xtabpage2 | XtraTabPage | Phân quyền nhân viên |  |  | 1176×494 |
| toolStrip_PhanQuyenKho | ToolStrip | toolStrip4 |  | 0,0 | 425×25 |
| butQuyenKho_all | ToolStripButton | Chọn tất cả |  |  | 23×22 |
| toolStripLabel3 | ToolStripLabel | Kho xuất bán |  |  | 90×22 |
| ttQuyenKP_Kho | ToolStripButton | Lưu quyền đã chọn cho người dùng tương ứng |  |  | 23×22 |
| ttQuyenKP_PhanQuyenKSK | ToolStripButton | Phân quyền chức năng KSK |  |  | 196×22 |
| toolStrip_PhanQuyenChucNang | ToolStrip | toolStrip2 |  | 1,2 | 430×25 |
| butQuyen_All | ToolStripButton | Chọn tất cả |  |  | 23×22 |
| lbQuyen | ToolStripLabel | Chức năng sử dụng |  |  | 128×22 |
| ttQuyen_Luu | ToolStripButton | Lưu quyền đã chọn cho người dùng tương ứng |  |  | 23×22 |
| toolStrip_PhanQuyenKP | ToolStrip | toolStrip3 |  | 0,0 | 425×25 |
| butQuyenkp_all | ToolStripButton | Chọn tất cả |  |  | 23×22 |
| toolStripLabel2 | ToolStripLabel | Phân quyền khoa phòng |  |  | 158×22 |
| ttQuyenKP_Luu | ToolStripButton | Lưu quyền đã chọn cho người dùng tương ứng |  |  | 23×22 |
| toolStrip_PhanQuyenUser | ToolStrip | toolStrip1 |  | 1,2 | 306×25 |
| toolStripLabel1 | ToolStripLabel | Người dùng |  |  | 95×22 |
| butSearch | ToolStripButton | Tìm người dùng |  |  | 23×22 |