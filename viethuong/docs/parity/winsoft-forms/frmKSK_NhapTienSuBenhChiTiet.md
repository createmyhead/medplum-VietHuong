# `frmKSK_NhapTienSuBenhChiTiet` — KHÁM SỨC KHỎE - TIỀN SỬ BỆNH

- **Tiêu đề gốc trong mã:** KHÁM SỨC KHỎE - TIỀN SỬ BỆNH
- **File nguồn:** `e.Medical/winHIS.Entry/frmKSK_NhapTienSuBenhChiTiet.cs` (loại `RibbonForm`)
- **Kích thước form:** 1483×723
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `pro_Ins_SurviveSign`, `pro_UpdPatients`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Previous_PostingDate | Ngày khám | `PostingDate` |
| col_Previous_Symptoms | Triệu chứng | `Symptoms` |
| col_Previous_ICD10_Ma | Mã ICD | `ICD10_Ma` |
| col_Previous_ICD10_Name | Tên ICD10 | `ICD10_Name` |
| col_Previous_ContractCode | ContractCode | `ContractCode` |
| col_Previous_PatientReceiveID | ID Vào viện | `PatientReceiveID` |
| col_Previous_StaffCode | StaffCode | `StaffCode` |
| col_Previous_KL_KetLuan | Kết luận | `KL_KetLuan` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 283,56 | 169×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 283,56 | 169×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 283,56 | 169×22 |
| lbBMI | LabelControl | (  |  | 933,603 | 25×14 |
| lbBMI | LabelControl | (  |  | 933,603 | 25×14 |
| lbBMI | LabelControl | (  |  | 933,603 | 25×14 |
| lbBMI | LabelControl | (  |  | 933,603 | 25×14 |
| lbBMI | LabelControl | (  |  | 933,603 | 25×14 |
| lbBMI | LabelControl | (  |  | 933,603 | 25×14 |
| butCancel | SimpleButton | Xóa Tiền Sử Bệnh |  | 283,5 | 128×24 |
| butContinues | SimpleButton | BN Tiếp Theo |  | 6,5 | 108×24 |
| butEdit | SimpleButton | F4 - Sửa |  | 134,5 | 74×24 |
| butSave | SimpleButton | F3 - Lưu |  | 209,5 | 73×24 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1483×696 |
| grBox_History | GroupBox | Lịch sử khám bệnh |  | 0,301 | 458×395 |
| grInfoPatient | GroupControl | THÔNG TIN HÀNH CHÍNH |  | 0,0 | 458×301 |
| labelControl22 | LabelControl | - Đến KB lúc:  |  | 238,268 | 75×14 |
| labelControl54 | LabelControl | - Họ tên: |  | 80,37 | 50×14 |
| labelControl15 | LabelControl | - S. Ngày: |  | 80,59 | 49×13 |
| labelControl53 | LabelControl | - G.Tính: |  | 236,59 | 42×13 |
| labelControl14 | LabelControl | - N.Nghiệp: |  | 80,83 | 62×14 |
| labelControl52 | LabelControl | - Dân tộc: |  | 81,105 | 55×14 |
| labelControl13 | LabelControl | - Q.Tịch: |  | 246,105 | 48×14 |
| labelControl51 | LabelControl | - Địa chỉ: |  | 8,128 | 47×14 |
| labelControl50 | LabelControl | - Nơi làm việc: |  | 8,151 | 76×14 |
| labelControl20 | LabelControl | - Đ.Tượng: |  | 8,268 | 61×14 |
| labelControl123 | LabelControl | - Ngày BĐ LV: |  | 238,244 | 67×13 |
| labelControl33 | LabelControl | - |  | 285,174 | 4×13 |
| labelControl25 | LabelControl | Nơi cấp: |  | 58,197 | 44×14 |
| labelControl18 | LabelControl | - CCCD/Hộ chiếu: |  | 8,174 | 94×14 |
| labelControl122 | LabelControl | - Số ĐT: |  | 8,244 | 46×14 |
| labelControl10 | LabelControl | - H.Khẩu TT: |  | 8,221 | 71×14 |
| pageTieuSu | XtraTabPage | Tiền sử bệnh lý |  |  | 1014×656 |
| Properties |  | Có |  |  |  |
| Properties |  | Có |  |  |  |
| Properties |  | Có |  |  |  |
| Properties |  | Có |  |  |  |
| Properties |  | Đều |  |  |  |
| Properties |  | Không |  |  |  |
| Properties |  | Không |  |  |  |
| Properties |  | Không |  |  |  |
| Properties |  | Không |  |  |  |
| Properties |  | Không đều |  |  |  |
| labelControl132 | LabelControl | - Có đang áp dụng BPTT không? |  | 66,389 | 180×14 |
| labelControl131 | LabelControl | - Số lần mổ sản, phụ khoa: |  | 66,365 | 147×14 |
| labelControl130 | LabelControl | - PARA: |  | 66,337 | 42×14 |
| labelControl128 | LabelControl | - Đã lập gia đình: |  | 66,314 | 91×14 |
| labelControl125 | LabelControl | - Tính chất kinh nguyệt: |  | 436,246 | 133×14 |
| labelControl135 | LabelControl | ngày |  | 845,268 | 26×14 |
| labelControl127 | LabelControl | Đau bụng kinh: |  | 486,292 | 83×14 |
| labelControl133 | LabelControl | ngày |  | 657,269 | 26×14 |
| labelControl134 | LabelControl | Lượng kinh: |  | 705,269 | 65×14 |
| labelControl126 | LabelControl | Chu kỳ kinh:  |  | 498,269 | 71×14 |
| labelControl124 | LabelControl | - Bắt đầu thấy kinh nguyệt năm bao nhiêu tuổi: |  | 66,246 | 261×14 |
| labelControl11 | LabelControl | * Tiền sử sản phụ khoa (Đối với nữ): |  | 30,221 | 224×14 |
| labelControl27 | LabelControl | / |  | 944,479 | 8×20 |
| labelControl28 | LabelControl | Mạch (l/p): |  | 821,434 | 60×14 |
| labelControl29 | LabelControl | N.Thở (l/p): |  | 815,506 | 66×14 |
| labelControl39 | LabelControl | HA (mmHg): |  | 812,482 | 69×14 |
| labelControl40 | LabelControl | Nh.độ(°C): |  | 821,458 | 60×14 |
| labelControl34 | LabelControl | Phân loại: |  | 829,630 | 52×14 |
| labelControl12 | LabelControl | V. ngực (Cm): |  | 802,577 | 79×14 |
| labelControl30 | LabelControl | Ch.cao (Cm): |  | 809,554 | 72×14 |
| labelControl36 | LabelControl | C.nặng (Kg): |  | 811,530 | 70×14 |
| labelControl32 | LabelControl | BMI: |  | 857,603 | 24×14 |
| lbBMI | LabelControl | 00.0 |  | 933,603 | 25×14 |
| labelControl7 | LabelControl | Khác: |  | 99,615 | 30×14 |
| btnTienSu | SimpleButton | Tiền Sử Bản Thân && GĐ |  | 920,25 | 87×50 |
| btnTieuSuReset | SimpleButton | Nhập lại |  | 843,710 | 71×24 |
| btnTienSuNext | SimpleButton | Tiếp |  | 699,710 | 71×24 |
| labelControl1 | LabelControl | Anh / Chị / em: |  | 44,571 | 85×14 |
| labelControl47 | LabelControl | Vợ (hoặc chồng): |  | 32,527 | 97×14 |
| labelControl48 | LabelControl | Mẹ: |  | 109,482 | 20×14 |
| labelControl49 | LabelControl | Cha: |  | 105,439 | 24×14 |
| labelControl2 | LabelControl | 2. Tiền sử gia đình |  | 13,416 | 113×14 |
| labelControl45 | LabelControl | lần/ngày |  | 356,192 | 46×14 |
| labelControl46 | LabelControl | Số lượng: |  | 222,192 | 53×14 |
| labelControl44 | LabelControl | điếu/ngày |  | 356,167 | 54×14 |
| labelControl43 | LabelControl | Số lượng: |  | 222,168 | 53×14 |
| Properties |  | Thuốc lào |  |  |  |
| Properties |  | Thuốc lá |  |  |  |
| labelControl42 | LabelControl | Thói quen: |  | 69,124 | 60×14 |
| labelControl3 | LabelControl | PT - TT: |  | 82,81 | 47×14 |
| labelControl4 | LabelControl | Bản thân: |  | 76,28 | 53×14 |
| labelControl35 | LabelControl | 1. Tiền sử cá nhân |  | 13,4 | 112×14 |
| butClear_DHST | SimpleButton | Xóa Dấu Hiệu ST |  | 412,5 | 121×24 |