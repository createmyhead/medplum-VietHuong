# `frmBC_KB_SoNghiHuongBHXH` — BC \| Sổ nghỉ hưởng BHXH (MS 07-GNO)

- **Tiêu đề gốc trong mã:** Tình hình tiêm chủng
- **File nguồn:** `e.Medical/winHIS.Statistics/frmBC_KB_SoNghiHuongBHXH.cs` (loại `Form`)
- **Kích thước form:** 1227×467
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ nghỉ việc hưởng BHXH (MS 07-GNO)
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOff_BHXH_Upd_Send_HS`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_PatientName | Họ và tên | `PatientName` |
| col_PatientBirthday | Ngày sinh | `PatientBirthday` |
| col_Serial | Số thẻ BHYT | `Serial` |
| col_Serial_BHXH | Số serial chứng nhận | `Serial_BHXH` |
| col_CompanyInfo | Đơn vị làm việc | `CompanyInfo` |
| col_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_Days_Quantity | Số ngày nghỉ | `Days_Quantity` |
| col_DateFrom | Từ ngày | `DateFrom` |
| col_DateTo | Đến ngày | `DateTo` |
| col_EmployeeNameCancel | User Hủy | `EmployeeNameCancel` |
| col_PostingDateCancel | Ngày hủy | `PostingDateCancel` |
| col_FullName_Father | Tên cha | `FullName_Father` |
| col_FullName_Mother | Tên mẹ | `FullName_Mother` |
| col_PostingDate | Ngày khám | `PostingDate` |
| col_ReferenceCode | ReferenceCode | `ReferenceCode` |
| col_RowID | RowID | `RowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butExToXML | SimpleButton | Xuất XML && Ký số |  | 991,4 | 129×24 |
| butExToXML | SimpleButton | Xuất XML |  | 991,4 | 129×24 |
| chkSend_HS | CheckBox | HS gửi |  | 720,10 | 62×18 |
| butPrintGrid | SimpleButton | In Grid |  | 956,6 | 76×26 |
| Properties |  | Giấy hủy |  |  |  |
| butPrint | SimpleButton | In BC |  | 887,6 | 68×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 800,6 | 86×26 |
| butFileExcelCauTruc | SimpleButton | File BM 07 |  | 1033,6 | 94×26 |
| tabpage01 | XtraTabPage | TK_Mẫu 04 GCN |  |  | 1221×367 |
| tabpage02 | XtraTabPage | TK_Chi tiết File |  |  | 1221×368 |
| chk_kyso_hs | CheckBox | Ký số HS |  | 913,7 | 74×18 |
| btnDongBo_GNO | SimpleButton | Sync HS GNO |  | 1121,4 | 102×24 |
| butExToXML | SimpleButton | Xuất XML && Ký số |  | 991,4 | 129×24 |
| lbPath | LabelControl | Đường dẫn: |  | 10,9 | 65×14 |