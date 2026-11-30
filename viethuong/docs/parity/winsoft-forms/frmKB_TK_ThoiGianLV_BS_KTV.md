# `frmKB_TK_ThoiGianLV_BS_KTV` — BC \| TK Thời gian làm việc BS, KTV

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_TK_ThoiGianLV_BS_KTV.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Thống kê thời gian làm việc BS, KTV
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `p_TK_BC_ThoiGianLamViec_BS_KTV`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn30 | STT | `STT` |
| gridColumn1 | Họ và tên | `EmployeeName` |
| gridColumn2 | T.Gian BĐ | `WorkDate_BD` |
| gridColumn7 | T.Gian KT | `WorkDate_KT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | Xuất báo cáo |  | 752,6 | 98×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |