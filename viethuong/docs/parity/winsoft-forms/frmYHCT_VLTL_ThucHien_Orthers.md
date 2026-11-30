# `frmYHCT_VLTL_ThucHien_Orthers` — DANH SÁCH BỆNH NHÂN ĐÃ THỰC HIỆN

- **Tiêu đề gốc trong mã:** DANH SÁCH BỆNH NHÂN ĐÃ THỰC HIỆN
- **File nguồn:** `e.Medical/winHIS.Entry/frmYHCT_VLTL_ThucHien_Orthers.cs` (loại `Form`)
- **Kích thước form:** 1305×664
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_ServiceRadiologyEntry_View_VLTL_YHCT_CT`, `p_ServiceRadiologyEntry_View_VLTL_YHCT_TH`, `pro_WaitingServiceVLTL_ForDate_Orther_BN`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ct_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| col_ct_SuggestedID | SuggestedID | `SuggestedID` |
| col_ct_ObjectName | Đối tượng DV | `ObjectName` |
| col_ct_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| col_dv_ServiceCode | ServiceCode | `ServiceCode` |
| col_ct_WorkDateOrder | Ngày CĐ | `WorkDateOrder` |
| col_ct_PostingDate_BD | Ngày BĐ TH | `PostingDate_BD` |
| col_ct_PostingDate_TH | Ngày TH | `PostingDate_TH` |
| col_ct_EmployeeNameDoctor_CD | BS Chỉ Định | `EmployeeNameDoctor_CD` |
| col_ct_EmployeeNameDoctor_TH | BS_TH | `EmployeeNameDoctor_TH` |
| col_ct_EmployeeName_KTV_TH | KTV_TH | `EmployeeName_KTV_TH` |
| col_ct_MechineName | Máy TH | `MechineName` |
| colDSNhap_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colDSNhap_PatientCode | Mã BN | `PatientCode` |
| colDSNhap_PatientName | Họ và tên | `PatientName` |
| colDSNhap_PatientBirthyear | NS | `PatientBirthyear` |
| colDSNhap_PatientGender_Name | G. Tính | `PatientGender_Name` |
| colDSNhap_NGAY_YLENH | Ngày CĐ | `NGAY_YLENH` |
| colDSNhap_NGAY_YLENH_TH | Ngày BĐ TH | `NGAY_YLENH_TH` |
| colDSNhap_NGAY_KQ | Ngày KQ | `NGAY_KQ` |
| colDSNhap_BS_TH | BS Thực hiện | `BS_TH` |
| colDSNhap_KTV_TH | KTV TH | `KTV_TH` |
| colMachine_RowID | RowID | `RowID` |
| colMachine_MechineName | Máy đọc trả KQ | `MechineName` |
| colKTV_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colKTV_TH_EmployeeName | KTV | `EmployeeName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| col_bnct_PatientCode | Mã BN | `PatientCode` |
| col_bnct_PatientName | Họ và tên | `PatientName` |
| col_bnct_PatientBirthyear | NS | `PatientBirthyear` |
| col_bnct_PatientGender_Name | G. Tính | `PatientGender_Name` |
| col_bnct_ServiceCode | ServiceCode | `ServiceCode` |
| col_bnct_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| col_bnct_ReceiptID | ReceiptID | `ReceiptID` |
| col_bnct_ObjectName | Đối tượng DV | `ObjectName` |
| col_bnct_WorkDateOrder | Ngày CĐ | `WorkDateOrder` |
| col_bnct_PostingDate_BD | Ngày BĐ TH | `PostingDate_BD` |
| col_bnct_PostingDate | Ngày TH | `PostingDate_TH` |
| col_bnct_EmployeeNameDoctor | BS TH | `EmployeeNameDoctor_TH` |
| col_bnct_EmployeeName_KTV | KTV TH | `EmployeeName_KTV_TH` |
| col_bnct_DepartmentName | Phòng Thực Hiện | `DepartmentName` |
| col_bnct_MechineName | Máy TH | `MechineName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Tất cả BS, KTV |  |  |  |
| labelControl19 | LabelControl | Máy TH: |  | 55,30 | 45×14 |
| labelControl15 | LabelControl | Ngày: |  | 69,8 | 31×14 |
| labelControl13 | LabelControl | KTV: |  | 281,30 | 28×16 |
| labelControl10 | LabelControl | BS trả KQ: |  | 252,8 | 57×14 |
| btnView | SimpleButton | Xem |  | 661,3 | 97×43 |
| pageResult_TH | XtraTabPage | Liệu Trình TH |  |  | 1299×579 |
| pageResult_CT | XtraTabPage | Chi tiết DS BN |  |  | 1299×579 |