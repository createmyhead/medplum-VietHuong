# `frmKB_PhieuChamSoc_AllowDate` — LẬP PHIẾU CHĂM SÓC

- **Tiêu đề gốc trong mã:** LẬP PHIẾU CHĂM SÓC
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhieuChamSoc_AllowDate.cs` (loại `XtraForm`)
- **Kích thước form:** 1264×743
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_MedicalCare_View`, `pro_ResultMedicalRecordForTreatments`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_WorkDate | Ngày | `WorkDate` |
| col_WorkHour | Giờ | `WorkHour` |
| col_FollowOnMedical | Theo dõi diễn biến | `FollowOnMedical` |
| col_PerformOnMedical | TH Y Lệnh Chăm Sóc | `PerformOnMedical` |
| col_VoteNumber | Số Phiếu | `VoteNumber` |
| col_RowID | RowID | `RowID` |
| col_todieutri_RowID | RowID | `RowID` |
| col_todieutri_WorkDate_Time | Ngày, giờ | `WorkDate_Time` |
| colNurse_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNurse_EmployeeName | ĐD, Thư ký y khoa, ktv, .. | `EmployeeName` |
| col_Times_Setup | Lần lập | `Times_Setup` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtYLenh_ChamSoc | MemoEdit | Mời bác sĩ khám bệnh |  | 10,298 | 812×268 |
| txtYLenh_ChamSoc | MemoEdit | Mời bác sĩ khám bệnh |  | 10,298 | 812×268 |
| txtBN_GioiTinh | TextEdit | Nữ |  | 752,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 752,3 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 752,3 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 1091,30 | 10×14 |
| Properties |  | In tổng đợt |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 269,5 | 74×28 |
| butContinues | SimpleButton | Mới |  | 41,5 | 80×28 |
| butSave | SimpleButton | Lưu |  | 122,5 | 72×28 |
| butEdit | SimpleButton | Sửa |  | 195,5 | 74×28 |
| butPrintMedical | SimpleButton | In phiếu |  | 407,5 | 80×28 |
| butCancel | SimpleButton | Hủy |  | 344,5 | 62×28 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainer_Main | SplitContainerControl | splitContainerControl1 |  | 0,104 | 1264×639 |
| grBox_History | GroupBox | Lịch sử diễn biến bệnh |  | 0,0 | 425×639 |
| labelControl8 | LabelControl | Ngày, giờ lập: |  | 153,7 | 74×14 |
| labelControl9 | LabelControl | Số giường: |  | 394,7 | 60×14 |
| labelControl10 | LabelControl | Buồng: |  | 567,7 | 39×14 |
| labelControl42 | LabelControl | / |  | 376,34 | 4×13 |
| labelControl4 | LabelControl | Mạch (l/p): |  | 10,33 | 60×14 |
| labelControl41 | LabelControl | N.Thở (l/p): |  | 429,33 | 66×14 |
| labelControl39 | LabelControl | HA (mmHg): |  | 271,34 | 58×13 |
| labelControl40 | LabelControl | Nh.độ(°C): |  | 145,33 | 60×14 |
| labelControl5 | LabelControl | THỰC HIỆN Y LỆNH / CHĂM SÓC |  | 4,279 | 193×14 |
| labelControl2 | LabelControl | Phiếu Điều Trị: |  | 367,58 | 88×14 |
| labelControl3 | LabelControl | THEO DÕI DIỄN BIẾN |  | 4,58 | 124×14 |
| labelControl6 | LabelControl | - Y tá (điều dưỡng): |  | 14,572 | 116×20 |
| labelControl72 | LabelControl | Số phiếu: |  | 18,8 | 52×14 |
| labelControl1 | LabelControl | Ch. Đoán BĐ: |  | 80,78 | 78×16 |
| labelControl20 | LabelControl | KCB BĐ: |  | 505,55 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 121,55 | 37×14 |
| labelControl19 | LabelControl | - |  | 310,55 | 4×13 |
| lbDiachi | LabelControl | Đ/c: |  | 137,31 | 21×13 |
| lbTileBHYT | LabelControl | -- |  | 1091,30 | 10×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 922,7 | 54×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 701,7 | 48×14 |
| labelControl16 | LabelControl | - |  | 803,7 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 584,7 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 115,7 | 42×14 |
| Properties |  | Tờ đầu |  |  |  |
| Properties |  | Tờ kế tiếp |  |  |  |
| Properties |  | Tờ cuối |  |  |  |