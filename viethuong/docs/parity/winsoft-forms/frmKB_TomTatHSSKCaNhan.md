# `frmKB_TomTatHSSKCaNhan` — Tóm tắt hồ sơ sức khỏe KCB cá nhân

- **Tiêu đề gốc trong mã:** TÓM TẮT HỒ SƠ SỨC KHỎE CÁ NHÂN
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKB_TomTatHSSKCaNhan.cs` (loại `RibbonForm`)
- **Kích thước form:** 1096×619
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 01 › Thông tin bệnh nhân › Tóm tắt hồ sơ sức khỏe KCB cá nhân
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `p_Medical_ObjMedicalRecordFor_Code`, `p_Provincial_View_Code`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ListBS_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_ListBS_EmployeeName | Bác sỹ | `EmployeeName` |
| col_search_PatientReceiveID | ReceiveID | `PatientReceiveID` |
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_GenderName | Phái | `GenderName` |
| col_search_PatientBirthyear | Năm | `PatientBirthyear` |
| col_search_ObjectName | Đối tượng | `ObjectName` |
| col_search_PostingDate | Ngày | `PostingDate` |
| col_search_ReferenceCode | ReferenceCode | `ReferenceCode` |
| colRe_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| colRe_ServiceGroupName | Nhóm | `ServiceGroupName` |
| colRe_ServiceGroup_STT | STT Nhóm | `ServiceGroup_STT` |
| colRe_STT | STT | `STT` |
| colRe_ServiceName | Dịch vụ / Nội dung | `ServiceName` |
| colRe_Result | Kết quả / Kết luận | `Result` |
| colRe_ResultID | ResultID | `ResultID` |
| colRe_ServiceCode | ServiceCode | `ServiceCode` |
| colRe_isDuyet | Duyệt | `isDuyet` |
| colRe_Note | Ghi chú | `Note` |
| colPX_WardCode | Mã | `WardCode` |
| colPX_STT | STT | `STT` |
| colPX_WardName | Phường, xã | `WardName` |
| colPX_DistrictCode | Mã Huyện | `DistrictCode` |
| colPX_ProvincialCode | Mã tỉnh | `ProvincialCode` |
| colPX_ShortFor | Viết tắt | `ShortFor` |
| colTinh_ProvincialCode | Mã | `ProvincialCode` |
| colTinh_STT | STT | `STT` |
| colTinh_ProvincialName | Tỉnh/Thành phố | `ProvincialName` |
| colTinh_ProvincialIDBHYT | Mã BHYT | `ProvincialIDBHYT` |
| colHuyen_DistrictCode | Mã | `DistrictCode` |
| colHuyen_STT | STT | `STT` |
| colHuyen_DistrictName | Quận/Huyện | `DistrictName` |
| colHuyen_ProvincialCode | Mã tỉnh | `ProvincialCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtKL_Reason | MemoEdit | - ( |  | 4,30 | 298×64 |
| labelControl9 | LabelControl | Bác sỹ: |  | 584,9 | 38×14 |
| Properties |  | HS Duyệt |  |  |  |
| labelControl38 | LabelControl | Ngày |  | 134,9 | 25×13 |
| labelControl39 | LabelControl | ~ |  | 251,9 | 8×13 |
| btnEdit | SimpleButton | Sửa |  | 844,5 | 60×23 |
| btnPrint_HS | SimpleButton | In HS |  | 1027,5 | 66×23 |
| labelControl16 | LabelControl | Mã BN : |  | 3,9 | 37×13 |
| btnCancel | SimpleButton | Hủy |  | 966,5 | 60×23 |
| btnSave | SimpleButton | Lưu |  | 905,5 | 60×23 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| labelControl2 | LabelControl | - Tư vấn: |  | 311,10 | 139×18 |
| labelControl1 | LabelControl | - Chẩn đoán/Kết luận: |  | 7,10 | 139×18 |
| labelControl18 | LabelControl | Email : |  | 486,95 | 31×13 |
| labelControl46 | LabelControl | Tỉnh/T.Phố: |  | 395,72 | 66×14 |
| labelControl23 | LabelControl | Di động: |  | 415,161 | 46×14 |
| labelControl17 | LabelControl | Di động: |  | 257,94 | 46×14 |
| labelControl22 | LabelControl | Điện thoại (bố/ mẹ/ người NCSC): |  | 22,160 | 186×14 |
| labelControl15 | LabelControl | Điện thoại: |  | 21,94 | 59×14 |
| labelControl47 | LabelControl | Quận/Huyện: |  | 7,72 | 73×14 |
| labelControl48 | LabelControl | Phường/Xã: |  | 396,50 | 65×14 |
| labelControl10 | LabelControl | Số nhà: |  | 38,50 | 42×14 |
| labelControl3 | LabelControl | Ngày cấp: |  | 407,27 | 54×14 |
| labelControl5 | LabelControl | Số thẻ BHYT: |  | 4,116 | 76×14 |
| labelControl63 | LabelControl | CMND: |  | 47,28 | 33×13 |
| labelControl4 | LabelControl | Nơi cấp: |  | 579,27 | 44×14 |
| labelControl43 | LabelControl | D.Tộc: |  | 586,6 | 37×14 |
| labelControl8 | LabelControl | Ngày sinh: |  | 410,7 | 51×13 |
| labelControl7 | LabelControl | G.Tính: |  | 286,7 | 35×13 |
| labelControl21 | LabelControl | Họ tên NCSC: |  | 546,138 | 75×14 |
| labelControl20 | LabelControl | Họ tên cha: |  | 283,138 | 65×14 |
| labelControl19 | LabelControl | Họ tên mẹ: |  | 17,138 | 63×14 |
| labelControl6 | LabelControl | Họ và tên: |  | 22,6 | 58×14 |