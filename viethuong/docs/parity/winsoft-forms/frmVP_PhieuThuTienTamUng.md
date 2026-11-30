# `frmVP_PhieuThuTienTamUng` — VP \| Thu tạm ứng

- **Tiêu đề gốc trong mã:** Phiếu thu tiền viện phí (Công khám, Dịch vụ & Toa thuốc)
- **File nguồn:** `e.Medical/winHIS.Entry/frmVP_PhieuThuTienTamUng.cs` (loại `RibbonForm`)
- **Kích thước form:** 1345×644
- **Mở từ menu:** Viện phí › VP - Phiếu thu › Phiếu thu tạm ứng
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** [`frmLyDoHuyPhieuThu`](frmLyDoHuyPhieuThu.md)
- **Stored procedure (qua BLL/DAL):** `pro_GetServicePatient`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_search_PatientCode | Mã BN | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | G.Tính | `GenderName` |
| col_search_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_WorkingDateOrder | Ngày | `WorkingDateOrder` |
| col_search_Quantity | Lần | `Quantity` |
| colDetail_RowID | RowID | `RowID` |
| colDetail_PatientReceiveID | Mã vào viện | `PatientReceiveID` |
| colDetail_PatientCode | Mã BN | `PatientCode` |
| colDetail_WorkingDateOrder | Ngày CĐ | `WorkingDateOrder` |
| colDetail_AmountOrder | Số tiền | `AmountOrder` |
| colDetail_EmployeeCodeOrder | Người chỉ định | `EmployeeCodeOrder` |
| colDetail_DepartmentCodeOrder | Phòng CĐ | `DepartmentCodeOrder` |
| colDetail_ObjectCode | Đối tượng | `ObjectCode` |
| colDetail_Check | Chọn | `Check` |
| colDetail_Done | Done | `Done` |
| colDetail_Paid | Paid | `Paid` |
| colDetail_EmployeeCode | Người thu tiền | `EmployeeCode` |
| colDetail_AmountReal | Thực thu | `AmountReal` |
| colDetail_WorkingDate | Ngày thu | `WorkingDate` |
| colDetail_RowIDNoteBook | Quyển sổ | `RowIDNoteBook` |
| colDetail_EmployeeCodeRePaid | Người hoàn trả | `EmployeeCodeRePaid` |
| colDetail_WorkingDateRePaid | Ngày hoàn trả | `WorkingDateRePaid` |
| colDetail_ReceiptNumber | Số HĐ | `ReceiptNumber` |
| colDetail_NoteRePaid | Lý do hoàn trả | `NoteRePaid` |
| colDetail_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_PatientCode_Done | Mã BN | `PatientCode` |
| col_NoteRePaid_Done | Ghi chú hoàn | `NoteRePaid` |
| col_PatientName_Done | Họ và tên | `PatientName` |
| col_AmountReal_Done | T.Tiền | `AmountReal` |
| col_PatientBirthyear_Done | Năm sinh | `PatientBirthyear` |
| col_PatientReceiveID_Done | PatientReceiveID | `PatientReceiveID` |
| col_EmployeeName | Nhân viên thu | `EmployeeName` |
| col_EmployeeNameRepaid_Done | Nhân viên hoàn | `EmployeeNameRepaid` |
| col_WorkingDateRePaid | Ngày hoàn | `WorkingDateRePaid` |
| col_WorkingDate_Done | Ngày thu | `WorkingDate` |
| col_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_ReceiptNumber_Done | Số HĐ | `ReceiptNumber` |
| col_NoteBookName_Done | Quyển sổ | `NoteBookName` |
| col_Paid_Done | Paid | `Paid` |
| col_List_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_List_IdentityNo | STT | `STT` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ & tên | `PatientName` |
| col_List_GenderName | Giới | `GenderName` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_PatientBirthyear | Năm | `PatientBirthyear` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_CreateDate | Ngày vào | `CreateDate` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_Status | Tinh trang | `Status` |
| col_List_ObjectCode | Đối tượng | `ObjectCode` |
| col_List_ObjectCard | Check Thẻ BHYT | `ObjectCard` |
| col_List_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_List_PatientType | Loại BN | `PatientType` |
| col_List_ServiceCode | ServiceCode | `ServiceCode` |
| col_List_Statusrv | Tinh Trang RV | `Statusrv` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 583,23 | 93×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 583,23 | 93×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 583,23 | 93×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 9,121 | 34×14 |
| tabPageChoThu | XtraTabPage | Danh sách chờ thu |  |  | 1335×609 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1335×609 |
| labelControl21 | LabelControl | Ngày: |  | 16,10 | 29×13 |
| labelControl17 | LabelControl | ~ |  | 147,11 | 8×13 |
| butReload | SimpleButton | Tìm |  | 264,4 | 55×26 |
| labelControl6 | LabelControl | Mã BN: |  | 6,14 | 34×13 |
| butSave | SimpleButton | Thu |  | 435,7 | 61×28 |
| butNew | SimpleButton | Tiếp |  | 373,7 | 61×28 |
| butIgnore | SimpleButton | Bỏ Qua |  | 497,7 | 70×28 |
| butInPT | SimpleButton | In Biên Lai |  | 568,7 | 85×28 |
| labelControl13 | LabelControl | Ngày vv: |  | 144,14 | 44×13 |
| butCancel | SimpleButton | Hoàn Biên Lai |  | 654,7 | 112×28 |
| labelControl7 | LabelControl | Số tiền: |  | 770,13 | 48×14 |
| groupControl5 | GroupControl | THÔNG TIN HÀNH CHÁNH |  | 0,0 | 960×148 |
| Properties |  | C.Cứu |  |  |  |
| Properties |  | Giấy CV |  |  |  |
| Properties |  | Tr Tuyến |  |  |  |
| lbTileBHYT | LabelControl |  0 %  |  | 9,121 | 34×14 |
| labelControl20 | LabelControl | Số thẻ BHYT: |  | 97,74 | 76×14 |
| lbDiachi | LabelControl | Địa chỉ: |  | 134,50 | 39×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 532,27 | 48×14 |
| labelControl52 | LabelControl | Ngày BĐ 5 năm: |  | 434,73 | 88×14 |
| labelControl50 | LabelControl | Mã Q.Lợi: |  | 471,98 | 51×14 |
| labelControl18 | LabelControl | Ngày vào: |  | 119,121 | 54×14 |
| labelControl30 | LabelControl | Nơi ĐK KCB: |  | 108,97 | 65×14 |
| labelControl15 | LabelControl | - |  | 341,72 | 4×14 |
| lbNamsinh | LabelControl | Ngày sinh: |  | 377,27 | 56×14 |
| lbHoten | LabelControl | Họ và Tên: |  | 112,27 | 61×14 |
| labelControl4 | LabelControl | Số biên lai: |  | 699,50 | 59×14 |
| labelControl3 | LabelControl | Thực thu: |  | 698,97 | 60×14 |
| labelControl2 | LabelControl | Ký hiệu BL: |  | 697,27 | 61×14 |
| labelControl1 | LabelControl | Tổng tiền: |  | 700,73 | 58×14 |
| tabPageThongKe | XtraTabPage | Bảng kê thu tạm ứng |  |  | 1335×609 |
| Properties |  | HĐ Hoàn |  |  |  |
| labelControl5 | LabelControl | đến |  | 208,10 | 21×14 |
| butInBangKeHD | SimpleButton | In Bảng Kê |  | 541,4 | 97×28 |
| butSearch | SimpleButton | Tìm kiếm |  | 455,4 | 85×28 |
| labelControl23 | LabelControl | Từ ngày: |  | 23,10 | 50×14 |