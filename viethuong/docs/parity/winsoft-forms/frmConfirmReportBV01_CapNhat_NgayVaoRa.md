# `frmConfirmReportBV01_CapNhat_NgayVaoRa` — Cập nhật thông tin BV01

- **Tiêu đề gốc trong mã:** Cập nhật ngày vào - ra viện mẫu BV01 (BHYT), Tháng quyết toán BV01
- **File nguồn:** `e.Medical/winHIS.Entry/frmConfirmReportBV01_CapNhat_NgayVaoRa.cs` (loại `XtraForm`)
- **Kích thước form:** 908×620
- **Mở từ menu:** BHYT › Cập nhật thông tin BV01 › Cập nhật thông tin BV01
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Provincial_View_Code`, `p_view_ReportBH_List_Duyet`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_search_PatientCode | Mã số | `PatientCode` |
| col_search_PatientName | Họ & tên | `PatientName` |
| col_search_PatientGenderName | Phái | `PatientGenderName` |
| col_search_PatientBirthyear | Năm Sinh | `PatientBirthyear` |
| col_search_DateInto | Ngày vào | `DateInto` |
| col_search_DateOut | Ngày ra | `DateOut` |
| col_search_ReportID | ReportID | `ReportID` |
| col_search_SendFileName | Status | `SendFileName` |
| colWard_WardCode | Mã P.Xã | `WardCode` |
| colWard_STT | STT | `STT` |
| colWard_WardName | Phường, Xã | `WardName` |
| colWard_ShortFor | V.Tắt | `ShortFor` |
| colWard_DistrictCode | Quận, Huyện | `DistrictCode` |
| colWard_ProvincialCode | Tỉnh, T.Phố | `ProvincialCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTileBHYT | LabelControl | BHYT  |  | 224,23 | 34×16 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitMain | SplitContainerControl | splitContainerControl1 |  | 0,0 | 908×620 |
| grListReciept | GroupControl | I. Danh sách đợt điều trị |  | 0,0 | 368×620 |
| butSearchReciept | SimpleButton | Tìm |  | 298,4 | 59×23 |
| lbFromDate | LabelControl | Mã BN: |  | 4,9 | 34×13 |
| labelControl20 | LabelControl | Loại HS KCB: |  | 38,52 | 69×14 |
| labelControl52 | LabelControl | Thực thu : |  | 273,29 | 60×14 |
| Properties |  | Cập nhật chi phí điều trị (tính lại tỉ lệ hưởng BHYT) |  |  |  |
| labelControl34 | LabelControl | Tổng tiền : |  | 45,6 | 62×14 |
| labelControl33 | LabelControl | BHYT /SYT : |  | 276,7 | 57×13 |
| labelControl16 | LabelControl | / |  | 436,6 | 4×13 |
| labelControl2 | LabelControl | % BHYT : |  | 61,30 | 46×13 |
| labelControl3 | LabelControl | SYT : |  | 181,30 | 25×13 |
| butExit | SimpleButton | Thoát |  | 346,590 | 61×25 |
| butEdit | SimpleButton | Sửa |  | 202,590 | 65×25 |
| butContinue | SimpleButton | Tiếp |  | 136,590 | 65×25 |
| butSave | SimpleButton | Cập Nhật |  | 268,590 | 77×25 |
| grPatientInfor_DateIn_Out | GroupControl | IV. Thông Tin Ngày vào, ra viện - tháng quyết toán BHYT |  | 0,415 | 535×70 |
| labelControl19 | LabelControl | Ngày T.Toán: |  | 5,47 | 66×13 |
| labelControl23 | LabelControl | Ng.ra : |  | 366,25 | 34×13 |
| labelControl4 | LabelControl | Năm QT : |  | 355,49 | 45×13 |
| labelControl1 | LabelControl | Tháng QT : |  | 189,47 | 54×13 |
| labelControl17 | LabelControl | Ng.KB : |  | 207,25 | 36×13 |
| lbNgayKham | LabelControl | Ngày vào : |  | 18,25 | 53×13 |
| grPatientInfor_BHYT | GroupControl | III. Thông Tin Thẻ BHYT |  | 0,285 | 535×130 |
| labelControl80 | LabelControl | Mức hưởng: |  | 295,22 | 67×14 |
| labelControl18 | LabelControl | Ng. BĐ 5năm: |  | 355,86 | 67×13 |
| labelControl83 | LabelControl | Ng.Miễn: |  | 23,109 | 48×14 |
| labelControl82 | LabelControl | - |  | 456,45 | 4×13 |
| labelControl61 | LabelControl | Mã Q.Lợi : |  | 183,109 | 55×14 |
| Properties |  | Cấp cứu |  |  |  |
| labelControl35 | LabelControl | Số thẻ : |  | 26,23 | 45×14 |
| labelControl49 | LabelControl | Từ ngày : |  | 17,86 | 54×14 |
| lbstt | Label | 00 |  | 475,23 | 21×14 |
| labelControl50 | LabelControl | đến ngày: |  | 183,86 | 55×14 |
| Properties |  | Giấy chuyển viện |  |  |  |
| Properties |  | Trái tuyến |  |  |  |
| labelControl36 | LabelControl | Mã KCB BĐ : |  | 11,45 | 60×13 |
| grPatientInfor | GroupControl | II. Thông Tin Hành Chính |  | 0,0 | 535×285 |
| lbTileBHYT | LabelControl |  0 %  |  | 224,23 | 34×16 |
| labelControl15 | LabelControl | Dị ứng : |  | 27,254 | 44×14 |
| labelControl14 | LabelControl |  Tiền sử : |  | 18,224 | 53×14 |
| labelControl5 | LabelControl | Mã số : |  | 32,25 | 39×14 |
| labelControl13 | LabelControl | Email : |  | 265,202 | 31×13 |
| labelControl12 | LabelControl | Điện thoại : |  | 8,202 | 63×14 |
| labelControl45 | LabelControl | T/Q/P.Xã : |  | 20,136 | 51×13 |
| labelControl6 | LabelControl | Họ và tên : |  | 9,48 | 62×14 |
| labelControl11 | LabelControl | S.Nhà/Đường : |  |  | 82×14 |
| labelControl48 | LabelControl | P/Xã : |  | 42,180 | 29×13 |
| labelControl7 | LabelControl | Giới tính : |  | 356,48 | 52×14 |
| labelControl9 | LabelControl | N.Sinh : |  | 207,71 | 38×13 |
| labelControl10 | LabelControl | Tuổi : |  | 376,71 | 32×14 |
| labelControl46 | LabelControl | T/T.Phố : |  | 17,158 | 54×14 |
| labelControl47 | LabelControl | Q/Huyện : |  | 279,158 | 57×14 |
| labelControl44 | LabelControl | Q. Tịch : |  | 360,92 | 48×14 |
| labelControl43 | LabelControl | D.Tộc : |  | 162,92 | 41×14 |
| labelControl42 | LabelControl | Ng.Nghiệp : |  | 6,92 | 65×14 |
| labelControl8 | LabelControl | Ngày sinh : |  | 17,71 | 54×13 |