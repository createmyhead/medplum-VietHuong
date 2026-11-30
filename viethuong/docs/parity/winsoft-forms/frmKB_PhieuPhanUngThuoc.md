# `frmKB_PhieuPhanUngThuoc` — Phiếu Thử Phản Ứng Thuốc

- **Tiêu đề gốc trong mã:** Phiếu Thử Phản Ứng Thuốc
- **File nguồn:** `e.Medical/winHIS.Entry/frmKB_PhieuPhanUngThuoc.cs` (loại `XtraForm`)
- **Kích thước form:** 898×614
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_WorkDate | Ngày | `WorkDate` |
| col_DiagnosisCustom | Chẩn đoán | `DiagnosisCustom` |
| col_RowID | RowID | `RowID` |
| colKQ_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colKQ_EmployeeName | Bác sỹ đọc, trả kết quả | `EmployeeName` |
| colNguoiThu_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colNguoiThu_EmployeeName | Người thử phản ứng thuốc | `EmployeeName` |
| colBSCD_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBSCD_EmployeeName | Bác sỹ chỉ định | `EmployeeName` |
| colDetail_WorkDate | Ngày | `WorkDate` |
| colDetail_WorkHour | Giờ , Phút | `WorkHour` |
| colDetail_Thuoc | Tên thuốc, nước sản xuất, ...  | `ItemName` |
| colDetail_PPThu | Phương pháp thử | `Test` |
| colDetail_RowID_PUT | RowID_PUT | `RowID_PUT` |
| colDetail_RowID | RowID | `RowID` |
| colDetail_EmployeeCodeDoctor_Pointed | BS. Chỉ định | `EmployeeCodeDoctor_Pointed` |
| colDetail_EmployeeCodeDoctor | BS. Đọc KQ | `EmployeeCodeDoctor` |
| colDetail_EmployeeCode_Doing | Người thử | `EmployeeCode_Doing` |
| colDetail_Result | Kết quả | `Result` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbGioiTinh | LabelControl | Nữ |  | 290,24 | 70×20 |
| lbGioiTinh | LabelControl | Nam |  | 290,24 | 70×20 |
| lbGioiTinh | LabelControl | Khác |  | 290,24 | 70×20 |
| lbTileBHYT | LabelControl | BHYT  |  | 270,136 | 34×14 |
| butUndo | SimpleButton | Bỏ Qua |  | 267,7 | 74×26 |
| butContinues | SimpleButton | Mới |  | 41,7 | 80×26 |
| butSave | SimpleButton | Lưu |  | 121,7 | 72×26 |
| butEdit | SimpleButton | Sửa |  | 193,7 | 74×26 |
| butPrintMedical | SimpleButton | In phiếu |  | 403,7 | 80×26 |
| butCancel | SimpleButton | Hủy |  | 341,7 | 62×26 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainer_Main | SplitContainerControl | splitContainerControl1 |  | 0,0 | 898×614 |
| grBox_History | GroupBox | Kết quả phản ứng thuốc |  | 0,203 | 363×411 |
| lbTileBHYT | LabelControl |  0 %  |  | 270,136 | 34×14 |
| lbNoiLamViec | LabelControl | .............. |  | 96,109 | 264×20 |
| lbTheBHYT_SoThe | LabelControl | .............. |  | 197,151 | 163×20 |
| lbChanDoan | LabelControl | .............. |  | 99,172 | 261×20 |
| lbTheBHYT_DenNgay | LabelControl | .............. |  | 125,151 | 91×20 |
| lbDoiTuong | LabelControl | .............. |  | 89,130 | 127×20 |
| labelControl50 | LabelControl | 8. Nơi làm việc :  |  | 4,109 | 92×20 |
| labelControl20 | LabelControl | 9. Đối tượng : |  | 4,130 | 80×20 |
| labelControl1 | LabelControl | 11. Chẩn đoán : |  | 4,172 | 92×20 |
| labelControl38 | LabelControl | 10. BHYT đến ngày : |  | 4,151 | 121×20 |
| labelControl54 | LabelControl | 1. Họ tên :  |  | 78,3 | 63×20 |
| lbGioiTinh | LabelControl | .............. |  | 290,24 | 70×20 |
| lbDiaChi | LabelControl | .............. |  | 67,88 | 293×20 |
| lbNgoaiKieu | LabelControl | .............. |  | 288,66 | 72×20 |
| lbDanToc | LabelControl | .............. |  | 151,66 | 50×20 |
| lbNgheNghiep | LabelControl | .............. |  | 177,45 | 170×20 |
| lbNgaySinh | LabelControl | .............. |  | 153,24 | 78×20 |
| lbHoTen | LabelControl | .............. |  | 144,3 | 216×20 |
| labelControl15 | LabelControl | 2. Sinh ngày : |  | 78,24 | 67×20 |
| labelControl53 | LabelControl | 3. Giới :  |  | 237,24 | 53×20 |
| labelControl14 | LabelControl | 4. Nghề nghiệp : |  | 78,45 | 103×20 |
| labelControl52 | LabelControl | 5. Dân tộc :  |  | 78,66 | 69×20 |
| labelControl13 | LabelControl | 6. Ngoại kiều : |  | 205,66 | 82×20 |
| labelControl51 | LabelControl | 7. Địa chỉ :  |  | 4,88 | 60×20 |
| labelControl11 | LabelControl | Chi tiết thuốc theo dõi phản ứng : |  | 4,304 | 186×13 |
| labelControl8 | LabelControl | Giờ, phút đọc kết quả (Viết chữ)  : |  | 4,203 | 187×13 |
| labelControl7 | LabelControl | Bác sỹ đọc && kiểm tra  |  | 4,174 | 125×13 |
| labelControl5 | LabelControl | Người thử  |  | 4,152 | 58×13 |
| labelControl4 | LabelControl | Bác sỹ chỉ định  |  | 4,130 | 85×13 |
| labelControl12 | LabelControl | : |  | 133,174 | 3×13 |
| labelControl10 | LabelControl | : |  | 133,152 | 3×13 |
| labelControl9 | LabelControl | : |  | 133,130 | 3×13 |
| labelControl6 | LabelControl | : |  | 133,110 | 3×13 |
| labelControl17 | LabelControl | Kết quả: |  | 4,525 | 46×13 |
| labelControl2 | LabelControl | Phương pháp thử  |  | 4,110 | 100×13 |
| labelControl3 | LabelControl | Tên thuốc, nước sản xuất, lô, số sản xuất, hàm lượng, đơn vị : |  | 4,26 | 341×13 |
| labelControl67 | LabelControl | giờ: |  | 247,5 | 20×14 |
| labelControl66 | LabelControl | - Ngày thực hiện: |  | 4,4 | 96×14 |