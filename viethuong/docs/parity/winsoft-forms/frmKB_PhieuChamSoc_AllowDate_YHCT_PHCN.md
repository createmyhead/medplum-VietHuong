# `frmKB_PhieuChamSoc_AllowDate_YHCT_PHCN` — LẬP PHIẾU CHĂM SÓC

- **Tiêu đề gốc trong mã:** LẬP PHIẾU CHĂM SÓC
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhieuChamSoc_AllowDate_YHCT_PHCN.cs` (loại `XtraForm`)
- **Kích thước form:** 1298×743
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_Medical_ObjMedicalRecordFor_Code`, `p_suggested_view_chidinh_group_date`, `pro_MedicalCare_View`, `pro_ResultMedicalRecordForTreatments`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_WorkDate | Ngày | `WorkDate` |
| col_WorkHour | Giờ | `WorkHour` |
| col_FollowOnMedical | Theo dõi diễn biến | `FollowOnMedical` |
| col_PerformOnMedical | TH Y Lệnh Chăm Sóc | `PerformOnMedical` |
| col_VoteNumber | Số Phiếu | `VoteNumber` |
| col_RowID | RowID | `RowID` |
| col_Times_Setup | Lần lập | `Times_Setup` |
| colHIS_CD_WorkDateOrder | Ngày_YL | `WorkDateOrder` |
| colHIS_CD_isNgay_BD | Ngày CĐ BĐ | `isNgay_BD` |
| colHis_CD_EmployeeCodeDoctor | BS CĐ | `EmployeeCodeDoctor` |
| col_todieutri_RowID | RowID | `RowID` |
| col_todieutri_WorkDate_Time | Ngày, giờ | `WorkDate_Time` |
| colNurse_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNurse_EmployeeName | ĐD, Thư ký y khoa, ktv, .. | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtYLenh_ChamSoc | MemoEdit | Mời bác sĩ khám bệnh |  | 10,319 | 846×280 |
| txtYLenh_ChamSoc | MemoEdit | Mời bác sĩ khám bệnh |  | 10,319 | 846×280 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 752,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 752,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 752,3 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 1125,30 | 10×14 |
| Properties |  | In tổng đợt |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 288,6 | 74×28 |
| butContinues | SimpleButton | Mới |  | 60,6 | 80×28 |
| butSave | SimpleButton | Lưu |  | 141,6 | 72×28 |
| butEdit | SimpleButton | Sửa |  | 214,6 | 74×28 |
| butPrintMedical | SimpleButton | In phiếu |  | 426,6 | 80×28 |
| butCancel | SimpleButton | Hủy |  | 363,6 | 62×28 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainer_Main | SplitContainerControl | splitContainerControl1 |  | 0,104 | 1298×639 |
| grBox_History | GroupBox | Lịch sử diễn biến bệnh |  | 0,0 | 425×639 |
| labelControl12 | LabelControl | Ngày TH: |  | 27,54 | 45×13 |
| labelControl7 | LabelControl | Y tá, ĐD, KTV: |  | 525,8 | 70×13 |
| Properties |  | Tờ/ ngày đầu |  |  |  |
| Properties |  | Tờ/ ngày kế tiếp |  |  |  |
| Properties |  | Tờ/ ngày cuối |  |  |  |
| labelControl8 | LabelControl | Ngày, giờ lập: |  | 258,54 | 74×14 |
| labelControl9 | LabelControl | Số giường: |  | 148,30 | 60×14 |
| labelControl10 | LabelControl | Buồng: |  | 273,30 | 39×14 |
| labelControl42 | LabelControl | / |  | 337,8 | 4×13 |
| labelControl4 | LabelControl | Mạch (l/p): |  | 13,8 | 60×14 |
| labelControl41 | LabelControl | N.Thở (l/p): |  | 389,8 | 66×14 |
| labelControl39 | LabelControl | HA (mmHg): |  | 232,8 | 58×13 |
| labelControl40 | LabelControl | Nh.độ(°C): |  | 123,8 | 60×14 |
| labelControl5 | LabelControl | THỰC HIỆN Y LỆNH / CHĂM SÓC |  | 4,299 | 193×14 |
| labelControl2 | LabelControl | Phiếu Điều Trị: |  | 507,96 | 88×14 |
| labelControl3 | LabelControl | THEO DÕI DIỄN BIẾN |  | 4,103 | 124×14 |
| labelControl72 | LabelControl | Số phiếu: |  | 22,30 | 52×14 |
| labelControl1 | LabelControl | Ch. Đoán BĐ: |  | 80,78 | 78×16 |
| labelControl20 | LabelControl | KCB BĐ: |  | 505,55 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 121,55 | 37×14 |
| labelControl19 | LabelControl | - |  | 310,55 | 4×13 |
| lbDiachi | LabelControl | Đ/c: |  | 137,31 | 21×13 |
| lbTileBHYT | LabelControl | -- |  | 1125,30 | 10×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 922,7 | 54×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 701,7 | 48×14 |
| labelControl16 | LabelControl | - |  | 803,7 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 584,7 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 115,7 | 42×14 |