# `frmKB_KeToaThuoc_MuaNgoai` — KÊ TOA THUỐC MUA NGOÀI

- **Tiêu đề gốc trong mã:** KÊ TOA THUỐC MUA NGOÀI
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_KeToaThuoc_MuaNgoai.cs` (loại `RibbonForm`)
- **Kích thước form:** 1384×701
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colOut_MedicalRecordCode | Mã HS | `MedicalRecordCode` |
| colOut_ItemName | Tên thuốc | `ItemName` |
| colOut_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colDVT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colOut_DateOfIssues | N. cấp | `DateOfIssues` |
| colOut_Noon | Tr | `Noon` |
| colOut_Morning | S | `Morning` |
| colOut_Afternoon | C | `Afternoon` |
| colOut_Evening | T | `Evening` |
| colOut_Quantity | Tổng | `Quantity` |
| colOut_Instruction | Cách dùng | `Instruction` |
| colOut_RowID | RowID | `RowID` |
| colOut_UsageName | Đ.Dùng | `UsageName` |
| colDD_UsageName | Đường dùng | `UsageName` |
| col_His_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_PostingDateName | Ngày | `PostingDate` |
| col_His_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| col_His_Quantity | SL | `Quantity` |
| col_His_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_DateOfIssues | Ng.Cấp | `DateOfIssues` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,55 | 1384×646 |
| grInfoMedial | GroupControl | Thông tin bệnh nhân |  | 0,0 | 1064×646 |
| tabPage_ToaMuaNgoai | XtraTabPage | Toa mua ngoài |  |  | 1058×571 |
| colOut_Del | GridColumn | Xóa |  |  |  |
| butCancel | SimpleButton | Hủy |  | 834,5 | 70×23 |
| butExit | SimpleButton | Thoát |  | 989,5 | 70×23 |
| butNew | SimpleButton | F2 - Mới |  | 540,5 | 74×23 |
| butPrintPrescription | SimpleButton | F6 - In Toa |  | 904,5 | 85×23 |
| butSave | SimpleButton | F3 - Lưu |  | 614,5 | 75×23 |
| butUndo | SimpleButton | Bỏ Qua |  | 689,5 | 75×23 |
| butEdit | SimpleButton | Sửa |  | 764,5 | 70×23 |
| labelControl11 | LabelControl | Lời dặn: |  | 3,10 | 43×14 |
| labelControl35 | LabelControl | Ch.cao(Cm) |  | 731,11 | 57×13 |
| labelControl36 | LabelControl | C.nặng(Kg) |  | 620,10 | 62×14 |
| labelControl42 | LabelControl | / |  | 469,11 | 4×13 |
| labelControl41 | LabelControl | N.Thở(l/p) |  | 514,10 | 58×14 |
| labelControl39 | LabelControl | HA (mmHg) |  | 379,11 | 54×13 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 274,10 | 56×14 |
| labelControl6 | LabelControl | Mạch(l/p) |  | 170,10 | 52×14 |
| labelControl13 | LabelControl | Ngày cấp: |  | 43,11 | 49×13 |
| groupHistory_ToaMuaNgoai | GroupControl | Toa Thuốc Mua Ngoài |  | 0,0 | 315×646 |
| labelControl2 | LabelControl | Ngày kê đơn: |  | 1179,35 | 64×13 |