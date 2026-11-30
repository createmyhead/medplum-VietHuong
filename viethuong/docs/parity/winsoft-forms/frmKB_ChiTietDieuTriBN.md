# `frmKB_ChiTietDieuTriBN` — Cập nhật thông tin chi tiết cận lâm sàng

- **Tiêu đề gốc trong mã:** Chi Tiết Dich Vụ, Thuốc, ... Đợt Điều Trị
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_ChiTietDieuTriBN.cs` (loại `RibbonForm`)
- **Kích thước form:** 1428×534
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Cập nhật thông tin chi tiết cận lâm sàng
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_Medical_SurviveSign_Allow_RefCode`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_his_UpdSuggested_Date_EmployeeDoctor_CD`, `p_his_UpdSuggested_Date_EmployeeDoctor_TH`, `p_his_UpdSuggested_Date_TH_YL`, `pro_RealMedicinesEmergency`, `pro_RealMedicinesEmergencyDetail`, `pro_RealMedicinesEmergencyDetail_ForRealID`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_DongY`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`, `pro_ResultMedicalRecord_DongY`, `pro_ResultRadiology`, `pro_RptViewSurgeries`, `pro_RptViewSurgeriesForSuggestedID`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDV_EmployeeCodeTH | Mã | `EmployeeCode` |
| colDV_EmployeeNameTH | Bác sỹ | `EmployeeName` |
| colDV_EmployeeCode | Mã | `EmployeeCode` |
| colDV_EmployeeName | Bác sỹ | `EmployeeName` |
| col_ServiceName | Tên dịch vụ | `ServiceName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_Quantity | SL | `Quantity` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_DisparityPrice | Phụ thu | `DisparityPrice` |
| col_StatusName | Tình trạng | `StatusName` |
| col_EmployeeCodeDoctor | BS. Ch.Định | `EmployeeCodeDoctor` |
| colDV_EmployeeCodeDoctor | Mã | `EmployeeCode` |
| colDV_EmployeeNameDoctor | Bac sỹ | `EmployeeName` |
| col_CreateDateCD | Ng khởi tạo | `CreateDateCD` |
| col_EmployeeCodeDoctor_TH | BS.Th.Hiện | `EmployeeCodeDoctor_TH` |
| colDV_EmployeeCodeDoctor_TH | Mã | `EmployeeCode` |
| colDV_EmployeeNameDoctor_TH | Bac sỹ | `EmployeeName` |
| col_DepartmentNameTH | Phòng Th.Hiện | `DepartmentNameTH` |
| col_DepartmentNameCD | Phòng Ch.Định | `DepartmentNameCD` |
| col_ObjectName | Đối tượng | `ObjectName` |
| col_BanksAccountCode | Phiếu thu | `BanksAccountCode` |
| col_DateIn | Ngày vào | `DateIn` |
| col_Chon | Chọn | `Chon` |
| col_ServiceModuleCode | ServiceModuleCode | `ServiceModuleCode` |
| col_ServiceCode | ServiceCode | `ServiceCode` |
| col_ReceiptID | ReceiptID | `ReceiptID` |
| col_Paid | TT. VP | `Paid` |
| col_ServiceMenuID | ServiceMenuID | `ServiceMenuID` |
| col_Status | Status | `Status` |
| col_TableName | TableName | `TableName` |
| col_KSK_Cty_isDuyet | KSK | `KSK_Cty_isDuyet` |
| col_STT | STT | `STT` |
| col_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_RowIDPrice | RowIDPrice | `RowIDPrice` |
| col_Add_BV01 | Add_BV01 | `Add_BV01` |
| col_NGAY_YL | NGAY_YL | `NGAY_YL` |
| col_NGAY_TH_YL | NGAY_TH_YL | `NGAY_TH_YL` |
| col_NGAY_KQ | NGAY_KQ | `NGAY_KQ` |
| col_th_ItemName | Tên thuốc | `ItemName` |
| col_th_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_th_Quantity | SL | `Quantity` |
| col_th_UnitPrice | Đơn giá | `UnitPrice` |
| col_th_Amount | Thành tiền | `Amount` |
| col_th_RepositoryName | Kho thuốc - vật tư | `RepositoryName` |
| col_th_DateApproved | Ngày | `DateApproved` |
| col_th_EmployeeNameDoctor | BS.Cấp toa | `EmployeeNameDoctor` |
| col_th_RowIDMedicines | RowIDMedicines | `RowIDMedicines` |
| col_th_Type | Type | `Type` |
| col_th_TypeName | Loại toa | `TypeName` |
| col_th_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_th_EmployeeCodeDoctor | EmployeeCodeDoctor | `EmployeeCodeDoctor` |
| col_th_ObjectName | Đối Tượng | `ObjectName` |
| col_th_TrangThai | Duyệt Toa | `TrangThai` |
| col_th_EmployeeNameDoing | User | `EmployeeNameDoing` |
| col_th_DepartmentName | Phòng | `DepartmentName` |
| col_th_PostingDate | IDate | `PostingDate` |
| col_th_RowID_General | RowID_General | `RowID_General` |
| colNamVV_YYYY | Năm | `YYYY` |
| col_search_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | Năm | `PatientBirthyear` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_CreateDate | Ngày | `CreateDate` |
| col_search_PatientType | PatientType | `PatientType` |
| col_search_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_search_ObjectCode | ObjectCode | `ObjectCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabPageDV | XtraTabPage | Dịch vụ |  |  | 1097×477 |
| labelControl1 | LabelControl | Ngày In: |  | 6,15 | 46×14 |
| butPrint_DV | SimpleButton | In CĐ |  | 262,6 | 71×28 |
| butExit | SimpleButton | Thoát |  | 334,6 | 71×28 |
| butSave_DV | SimpleButton | Lưu |  | 193,6 | 68×28 |
| Properties |  | Upd Ngay_TH_YL |  |  |  |
| Properties |  | Upd BS CĐ |  |  |  |
| Properties |  | Upd Ngay_KQ |  |  |  |
| Properties |  | Upd Ngay_YL |  |  |  |
| Properties |  | Upd BS_KQ |  |  |  |
| col_Edit | GridColumn | Upd |  |  |  |
| col_PrintKQ | GridColumn | In KQ |  |  |  |
| tabPageTH | XtraTabPage | Thuốc - Vật tư y tế |  |  | 1097×477 |
| labelControl2 | LabelControl | Ngày In: |  | 338,12 | 46×14 |
| butExit_Drug | SimpleButton | Thoát |  | 1033,5 | 61×28 |
| butPrintToaThuoc | SimpleButton | In Toa |  | 962,5 | 71×28 |
| Properties |  | In toa Đông Y |  |  |  |
| Properties |  | In toa tủ trực |  |  |  |
| Properties |  | In toa bác sỹ |  |  |  |
| labelControl3 | LabelControl | Năm: |  | 155,12 | 25×13 |
| labelControl16 | LabelControl | Mã BN : |  | 7,13 | 37×13 |
| butReload | SimpleButton | Tìm |  | 260,8 | 55×24 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1428×507 |
| backstageViewTabItem1 | BackstageViewTabItem | backstageViewTabItem1 |  |  |  |