# `frmKBSoXetNghiem` — BC \| Sổ xét nghiệm (MS:14/BV-01)

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSoXetNghiem.cs` (loại `XtraForm`)
- **Kích thước form:** 964×375
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ xét nghiệm (MS:14/BV - 01)
- **Phân hệ kế hoạch:** Xét nghiệm (dùng chung cho B) · Luồng A · Mục 5.4 · GĐ A2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_STT | STT | `STT` |
| col_Result_PostingDate | Ngày thực hiện | `PostingDate` |
| col_Result_PatientCode | Mã bệnh nhân | `PatientCode` |
| col_Result_PatientName | Họ và tên | `PatientName` |
| col_Result_GenderFeMale | Nữ | `GenderFeMale` |
| col_Result_GenderMale | Nam | `GenderMale` |
| col_Result_CareerName | Nghề nghiệp | `CareerName` |
| col_Result_EThnicName | Dân tộc | `EThnicName` |
| col_Result_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_Result_PatientAddress | Địa chỉ | `PatientAddress` |
| col_Result_MaBHYT | Số thẻ BHYT | `MaBHYT` |
| col_Result_ServiceName | Yêu cầu kỹ thuật | `ServiceName` |
| col_Result_kq | Kết quả xét nghiệm | `kq` |
| col_Result_EmployeeName | Người thực hiện | `EmployeeName` |
| col_Result_EmployeeDoctorNameOrder | BS Chỉ Định | `EmployeeDoctorNameOrder` |
| col_Result_Note | Ghi chú | `Note` |
| colLoaiXN_ServiceCategoryCode | Mã | `ServiceCategoryCode` |
| colLoaiXN_ServiceCategoryName | Loại xét nghiệm | `ServiceCategoryName` |
| colObj_ObjectCode | ObjectCode | `ObjectCode` |
| colObj_ObjectName | Đối tượng | `ObjectName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl3 | LabelControl | Loại xn: |  | 214,37 | 42×14 |
| labelControl1 | LabelControl | Đối tượng: |  | 5,36 | 59×14 |
| butPrintGrid | SimpleButton | In Grid |  | 805,6 | 79×47 |
| butPrint | SimpleButton | In BC |  | 736,6 | 68×47 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 648,6 | 87×47 |