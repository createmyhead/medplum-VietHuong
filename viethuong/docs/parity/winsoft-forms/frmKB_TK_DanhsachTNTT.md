# `frmKB_TK_DanhsachTNTT` — BC \| TK TNTT

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_TK_DanhsachTNTT.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Thống kê danh sách TNTT
- **Phân hệ kế hoạch:** Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB · Luồng A · Mục 5.17 · GĐ A6
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_View_TK_DS_TNTT`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| gridColumn30 | STT | `STT` |
| gridColumn2 | Ngày khám | `PostingDate` |
| gridColumn4 | Mã BN | `PatientCode` |
| gridColumn1 | Họ và tên | `PatientName` |
| gridColumn7 | Đối tượng | `ObjectName` |
| gridColumn8 | Năm sinh | `PatientBirthyear` |
| gridColumn3 | Tuổi | `PatientAge` |
| gridColumn6 | Nghề nghiệp | `CareerName` |
| gridColumn5 | Địa chỉ | `PatientAddress` |
| gridColumn9 | SĐT | `PatientMobile` |
| gridColumn10 | Mã loại tai nạn | `TNTT_ID` |
| gridColumn11 | Loại tai nạn | `TNTT_Name` |
| gridColumn12 | Ngày tai nạn | `TNTT_Date` |
| gridColumn13 | Bộ phận bị tổn thương | `TNTT_BoPhan` |
| gridColumn14 | Được sơ cứu tại chỗ | `SoCuu_BD` |
| gridColumn15 | Phương tiện đến | `TNTT_PT_Den_CSKCB` |
| gridColumn16 | Số ngày điều trị | `TNTT_Ngay_DT` |
| gridColumn17 | Kết quả điều trị | `TNTT_KQ_DT` |
| gridColumn18 | Ghi chú | `TNTT_Note` |
| gridColumn19 | BS điều trị | `EmployeeNameDoctor` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In báo cáo |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |