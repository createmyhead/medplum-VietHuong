# `frmKB_BienBanHoiChan` — Biên Bản Hội Chẩn

- **Tiêu đề gốc trong mã:** Biên Bản Hội Chẩn
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_BienBanHoiChan.cs` (loại `XtraForm`)
- **Kích thước form:** 864×723
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecordOutput_KB_Allow_Code`, `p_MedicalRecordOutput_MAT_Allow_Code`, `p_MedicalRecordOutput_RHM_Allow_Code`, `p_MedicalRecordOutput_TMH_Allow_Code`, `p_Medical_ObjMedicalRecordFor_Code`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colDoctor_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colDoctor_EmployeeName | Bác sỹ | `EmployeeName` |
| colEkip_ChucDanh | Chức danh | `ChucDanh` |
| colEkip_HoTen | Họ tên | `HoTen` |
| ColEkip_ChucVu | Chức vụ | `ChucVu` |
| ColEkip_RowID | RowID | `RowID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butNew | SimpleButton | Mới |  | 215,4 | 66×26 |
| butPrint | SimpleButton | In Biên Bản |  | 355,4 | 91×26 |
| butCancel | SimpleButton | Hủy |  | 514,4 | 68×26 |
| butEdit | SimpleButton | Sửa |  | 447,4 | 66×26 |
| butExit | SimpleButton | Thoát |  | 583,4 | 72×26 |
| butSave | SimpleButton | F3 - Lưu |  | 282,4 | 72×26 |
| labelControl1 | LabelControl | BIÊN BẢN HỘI CHẨN |  | 3,4 | 849×29 |
| labelControl39 | LabelControl | 4. Tóm tắt diễn biến bệnh, quá trình điều trị, quá trình chăm sóc ở khoa : |  | 36,841 | 408×20 |
| labelControl38 | LabelControl | 3. Chẩn đoán: (tuyến dưới, khoa khám bệnh, khoa điều trị) : |  | 36,774 | 342×20 |
| labelControl37 | LabelControl | 2. Tình trạng lúc vào viện : |  | 36,705 | 149×20 |
| labelControl43 | LabelControl | 3. Chăm sóc : |  | 36,1116 | 78×20 |
| labelControl42 | LabelControl | 2. Phương pháp điều trị : |  | 36,1039 | 149×20 |
| labelControl41 | LabelControl | 1. Chẩn đoán, nguyên nhân, tiên lượng : |  | 36,963 | 234×20 |
| labelControl36 | LabelControl | 1. Tiền sử bệnh : |  | 36,636 | 123×20 |
| labelControl31 | LabelControl | 7. Thư ký : (họ tên, chức danh, chức vụ) : |  | 27,301 | 251×20 |
| labelControl33 | LabelControl | - |  | 661,301 | 20×20 |
| labelControl24 | LabelControl | 6. Chủ tọa : (họ tên, chức danh, chức vụ) : |  | 27,277 | 251×20 |
| labelControl29 | LabelControl | - |  | 479,301 | 20×20 |
| labelControl28 | LabelControl | - |  | 661,277 | 20×20 |
| labelControl19 | LabelControl | - |  | 479,277 | 20×20 |
| labelControl22 | LabelControl | 5. Họp tại : |  | 27,253 | 69×20 |
| labelControl18 | LabelControl | 4. Thành phần tham gia hội chẩn : |  | 27,102 | 204×20 |
| labelControl14 | LabelControl | 3. Ngày, giờ hội chẩn : |  | 27,78 | 134×20 |
| labelControl12 | LabelControl | 2. Lý do hội chẩn : |  | 27,54 | 106×20 |
| labelControl3 | LabelControl | 1. Bác sỹ điều trị/ bác sỹ trưởng khoa : |  | 27,30 | 222×20 |
| labelControl40 | LabelControl | III. Sau khi các thành viên đã khám lại người bệnh và thảo luận thống nhất ý kiến như sau : |  | 27,941 | 573×18 |
| labelControl35 | LabelControl | II. Diễn biến bệnh : |  | 27,614 | 132×18 |
| labelControl34 | LabelControl | I. Phần hành chính người bệnh : |  | 27,350 | 204×18 |
| labelControl26 | LabelControl | IV. KẾT LUẬN : |  | 27,1205 | 98×18 |
| labelControl2 | LabelControl | A. PHẦN HÀNH CHÍNH : |  | 12,6 | 149×18 |
| labelControl25 | LabelControl | B. NỘI DUNG HỘI CHẨN : |  | 12,328 | 245×18 |
| Properties |  | Nữ |  |  |  |
| Properties |  | Nam |  |  |  |
| labelControl11 | LabelControl | ngày |  | 180,531 | 28×18 |
| labelControl27 | LabelControl | Số thẻ : |  | 381,509 | 51×18 |
| labelControl20 | LabelControl | - Đối tượng : |  | 39,509 | 80×18 |
| lbDoiTuong | LabelControl | ... |  | 125,509 | 178×18 |
| labelControl10 | LabelControl | - Ngoại kiều : |  | 372,396 | 84×18 |
| labelControl8 | LabelControl | - Ngh. nghiệp : |  | 39,441 | 84×18 |
| labelControl5 | LabelControl | - Năm sinh : |  | 532,375 | 62×18 |
| labelControl17 | LabelControl | - Yêu cầu hội chẩn :  |  | 27,574 | 123×18 |
| labelControl23 | LabelControl | - Tại khoa :  |  | 27,553 | 69×18 |
| labelControl30 | LabelControl | - Vào viện lúc :  |  | 27,531 | 94×18 |
| labelControl21 | LabelControl | giá trị đến : |  | 671,508 | 68×18 |
| labelControl16 | LabelControl | - Nơi làm việc :  |  | 360,441 | 84×18 |
| labelControl15 | LabelControl | - Số vào viện :  |  | 27,485 | 84×18 |
| labelControl13 | LabelControl | - Địa chỉ :  |  | 27,463 | 60×18 |
| labelControl44 | LabelControl | - nơi cấp : |  | 566,418 | 60×18 |
| labelControl32 | LabelControl | - Ngày cấp : |  | 360,419 | 84×18 |
| labelControl6 | LabelControl | - Số hộ chiếu : |  | 27,419 | 84×18 |
| labelControl9 | LabelControl | - Dân tộc :  |  | 27,396 | 69×18 |
| labelControl7 | LabelControl | - Giới tính :  |  | 667,375 | 69×18 |
| labelControl4 | LabelControl | - Họ và Tên :  |  | 27,375 | 84×18 |