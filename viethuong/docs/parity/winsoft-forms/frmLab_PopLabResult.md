# `frmLab_PopLabResult` — KẾT QUẢ XÉT NGHIỆM: 

- **Tiêu đề gốc trong mã:** KẾT QUẢ XÉT NGHIỆM: 
- **File nguồn:** `e.Medical/winHIS.Entry/frmLab_PopLabResult.cs` (loại `RibbonForm`)
- **Kích thước form:** 1044×696
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmCapTure`](frmCapTure.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_ServiceRadiologyDetail_del_allow_RadEntryID`, `p_ServiceRadiologyDetail_view_allow_RadRowID`, `pro_Del_ServiceRadiologyEntry`, `pro_Ins_ServiceRadiologyDetailEntry`, `pro_Ins_ServiceRadiologyEntry`, `pro_ResultRadiology`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| colBS_CD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_CD_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| val2 |  | Hình  |  |  |  |
| val2 |  | Hình  |  |  |  |
| butCapture | SimpleButton | Capture/Chụp |  | 5,552 | 120×31 |
| Properties |  | Mẫu Test Covid |  |  |  |
| labelControl9 | LabelControl | Ngày KQ: |  | 720,36 | 53×16 |
| labelControl12 | LabelControl | CĐ sơ bộ: |  | 216,12 | 57×16 |
| labelControl10 | LabelControl | BS trả KQ: |  | 669,12 | 60×16 |
| labelControl11 | LabelControl | BS CĐ: |  | 6,12 | 41×16 |
| butExit | SimpleButton | Thoát |  | 638,33 | 75×28 |
| butCancel | SimpleButton | Hủy |  | 444,33 | 75×28 |
| butPrint | SimpleButton | F6 - In kết quả |  | 520,33 | 117×28 |
| butEdit | SimpleButton | Sửa |  | 368,33 | 75×28 |
| butUndo | SimpleButton | Bỏ qua |  | 292,33 | 75×28 |
| butSave | SimpleButton | Lưu |  | 216,33 | 75×28 |