# `frmKBSoCDHA` — BC \| Sổ CĐHA (16/BV - 01)

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSoCDHA.cs` (loại `XtraForm`)
- **Kích thước form:** 1188×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ CĐHA (MS:16/BV - 01)
- **Phân hệ kế hoạch:** Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) · Luồng A · Mục 5.5 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colResult_STT | STT | `STT` |
| colResult_PostingDate | Ngày TH | `PostingDate` |
| colResult_PatientCode | Mã BN | `PatientCode` |
| colResult_PatientName | Họ và tên | `PatientName` |
| colResult_GenderMale | Nam | `GenderMale` |
| colResult_GenderFeMale | Nữ | `GenderFeMale` |
| colResult_MaBHYT | Số Thẻ | `MaBHYT` |
| colResult_PatientAddress | Địa chỉ | `PatientAddress` |
| colResult_CareerName | Nghề nghiệp | `CareerName` |
| colResult_EThnicName | Dân tộc | `EThnicName` |
| colResult_DiagnosisCustom | Chuẩn đoán | `DiagnosisCustom` |
| colResult_EmployeeDoctorName_CD | BS Chỉ định | `EmployeeDoctorName_CD` |
| colResult_ServiceName | Yêu cầu kỹ thuật | `ServiceName` |
| colResult_KetQua | Kết quả | `Conclusion` |
| colResult_EmployeeDoctorName_TH | BS Thực hiện | `EmployeeDoctorName_TH` |
| colResult_Note | Ghi chú | `Note` |
| colObj_ObjectCode | ObjectCode | `ObjectCode` |
| colObj_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Properties |  | Chưa có kết quả |  |  |  |
| labelControl2 | LabelControl | Loại: |  | 685,9 | 25×14 |
| labelControl1 | LabelControl | Đối tượng: |  | 3,38 | 59×14 |
| butPrintGrid | SimpleButton | In Grid |  | 552,31 | 63×22 |
| butPrint | SimpleButton | In BC |  | 488,31 | 63×22 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 399,31 | 88×22 |
| labelControl3 | LabelControl | Sổ báo cáo: |  | 645,35 | 65×14 |