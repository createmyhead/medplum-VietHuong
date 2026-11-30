# `frmKB_PivotTKeTheoBSY` — BC \| Thống kê bác sĩ thực hiện theo ca

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_PivotTKeTheoBSY.cs` (loại `RibbonForm`)
- **Kích thước form:** 897×546
- **Mở từ menu:** Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê khám bệnh && dịch vụ theo ca; Báo cáo › PageGroup_BCao02 › Thống kê thuốc - dịch vụ › Thống kê khám bệnh && dịch vụ theo bác sỹ
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colPhong_DepartmentCode | EmployeeCode | `DepartmentCode` |
| colPhong_DepartmentName | Phòng | `DepartmentName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| val |  | Ngày |  |  |  |
| val2 |  | Ca |  |  |  |
| val3 |  | Thứ |  |  |  |
| val4 |  | Bác sỹ |  |  |  |
| val5 |  | Loại dịch vụ |  |  |  |
| val6 |  | Tên dịch vụ |  |  |  |
| val7 |  | Số lượng |  |  |  |
| val8 |  | Thành Tiền |  |  |  |
| val9 |  | Bác sỹ |  |  |  |
| val10 |  | Ngày |  |  |  |
| val11 |  | Họ và tên |  |  |  |
| val12 |  | Gới tính |  |  |  |
| val13 |  | Năm sinh |  |  |  |
| val14 |  | Địa chỉ |  |  |  |
| val15 |  | Số HĐ |  |  |  |
| val16 |  | Loại dịch vụ |  |  |  |
| val17 |  | Tên dịch vụ |  |  |  |
| val18 |  | Đơn giá |  |  |  |
| groupControl2 | GroupControl | Thông tin xem dữ liệu báo cáo |  | 0,0 | 897×546 |
| Properties |  | DVKT đã thực hiện |  |  |  |
| Properties |  | Đã thanh toán |  |  |  |
| labelControl3 | LabelControl | Nhóm DV: |  | 22,82 | 47×13 |
| labelControl4 | LabelControl | Loại DV: |  | 24,110 | 45×14 |
| labelControl1 | LabelControl | Phòng: |  | 35,365 | 34×13 |
| labelControl19 | LabelControl | Bác sỹ: |  | 31,388 | 38×14 |
| butClearAll | SimpleButton | Xóa chọn |  | 235,491 | 84×26 |
| butPrint | SimpleButton | File Excel |  | 155,491 | 79×26 |
| butOK | SimpleButton | Xem số liệu |  | 59,491 | 95×26 |