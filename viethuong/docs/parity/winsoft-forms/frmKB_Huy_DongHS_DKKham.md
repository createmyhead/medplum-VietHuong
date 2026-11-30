# `frmKB_Huy_DongHS_DKKham` — Cập nhật trạng thái đóng HS Khám bệnh

- **Tiêu đề gốc trong mã:** Cập nhật trạng thái HSBA
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_Huy_DongHS_DKKham.cs` (loại `XtraForm`)
- **Kích thước form:** 843×181
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cập nhật trạng thái đóng HS Khám bệnh
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_MedicalRecord_hsba_view_allow_receiveID_recordCode`, `pro_CheckPatient_ThanhToanDot`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colNamVV_YYYY | Năm | `YYYY` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbThanhToanDot | LabelControl | BỆNH NHÂN TT THEO ĐỢT. |  | 369,122 | 9×13 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN TT THEO ĐỢT VÀ ĐIỀU TRỊ TỦY. |  | 369,122 | 9×13 |
| lbThanhToanDot | LabelControl | BỆNH NHÂN ĐIỀU TRỊ TỦY. |  | 369,122 | 9×13 |
| lbTileBHYT | LabelControl | BHYT  |  | 21,107 | 9×13 |
| lbTileBHYT | LabelControl | ... |  | 21,107 | 9×13 |
| lbThanhToanDot | LabelControl | ... |  | 369,122 | 9×13 |
| labelControl13 | LabelControl | Ng.Vào: |  | 391,12 | 39×13 |
| butFind | SimpleButton | Tìm |  | 327,9 | 54×20 |
| labelControl50 | LabelControl | Mã quyền lợi: |  | 540,100 | 72×14 |
| labelControl16 | LabelControl | Mã BN:  |  | 119,12 | 37×13 |
| labelControl4 | LabelControl | đến: |  | 334,100 | 25×14 |
| labelControl3 | LabelControl | Từ ngày:  |  | 102,100 | 54×14 |
| labelControl5 | LabelControl | Phòng: |  | 627,12 | 34×13 |
| labelControl2 | LabelControl | Đối tượng:  |  | 93,121 | 63×14 |
| labelControl9 | LabelControl | Ngày ra: |  | 317,78 | 42×13 |
| labelControl10 | LabelControl | Số thẻ BHYT: |  | 536,77 | 76×14 |
| labelControl1 | LabelControl | Ngày vào:  |  | 103,78 | 53×13 |
| labelControl11 | LabelControl | Địa Chỉ:  |  | 112,55 | 44×14 |
| labelControl8 | LabelControl | Ngày sinh: |  | 636,34 | 51×13 |
| labelControl6 | LabelControl | Họ tên:  |  | 110,33 | 46×14 |
| labelControl7 | LabelControl | Giới tính: |  | 484,33 | 48×14 |
| chkStatus_Medical | CheckBox | Đóng hồ sơ |  | 747,9 | 81×17 |
| butEdit | SimpleButton | Sửa |  | 374,5 | 81×25 |
| butCancel | SimpleButton | Thoát |  | 538,5 | 81×25 |
| butNew | SimpleButton | Tiếp |  | 292,5 | 81×25 |
| butSave | SimpleButton | Cập nhật |  | 456,5 | 81×25 |
| labelControl30 | LabelControl | - |  | 243,11 | 4×13 |