# `frmKB_BienBanTuVong` — Biên Bản Tử Vong

- **Tiêu đề gốc trong mã:** Biên Bản Tử Vong
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_BienBanTuVong.cs` (loại `XtraForm`)
- **Kích thước form:** 880×505
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colNurse_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNurse_EmployeeName | ĐD, Thư ký y khoa, ktv, .. | `EmployeeName` |
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In B.Bản |  | 480,6 | 82×25 |
| butNew | SimpleButton | Mới |  | 156,6 | 82×25 |
| butCancel | SimpleButton | Hủy BB |  | 562,6 | 82×25 |
| butUndo | SimpleButton | Bỏ qua |  | 398,6 | 82×25 |
| butClose | SimpleButton | Kết Thúc |  | 644,6 | 82×25 |
| butEdit | SimpleButton | Sửa |  | 320,6 | 78×25 |
| butSave | SimpleButton | Lưu |  | 238,6 | 82×25 |
| labelControl25 | LabelControl | Ng.Làm việc: |  | 648,443 | 70×14 |
| Properties |  | Tư trang : |  |  |  |
| Properties |  | Tiền : |  |  |  |
| labelControl14 | LabelControl | Số xe : |  | 659,160 | 39×14 |
| labelControl12 | LabelControl | Quan hệ : |  | 643,138 | 55×14 |
| labelControl24 | LabelControl | Điều dưỡng : |  | 370,443 | 72×14 |
| labelControl23 | LabelControl | Bác sỹ : |  | 128,443 | 42×14 |
| labelControl22 | LabelControl | Giải quyết của công an : |  | 37,377 | 133×14 |
| labelControl21 | LabelControl | Tài sản của bệnh nhân : |  | 38,332 | 132×14 |
| labelControl18 | LabelControl | Ý kiến của thân nhân : |  | 45,289 | 125×14 |
| labelControl17 | LabelControl | Đã xử lý cấp cứu : |  | 70,244 | 100×14 |
| labelControl16 | LabelControl | Chẩn đoán : |  | 104,222 | 66×14 |
| labelControl15 | LabelControl | Tình trạng lúc vào viện : |  | 37,182 | 133×14 |
| labelControl13 | LabelControl | Phương tiện đưa đến : |  | 44,160 | 126×14 |
| labelControl10 | LabelControl | Số CMND : |  | 112,138 | 58×14 |
| labelControl8 | LabelControl | Địa chỉ người đưa đến : |  | 42,116 | 128×14 |
| labelControl4 | LabelControl | Họ tên người đưa đến : |  | 39,94 | 131×14 |
| labelControl3 | LabelControl | Người thân : |  | 101,72 | 69×14 |
| labelControl2 | LabelControl | Nguyên nhân : |  | 99,52 | 71×13 |
| labelControl11 | LabelControl | địa chỉ : |  | 325,28 | 42×14 |
| labelControl19 | LabelControl | N.Sinh : |  | 643,96 | 38×13 |
| labelControl9 | LabelControl | N.Sinh : |  | 643,8 | 38×13 |
| labelControl20 | LabelControl | Giới tính : |  | 743,96 | 52×14 |
| labelControl7 | LabelControl | Giới tính : |  | 743,7 | 52×14 |
| labelControl6 | LabelControl | Họ và tên : |  | 305,7 | 62×14 |
| labelControl1 | LabelControl | Ngày/giờ tử vong : |  | 66,28 | 104×14 |
| labelControl5 | LabelControl | Mã BN : |  | 133,8 | 37×13 |