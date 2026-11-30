# `frmHis_DSUuDaiTuSi` — His \| Danh sách ưu đãi

- **Tiêu đề gốc trong mã:** frmDMTuSi
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_DSUuDaiTuSi.cs` (loại `Form`)
- **Kích thước form:** 1059×612
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Ưu đãi ( Khuyễn mãi) › Khai báo danh sách ưu đãi
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmHis_ImportFileExcel`](frmHis_ImportFileExcel.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_TuSi_RowID | RowID | `RowID` |
| col_TuSi_PatientCode | Mã BN | `PatientCode` |
| col_TuSi_CMND | CMND | `CMND` |
| col_TuSi_Promotions_Code | Chương trình | `Promotions_Code` |
| col_TuSi_DateOfIssue | Ngày cấp CMND | `DateOfIssue` |
| col_TuSi_PatientName | Họ và tên | `PatientName` |
| col_STT | STT | `STT` |
| col_TuSi_FromDate | Từ ngày | `FromDate` |
| col_TuSi_ToDate | Đến ngày | `ToDate` |
| col_TuSi_No_Card | Số thẻ BHYT | `No_Card` |
| col_TuSi_PatientAddress | Địa chỉ | `PatientAddress` |
| col_TuSi_PatientBirthday | Ngày sinh | `PatientBirthday` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| col_Remove | GridColumn | Xóa |  |  |  |
| btnImportExcel | SimpleButton | Import Excel |  | 965,3 | 91×23 |
| btnInGird | SimpleButton | In Gird |  | 900,3 | 64×23 |