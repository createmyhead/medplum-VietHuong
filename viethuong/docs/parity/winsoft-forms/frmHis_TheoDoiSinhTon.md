# `frmHis_TheoDoiSinhTon` — THEO DÕI DẤU HIỆU SINH TỒN

- **Tiêu đề gốc trong mã:** THEO DÕI DẤU HIỆU SINH TỒN
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmHis_TheoDoiSinhTon.cs` (loại `RibbonForm`)
- **Kích thước form:** 1097×673
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `pro_Ins_SurviveSign`, `pro_ResultMedicalRecord`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Sign_RowID | ID | `RowID` |
| col_Sign_CreateDate | Ngày | `CreateDate` |
| col_Sign_Pulse | Mạch | `Pulse` |
| col_Sign_Temperature | N.Độ | `Temperature` |
| col_Sign_BloodPressure | H.Áp | `BloodPressure` |
| col_Sign_BloodPressure1 | H.Áp | `BloodPressure1` |
| col_Sign_Weight | Nặng | `Weight` |
| col_Sign_Hight | Cao | `Hight` |
| col_Sign_RefID | RefID | `RefID` |
| col_Sign_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_Sign_PatientCode | Mã BN | `PatientCode` |
| col_Sign_Breath | N.Thở | `Breath` |
| col_Sign_VongNguc | Vòng Ngực | `VongNguc` |
| col_Sign_EmployeeCodeNurse | Y tá, ĐD | `EmployeeCodeNurse` |
| col_ytadd_EmployeeCode | Mã | `EmployeeCode` |
| col_ytadd_EmployeeName | Y Tá, Điều dưỡng | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 690,7 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 690,7 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 690,7 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 919,34 | 10×14 |
| labelControl50 | LabelControl | Ng.KB: |  | 127,107 | 37×15 |
| btnPrint_PhieuChucNangSong | SimpleButton | In Phiếu |  | 1002,103 | 81×23 |
| labelControl1 | LabelControl | Ch. Đoán BĐ: |  | 85,82 | 78×16 |
| labelControl20 | LabelControl | KCB BĐ: |  | 513,59 | 40×13 |
| labelControl18 | LabelControl | S.Thẻ: |  | 126,59 | 37×14 |
| labelControl19 | LabelControl | - |  | 315,59 | 4×13 |
| lbDiachi | LabelControl | Đ/c: |  | 142,35 | 21×13 |
| lbTileBHYT | LabelControl | -- |  | 919,34 | 10×14 |
| labelControl17 | LabelControl | N.Nghiệp: |  | 846,11 | 54×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 639,11 | 48×14 |
| labelControl16 | LabelControl | - |  | 741,11 | 4×13 |
| lbNamsinh | LabelControl | N.Sinh: |  | 518,11 | 35×13 |
| lbHoten | LabelControl | Họ tên: |  | 120,11 | 42×14 |
| groupControl1 | GroupControl | Biểu Đồ Sinh Hiệu |  | 2,382 | 1093×231 |