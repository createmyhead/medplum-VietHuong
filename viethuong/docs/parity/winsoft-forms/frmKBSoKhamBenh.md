# `frmKBSoKhamBenh` — BC \| Sổ khám bệnh (MS:01/BV - 01)

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBSoKhamBenh.cs` (loại `XtraForm`)
- **Kích thước form:** 1060×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao06 › Sổ báo cáo › Sổ khám bệnh (MS:01/BV - 01)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Result_PatientName | Họ và tên | `PatientName` |
| col_Result_GenderFeMale | Nữ | `GenderFeMale` |
| col_Result_GenderMale | Nam | `GenderMale` |
| col_Result_CareerName | Nghề nghiệp | `CareerName` |
| col_Result_EThnicName | Dân tộc | `EThnicName` |
| col_Result_Symptoms | Triệu chứng | `Symptoms` |
| col_Result_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_Result_PP_DieuTri | P.P Điều trị | `PP_DieuTri` |
| col_Result_EmployeeNameDoctor | Y, BS khám bệnh | `EmployeeNameDoctor` |
| col_Result_PatientAddress | Địa chỉ | `PatientAddress` |
| col_Result_PostingDate | Ngày KB | `PostingDate` |
| col_Result_DepartmentName | Phòng khám | `DepartmentName` |
| col_Result_Khoa_Kham_Benh | Khoa khám bệnh | `Khoa_Kham_Benh` |
| col_Result_Serial | Số thẻ BHYT | `Serial` |
| col_Result_PatientCode | Mã BN | `PatientCode` |
| colKP_MaKhoa | Mã | `MaKhoa` |
| colKP_TenKhoa | Khoa | `TenKhoa` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butRefesh | SimpleButton | Lấy dữ liệu |  | 664,6 | 86×46 |
| butPrint | SimpleButton | In BC |  | 751,6 | 76×46 |
| labelControl1 | LabelControl | Đối tượng: |  | 212,35 | 59×14 |
| labelControl3 | LabelControl | Khoa phòng: |  | 415,36 | 61×13 |
| labelControl2 | LabelControl | Loại KB: |  | 18,35 | 43×14 |
| butPrintGrid | SimpleButton | In Grid |  | 828,6 | 76×46 |