# `frmKB_KeToaThuoc_TrucTiep` — KÊ ĐƠN THUỐC 

- **Tiêu đề gốc trong mã:** KÊ ĐƠN THUỐC 
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmKB_KeToaThuoc_TrucTiep.cs` (loại `RibbonForm`)
- **Kích thước form:** 1401×676
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Kê toa thuốc · Luồng A · Mục 5.6 · GĐ A3
- **Mở các form:** [`frmHis_XemToaThuocCu`](frmHis_XemToaThuocCu.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Del_MedicalDetailForItemCode`, `p_MedicalPrescriptionDetail_Get_Orther_KP`, `p_Medical_ObjMedicalRecordFor_Code`, `p_Medical_SurviveSign_Allow_RefCode_Sort`, `p_PPDT_MedicalPrescription_View`, `p_PatientAppointment_view_table_CheckTaiKhamSom_KD`, `p_PatientAppointment_view_table_MedicalDetail`, `p_medicalprescriptionGeneral_view_dt_old`, `p_medicalprescriptionGeneral_view_dt_old_detail_his`, `pro_Del_MedicalPrescriptionDetail`, `pro_Ins_MedicalPrescriptionDetail`, `pro_ItemsInventory_View_KP_USER_KD`, `pro_MedicalPrescription_View_KD_RecordCode`, `pro_MedicalPrescription_View_OLD`, `pro_MedicalPrescription_View_OLD_RowIDGeneral`, `pro_ResultMedicalDetail`, `pro_ResultMedicalDetail_ForItemCode`, `pro_ResultMedicalRecord`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| val2 | Toa mẫu | `SamplePrescriptionName` |
| colItem_MedicalRecordCode | Mã bệnh án | `MedicalRecordCode` |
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
| colItem_DateOfIssues | N. cấp | `DateOfIssues` |
| colItem_Morning | S | `Morning` |
| colItem_Noon | Tr | `Noon` |
| colItem_Afternoon | C | `Afternoon` |
| colItem_Evening | T | `Evening` |
| colItem_Quantity | Tổng | `Quantity` |
| colItem_Instruction | Cách dùng | `Instruction` |
| colItem_UnitPrice | Đơn giá | `UnitPrice` |
| colItem_Amount | T.Tiền | `Amount` |
| colItem_Stutus | Trạng thái | `Status` |
| colItem_RepositoryCode | Mã kho | `RepositoryCode` |
| colItem_RepositoryName | Kho | `RepositoryName` |
| colItem_ItemName | Tên thuốc | `ItemName` |
| colItem_RowID | RowID | `RowID` |
| colItem_RepositoryGroupCode | RepositoryGroupCode | `RepositoryGroupCode` |
| colItem_UsageCode | Đ.Dùng | `UsageCode` |
| colItem_SODKGP | Số đăng ký giấy phép | `SODKGP` |
| colItem_DoseOf | ngày..lần | `DoseOf` |
| colItem_DoseOfPills | lần..viên/.. | `DoseOfPills` |
| colItem_ObjectCode | Đối tượng | `ObjectCode` |
| colItem_RateBHYT | RateBHYT | `RateBHYT` |
| colItem_UnitOfMeasureCode_Medi | ĐVT | `UnitOfMeasureCode_Medi` |
| colView_UOMCode | Mã | `UnitOfMeasureCode` |
| colView_UOMName | ĐVT | `UnitOfMeasureName` |
| colItem_Converted_Medi | Converted_Medi | `Converted_Medi` |
| colItem_ItemCode_PK | Mã Thuốc | `ItemCode_PK` |
| colItem_MaDauThau_PK | MaDauThau_PK | `MaDauThau_PK` |
| colItem_Toxic_Dose | Liều độc | `Toxic_Dose` |
| colItem_ContentWarning_Medi | HL cảnh báo | `ContentWarning_Medi` |
| colItem_QtyContent_Medi | HL Kê toa | `QtyContent_Medi` |
| colItem_ATCCode | ATCCode | `ATCCode` |
| colItem_Active | Hoạt chất | `Active` |
| colItem_STT | STT | `STT` |
| colItem_isTK_Som | isTK_Som | `isTK_Som` |
| colItem_SL_ThuocTK_Con | SL_ThuocTK_Con | `SL_ThuocTK_Con` |
| col_His_MedicalRecordCode | MedicalRecordCode | `MedicalRecordCode` |
| col_His_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_His_EmployeeNameDoctor | Bác sỹ | `EmployeeNameDoctor` |
| col_His_ItemCode | ItemCode | `ItemCode` |
| col_His_Quantity | SL | `Quantity` |
| col_His_UnitPrice | Đơn giá | `UnitPrice` |
| col_His_ItemName | Tên thuốc - VTTH | `ItemName` |
| col_His_isToaDungTrucTiep | isToaDungTrucTiep | `isToaDungTrucTiep` |
| col_His_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_His_RowID_General | RowID_General | `RowID_General` |
| col_His_PostingDate | Ngày | `PostingDate` |
| col_His_PostingDateName | Ngày | `PostingDateName` |
| coltoamau_SamplePrescriptionCode | Mã Toa | `SamplePrescriptionCode` |
| searchBHYT_Items_Use_KD | Cách dùng | `Items_Use_KD` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbCanhBao_TK | LabelControl |  Bệnh nhân tái khám sớm! Ngày tái khám:  |  | 6,10 | 9×13 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,83 | 1401×592 |
| grInfoMedial | GroupControl | Thông tin bệnh nhân |  | 0,0 | 1075×592 |
| colItem_Del | GridColumn | Xóa |  |  |  |
| Properties |  | Thuốc DV |  |  |  |
| lbCanhBao_TK | LabelControl | ... |  | 6,10 | 9×13 |
| butCancel | SimpleButton | Hủy |  | 805,5 | 82×26 |
| butExit | SimpleButton | Thoát |  | 988,5 | 82×26 |
| butNew | SimpleButton | F2 - Mới |  | 463,5 | 82×26 |
| butPrintPrescription | SimpleButton | F5 - In Toa |  | 888,5 | 99×26 |
| butSave | SimpleButton | F3 - Lưu |  | 546,5 | 87×26 |
| butUndo | SimpleButton | Bỏ Qua |  | 634,5 | 87×26 |
| butEdit | SimpleButton | Sửa |  | 722,5 | 82×26 |
| groupHistory_ToaVe | GroupControl | Đơn Thuốc |  | 0,0 | 321×592 |
| labelControl13 | LabelControl | Đơn: |  | 186,58 | 28×16 |
| labelControl2 | LabelControl | Ngày K.Đơn: |  | 861,58 | 68×14 |
| labelControl35 | LabelControl | Ch.cao(Cm) |  | 816,33 | 68×16 |
| labelControl36 | LabelControl | C.nặng(Kg) |  | 692,33 | 64×16 |
| labelControl42 | LabelControl | / |  | 509,33 | 5×16 |
| labelControl41 | LabelControl | N.Thở(l/p) |  | 572,33 | 59×16 |
| labelControl39 | LabelControl | HA (mmHg) |  | 397,33 | 67×16 |
| labelControl40 | LabelControl | Nh.độ(°C) |  | 284,33 | 57×16 |
| labelControl6 | LabelControl | Mạch(l/p) |  | 152,33 | 55×16 |
| labelControl10 | LabelControl | Toa mẫu: |  | 337,58 | 48×15 |
| labelControl1 | LabelControl | ngày |  | 284,58 | 27×16 |
| labelControl3 | LabelControl | Toa cũ: |  | 590,58 | 40×15 |