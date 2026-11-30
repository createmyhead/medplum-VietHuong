# `frmKB_PhieuDieuTri_AllowDate_YHCT_PHCN` — LẬP PHIẾU THEO DÕI ĐIỀU TRỊ

- **Tiêu đề gốc trong mã:** LẬP PHIẾU THEO DÕI ĐIỀU TRỊ
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhieuDieuTri_AllowDate_YHCT_PHCN.cs` (loại `XtraForm`)
- **Kích thước form:** 1264×743
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_Medical_ObjMedicalRecordFor_Code`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object_AllowDate`, `p_PPDT_MedicalPrescription_View`, `p_RealMedicines_Get_History_Detail_ForDate`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `p_suggested_view_chidinh_group_date`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_MedicalTreatments_View`, `pro_ResultMedicalRecordForTreatments`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colHis_WorkDate | Ngày | `WorkDate` |
| colHis_WorkHour | Giờ | `WorkHour` |
| colHis_EmployeeCodeNurse | Bác sĩ | `EmployeeCodeNurse` |
| colRefNurse_EmployeeCode | Mã | `EmployeeCode` |
| colRefNurse_EmployeeName | Y tá (ĐD) | `EmployeeName` |
| colHis_VoteNumber | Số Phiếu | `VoteNumber` |
| colHis_RowID | RowID | `RowID` |
| colHis_Data_DateFrom | Từ ngày, giờ | `Data_DateFrom` |
| colHis_Data_DateTo | Đến ngày, giờ | `Data_DateTo` |
| colHis_Times_Setup | Lần lập | `Times_Setup` |
| colDSLap_PatientCode | Mã BN | `PatientCode` |
| colDSLap_PatientName | Họ và tên | `PatientName` |
| colDSLap_Ngay_vv | Ngày VV | `Ngay_vv` |
| colDSLap_WorkDate_Time | Ngày giờ lập | `WorkDate_Time` |
| gridColumn4 | Mã | `EmployeeCode` |
| gridColumn5 | Y tá (ĐD) | `EmployeeName` |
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
| txtBN_GioiTinh | TextEdit | Nữ |  | 757,7 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 757,7 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 757,7 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 1090,34 | 10×14 |
| Properties |  | In tổng đợt |  |  |  |
| butUndo | SimpleButton | Bỏ Qua |  | 295,7 | 74×26 |
| butContinues | SimpleButton | Mới |  | 86,7 | 63×26 |
| butSave | SimpleButton | Lưu |  | 149,7 | 72×26 |
| butEdit | SimpleButton | Sửa |  | 221,7 | 74×26 |
| butPrintMedical | SimpleButton | In phiếu |  | 431,7 | 80×26 |
| butCancel | SimpleButton | Hủy |  | 369,7 | 62×26 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainer_Main | SplitContainerControl | splitContainerControl1 |  | 0,109 | 1264×634 |
| grBox_History | GroupBox | Lịch sử && DS BN Lập Phiếu ĐT |  | 0,0 | 432×634 |
| xtraTabPage_LichSuLapPhieu | XtraTabPage | Lịch sử lập phiếu |  |  | 420×585 |
| xtraTabPage_DSBNLapPhieu | XtraTabPage | DS BN khác đã lập phiếu |  |  | 420×585 |
| labelControl7 | LabelControl | Ngày: |  | 9,7 | 33×16 |
| labelControl11 | LabelControl | Phiếu đã lập: |  | 5,106 | 70×14 |
| Properties |  | Dữ liệu theo BV01 |  |  |  |
| Properties |  | Dữ liệu theo Th.Gian |  |  |  |
| Properties |  | Tờ/ ngày đầu |  |  |  |
| Properties |  | Tờ/ ngày kế tiếp |  |  |  |
| Properties |  | Tờ/ ngày cuối |  |  |  |
| labelControl10 | LabelControl | đến |  | 413,56 | 21×14 |
| labelControl4 | LabelControl | Buồng: |  | 287,9 | 39×14 |
| labelControl2 | LabelControl | Giường: |  | 154,9 | 43×14 |
| labelControl5 | LabelControl | THỰC HIỆN Y LỆNH/ CHỈ ĐỊNH |  | 432,129 | 180×14 |
| labelControl3 | LabelControl | THEO DÕI DIỄN BIẾN |  | 8,128 | 124×14 |
| labelControl6 | LabelControl | Bác sĩ/ Người TH: |  | 413,10 | 95×14 |
| labelControl9 | LabelControl | Th.gian từ: |  | 222,56 | 62×14 |
| labelControl12 | LabelControl | Ngày CĐ: |  | 28,33 | 47×13 |
| labelControl8 | LabelControl | Ngày, giờ lập: |  | 284,33 | 74×14 |
| labelControl72 | LabelControl | Số phiếu: |  | 23,9 | 52×14 |
| labelControl1 | LabelControl | Ch. Đoán BĐ: |  | 85,82 | 78×16 |
| labelControl20 | LabelControl | KCB BĐ: |  | 510,59 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 126,59 | 37×14 |
| labelControl19 | LabelControl | - |  | 315,59 | 4×13 |
| lbDiachi | LabelControl | Đ/c: |  | 142,35 | 21×13 |
| lbTileBHYT | LabelControl | -- |  | 1090,34 | 10×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 927,11 | 54×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 706,11 | 48×14 |
| labelControl16 | LabelControl | - |  | 808,11 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 589,11 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 120,11 | 42×14 |