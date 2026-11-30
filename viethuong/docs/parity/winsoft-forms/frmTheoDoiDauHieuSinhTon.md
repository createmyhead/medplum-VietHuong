# `frmTheoDoiDauHieuSinhTon` —  Dấu Hiệu Sinh Tồn

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Statistics/frmTheoDoiDauHieuSinhTon.cs` (loại `RibbonForm`)
- **Kích thước form:** 890×398
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Theo dõi dấu hiệu sinh tồn
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_View_DauHieuSinhTon`, `pro_View_DauHieuSinhTonForPatient`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Part_RowID | Mã | `RowID` |
| col_Part_DepartmentCode | Mã Khoa Phòng | `DepartmentCode` |
| col_Part_DepartmentName | Khoa phòng | `DepartmentName` |
| col_Part_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| col_Part_Hide | Hide | `Hide` |
| col_result_PatientCode | Mã BN | `PatientCode` |
| col_result_PatientName | Họ và Tên | `PatientName` |
| col_result_CreateDate | Ngày | `CreateDate` |
| col_result_ResultS | Sáng | `ResultS` |
| col_result_ResultC | Chiều | `ResultC` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| groupControl2 | GroupControl | Thông số |  | 0,0 | 247×398 |
| labelControl3 | LabelControl | Khoa phòng : |  | 3,75 | 64×13 |
| butPrint | SimpleButton | In |  | 154,139 | 86×28 |
| butOK | SimpleButton | Lấy số liệu |  | 70,139 | 83×28 |
| labelControl2 | LabelControl | Đến ngày : |  | 11,53 | 54×13 |
| labelControl4 | LabelControl | Tiêu đề : |  | 23,97 | 42×13 |
| labelControl1 | LabelControl | Từ ngày : |  | 18,31 | 47×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 890×398 |
| groupControl1 | GroupControl | Dữ liệu |  | 0,0 | 638×398 |