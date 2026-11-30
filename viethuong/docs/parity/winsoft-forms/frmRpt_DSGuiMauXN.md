# `frmRpt_DSGuiMauXN` — XN \| Thống kê gửi mẫu xét nghiệm

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmRpt_DSGuiMauXN.cs` (loại `RibbonForm`)
- **Kích thước form:** 880×487
- **Mở từ menu:** Xét nghiệm › XN - Danh mục › Báo cáo XN › Thống kê gửi mẫu xét nghiệm
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_DTListResultLabSend`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_WorkDate | Ngày gửi | `WorkDate` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientMobile | Số điện thoại | `PatientMobile` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_GenderName | Giới tính | `GenderName` |
| col_ServiceName | Tên dịch vụ | `ServiceName` |
| col_UnitPrice | Giá PK | `UnitPrice` |
| col_SampleTransferPrice | Giá gửi mẫu | `SampleTransferPrice` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông Tin Lọc Dữ Liệu |  | 0,0 | 880×487 |
| butPrint_Excel | SimpleButton | In BC |  | 427,4 | 68×31 |
| labelControl4 | LabelControl | đến ngày: |  | 167,13 | 55×14 |
| labelControl9 | LabelControl | Từ ngày: |  | 3,13 | 50×14 |
| butOK | SimpleButton | Lấy số liệu |  | 336,4 | 90×31 |
| butPrintGrid | SimpleButton | In Gird |  | 496,4 | 90×31 |