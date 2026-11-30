# `frmDuoc_BCThuocKhangSinh` — Dược \| Báo cáo thuốc kháng sinh/ KSĐB

- **Tiêu đề gốc trong mã:** Báo cáo nhập xuất tồn kho
- **File nguồn:** `e.Medical/winHIS.Statistics/frmDuoc_BCThuocKhangSinh.cs` (loại `XtraForm`)
- **Kích thước form:** 895×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Kho dược - nhà thuốc › Báo cáo thuốc kháng sinh/ KSĐB
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_ItemName | Tên Thuốc | `ItemName` |
| col_ItemContent | Hàm lượng | `ItemContent` |
| col_ActiveName | Hoạt chất | `ActiveName` |
| col_Quantity | Số lượng | `Quantity` |
| col_EmployeeNameDoctor | BS Kê toa | `EmployeeNameDoctor` |
| col_ItemCode_KT | MA_HH_KT | `ItemCode_KT` |
| col_DateApproved | Ngày KĐ | `DateApproved` |
| col_RepositoryName | Kho | `RepositoryName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_ItemCode | Mã HH | `ItemCode` |
| col_ItemCategoryName | Loại thuốc | `ItemCategoryName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Dữ liệu báo cáo |  | 0,0 | 895×62 |
| butPrint | SimpleButton | In báo cáo |  | 403,25 | 82×26 |
| butSearch | SimpleButton | Lấy dữ liệu |  | 313,25 | 89×26 |
| labelControl4 | LabelControl | ~ |  | 192,29 | 8×13 |
| labelControl2 | LabelControl | Từ ngày: |  | 35,29 | 44×13 |
| groupControl1 | GroupControl | Kết quả thống kê |  | 0,62 | 895×464 |
| btnInGird | SimpleButton | In Gird |  | 486,25 | 64×26 |