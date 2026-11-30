# `frm_KB_CapSTT_KL` —  Cấp STT Đọc Kết Quả

- **Tiêu đề gốc trong mã:** Tình hình tiêm chủng
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_KB_CapSTT_KL.cs` (loại `Form`)
- **Kích thước form:** 1129×620
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cấp STT đọc trả kết quả
- **Phân hệ kế hoạch:** Danh mục, cấu hình, tiện ích · Luồng Chung · Mục 4 / 9 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_suggested_view_for_patientReceiveid`, `pro_PatientWaiting_CapSTT`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | ID BN | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientGenderName | G.Tính | `PatientGenderName` |
| col_PatientAddress | Địa chỉ | `PatientAddress` |
| col_PostingDate | Ngày KB | `PostingDate` |
| col_PatientBirthyear | N.Sinh | `PatientBirthyear` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_EmployeeNameDoctor | BS Khám | `EmployeeNameDoctor` |
| col_DiagnosisCustom | CĐ Sơ bộ | `DiagnosisCustom` |
| col_DepartmentName | Khoa/Phòng | `DepartmentName` |
| col_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_STT | STT Khám | `STT` |
| col_STTAffter | STT K.Luận | `STTAffter` |
| col_PatientType | PatientType | `PatientType` |
| col_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_ObjectPriorityID | Ưu tiên | `ObjectPriorityID` |
| colDepartmentCode | Mã KP | `DepartmentCode` |
| colDepartmentName | Khoa phòng | `DepartmentName` |
| colDetail_ServiceCode | Mã dịch vụ | `ServiceCode` |
| colDetail_ServiceName | Tên dịch vụ | `ServiceName` |
| colDetail_Quantity | SL | `Quantity` |
| colDetail_DepartmentCode | Phòng Th. Hiện | `DepartmentCode` |
| gridColumn2 | Mã KP | `DepartmentCode` |
| gridColumn3 | Tên KP | `DepartmentName` |
| colDetail_Status | T.Trạng | `Status` |
| colDetail_ObjectCode | Đối tượng | `ObjectCode` |
| col_ref_ObjectCode | Mã | `ObjectCode` |
| col_ref_ObjectName | Tên | `ObjectName` |
| colDetail_UnitOf | ĐVT | `UnitOfMeasureCode` |
| colDetail_RowID | RowID | `RowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Đã có KQ CLS |  |  |  |
| Properties |  | Không CĐ CLS |  |  |  |
| Properties |  | Đã cấp STT |  |  |  |
| labelControl2 | LabelControl | Kh.Phòng : |  | 125,8 | 53×13 |
| labelControl38 | LabelControl | Ngày : |  | 4,8 | 32×13 |
| butRefesh | SimpleButton | Tìm |  | 645,3 | 53×24 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| groupDetial | GroupControl | Chi tiết các cận lâm sàng |  | 0,29 | 423×591 |
| butPrintSTT | SimpleButton | STT KL |  | 352,3 | 68×23 |