# `frmBaoCao_TKeLuotKhamBenh` — Báo cáo & Thống kê bệnh nhân khám chữa bệnh

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê bệnh nhân khám chữa bệnh
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_TKeLuotKhamBenh.cs` (loại `RibbonForm`)
- **Kích thước form:** 1007×538
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_ViewCountPatientReceive`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Tên bệnh nhân | `PatientName` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_PatientMobile | Mobile | `PatientMobile` |
| col_Quantity | Lượt khám (tái khám) | `Quantity` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In |  | 923,4 | 75×25 |
| butOK | SimpleButton | Lấy số liệu |  | 837,4 | 85×25 |
| groupControl2 | GroupControl | Danh sách bệnh nhân khám (tái khám) |  | 0,0 | 1007×538 |