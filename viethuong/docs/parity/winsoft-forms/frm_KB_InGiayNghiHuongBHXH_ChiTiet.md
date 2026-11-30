# `frm_KB_InGiayNghiHuongBHXH_ChiTiet` — GIẤY CHỨNG NHẬN NGHỈ VIỆC HƯỞNG BHXH

- **Tiêu đề gốc trong mã:** GIẤY CHỨNG NHẬN NGHỈ VIỆC HƯỞNG BHXH
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_KB_InGiayNghiHuongBHXH_ChiTiet.cs` (loại `RibbonForm`)
- **Kích thước form:** 1034×647
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmHis_DMDonVi_CapGiayNghiHuongBHXH`](frmHis_DMDonVi_CapGiayNghiHuongBHXH.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordDiagnosisEnclosed_YHHD_View_GNO`, `p_MedicalRecordOff_BHXH_view_patientReceiveID`, `p_medicalrecord_hsba_view_phuongphapdieutri`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colGiayHuy_RowID | RowID | `RowID` |
| colGiayHuy_Serial_BHXH | Serial | `Serial_BHXH` |
| colGiayHuy_CompanyInfo | Công ty | `CompanyInfo` |
| col_HS_LoaiHS_ID | Mã | `LoaiHS_ID` |
| col_HS_LoaiHS_Ten | Nội dung | `LoaiHS_Ten` |
| col_ttdv_EmployeeCode | Mã | `EmployeeCode` |
| col_ttdv_EmployeeName | Họ && Tên | `EmployeeName` |
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtChanDoan | MemoEdit |  - Chẩn đoán: \r\n |  | 11,285 | 832×120 |
| txtLoai | TextEdit | 07 |  | 657,6 | 186×20 |
| labelControl17 | LabelControl | HS Hủy: |  | 804,13 | 46×16 |
| Properties |  | PP Điều trị |  |  |  |
| butNew | SimpleButton | Mới |  | 213,6 | 66×30 |
| butPrint | SimpleButton | In |  | 362,6 | 66×30 |
| butCancel | SimpleButton | Hủy |  | 569,6 | 75×30 |
| butEdit | SimpleButton | Sửa |  | 429,6 | 66×30 |
| butExit | SimpleButton | Thoát |  | 496,6 | 72×30 |
| butSave | SimpleButton | F3 - Lưu |  | 280,6 | 81×30 |
| labelControl13 | LabelControl | Các lần in trước |  | 0,0 | 179×18 |
| labelControl2 | LabelControl | * THÔNG TIN NGƯỜI BỆNH |  | 5,78 | 157×14 |
| labelControl5 | LabelControl | - Ngày sinh: |  | 494,102 | 65×15 |
| labelControl4 | LabelControl | - Họ và Tên: |  | 11,102 | 71×16 |
| labelControl6 | LabelControl | - Số thẻ BHYT: |  | 11,170 | 86×16 |
| labelControl7 | LabelControl | - Giới tính: |  | 669,102 | 61×16 |
| labelControl1 | LabelControl | - Mã/tên C.Ty: |  | 11,192 | 78×15 |
| labelControl3 | LabelControl | * CHẨN ĐOÁN VÀ PHƯƠNG PHÁP ĐIỀU TRỊ |  | 5,217 | 258×14 |
| labelControl72 | LabelControl | - Số ngày nghỉ : |  | 11,409 | 90×16 |
| labelControl8 | LabelControl |  từ ngày: |  | 171,409 | 50×16 |
| labelControl9 | LabelControl | đến ngày: |  | 332,409 | 54×16 |
| labelControl10 | LabelControl | * THÔNG TIN CHA, MẸ (Chỉ áp dụng đối với trẻ em dưới 7 tuổi) |  | 5,434 | 383×14 |
| labelControl11 | LabelControl | - Họ và tên cha : |  | 6,455 | 94×16 |
| labelControl12 | LabelControl | - Họ và tên mẹ : |  | 6,477 | 91×16 |
| labelControl45 | LabelControl | ICD10: |  | 11,238 | 36×15 |
| labelControl23 | LabelControl | * THÔNG TIN HÀNH CHÍNH |  | 5,500 | 142×13 |
| Properties |  | BN Không thẻ |  |  |  |
| Properties |  | Năm Sinh |  |  |  |
| labelControl28 | LabelControl | Chẩn đoán và điều trị: |  | 11,263 | 123×16 |
| labelControl22 | LabelControl | - Ngày CT: |  | 660,548 | 58×15 |
| labelControl20 | LabelControl | - Đại diện đơn vị: |  | 6,547 | 97×16 |
| labelControl21 | LabelControl | - Số sổ BHXH: |  | 307,169 | 84×16 |
| labelControl15 | LabelControl | Mẫu số: |  | 603,6 | 48×14 |
| labelControl16 | LabelControl | Số : |  | 134,10 | 24×14 |
| labelControl18 | LabelControl | ---------------------------------------------------------------------------------- |  | 11,52 | 835×18 |
| labelControl14 | LabelControl | Số serial : |  | 592,29 | 59×14 |
| labelControl27 | LabelControl | - Ngày cấp: |  | 669,125 | 66×16 |
| labelControl26 | LabelControl | - Nơi cấp: |  | 11,146 | 56×16 |
| labelControl24 | LabelControl | - Loại giấy tờ: |  | 11,125 | 78×16 |
| labelControl25 | LabelControl | - Số CCCD/Hộ chiếu: |  | 269,125 | 122×16 |
| labelControl19 | LabelControl | - Bác sỹ điều trị : |  | 6,523 | 97×16 |
| labelControl29 | LabelControl | - Ngày KB: |  | 660,522 | 59×15 |