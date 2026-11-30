# `frmKB_PhongLuu` — His \| Phòng Cấp Cứu

- **Tiêu đề gốc trong mã:** Khám chữa bệnh - điều trị
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhongLuu.cs` (loại `RibbonForm`)
- **Kích thước form:** 1242×552
- **Mở từ menu:** Khám Bệnh › Khám bệnh - Nghiệp vụ › Lưu Bệnh (Cấp cứu)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmCaptureDocument`](frmCaptureDocument.md), [`frmHIS_KeToaThuocTuTruc_PK`](frmHIS_KeToaThuocTuTruc_PK.md), [`frmHis_ChuyenVien`](frmHis_ChuyenVien.md), [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmHis_TheoDoiSinhTon`](frmHis_TheoDoiSinhTon.md), [`frmKB_BienBanHoiChan`](frmKB_BienBanHoiChan.md), [`frmKB_BienBanTuVong`](frmKB_BienBanTuVong.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_DiUng`](frmKB_DiUng.md), [`frmKB_GiayXinRaVien`](frmKB_GiayXinRaVien.md), [`frmKB_PhieuChamSoc_AllowDate`](frmKB_PhieuChamSoc_AllowDate.md), [`frmKB_PhieuDieuTri_AllowDate`](frmKB_PhieuDieuTri_AllowDate.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmPL_KeToaThuoc`](frmPL_KeToaThuoc.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_View_Obj_ReceiveID`, `pro_CheckMedicalEmergency`, `pro_Ins_MedicalEmergency`, `pro_Ins_MedicalEmergencyOut`, `pro_Ins_SurviveSign`, `pro_PatientWaitingEmergency`, `pro_UpdPatients`, `pro_View_Treatment_Costs`, `pro_View_Treatment_Emergency`, `pro_WaitingForEmergency`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ICD10_RowID | Mã ICD10 | `RowID` |
| col_ICD10_DiagnosisCode | Mã | `DiagnosisCode` |
| col_ICD10_DiagnosisName |  Tên bệnh | `DiagnosisName` |
| col_ICD10_DiagnosisNameFull | DiagnosisNameFull | `DiagnosisNameFull` |
| colICD10_vv_RowID | RowID | `RowID` |
| colICD10_vv_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_vv_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_vv_DiagnosisNameFull | Tên bệnh | `DiagnosisNameFull` |
| colICD10_KT_vv_RowID | RowID | `RowID` |
| colICD10_KT_vv_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_KT_vv_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_KT_vv_DiagnosisNameFull | Tên bệnh | `DiagnosisNameFull` |
| colNB_EmployeeCode | Mã NV | `EmployeeCode` |
| colNB_EmployeeName | Họ và tên | `EmployeeName` |
| col_List_ReceiveID | ReceiveID | `PatientReceiveID` |
| col_List_IdentityNo | STT | `STT` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_GenderName | Giới | `GenderName` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientBirthyear | Năm | `PatientBirthyear` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_CreateDate | Ngày vào | `CreateDate` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_Status | Tinh trang | `Status` |
| col_List_ObjectCode | Đối tượng | `ObjectCode` |
| col_List_ObjectCard | Check Thẻ BHYT | `ObjectCard` |
| col_List_PatientType | Loại BN | `PatientType` |
| col_List_SuggestedID | ReceiptID | `ReceiptID` |
| col_List_MedicalEmergencyCode | MedicalEmergencyCode | `MedicalEmergencyCode` |
| col_List_DepartmentName | Khoa/Phòng | `DepartmentName` |
| col_Previous_PostingDate | Ngày | `PostingDate` |
| col_Previous_DepartmentName | Phòng | `DepartmentName` |
| col_Previous_ICD10 | ICD10 | `ICD10` |
| col_PatientReceiveID | Mã đăng ký khám bệnh | `PatientReceiveID` |
| col_Previous_Symptoms | Chẩn đoán | `Symptoms` |
| col_Previous_PatientAge | Tuổi | `PatientAge` |
| col_Previous_ObjectName | Đối tượng | `ObjectName` |
| col_Previous_PatientCode | Mã BN | `PatientCode` |
| col_ICD10_rv_RowID | Mã ICD10 | `RowID` |
| col_ICD10_rv_DiagnosisName |  Tên bệnh | `DiagnosisName` |
| col_ICD10_rv_DiagnosisCode | Mã | `DiagnosisCode` |
| col_ICD10_rv_DiagnosisNameFull | Tên bệnh | `DiagnosisNameFull` |
| colICD10_rv_RowID | RowID | `RowID` |
| colICD10_rv_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_rv_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_rv_DiagnosisNameFull | Tên bệnh | `DiagnosisNameFull` |
| colICD10_KT_rv_RowID | RowID | `RowID` |
| colICD10_KT_rv_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10_KT_rv_DiagnosisName | Nội dung | `DiagnosisName` |
| colICD10_KT_rv_DiagnosisNameFull | Tên bệnh | `DiagnosisNameFull` |
| colBS_EmployeeCode | Mã BS | `EmployeeCode` |
| colBS_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtNgayvv |  | __/__/____ |  | 103,24 | 86×21 |
| txtGiorv | MaskedTextBox | __:__ |  | 207,25 | 42×21 |
| txtNgaydieutri | TextEdit | 0 |  | 305,25 | 31×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 8,103 | 34×14 |
| lbTileBHYT | LabelControl | BHYT  |  | 8,103 | 34×14 |
| lbTileBHYT | LabelControl | BHYT  |  | 8,103 | 34×14 |
| lbTileBHYT | LabelControl | BHYT  |  | 8,103 | 34×14 |
| lbGioitinh01 | LabelControl | Nữ |  | 134,61 | 12×13 |
| lbGioitinh01 | LabelControl | Nam |  | 134,61 | 12×13 |
| lbGioitinh01 | LabelControl | Khác |  | 134,61 | 12×13 |
| txtNgayrv | MaskedTextBox | /__/ |  | 87,25 | 76×21 |
| txtGiorv | MaskedTextBox | : |  | 207,25 | 42×21 |
| txtNgaydieutri | TextEdit | 0 |  | 305,25 | 31×20 |
| lbBMI | LabelControl | (  |  | 513,138 | 18×13 |
| lbBMI | LabelControl | (  |  | 513,138 | 18×13 |
| lbBMI | LabelControl | (  |  | 513,138 | 18×13 |
| lbBMI | LabelControl | (  |  | 513,138 | 18×13 |
| lbBMI | LabelControl | (  |  | 513,138 | 18×13 |
| lbBMI | LabelControl | (  |  | 513,138 | 18×13 |
| grMain | GroupControl | II. Thông tin vào |  | 0,0 | 578×527 |
| btnCancelHSLuu | SimpleButton | Hủy HS |  | 501,497 | 74×23 |
| labelControl35 | LabelControl | P.Pháp Đ.Trị: |  | 28,256 | 72×14 |
| labelControl6 | LabelControl | Triệu chứng: |  | 29,234 | 71×14 |
| lbBMI | LabelControl | BMI |  | 513,138 | 18×13 |
| labelControl17 | LabelControl | Lý do khám: |  | 42,181 | 58×13 |
| labelControl11 | LabelControl | Nhận bệnh: |  | 36,72 | 64×14 |
| labelControl1 | LabelControl | ICD 10 kèm theo: |  | 16,342 | 84×13 |
| col_ICD10_Remove | GridColumn | Xóa |  |  |  |
| butContinues | SimpleButton | Tiếp |  | 103,497 | 62×23 |
| butNew | SimpleButton | Nhận bệnh |  | 166,497 | 88×23 |
| labelControl18 | LabelControl | Ch.Cao (Cm): |  | 351,116 | 66×13 |
| butSave | SimpleButton | Lưu |  | 281,497 | 68×23 |
| labelControl5 | LabelControl | C.Nặng (Kg): |  | 346,138 | 71×14 |
| butUndo | SimpleButton | Bỏ Qua |  | 419,497 | 68×23 |
| butEdit | SimpleButton | Sửa |  | 350,497 | 68×23 |
| labelControl4 | LabelControl | HA (mmHg): |  | 359,51 | 58×13 |
| labelControl3 | LabelControl | Nh.Độ (°C): |  | 352,94 | 65×14 |
| labelControl2 | LabelControl | Nh.Tim (l/p): |  | 357,28 | 60×13 |
| labelControl10 | LabelControl | ICD 10: |  | 63,320 | 37×13 |
| labelControl9 | LabelControl | Chẩn đoán sơ bộ: |  | 4,298 | 96×14 |
| labelControl8 | LabelControl | Dị ứng: |  | 60,138 | 40×14 |
| labelControl15 | LabelControl | Nhận từ: |  | 51,50 | 49×14 |
| labelControl14 | LabelControl | Giờ vào : |  | 195,27 | 48×14 |
| labelControl13 | LabelControl | Ngày vào: |  | 50,27 | 50×13 |
| labelControl21 | LabelControl | Đ.Thoại: |  | 338,212 | 46×14 |
| labelControl20 | LabelControl | Địa chỉ: |  | 345,234 | 39×14 |
| labelControl19 | LabelControl | Họ tên: |  | 342,191 | 42×14 |
| labelControl16 | LabelControl | Ng. Thân: |  | 336,168 | 48×13 |
| labelControl7 | LabelControl | Tiền sử: |  | 55,94 | 45×14 |
| butCancel | SimpleButton | Hủy HS Ra viện |  | 205,497 | 122×23 |
| butPrint | SimpleButton | CP điều trị |  | 119,497 | 85×23 |
| grWaitingList | GroupControl | Danh sách chờ khám/đã khám |  | 0,0 | 319×190 |
| labelControl12 | LabelControl | ~ |  | 149,31 | 8×13 |
| labelControl22 | LabelControl | Ngày : |  | 13,31 | 32×13 |
| checkDone | RadioButton | Kết thúc |  | 191,5 | 73×18 |
| checkCompleted | RadioButton | Đang điều trị |  | 96,5 | 95×18 |
| checkWaiting | RadioButton | Đang chờ |  | 17,5 | 77×18 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1242×552 |
| grPreviousList | GroupControl | Lịch sử khám |  | 0,201 | 319×167 |
| col_Previous_PatientName | GridColumn | Họ tên |  |  |  |
| grInfoPatient | GroupControl | I. Hành Chánh |  | 0,0 | 319×201 |
| Properties |  | C.Cứu |  |  |  |
| Properties |  | Giấy chuyển viện |  |  |  |
| labelControl36 | LabelControl | - Đến : |  | 164,144 | 34×13 |
| labelControl26 | LabelControl | : |  | 74,144 | 4×13 |
| labelControl29 | LabelControl | : |  | 74,163 | 4×13 |
| labelControl30 | LabelControl | : |  | 74,126 | 4×13 |
| labelControl32 | LabelControl | - Từ ngày |  | 8,143 | 54×14 |
| labelControl33 | LabelControl | - Số thẻ |  | 8,125 | 45×14 |
| labelControl34 | LabelControl | - Nơi ĐK KCB |  | 8,163 | 61×13 |
| labelControl27 | LabelControl | : |  | 124,98 | 4×13 |
| labelControl28 | LabelControl | : |  | 124,79 | 4×13 |
| labelControl23 | LabelControl | : |  | 124,61 | 4×13 |
| labelControl24 | LabelControl | : |  | 124,43 | 4×13 |
| labelControl25 | LabelControl | : |  | 124,24 | 4×13 |
| Properties |  | T.Tuyến |  |  |  |
| lbDenngay | LabelControl | ... |  | 199,144 | 12×13 |
| lbTungay | LabelControl | ... |  | 83,144 | 12×13 |
| lbNoiDKKCB | LabelControl | ... |  | 83,163 | 12×13 |
| lbSothe | LabelControl | ... |  | 83,126 | 12×13 |
| lbTileBHYT | LabelControl |  0 %  |  | 8,103 | 34×14 |
| lbDiachi | LabelControl | Địa chỉ |  | 76,97 | 35×14 |
| lbGioitinh | LabelControl | Phái |  | 76,61 | 20×13 |
| lbTuoi | LabelControl | Tuổi :  |  | 196,80 | 36×14 |
| lbNamsinh | LabelControl | N.Sinh |  | 76,79 | 31×13 |
| lbHoten | LabelControl | Họ tên |  | 76,42 | 38×14 |
| lbDiachi01 | LabelControl | ... |  | 134,98 | 12×13 |
| lbGioitinh01 | LabelControl | ... |  | 134,61 | 12×13 |
| lbTuoi01 | LabelControl | ... |  | 237,81 | 12×13 |
| lbNamsinh01 | LabelControl | ... |  | 134,79 | 12×13 |
| lbHoten01 | LabelControl | ... |  | 134,43 | 9×13 |
| lbMabn01 | LabelControl | ...  |  | 134,24 | 12×13 |
| lbMabn | LabelControl | Mã số |  | 76,23 | 31×14 |
| tool_menuOption | ToolStrip | Menu chỉ định |  | 0,0 | 917×27 |
| tool_ChiDinhDV | ToolStripButton | C.Định |  |  | 72×24 |
| tool_ToaThuoc | ToolStripButton | Toa Thuốc Về |  |  | 118×24 |
| tool_ChuyenVien | ToolStripButton | Chuyển viện |  |  | 108×24 |
| tool_ToaThuoc_TuTruc | ToolStripButton | Thuốc Tủ Trực |  |  | 121×24 |
| toolStripDropDown_Help | ToolStripDropDownButton | Tiện ích |  |  | 89×24 |
| toolHelp_ToDieuTri | ToolStripMenuItem | Phiếu theo dõi điều trị |  |  | 225×24 |
| toolHelp_PhieuChamSoc | ToolStripMenuItem | Phiếu chăm sóc |  |  | 225×24 |
| toolHelp_SinhHieu | ToolStripMenuItem | Sinh hiệu |  |  | 225×24 |
| toolHelp_BBTuVong | ToolStripMenuItem | Biên bản tử vong |  |  | 225×24 |
| toolHelp_BBHoiChan | ToolStripMenuItem | Biên bản hội chẩn |  |  | 225×24 |
| toolHelp_DiUng | ToolStripMenuItem | Dị ứng |  |  | 225×24 |
| toolHelp_GiayXinRaVien | ToolStripMenuItem | Giấy xin ra viện |  |  | 225×24 |
| toolHelp_PhieuKB | ToolStripMenuItem | Phiếu khám bệnh |  |  | 225×24 |
| toolHelp_FileHoSo | ToolStripMenuItem | File Hồ Sơ |  |  | 225×24 |
| toolHelp_HSNgoaiTru | ToolStripMenuItem | Hồ sơ ngoại trú |  |  | 225×24 |
| grOut | GroupControl | III. Thông Tin Ra |  | 0,0 | 339×527 |
| btnCloseHS | SimpleButton | Đóng HS |  | 42,497 | 76×23 |
| labelControl39 | LabelControl | K.Q điều trị: |  | 18,74 | 66×14 |
| labelControl38 | LabelControl | Số ngày : |  | 252,27 | 52×14 |
| labelControl31 | LabelControl | Giờ ra: |  | 169,27 | 35×14 |
| labelControl37 | LabelControl | Ngày ra: |  | 42,28 | 42×13 |
| labelControl43 | LabelControl | Số lưu trữ: |  | 24,52 | 60×14 |
| labelControl41 | LabelControl | Bệnh KT: |  | 33,117 | 51×14 |
| labelControl45 | LabelControl | Ghi chú: |  | 45,269 | 39×13 |
| labelControl44 | LabelControl | Xử trí: |  | 50,247 | 34×14 |
| labelControl42 | LabelControl | Bác sĩ điều trị: |  | 8,225 | 76×14 |
| labelControl40 | LabelControl | Bệnh chính: |  | 19,95 | 65×14 |