# `frmKBSoPhaThai` — Thống kê doanh thu nhà thuốc

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSoPhaThai.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) · Luồng A · Mục 5.17 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn18 | STT | `STT` |
| gridColumn1 | Ngày tháng | `iDate` |
| gridColumn2 | Họ và tên | `PatientName` |
| gridColumn3 | Tuổi | `PatientAge` |
| gridColumn4 | Địa chỉ | `PatientAddress` |
| gridColumn5 | Nghề nghiệp | `CareerName` |
| gridColumn6 | Dân tộc | `EThnicName` |
| gridColumn7 | Tình trạng hôn nhân | `TTHonNhan` |
| gridColumn8 | Số con hiện có | `SoConHienCo` |
| gridColumn9 | Ngày kinh cuối cùng | `NgayKinhCuoiCung` |
| gridColumn10 | Chẩn đoán thai | `ChuanDoanThai` |
| gridColumn11 | Phương pháp phá thai | `PPPhaThai` |
| gridColumn12 | Kết quả soi mô | `KetQuaSoiMo` |
| gridColumn13 | Mắc | `TaiBienMac` |
| gridColumn14 | Chết | `TaiBienChet` |
| gridColumn15 | Người thực hiện | `EmployeeName` |
| gridColumn16 | Khám lại sau 2 tuần | `KhamLai` |
| gridColumn17 | Ghi chú | `GhiChu` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In báo cáo |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |