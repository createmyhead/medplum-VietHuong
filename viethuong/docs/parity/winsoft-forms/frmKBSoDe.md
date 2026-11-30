# `frmKBSode` — BC \| Sổ đẻ

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSode.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Số sinh đẻ
- **Phân hệ kế hoạch:** Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) · Luồng A · Mục 5.17 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn32 | STT | `STT` |
| gridColumn1 | Ngày đẻ | `iDate` |
| gridColumn2 | Họ và tên | `PatientName` |
| gridColumn3 | Tuổi | `PatientAge` |
| gridColumn4 | Thẻ BHYT | `BHYT` |
| gridColumn5 | Địa chỉ | `PatientAddress` |
| gridColumn6 | Nghề nghiệp | `CareerName` |
| gridColumn7 | Dân tộc | `EThnicName` |
| gridColumn8 | Được quản lý thai | `QLThai` |
| gridColumn9 | Tiêm UV đầy đủ | `TiemUV` |
| gridColumn10 | 3 lần/3 kỳ | `KT3Lan` |
| gridColumn11 | >= 4 lần/3 kỳ | `KT4Lan` |
| gridColumn12 | Trước và trong mang thai | `XNHIVMangThai` |
| gridColumn13 | Trong chuyển dạ | `XNHIVChuyenDa` |
| gridColumn14 | Số lần đẻ đủ tháng | `SLDeDuThang` |
| gridColumn15 | Số lần đẻ non | `SLDeNon` |
| gridColumn16 | Số xảy thai/phá thai | `SLPhaThai` |
| gridColumn17 | Số con hiện có | `SLConHienTai` |
| gridColumn18 | Cách thức đẻ | `CachThucDe` |
| gridColumn19 | Mắc (Tên tai biến) | `TaiBienMac` |
| gridColumn20 | Tử vong | `TaiBienTV` |
| gridColumn21 | Nam (gram) | `GioiTinhNam` |
| gridColumn22 | Nữ (gram) | `GioiTinhNu` |
| gridColumn23 | Tình trạng con | `TinhTrangCon` |
| gridColumn24 | Tử vong thai nhi từ 22 tuần đến khi đẻ | `TVThaiNhi` |
| gridColumn25 | Người đỡ đẻ | `NguoiDoDe` |
| gridColumn26 | Bú đầu giờ | `BuGioDau` |
| gridColumn27 | Tiêm vitamin K1 cho trẻ | `TiemViataminK1` |
| gridColumn28 | Tiêm vắc xin viêm gan B | `TiemVXViemGanB` |
| gridColumn29 | Khám tuần đầu | `KhamTuanDau` |
| gridColumn30 | Khám từ 7 đến 12 ngày sau đẻ | `KhamSauDe` |
| gridColumn31 | Ghi chú | `GhiChu` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In báo cáo |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |