# `frmKBSoKhamThai` — Thống kê doanh thu nhà thuốc

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSoKhamThai.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) · Luồng A · Mục 5.17 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn30 | STT | `STT` |
| gridColumn1 | Họ và tên | `PatientName` |
| gridColumn2 | Ngày khám thai | `WorkDate` |
| gridColumn3 | Tuổi | `PatientAge` |
| gridColumn4 | Thẻ BHYT | `BHYT` |
| gridColumn5 | Địa chỉ | `PatientAddress` |
| gridColumn6 | Nghề nghiệp | `CareerName` |
| gridColumn7 | Dân tộc | `EThnicName` |
| gridColumn8 | Tiền sử sức khỏe và sinh đẻ | `TienSuSinhDe` |
| gridColumn9 | Ngày kinh cuối cùng | `NgayKinhCuoiCung` |
| gridColumn10 | Tuần thai | `TuanThai` |
| gridColumn11 | Dự kiến ngày sinh | `NgaySinhDuKien` |
| gridColumn12 | Lần có thai thử mấy | `LanCoThai` |
| gridColumn13 | Trọng lượng mẹ | `TrongLuongMe` |
| gridColumn14 | Chiều cao mẹ | `ChieuCaoMe` |
| gridColumn15 | Huyết áp | `HuyetAp` |
| gridColumn16 | Chiều cao TC | `ChieuCaoTC` |
| gridColumn17 | Vòng bụng | `VongBung` |
| gridColumn18 | Khung chậu | `KhungChau` |
| gridColumn19 | Thiếu máu | `ThieuMau` |
| gridColumn20 | Protein niệu | `Protein` |
| gridColumn21 | Xét nghiệm HIV | `XNHIV` |
| gridColumn22 | Xét nghiệm khác | `XNKhac` |
| gridColumn23 | Tiên lượng đẻ | `TienLuongDe` |
| gridColumn24 | Số mũi UV đã tiêm | `SoMuiTiem` |
| gridColumn25 | Uống viên sắt/folic | `UongVien` |
| gridColumn26 | Tim thai | `TimThai` |
| gridColumn27 | Ngôi thai | `NgoiThai` |
| gridColumn28 | Người khám | `EmployeeName` |
| gridColumn29 | Ghi chú | `GhiChu` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In báo cáo |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |