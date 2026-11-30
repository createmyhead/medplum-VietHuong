# `frmLab_DSBenhNhanGuiMau` — XN \| DS Gửi mẫu xét nghiệm

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Entry/frmLab_DSBenhNhanGuiMau.cs` (loại `XtraForm`)
- **Kích thước form:** 999×526
- **Mở từ menu:** Xét nghiệm › XN - Kết quả xét nghiệm › Lập danh sách gửi mẫu xét nghiệm
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colLab_ServiceName | Xét nghiệm | `ServiceName` |
| colLab_PostingDate | Ngày lấy mẫu | `PostingDate` |
| colLab_PatientCode | Mã BN | `PatientCode` |
| colLab_PatientName | Họ và Tên | `PatientName` |
| colLab_PatientGenderName | Giới tính | `PatientGenderName` |
| colLab_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colLab_STT | ID Mẫu | `STT` |
| colLab_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colLab_RowIDLaboratoryEnTry | RowIDLaboratoryEnTry | `RowID` |
| colLab_SuggestedID | SuggestedID | `SuggestedID` |
| colLab_ServiceCategoryCode | ServiceCategoryCode | `ServiceCategoryCode` |
| colLab_ServiceCategoryName | Loại XN | `ServiceCategoryName` |
| colLab_Sample_Name | Ống mẫu | `Sample_Name` |
| colLab_Note | Ghi chú | `Note` |
| colLab_Chon | Chọn | `Chon` |
| colSearch_RowID_LabTransfer | RowID_LabTransfer | `RowID_LabTransfer` |
| colSearch_NguoiGiao_HoTen | Người giao | `NguoiGiao_HoTen` |
| colSearch_NguoiGiao_ChucVu | Ch.Vụ người giao | `NguoiGiao_ChucVu` |
| colSearch_NguoiNhan_HoTen | Người nhận | `NguoiNhan_HoTen` |
| colSearch_NguoiNhan_ChucVu | Ch.Vụ người nhận | `NguoiNhan_ChucVu` |
| colSearch_NgayGuiMau | Ngày gửi mẫu | `NgayGuiMau` |
| colSearch_WorkDate | WorkDate | `WorkDate` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl23 | LabelControl | Từ ngày : |  | 13,9 | 54×14 |
| butPrint | SimpleButton | In D.Sách |  | 838,8 | 81×23 |
| butRefesh | SimpleButton | Danh sách |  | 346,4 | 86×23 |
| pages01 | XtraTabPage | Danh sách chờ gửi mẫu |  |  | 993×497 |
| butCancel | SimpleButton | Hủy |  | 919,8 | 67×23 |
| butNew | SimpleButton | Tiếp |  | 716,8 | 55×23 |
| butSave | SimpleButton | Lưu |  | 771,8 | 67×23 |
| labelControl5 | LabelControl | Bên giao : |  | 6,13 | 48×13 |
| labelControl6 | LabelControl | Bên nhận : |  | 354,12 | 60×14 |
| labelControl7 | LabelControl | - |  | 226,13 | 4×13 |
| labelControl8 | LabelControl | - |  | 587,13 | 4×13 |
| labelControl2 | LabelControl | Ngày làm việc : |  | 795,9 | 82×14 |
| labelControl1 | LabelControl | đến ngày : |  | 177,9 | 59×14 |
| pages02 | XtraTabPage | Danh sách đã lập gửi mẫu |  |  | 993×497 |
| labelControl4 | LabelControl | đến ngày : |  | 177,9 | 59×14 |
| labelControl9 | LabelControl | Từ ngày : |  | 13,9 | 54×14 |
| btnSearch | SimpleButton | Tìm kiếm |  | 346,4 | 86×23 |