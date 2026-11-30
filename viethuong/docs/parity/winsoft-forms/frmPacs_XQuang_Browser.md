# `frmPacs_XQuang_Browser` — Xem - Thực hiện dịch vụ CLS, thăm dò chức năng

- **Tiêu đề gốc trong mã:** Xem - Thực hiện dịch vụ CLS, thăm dò chức năng
- **File nguồn:** `e.Medical/winHIS.Entry/frmPacs_XQuang_Browser.cs` (loại `RibbonForm`)
- **Kích thước form:** 1177×595
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_RadiologyEntry_View_History`, `p_ServiceRadiologyDetail_del_allow_RadEntryID`, `p_ServiceRadiologyDetail_view_allow_RadRowID`, `pro_Del_ServiceRadiologyEntry`, `pro_Ins_ServiceRadiologyDetailEntry`, `pro_Ins_ServiceRadiologyEntry`, `pro_ResultRadiology`, `pro_WaitingService`, `pro_WaitingServiceForDate`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_PostingDate | Ngày  | `PostingDate` |
| col_ServiceName | Loại kỷ thuật | `ServiceName` |
| col_PatientCode | Mã Bệnh Nhân | `PatientCode` |
| col_RowID | RowID | `RowID` |
| col_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| col_EmployeeNameDoctor | BS.Trả KQ | `EmployeeNameDoctor` |
| col_STT | STT | `STT` |
| col_List_ServiceName | Tên dịch vụ | `ServiceName` |
| col_List_PatientCode | Mã bn | `PatientCode` |
| col_List_PatientName | Họ tên | `PatientName` |
| col_List_ObjectName | Đối tượng | `ObjectName` |
| col_List_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| col_List_PatientAge | Tuổi | `PatientAge` |
| col_List_GenderName | Giới tính | `GenderName` |
| col_List_CreateDate | Ngày | `CreateDate` |
| col_List_ReceiptID | Receipt_Code | `ReceiptID` |
| col_List_Status | Status | `Status` |
| col_List_PatientAddress | Địa chỉ | `PatientAddress` |
| col_List_RefID | RefID | `RefID` |
| col_List_ObjectCode | Mã đối tượng | `ObjectCode` |
| col_List_ServiceCode | Mã DV | `ServiceCode` |
| col_List_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_List_DepartmentName | P.Chỉ định | `DepartmentName` |
| col_List_EmployeeNameDoctor | BS.Trả KQ | `EmployeeNameDoctor` |
| col_List_STT | STT | `STT` |
| col_TemplateHeaderCode | TemplateHeaderCode | `TemplateHeaderCode` |
| col_TemplateHeaderName | Mẫu mô tả | `TemplateHeaderName` |
| col_ApplyName | Áp dụng | `ApplyName` |
| colVital_STT | Stt | `STT` |
| colVital_Name | Hình | `Name` |
| colVital_Link | Link | `Link` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Quản lý đọc trả kết quả X - Quang! |  | 0,0 | 734×595 |
| lbTileBHYT | LabelControl | BHYT  |  | 231,22 | 34×14 |
| lbTileBHYT | LabelControl | BHYT  |  | 231,22 | 34×14 |
| lbGioitinh01 | LabelControl | Nữ |  | 130,63 | 12×13 |
| lbGioitinh01 | LabelControl | Nam |  | 130,63 | 12×13 |
| lbGioitinh01 | LabelControl | Khác |  | 130,63 | 12×13 |
| grPrevious | GroupControl | Các lần thực hiện trước |  | 0,165 | 438×430 |
| groupControl1 | GroupControl | Lịch sử thực hiện |  | 0,204 | 438×226 |
| grInfoPatient | GroupControl | Thông tin bệnh nhân |  | 0,0 | 438×204 |
| labelControl36 | LabelControl | - Đến |  | 157,182 | 30×14 |
| labelControl32 | LabelControl | Từ ngày: |  | 17,182 | 50×14 |
| labelControl33 | LabelControl | Số thẻ: |  | 26,144 | 41×14 |
| labelControl34 | LabelControl | Nơi ĐK KCB: |  | 9,163 | 58×13 |
| Properties |  | T. Tuyến |  |  |  |
| lbDenngay | LabelControl | ... |  | 205,183 | 12×13 |
| lbTungay | LabelControl | ... |  | 76,183 | 12×13 |
| lbNoiDKKCB | LabelControl | ... |  | 76,163 | 12×13 |
| lbSothe | LabelControl | ... |  | 76,145 | 12×13 |
| lbTileBHYT | LabelControl |  0 %  |  | 231,22 | 34×14 |
| lbDiachi | LabelControl | Địa chỉ |  | 9,99 | 35×14 |
| lbGioitinh | LabelControl | Giới tính: |  | 71,62 | 48×14 |
| lbTuoi | LabelControl | Tuổi: |  | 191,80 | 28×14 |
| lbNamsinh | LabelControl | Năm sinh: |  | 72,81 | 47×13 |
| lbHoten | LabelControl | Họ tên: |  | 77,43 | 42×14 |
| lbDiachi01 | LabelControl | ... |  | 9,119 | 12×13 |
| lbGioitinh01 | LabelControl | ... |  | 130,63 | 12×13 |
| lbTuoi01 | LabelControl | ... |  | 231,81 | 12×13 |
| lbNamsinh01 | LabelControl | ... |  | 130,81 | 12×13 |
| lbHoten01 | LabelControl | ... |  | 130,44 | 9×13 |
| lbMabn01 | LabelControl | ...  |  | 130,25 | 12×13 |
| lbMabn | LabelControl | Mã số: |  | 84,24 | 35×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainer_Result | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1177×595 |
| grWaitingList | GroupControl | Danh sách chờ thực hiện |  | 0,0 | 438×161 |
| labelControl1 | LabelControl | ~ |  | 266,29 | 8×13 |
| labelControl2 | LabelControl | Ngày: |  | 126,29 | 29×13 |
| CheckCompleted | RadioButton | Đã có kết quả |  | 148,6 | 102×18 |
| checkWaiting | RadioButton | Chưa thực hiện |  | 36,6 | 110×18 |
| grMain | GroupControl | Đọc trả kết quả siêu âm |  | 0,0 | 734×595 |
| xtraTabPage1 | XtraTabPage | Nội dung |  |  | 728×534 |
| labelControl3 | LabelControl | Ghi chú: |  | 38,31 | 39×13 |
| lbProposal | LabelControl | Đề nghị |  | 7,472 | 42×14 |
| lbConclusion | LabelControl | Kết luận |  | 7,386 | 45×14 |
| lbContent | LabelControl | Nội dung - kết quả |  | 7,52 | 103×14 |
| lbTemplateName | LabelControl | Tên dịch vụ: |  | 8,6 | 69×14 |
| lbTemplateCode | LabelControl | Mẫu mô tả: |  | 414,6 | 62×14 |
| xtraTabPage2 | XtraTabPage | Vitual Pacs |  |  | 728×534 |
| colVital_View | GridColumn | Xem |  |  |  |
| butImage | SimpleButton | Remote Dicom |  | 577,4 | 105×23 |
| butCancel | SimpleButton | Hủy |  | 394,4 | 70×23 |
| butContinues | SimpleButton | Tiếp |  | 5,4 | 75×23 |
| butPrint | SimpleButton | F6 - In K.Quả |  | 465,4 | 111×23 |
| butEdit | SimpleButton | Sửa |  | 323,4 | 70×23 |
| butUndo | SimpleButton | Bỏ qua |  | 252,4 | 70×23 |
| butSave | SimpleButton | Lưu |  | 181,4 | 70×23 |
| butNew | SimpleButton | Thực hiện |  | 91,4 | 89×23 |
| toolStripMenuItem1 | ToolStripMenuItem | Video |  |  | 152×22 |
| audioToolStripMenuItem | ToolStripMenuItem | Audio |  |  | 152×22 |