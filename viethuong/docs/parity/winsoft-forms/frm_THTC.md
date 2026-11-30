# `frm_THTC` — TC \| Báo Cáo Tiêm Chủng!

- **Tiêu đề gốc trong mã:** Tình hình tiêm chủng
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_THTC.cs` (loại `Form`)
- **Kích thước form:** 858×380
- **Mở từ menu:** Tiêm Chủng › Tiêm chủng - Thực hiện › Báo cáo tiêm Vaccin
- **Phân hệ kế hoạch:** Tiêm chủng · Luồng A · Mục 5.12 · GĐ A6
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `pro_BCTHTC`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientGender | Giới tính | `PatientGender` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_ProvincialName | Tỉnh, TP | `ProvincialName` |
| col_WardName | Quận, Huyện | `WardName` |
| col_DistrictName | Xã, Phường | `DistrictName` |
| col_PatientAddress | Địa chỉ nơi ở hiện nay | `PatientAddress` |
| col_WorkDate | Ngày tiêm chủng | `WorkDate` |
| col_ServiceName | Loại vaccine | `ServiceName` |
| col_DoseNoName | Mũi tiêm thử | `DoseNoName` |
| col_Note | Ghi chú | `Note` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | File Excel |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |