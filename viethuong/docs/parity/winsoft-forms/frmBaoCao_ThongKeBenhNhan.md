# `frmBaoCao_ThongKeBenhNhan` — BC \| Thống kê khám bệnh

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê bệnh nhân khám chữa bệnh
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBaoCao_ThongKeBenhNhan.cs` (loại `RibbonForm`)
- **Kích thước form:** 1007×538
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê bệnh tổng hợp
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Sum_DepartmentName | Phòng khám | `DepartmentName` |
| col_Sum_Total | Số bệnh | `Total` |
| col_Sum_WorkDate | Ngày | `WorkDate` |
| col_PatientCode | Mã BN | `PatientCode` |
| col_PatientName | Tên bệnh nhân | `PatientName` |
| col_PatientGenderName | Giới tính | `PatientGenderName` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_PostingDate | Ngày khám | `CreateDate` |
| col_DepartmentName | P.Khám | `DepartmentName` |
| col_IntroName | Người GT | `IntroName` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_AmountExemption | Giảm giá | `AmountExemption` |
| col_ServiceCode | ServiceCode | `ServiceCode` |
| col_ServiceName | Dịch vụ | `ServiceName` |
| col_StatusName | Tình trạng | `StatusName` |
| col_Reason | Lý do | `Reason` |
| col_TypeReceive | Tự đến - tái khám | `TypeReceive` |
| col_PatientAge | Tuổi | `PatientAge` |
| col_PatientMobile | Số ĐT | `PatientMobile` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| pageSummary | XtraTabPage | Tổng hợp |  |  | 693×510 |
| pageList | XtraTabPage | Chi tiết bệnh nhân |  |  | 693×510 |
| butPrint | SimpleButton | In |  | 143,191 | 67×26 |
| butOK | SimpleButton | Lấy số liệu |  | 63,191 | 79×26 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1007×538 |
| groupControl2 | GroupControl | Thông số báo cáo |  | 0,0 | 303×538 |
| btnPrintGrid | SimpleButton | In theo Grid |  | 211,191 | 84×26 |
| Properties |  | Nhóm dữ liệu theo bệnh nhân |  |  |  |
| Properties |  | Lấy danh sách chỉ định từ tiếp nhận |  |  |  |
| labelControl1 | LabelControl | Dịch vụ : |  | 18,122 | 42×13 |
| labelControl3 | LabelControl | Nhóm D.Vụ : |  | 2,100 | 60×13 |