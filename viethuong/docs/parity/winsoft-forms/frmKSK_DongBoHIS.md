# `frmKSK_DongBoHIS` — Đồng bộ DM HIS

- **Tiêu đề gốc trong mã:** Chọn phòng khám.
- **File nguồn:** `e.Medical/iHealth/frmKSK_DongBoHIS.cs` (loại `RibbonForm`)
- **Kích thước form:** 689×464
- **Mở từ menu:** Khám sức khỏe › KSK - Thự hiện › Đồng bộ DM HIS
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_KSK_SyncLaboratory`, `pro_KSK_SyncLaboratoryPackage`, `pro_KSK_SyncLaboratoryPackageDetail`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDM_TenDanhMuc | Danh Mục | `TEN_DM` |
| colDM_MA_DM | MA_DM | `MA_DM` |
| colMachine_MechineCode | Mã máy | `MechineCode` |
| colMachine_MechineName | Tên máy | `MechineName` |
| colMachine_ServiceCategoryCode | Loại xét nghiệm | `ServiceCategoryCode` |
| colMachine_RowID | RowID | `RowID` |
| colLab_BSCD_EmployeeCode | Mã BS | `EmployeeCode` |
| colLab_BSCD_EmployeeName | Bác sĩ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grReport | GroupControl | ĐỒNG BỘ TỪ DANH MỤC IHIS |  | 0,0 | 689×464 |
| butClosed | SimpleButton | Thoát |  | 356,7 | 82×27 |
| labelControl1 | LabelControl | Winsoft Co., Ltd |  | 590,19 | 90×14 |
| butAgree | SimpleButton | Đồng bộ |  | 275,7 | 80×27 |