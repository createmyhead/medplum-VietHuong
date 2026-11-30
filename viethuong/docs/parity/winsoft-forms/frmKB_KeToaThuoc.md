# `frmKB_KeToaThuoc` — KÊ ĐƠN THUỐC VỀ

- **Tiêu đề gốc trong mã:** KÊ ĐƠN THUỐC VỀ
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_KeToaThuoc.cs` (loại `RibbonForm`)
- **Kích thước form:** 1400×730
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmDonThuocQG_LTDonThuocPK_KeDon`](frmDonThuocQG_LTDonThuocPK_KeDon.md), [`frmHis_XemToaThuocCu`](frmHis_XemToaThuocCu.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Del_MedicalDetailForItemCode`, `p_MedicalPrescriptionDetail_Get_Orther_KP`, `p_MedicalRecord_upd_isHenTK`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_PPDT_MedicalPrescription_View`, `p_PatientAppointment_view_table_CheckTaiKhamSom_KD`, `p_PatientAppointment_view_table_MedicalDetail`, `p_medicalprescriptionGeneral_view_dt_old`, `p_medicalprescriptionGeneral_view_dt_old_detail_his`, `pro_Del_MedicalPrescriptionDetail`, `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicalPrescriptionDetail`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_MedicalPrescription_View_KD_RecordCode`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalDetail_MuaNgoai`, `pro_ResultMedicalRecord`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colItem_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_ItemCode | Tên thuốc | `ItemCode` |
| searchBHYT_ItemName | Thuốc - VTTH | `ItemName` |
| searchBHYT_Active | Hoạt Chất | `Active` |
| searchBHYT_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| searchBHYT_SalesPrice | Giá bán | `SalesPrice` |
| searchBHYT_BHYTPrice | Giá BHYT | `BHYTPrice` |
| searchBHYT_SafelyQuantity | Hạn mức | `SafelyQuantity` |
| searchBHYT_ItemCategoryName | Loại thuốc | `ItemCategoryName` |
| searchBHYT_ItemCode | ItemCode | `ItemCode` |
| searchBHYT_UnitOfMeasureCode | UnitOfMeasureCode | `UnitOfMeasureCode` |
| searchBHYT_AmountEnd | Tồn kho | `AmountEnd` |
| searchBHYT_AmountVirtual | Tồn ảo | `AmountVirtual` |
| searchBHYT_Note | Ghi chú | `Note` |
| searchBHYT_ListBHYT | Thuốc BHYT | `ListBHYT` |
| searchBHYT_RepositoryName | Kho | `RepositoryName` |
| searchBHYT_RepositoryCode | RepositoryCode | `RepositoryCode` |
| searchBHYT_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| searchBHYT_SODKGP | Số DKGP | `SODKGP` |
| searchBHYT_Converted_Medi | Converted_Medi | `Converted_Medi` |
| searchBHYT_AmountEndReal | Tồn cuối thực tế | `AmountEndReal` |
| searchBHYT_Toxic_Dose | Liều độc | `Toxic_Dose` |
| searchBHYT_ContentWarning_Medi | HL Cảnh báo | `ContentWarning_Medi` |
| searchBHYT_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| colItem_UnitOfMeasureCode | ĐVT | `UnitOfMeasureCode` |
| colItem_UnitOfMeasureCode_Medi | ĐVT | `UnitOfMeasureCode_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |
| colItem_DateOfIssues | N. cấp | `DateOfIssues` |
| colItem_Morning | S | `Morning` |
| colItem_Noon | Tr | `Noon` |
| colItem_Afternoon | C | `Afternoon` |
| colItem_Evening | T | `Evening` |
| colItem_DoseOf | ngày..lần | `DoseOf` |
| colItem_DoseOfPills | lần..viên/.. | `DoseOfPills` |
| colItem_Quantity | Tổng | `Quantity` |
| colItem_Instruction | Cách dùng | `Instruction` |
| colItem_Unit_Price | Đơn giá | `UnitPrice` |
| colItem_Amount | T.Tiền | `Amount` |
| colItem_Stutus | Trạng thái | `Status` |
| colItem_RepositoryCode | Mã kho | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_ItemName | Tên thuốc | `ItemName` |
| colItem_RowID | RowID | `RowID` |
| colItem_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| colItem_UsageCode | Đ.Dùng | `UsageCode` |
| colItem_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| colItem_ObjectCode | Đối tượng | `ObjectCode` |
| colItem_RateBHYT | RateBHYT | `RateBHYT` |
| colItem_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colItem_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colItem_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| colItem_Toxic_Dose | Liều độc | `Toxic_Dose` |
| colItem_ContentWarning_Medi | HL cảnh báo | `ContentWarning_Medi` |
| colItem_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| colItem_ATCCode | ATCCode | `ATCCode` |
| colItem_STT | STT | `STT` |
| colItem_isTK_Som | isTK_Som | `isTK_Som` |
| colItem_SL_ThuocTK_Con | ThuocTK_Con | `ThuocTK_Con` |
| colOut_MedicalRecordCode | Mã HS | `MedicalRecordCode` |
| colOut_ItemName | Tên thuốc | `ItemName` |
| colOut_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colOut_DateOfIssues | N. cấp | `DateOfIssues` |
| colOut_Noon | Tr | `Noon` |
| colOut_Morning | S | `Morning` |
| colOut_Afternoon | C | `Afternoon` |
| colOut_Evening | T | `Evening` |
| colOut_Quantity | Tổng | `Quantity` |
| colOut_Instruction | Cách dùng | `Instruction` |
| colOut_RowID | RowID | `RowID` |
| colOut_UsageName | Đ.Dùng | `UsageName` |
| col_His_BS_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_BS_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_BS_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| col_His_BS_ItemCode | ItemCode | `ItemCode` |
| col_His_BS_Quantity | SL | `Quantity` |
| col_His_BS_UnitPrice | Đơn giá | `UnitPrice` |
| col_His_BS_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_BS_isToaDungTrucTiep | isToaDungTrucTiep | `isToaDungTrucTiep` |
| col_His_BS_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_BS_RowID_General | RowID_General | `RowID_General` |
| col_His_BS_DateOfIssues | Ng.Cấp | `DateOfIssues` |
| col_His_BS_PostingDate | Ngày | `PostingDate` |
| col_His_BS_PostingDateName | Ngày kê đơn | `PostingDateName` |
| col_His_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_PostingDateName | Ngày | `PostingDateName` |
| col_His_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| col_His_Quantity | SL | `Quantity` |
| col_His_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_DateOfIssues | Ng.Cấp | `DateOfIssues` |
| searchBHYT_Items_Use_KD | Cách dùng | `Items_Use_KD` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbCanhBaoTheHetHan | LabelControl | Thẻ còn  |  | 5,34 | 12×14 |
| lbCanhBao_TK | LabelControl |  Bệnh nhân tái khám sớm! Ngày tái khám:  |  | 182,34 | 12×14 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,55 | 1400×675 |
| grInfoMedial | GroupControl | Thông tin bệnh nhân |  | 0,0 | 1073×675 |
| tabPage_ToaNhaThuoc | XtraTabPage | Đơn thuốc về |  |  | 1067×520 |
| colItem_Del | GridColumn | Xóa |  |  |  |
| tabPage_ToaMuaNgoai | XtraTabPage | Đơn mua ngoài CSKCB |  |  | 1067×520 |
| colOut_Del | GridColumn | Xóa |  |  |  |
| labelControl18 | LabelControl | BH TT: |  | 243,7 | 36×13 |
| labelControl25 | LabelControl | T.Ứng: |  | 96,29 | 37×15 |
| labelControl23 | LabelControl | BN TT: |  | 244,31 | 35×13 |
| labelControl17 | LabelControl | Tổng CP: |  | 83,5 | 50×15 |
| Properties |  | Thuốc DV |  |  |  |
| butCancel | SimpleButton | Hủy |  | 828,13 | 70×28 |
| butExit | SimpleButton | Thoát |  | 983,13 | 70×28 |
| butNew | SimpleButton | F2 - Mới |  | 517,13 | 91×28 |
| butPrintPrescription | SimpleButton | F6 - In Toa |  | 898,13 | 85×28 |
| butSave | SimpleButton | F3 - Lưu |  | 608,13 | 75×28 |
| butUndo | SimpleButton | Bỏ Qua |  | 683,13 | 75×28 |
| butEdit | SimpleButton | Sửa |  | 758,13 | 70×28 |
| btnDongBoDonThuoc | SimpleButton | LT ĐT QG |  | 650,47 | 78×24 |
| Properties |  | Hẹn TK |  |  |  |
| labelControl35 | LabelControl | Ch.cao(Cm) |  | 694,7 | 57×13 |
| labelControl14 | LabelControl | Toa cũ: |  | 862,51 | 36×13 |
| labelControl36 | LabelControl | C.nặng(Kg) |  | 585,6 | 62×14 |
| labelControl71 | LabelControl | ~ |  | 548,51 | 8×13 |
| labelControl42 | LabelControl | / |  | 436,7 | 4×13 |
| labelControl1 | LabelControl | Ngày nghỉ : |  | 341,51 | 55×13 |
| labelControl41 | LabelControl | N.Thở(l/p) |  | 478,6 | 58×14 |
| labelControl20 | LabelControl | Ngày TK: |  | 141,51 | 50×14 |
| labelControl39 | LabelControl | HA (mmHg) |  | 346,7 | 54×13 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 244,6 | 56×14 |
| labelControl11 | LabelControl | Lời dặn: |  | 148,29 | 43×14 |
| labelControl6 | LabelControl | Mạch(l/p) |  | 138,6 | 52×14 |
| labelControl13 | LabelControl | Ng.Cấp: |  | 10,30 | 43×14 |
| labelControl15 | LabelControl | Toa mẫu: |  | 853,30 | 45×13 |
| groupHistory_ToaBacSy | GroupControl | Đơn Thuốc |  | 0,0 | 322×442 |
| groupHistory_ToaMuaNgoai | GroupControl | Đơn mua ngoài đơn vị |  | 0,442 | 322×233 |
| lbCanhBao_TK | LabelControl | ... |  | 182,34 | 12×14 |
| lbCanhBaoTheHetHan | LabelControl | ... |  | 5,34 | 12×14 |
| labelControl2 | LabelControl | Ngày KĐ: |  | 1198,34 | 50×14 |