# `frmHis_ThongTinPK` — His \| Thông tin phòng khám

- **Tiêu đề gốc trong mã:** Cập nhật thông số hệ thống
- **File nguồn:** `e.Medical/winHIS.Security/frmHis_ThongTinPK.cs` (loại `RibbonForm`)
- **Kích thước form:** 1098×755
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Quản trị hệ thống › Thông tin phòng khám (Công ty)
- **Phân hệ kế hoạch:** Cấu hình hệ thống, sao lưu, mẫu in · Luồng Chung · Mục 9 / 7 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ttdv_EmployeeCode | Mã | `EmployeeCode` |
| col_ttdv_EmployeeName | Họ && Tên | `EmployeeName` |
| colKCBBD_KCBBDCode | KCBBDCode | `KCBBDCode` |
| colKCBBD_KCBBDName | Nơi ĐK KCB | `KCBBDName` |
| colKCBBD_KCBBDCodeFull | KCBBDCodeFull | `KCBBDCodeFull` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Thông tin bản quyền phần mềm |  | 0,0 | 1092×723 |
| labelControl48 | LabelControl | Mặc định Thủ Trưởng ĐV ký giấy CV, nghỉ hưởng BHXH: |  | 333,141 | 308×14 |
| groupBox2 | GroupBox | Đơn Thuốc QG |  | 501,385 | 579×79 |
| labelControl27 | LabelControl | Mã Bảo Hiểm CS KCB: |  | 34,50 | 103×13 |
| labelControl49 | LabelControl | Mật khẩu liên thông: |  | 301,25 | 98×13 |
| labelControl47 | LabelControl | Mã liên thông CS KCB: |  | 32,25 | 106×13 |
| groupBox_DuocQuocGia | GroupBox | Dược Quốc Gia |  | 501,304 | 579×75 |
| labelControl24 | LabelControl | / |  | 454,49 | 4×13 |
| labelControl23 | LabelControl | / |  | 299,49 | 4×13 |
| labelControl21 | LabelControl | / |  | 454,24 | 4×13 |
| labelControl19 | LabelControl | / |  | 299,24 | 4×13 |
| labelControl22 | LabelControl | Mã cơ sở/TK/MK cơ sở KCB: |  | 45,50 | 151×14 |
| labelControl20 | LabelControl | Mã cơ sở/TK/MK nhà thuốc GDP: |  | 16,25 | 180×14 |
| groupBox1 | GroupBox | Thông tin đơn vị xuất HĐ GTGT |  | 5,229 | 490×235 |
| labelControl46 | LabelControl | / |  | 317,206 | 4×13 |
| labelControl37 | LabelControl | / |  | 317,181 | 4×13 |
| labelControl45 | LabelControl | - T.Khoản và MK SV: |  | 5,206 | 113×14 |
| labelControl42 | LabelControl | - T.Khoản và MK: |  | 5,183 | 94×14 |
| labelControl44 | LabelControl | Ký Hiệu: |  | 319,160 | 45×14 |
| labelControl39 | LabelControl | Ng.Hàng: |  | 319,137 | 46×13 |
| labelControl43 | LabelControl | - Mẫu số HĐ: |  | 5,160 | 70×14 |
| labelControl38 | LabelControl | - Số TK: |  | 5,137 | 45×14 |
| labelControl41 | LabelControl | Website: |  | 322,114 | 43×13 |
| labelControl40 | LabelControl | Fax: |  | 343,91 | 22×13 |
| labelControl36 | LabelControl | - Email: |  | 5,114 | 35×13 |
| labelControl35 | LabelControl | - Điện thoại: |  | 5,90 | 67×14 |
| labelControl33 | LabelControl | - Địa chỉ: |  | 5,65 | 47×14 |
| labelControl31 | LabelControl | - Tên đơn vị: |  | 5,43 | 71×14 |
| labelControl29 | LabelControl | - Mã số thuế: |  | 5,20 | 73×14 |
| groupBox_GDBHXH | GroupBox | GĐBHXH |  | 501,229 | 579×69 |
| labelControl28 | LabelControl | TK tra cứu thẻ: |  | 116,20 | 86×14 |
| labelControl32 | LabelControl | TK G.Định BHXH: |  | 109,43 | 93×14 |
| labelControl30 | LabelControl | Mật khẩu: |  | 347,20 | 54×14 |
| labelControl34 | LabelControl | Mật khẩu: |  | 347,43 | 54×14 |
| labelControl17 | LabelControl | đến giờ : |  | 980,208 | 42×13 |
| labelControl16 | LabelControl | đến giờ : |  | 734,208 | 42×13 |
| labelControl14 | LabelControl | Từ giờ : |  | 882,208 | 37×13 |
| labelControl12 | LabelControl | Từ giờ : |  | 636,208 | 37×13 |
| labelControl2 | LabelControl | Địa chỉ: Toà nhà SBI, CVPM Quang Trung, P. Trung Mỹ Tây, TP HCM |  | 8,118 | 327×13 |
| labelControl3 | LabelControl | Hotline: 0973 23 0919 |  | 8,137 | 106×13 |
| butUpdate | SimpleButton | Cập nhật |  | 462,470 | 86×29 |
| labelControl18 | LabelControl | Email: winsoft.hotro@gmail.com |  | 8,175 | 153×13 |
| labelControl4 | LabelControl | Website: www.winsoft.com.vn |  | 8,156 | 148×13 |
| labelControl25 | LabelControl | THÔNG TIN PHÒNG KHÁM |  | 645,6 | 152×14 |
| labelControl1 | LabelControl | CÔNG TY TNHH WINSOFT VIỆT NAM |  | 8,98 | 210×14 |
| labelControl11 | LabelControl | Bác sĩ/ Giám đốc: |  | 548,118 | 93×14 |
| labelControl6 | LabelControl | Tên phòng khám: |  | 543,26 | 98×14 |
| labelControl10 | LabelControl | Di động: |  | 595,95 | 46×14 |
| labelControl7 | LabelControl | Địa chỉ: |  | 602,49 | 39×14 |
| labelControl9 | LabelControl | Điện thoại: |  | 582,72 | 59×14 |
| labelControl8 | LabelControl | Tỉnh/Thành phố: |  | 548,162 | 93×14 |
| labelControl5 | LabelControl | Ca 2 |  | 849,208 | 22×13 |
| labelControl13 | LabelControl | Ca 1 |  | 604,208 | 22×13 |
| labelControl26 | LabelControl | Ca làm việc: |  | 534,208 | 64×14 |
| labelControl15 | LabelControl | Mã ĐK KCB BĐ: |  | 559,185 | 82×14 |
| tabpage_TT_DonVi | XtraTabPage | THÔNG TIN ĐƠN VỊ && PHẦN MỀM |  |  | 1092×723 |
| tabpage_GiayIn | XtraTabPage | THÔNG TIN TIÊU ĐỀ REPORT |  |  | 1092×723 |
| labelControl55 | LabelControl | Mẫu chuyển tuyến |  | 593,404 | 98×15 |
| labelControl52 | LabelControl | Mẫu HSBA, Phiếu điều trị, chăm sóc, ... |  | 593,274 | 207×15 |
| butUpdate_Title_In | SimpleButton | Cập nhật |  | 999,3 | 86×29 |
| labelControl57 | LabelControl | Thông tin đơn vị giấy in A5 (Phiếu chỉ định, đơn thuốc) |  | 11,13 | 288×15 |
| labelControl53 | LabelControl | Thông tin đơn vị giấy in A5 (Phiếu kết quả CLS, XN) |  | 11,145 | 276×15 |
| labelControl56 | LabelControl | Thông tin đơn vị giấy in A4 (Phiếu kết quả CLS, XN) |  | 593,144 | 276×15 |
| labelControl50 | LabelControl | Thông tin đơn vị giấy in A4 (Phiếu chỉ định, đơn thuốc) |  | 593,13 | 288×15 |
| labelControl54 | LabelControl | Mẫu BV01 |  | 11,402 | 55×15 |
| labelControl51 | LabelControl | Giấy in nhiệt (Phiếu thu VP, phiếu thu Nhà thuốc, STT) |  | 11,274 | 294×15 |