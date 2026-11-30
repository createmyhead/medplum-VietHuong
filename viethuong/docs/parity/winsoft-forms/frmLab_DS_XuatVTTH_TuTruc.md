# `frmLab_DS_XuatVTTH_TuTruc` — CLS \| Xuất vật tư tiêu hao

- **Tiêu đề gốc trong mã:** Báo cáo & Thống kê doanh thu khám chữa bệnh của phòng khám
- **File nguồn:** `e.Medical/winHIS.Entry/frmLab_DS_XuatVTTH_TuTruc.cs` (loại `RibbonForm`)
- **Kích thước form:** 1285×595
- **Mở từ menu:** Cận lâm sàng › CDHA - Danh mục › Danh mục › Xuất VTTH; Xét nghiệm › XN - Kết quả xét nghiệm › Xuất VTTH xét nghiệm
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmHIS_KeToaThuocTuTruc_VTTH_CLS`](frmHIS_KeToaThuocTuTruc_VTTH_CLS.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_PatientGenderName | Phái | `PatientGenderName` |
| col_search_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_search_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_search_PostingDate | Ngày | `PostingDate` |
| col_search_ObjectCode | ObjectCode | `ObjectCode` |
| col_search_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl17 | LabelControl | ~ |  | 387,10 | 9×14 |
| labelControl18 | LabelControl | Ngày: |  | 250,10 | 31×14 |
| Properties |  | DS Đã xuất thuốc |  |  |  |
| butSearchReciept | SimpleButton | Danh sách |  | 642,3 | 87×26 |
| col_search_TuTruc | GridColumn | VTTH |  |  |  |
| lbPhong | LabelControl | Phòng |  | 19,9 | 35×16 |