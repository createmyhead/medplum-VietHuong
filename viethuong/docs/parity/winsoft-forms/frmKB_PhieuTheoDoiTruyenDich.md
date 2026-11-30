# `frmKB_PhieuTheoDoiTruyenDich` — LẬP PHIẾU THEO DÕI TRUYỀN DỊCH

- **Tiêu đề gốc trong mã:** LẬP PHIẾU THEO DÕI TRUYỀN DỊCH
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhieuTheoDoiTruyenDich.cs` (loại `XtraForm`)
- **Kích thước form:** 1237×660
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordFollowTruyenDich_Detail_view_allow_rowid`, `p_MedicalRecordFollow_TruyenDichDetail_Del_RowID`, `p_MedicalRecordFollow_TruyenDich_Del_RowID`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_WorkDate | Ngày | `WorkDate` |
| col_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_DiagnosisCustom | C.Đoán sơ bộ | `DiagnosisCustom` |
| col_PatientCode | PatientCode | `PatientCode` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_RowID | RowID | `RowID` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDetail_WorkDate | Ngày tháng | `WorkDate` |
| colDetail_ItemCode | Tên Thuốc Dịch Truyền | `ItemCode` |
| colItem_ItemCode | Mã Thuốc | `ItemCode` |
| colItem_ItemName | Thuốc - VTYT | `ItemName` |
| colItem_ItemContent | Hàm lượng | `ItemContent` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_ItemCategoryName | Loại Thuốc - VTYT | `ItemCategoryName` |
| colDetail_Quantity | Số lượng | `Quantity` |
| colDetail_Shipment | Lô/ Số sản xuất | `Shipment` |
| colDetail_Speed | Tốc Dộ giọt/phút | `Speed` |
| colDetail_Time_Begin | Thời gian bắt đầu | `Time_Begin` |
| colDetail_Time_End | Thời gian kết thúc | `Time_End` |
| colDetail_EmployeeCodeDoctor_Pointed | BS chỉ định | `EmployeeCodeDoctor_Pointed` |
| colDoctor_EmployeeCode | Mã NV | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |
| colDetail_NurseCode | YT (ĐD) | `NurseCode` |
| colNurse_EmployeeCode | Mã | `EmployeeCode` |
| colNurse_EmployeeName | Điều dưỡng, hộ lý,  | `EmployeeName` |
| colDetail_Note | Ghi chú | `Note` |
| colDetail_RowID | RowID | `RowID` |
| colDetail_ItemContent | Hàm lượng | `ItemContent` |
| colDetail_RowID_TruyenDich | RowID_TruyenDich | `RowID_TruyenDich` |
| col_Room | Phòng | `Room` |
| col_Palletbed | Giường | `Palletbed` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 784,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 784,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 784,3 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 1012,28 | 10×14 |
| labelControl12 | LabelControl | Ch. Đoán BĐ: |  | 112,78 | 78×16 |
| labelControl2 | LabelControl | Số giường: |  | 944,78 | 68×14 |
| labelControl20 | LabelControl | KCB BĐ: |  | 537,55 | 40×13 |
| labelControl4 | LabelControl | Số Phòng: |  | 1087,78 | 64×14 |
| labelControl18 | LabelControl | S.Thẻ: |  | 153,55 | 37×14 |
| labelControl19 | LabelControl | - |  | 342,55 | 4×13 |
| lbDiachi | LabelControl | Đ/c: |  | 169,31 | 21×13 |
| lbTileBHYT | LabelControl | -- |  | 1012,28 | 10×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 954,7 | 54×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 733,7 | 48×14 |
| labelControl16 | LabelControl | - |  | 835,7 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 616,7 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 147,7 | 42×14 |
| grBox_History | GroupBox | Lịch sử truyền dịch |  | 0,0 | 352×556 |
| butPrint | SimpleButton | In Phiếu |  | 451,7 | 82×26 |
| butNew | SimpleButton | Tiếp |  | 127,7 | 82×26 |
| butCancel | SimpleButton | Hủy Phiếu |  | 533,7 | 82×26 |
| butUndo | SimpleButton | Bỏ qua |  | 369,7 | 82×26 |
| butClose | SimpleButton | Kết Thúc |  | 615,7 | 82×26 |
| butEdit | SimpleButton | Sửa |  | 291,7 | 78×26 |
| butSave | SimpleButton |  Lưu |  | 209,7 | 82×26 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,104 | 1237×556 |