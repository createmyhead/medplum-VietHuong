# `frmHis_ChuyenVien` — THÔNG TIN CHUYỂN CƠ SỞ KHÁM BỆNH, CHỮA BỆNH

- **Tiêu đề gốc trong mã:** THÔNG TIN CHUYỂN CƠ SỞ KHÁM BỆNH, CHỮA BỆNH
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_ChuyenVien.cs` (loại `RibbonForm`)
- **Kích thước form:** 1277×841
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong · Luồng A · Mục 5.15 · GĐ A5
- **Mở các form:** [`frmKB_ViewContent`](frmKB_ViewContent.md), [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_HospitalTransfer_Reload_CDICD10`, `p_HospitalTransfer_Reload_DVKT_PTTT_Thuoc_SuDung`, `p_HospitalTransfer_View_Obj_ReceiveID`, `p_Medical_ObjMedicalRecordFor_Code`, `p_PPDT_DSDVKT_CD_BHYT_ALL_Object`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ttdv_EmployeeCode | Mã | `EmployeeCode` |
| col_ttdv_EmployeeName | Họ && Tên | `EmployeeName` |
| col_bs_EmployeeCode | Mã | `EmployeeCode` |
| col_bs_EmployeeName | Họ && Tên | `EmployeeName` |
| colview_cv_KCBBDName | Bệnh viện chuyển đến | `KCBBDName` |
| colview_cv_Ma_BV | Mã BV | `Ma_BV` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 582,4 | 49×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 582,4 | 49×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 582,4 | 49×22 |
| lbTileBHYT | LabelControl | BHYT  |  | 210,56 | 9×15 |
| txtLyDoChuyen | TextEdit | Không |  | 492,537 | 773×22 |
| txtTreatments | TextEdit | Chuyển tuyến |  | 100,487 | 1165×22 |
| txtPhuongTienCV | TextEdit | Tự túc |  | 156,561 | 1109×22 |
| butEdit | SimpleButton | Sửa |  | 472,3 | 78×28 |
| butSave | SimpleButton | F3 - Lưu |  | 390,3 | 82×28 |
| labelControl17 | LabelControl | Số Ch.T: |  | 976,516 | 48×14 |
| labelControl31 | LabelControl | Số lưu trữ: |  | 1117,516 | 60×14 |
| butClose | SimpleButton | Kết Thúc |  | 796,3 | 82×28 |
| butCancel | SimpleButton | Hủy CV |  | 714,3 | 82×28 |
| butUndo | SimpleButton | Bỏ qua |  | 550,3 | 82×28 |
| page01 | XtraTabPage | Thông tin chuyển tuyến |  |  | 1268×656 |
| labelControl21 | LabelControl | , trình độ chuyên môn: |  | 875,609 | 127×14 |
| labelControl12 | LabelControl | , chức danh: |  | 510,609 | 70×14 |
| labelControl11 | LabelControl | Họ tên: |  | 34,609 | 42×14 |
| labelControl9 | LabelControl | - Kỹ thuật đã sử dụng: |  | 643,166 | 125×14 |
| labelControl8 | LabelControl | - Thuốc điều trị chính đã sử dụng: |  | 643,258 | 188×14 |
| Properties |  | Ch.Khoa |  |  |  |
| Properties |  | Tuyến dưới |  |  |  |
| Properties |  | Tuyến trên |  |  |  |
| Properties |  | b) Không phù hợp với khả năng đáp ứng của cơ sở khám bệnh, chữa bệnh |  |  |  |
| labelControl3 | LabelControl | - Chuyển đến cơ sở khám bệnh, chữa bệnh: |  | 3,3 | 267×14 |
| labelControl30 | LabelControl | - Họ tên, chức danh, trình độ chuyên môn của người hộ tống (nếu có): |  | 3,587 | 397×14 |
| Properties |  | a) Phù hợp với quy định chuyển cấp chuyên môn kỹ thuật |  |  |  |
| labelControl46 | LabelControl | Thủ trưởng ĐV: |  | 603,633 | 88×14 |
| labelControl45 | LabelControl | - BS điều trị: |  | 3,633 | 68×14 |
| labelControl28 | LabelControl | - Phương tiện vận chuyển: |  | 3,565 | 147×14 |
| labelControl4 | LabelControl | - Tóm tắt dấu hiệu lâm sàng: |  | 3,45 | 159×14 |
| labelControl16 | LabelControl | - Tóm tắt kết quả xét nghiệm, cận lâm sàng chính có giá trị chẩn đoán, theo dõi điều trị: |  | 643,45 | 488×14 |
| labelControl18 | LabelControl | - Chẩn đoán (bệnh chính): |  | 3,166 | 145×14 |
| labelControl19 | LabelControl | - Phương pháp, thủ thuật đã thực hiện (nếu có): |  | 3,258 | 273×14 |
| labelControl23 | LabelControl | - Ngày, giờ chuyển cơ sở khám bệnh, chữa bệnh: |  | 3,516 | 272×14 |
| labelControl20 | LabelControl | - Tình trạng người bệnh lúc chuyển CS khám bệnh, chữa bệnh: |  | 3,358 | 349×14 |
| labelControl47 | LabelControl | - Trường hợp chuyển cơ sở khám bệnh, chữa bệnh có giá trị trong 01 năm (có/không): |  | 3,540 | 483×14 |
| labelControl34 | LabelControl | - Hướng điều trị: |  | 3,490 | 91×14 |
| labelControl32 | LabelControl | 2. Theo yêu cầu của người bệnh hoặc người đại diện hợp pháp của người bệnh. |  | 19,466 | 442×14 |
| labelControl24 | LabelControl | 1. Đủ điều kiện chuyển cơ sở khám bệnh, chữa bệnh: |  | 19,401 | 296×14 |
| labelControl22 | LabelControl | - Lí do chuyển cơ sở khám bệnh, chữa bệnh: |  | 3,381 | 247×14 |
| page02 | XtraTabPage | Lý do khác |  |  | 1268×656 |
| labelControl40 | LabelControl | - Khác: |  | 12,170 | 38×14 |
| labelControl39 | LabelControl | - Trang thiết bị: |  | 12,39 | 87×14 |
| labelControl35 | LabelControl | - ICD10: |  | 12,8 | 45×14 |
| chkDirector | CheckBox | GĐ duyệt |  | 1187,8 | 78×18 |
| chkPatient | CheckBox | Theo Y/Cầu |  | 1088,8 | 92×18 |
| butPrint | SimpleButton | F6 - In |  | 632,3 | 82×28 |
| labelControl10 | LabelControl | - |  | 710,56 | 4×13 |
| labelControl1 | LabelControl | KCB BĐ: |  | 826,56 | 40×13 |
| labelControl5 | LabelControl | S.Thẻ: |  | 409,56 | 37×14 |
| labelControl7 | LabelControl | - |  | 598,56 | 4×13 |
| labelControl50 | LabelControl | Ng.KB: |  | 1087,32 | 37×15 |
| labelControl54 | LabelControl | Họ tên: |  | 104,7 | 39×15 |
| labelControl2 | LabelControl | Ngày vv: |  | 899,32 | 44×15 |
| labelControl15 | LabelControl | Ng.Sinh: |  | 422,7 | 46×15 |
| labelControl53 | LabelControl | Giới: |  | 555,7 | 24×15 |
| lbTileBHYT | LabelControl | ... |  | 210,56 | 9×15 |
| lbThangTuoi | LabelControl | ...... |  | 298,56 | 18×15 |
| lbDoiTuong | LabelControl | .............. |  | 151,56 | 42×15 |
| labelControl6 | LabelControl | Đối tượng: |  | 86,54 | 57×15 |
| labelControl51 | LabelControl | Đ/c: |  | 121,32 | 22×15 |
| labelControl14 | LabelControl | N.Nghiệp: |  | 637,7 | 54×15 |
| labelControl52 | LabelControl | D.Tộc: |  | 907,7 | 36×15 |
| labelControl13 | LabelControl | Q.Tịch: |  | 1085,7 | 39×15 |