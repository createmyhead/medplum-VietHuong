# `frmVLTL_MapThongSoKT` — VLTL - Khai báo thông số kỹ thuật

- **Tiêu đề gốc trong mã:** Khai báo mẫu mô tả dùng cho siêu âm, x-quang,nọi soi...
- **File nguồn:** `e.Medical/winHIS.Master/frmVLTL_MapThongSoKT.cs` (loại `RibbonForm`)
- **Kích thước form:** 1024×600
- **Mở từ menu:** YHCT - VLTL › VLTL - Danh mục › Danh mục › VLTL - DM Thông Số Kỹ Thuật
- **Phân hệ kế hoạch:** PTTT, VLTL/PHCN, YHCT, RHM · Luồng A · Mục 5.10 · GĐ A6
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | Mã mẫu mô tả | `RowID` |
| col_TemplateName | Tên mẫu | `TemplateName` |
| col_ServiceCode | Mã kỹ thuật | `ServiceCode` |
| col_PrintPaper | Giấy in | `PrintPaper` |
| col_TemplateType | Loại Mẫu | `TemplateType` |
| col_Details_VLTL_RowID | RowID | `RowID` |
| col_Details_VLTL_TenVungViTri | Vị Trí | `TenVungViTri` |
| view_VungViTri_TenVungViTri | Vị trí | `TenVungViTri` |
| view_VungViTri_ID | ID | `ID` |
| col_Details_VLTL_TenVungBen | Bên | `TenVungBen` |
| view_Vung_TenVungBen | Vùng bên | `TenVungBen` |
| view_Vung_BenID | ID | `ID` |
| col_Details_VLTL_CuongDo | Cường độ | `CuongDo` |
| col_Details_VLTL_ItemName | Thuốc | `ItemName` |
| col_Details_VLTL_Note | Ghi Chú | `Note` |
| col_Details_VLTL_STT | STT | `STT` |
| col_Details_TLCoThe | TLCoThe | `TLCoThe` |
| col_Details_KhoiLuong_Keo | KhoiLuong_Keo | `KhoiLuong_Keo` |
| col_Details_ThoiGian_Keo | ThoiGian_Keo | `ThoiGian_Keo` |
| col_Details_KhoiLuong_Nghi | KhoiLuong_Nghi | `KhoiLuong_Nghi` |
| col_Details_ThoiGian_Nghi | ThoiGian_Nghi | `ThoiGian_Nghi` |
| col_Details_DonViDo | Đơn vị | `DonViDo` |
| colCuongDo_ID | ID | `ID` |
| colCuongDo_DonViDo | Đơn vị đo | `DonViDo` |
| col_kcs_RowID | RowID | `RowID` |
| col_kcs_TenVungViTri | Vị trí | `TenVungViTri` |
| colView_KCS_ID | ID | `ID` |
| colView_KCS_TenVungViTri | Vùng thực hiện | `TenVungViTri` |
| col_kcs_TLCoThe | Trọn lượng cơ thể | `TLCoThe` |
| col_kcs_KhoiLuong_Keo | Khối lượng | `KhoiLuong_Keo` |
| col_kcs_ThoiGian_Keo | Thời gian | `ThoiGian_Keo` |
| col_kcs_KhoiLuong_Nghi | Khối lượng | `KhoiLuong_Nghi` |
| col_kcs_ThoiGian_Nghi | Thời gian | `ThoiGian_Nghi` |
| col_kcs_Note | Ghi chú | `Note` |
| col_kcs_STT | STT | `STT` |
| col_kcs_TenVungBen | TenVungBen | `TenVungBen` |
| col_kcs_CuongDo | CuongDo | `CuongDo` |
| col_kcs_ItemName | ItemName | `ItemName` |
| colDoctor_EmployeeCode | Mã B.Sỹ | `EmployeeCode` |
| colDoctor_EmployeeName | Họ và Tên | `EmployeeName` |
| col_ser_ServiceCategoryName | Loại dịch vụ | `ServiceCategoryName` |
| col_ser_ServiceCode | ServiceCode | `ServiceCode` |
| col_ser_ServiceName | Kỹ Thuật | `ServiceName` |
| col_ser_ServiceGroupName | Nhóm dịch vụ kỹ thuật | `ServiceGroupName` |
| col_ser_ServiceMenuID | Menu ID | `ServiceMenuID` |
| col_ser_ServiceCode_Custom | Mã KT | `ServiceCode_Custom` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| pnTemplate | SplitContainerControl | splitContainerControl1 |  | 0,0 | 1024×600 |
| groupList | GroupControl | Danh sách kỹ thuật - VLTL |  | 0,0 | 355×600 |
| grDetails | GroupControl | Chi tiết : Thông Số Kỹ Thuật |  | 0,0 | 664×600 |
| tabPage01 | XtraTabPage | Thông Số Kỹ Thuật |  |  | 654×285 |
| tabPage03 | XtraTabPage | Thông số kỹ thuật kéo cột sống |  |  | 654×296 |
| gridBand1 | GridBand | RowID |  |  |  |
| gridBand3 | GridBand | Vùng điều trị |  |  |  |
| gridBand4 | GridBand | Trọng lượng cơ thể (Kg) |  |  |  |
| gridBand16 | GridBand | Trọng lượng kéo |  |  |  |
| gridBand2 | GridBand | Khối lượng (kg) |  |  |  |
| gridBand5 | GridBand | Thời gian (S) |  |  |  |
| gridBand19 | GridBand | Trọng lượng nghỉ |  |  |  |
| gridBand6 | GridBand | Khối lượng (Kg) |  |  |  |
| gridBand7 | GridBand | Thời gian (S) |  |  |  |
| gridBand20 | GridBand | Ghi chú |  |  |  |
| gridBand10 | GridBand | STT |  |  |  |
| gridBand23 | GridBand | RowID |  |  |  |
| tabPage02 | XtraTabPage | Mẫu Mô Tả |  |  | 654×285 |
| lbNoiDung | LabelControl | Nội dung: |  | 6,3 | 53×14 |
| rdTheoMauMoTa | RadioButton | Theo Mẫu Mô Tả |  | 205,72 | 118×18 |
| rdTheoThongSo | RadioButton | Theo Thông Số |  | 88,72 | 112×18 |
| labelControl1 | LabelControl | Dịch vụ: |  | 37,8 | 44×14 |
| lbTenMau | LabelControl | Tên mẫu: |  | 28,30 | 53×14 |
| labelControl4 | LabelControl | Loại mẫu: |  | 325,74 | 52×14 |
| labelControl2 | LabelControl | Bác sỹ: |  | 43,52 | 38×14 |
| labelControl3 | LabelControl | In giấy: |  | 542,52 | 40×14 |
| butDelete | SimpleButton | Hủy |  | 379,131 | 75×26 |
| butEdit | SimpleButton | Sửa |  | 303,131 | 75×26 |
| butUndo | SimpleButton | Bỏ qua |  | 227,131 | 75×26 |
| butSave | SimpleButton | Lưu |  | 151,131 | 75×26 |
| lbDeNghi | LabelControl | Đề nghị: |  | 6,69 | 46×14 |
| butNew | SimpleButton | Mới |  | 75,131 | 75×26 |
| labelControl5 | LabelControl | Kết luận: |  | 6,4 | 49×14 |