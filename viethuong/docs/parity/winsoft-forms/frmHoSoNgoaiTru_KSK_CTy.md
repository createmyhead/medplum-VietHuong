# `frmHoSoNgoaiTru_KSK_CTy` — PHIẾU KHÁM SỨC KHỎE ĐỊNH KỲ

- **Tiêu đề gốc trong mã:** PHIẾU KHÁM SỨC KHỎE ĐỊNH KỲ
- **File nguồn:** `e.Medical/winHIS.Entry/frmHoSoNgoaiTru_KSK_CTy.cs` (loại `RibbonForm`)
- **Kích thước form:** 1501×824
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmHis_HSBA_HoSo`](frmHis_HSBA_HoSo.md), [`frmKB_ChiDinhDichVu`](frmKB_ChiDinhDichVu.md), [`frmKB_KeToaThuoc_MuaNgoai`](frmKB_KeToaThuoc_MuaNgoai.md), [`frmKB_RelationPatient`](frmKB_RelationPatient.md), [`frmViewImage`](frmViewImage.md)
- **Stored procedure (qua BLL/DAL):** `p_MedicalRecord_Upd_TimeOut_HSBA`, `p_Medical_ObjMedicalRecordFor_Code`, `p_hsba_view_ResultLaboratoryForReceiveIDForDatetime`, `pro_Ins_MedicalRecord`, `pro_Ins_SurviveSign`, `pro_UpdPatients`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_Previous_PostingDate | Ngày khám | `PostingDate` |
| col_Previous_PatientReceiveID | ID Vào viện | `PatientReceiveID` |
| col_Previous_Symptoms | Triệu chứng | `Symptoms` |
| col_Previous_ICD10_Ma | Mã ICD | `ICD10_Ma` |
| col_Previous_ICD10_Name | Tên ICD10 | `ICD10_Name` |
| col_Previous_ContractCode | ContractCode | `ContractCode` |
| col_Previous_StaffCode | StaffCode | `StaffCode` |
| col_Previous_KL_KetLuan | Kết luận | `KL_KetLuan` |
| colICD10KT_RowID | RowID | `RowID` |
| colICD10KT_DiagnosisCode | Mã ICD10 | `DiagnosisCode` |
| colICD10KT_DiagnosisName | Nội dung | `DiagnosisNameFull` |
| colICD10KT_DiagnosisNameFull | Nội dung | `DiagnosisNameFull` |
| colBSPL_EmployeeCode | Mã BS | `EmployeeCode` |
| colBSPL_EmployeeName | Bác sỹ | `EmployeeName` |
| col_cls_ServiceName | Tên cận lâm sàng | `ServiceName` |
| col_cls_ResultCLS | Kết Luận | `ResultCLS` |
| col_cls_ReceiptID | ReceiptID | `ReceiptID` |
| col_cls_ServiceCode | ServiceCode | `ServiceCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| txtBN_GioiTinh | TextEdit | Nữ |  | 283,56 | 133×22 |
| txtBN_GioiTinh | TextEdit | Nam |  | 283,56 | 133×22 |
| txtBN_GioiTinh | TextEdit | Khác |  | 283,56 | 133×22 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| lbBMI | LabelControl | ( |  | 984,610 | 25×14 |
| txtKL_Rang | MemoEdit | Hàm trên  |  | 106,420 | 711×40 |
| txtKL_Mat | MemoEdit | Thị lực: - Có kính: mắt phải  |  | 106,462 | 711×40 |
| butCancel | SimpleButton | Hủy |  | 474,5 | 85×29 |
| butContinues | SimpleButton | STT Kế Tiếp |  | 6,5 | 103×29 |
| butEdit | SimpleButton | F4 - Sửa |  | 302,5 | 85×29 |
| butUndo | SimpleButton | F2 - Bỏ Qua |  | 209,5 | 92×29 |
| butSave | SimpleButton | F3 - Lưu HS |  | 116,5 | 92×29 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 0,27 | 1501×797 |
| grBox_History | GroupBox | Lịch sử khám bệnh |  | 0,326 | 422×471 |
| grInfoPatient | GroupControl | THÔNG TIN HÀNH CHÍNH |  | 0,0 | 422×326 |
| lbSTT | LabelControl | 00 |  | 202,292 | 16×19 |
| labelControl31 | LabelControl | STT: |  | 160,292 | 30×19 |
| labelControl54 | LabelControl | - Họ tên: |  | 80,37 | 50×14 |
| labelControl15 | LabelControl | - S. Ngày: |  | 80,59 | 49×13 |
| labelControl53 | LabelControl | - G.Tính: |  | 236,59 | 42×13 |
| labelControl14 | LabelControl | - N.Nghiệp: |  | 80,83 | 62×14 |
| labelControl52 | LabelControl | - Dân tộc: |  | 81,105 | 55×14 |
| labelControl13 | LabelControl | - Q.Tịch: |  | 246,105 | 48×14 |
| labelControl51 | LabelControl | - Địa chỉ: |  | 8,128 | 47×14 |
| labelControl50 | LabelControl | - Nơi làm việc: |  | 8,151 | 76×14 |
| labelControl20 | LabelControl | - Đ.Tượng: |  | 8,268 | 61×14 |
| labelControl22 | LabelControl | - Khám lúc: |  | 213,269 | 53×13 |
| labelControl123 | LabelControl | - Ngày BĐ LV: |  | 227,244 | 67×13 |
| labelControl33 | LabelControl | - |  | 285,174 | 4×13 |
| labelControl25 | LabelControl | Nơi cấp: |  | 58,197 | 44×14 |
| labelControl18 | LabelControl | - CCCD/Hộ chiếu: |  | 8,174 | 94×14 |
| labelControl122 | LabelControl | - Số ĐT: |  | 8,244 | 46×14 |
| labelControl10 | LabelControl | - H.Khẩu TT: |  | 8,221 | 71×14 |
| pageTieuSu | XtraTabPage | Tiền sử bệnh lý |  |  | 1068×728 |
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
| butUpd_TienSuBenh | SimpleButton | Cập nhật tiền sử bệnh |  | 133,680 | 157×29 |
| labelControl27 | LabelControl | / |  | 995,491 | 8×20 |
| labelControl28 | LabelControl | Mạch (l/p): |  | 872,448 | 60×14 |
| labelControl29 | LabelControl | N.Thở (l/p): |  | 866,517 | 66×14 |
| labelControl39 | LabelControl | HA (mmHg): |  | 863,494 | 69×14 |
| labelControl40 | LabelControl | Nh.độ(°C): |  | 872,471 | 60×14 |
| labelControl34 | LabelControl | Phân loại: |  | 880,635 | 52×14 |
| labelControl12 | LabelControl | V. ngực (Cm): |  | 853,586 | 79×14 |
| labelControl30 | LabelControl | Ch.cao (Cm): |  | 860,563 | 72×14 |
| labelControl36 | LabelControl | C.nặng (Kg): |  | 862,540 | 70×14 |
| labelControl32 | LabelControl | BMI: |  | 908,610 | 24×14 |
| lbBMI | LabelControl | 00.0 |  | 984,610 | 25×14 |
| labelControl7 | LabelControl | Khác: |  | 98,626 | 30×14 |
| btnTienSu | SimpleButton | Tiền Sử Bản Thân && GĐ |  | 974,31 | 86×50 |
| labelControl1 | LabelControl | Anh / Chị / em: |  | 45,578 | 85×14 |
| labelControl47 | LabelControl | Vợ (hoặc chồng): |  | 33,539 | 97×14 |
| labelControl48 | LabelControl | Mẹ: |  | 110,496 | 20×14 |
| labelControl49 | LabelControl | Cha: |  | 106,453 | 24×14 |
| labelControl2 | LabelControl | 2. Tiền sử gia đình |  | 13,425 | 113×14 |
| labelControl45 | LabelControl | lần/ngày |  | 356,202 | 46×14 |
| labelControl46 | LabelControl | Số lượng: |  | 222,202 | 53×14 |
| labelControl44 | LabelControl | điếu/ngày |  | 356,177 | 54×14 |
| labelControl43 | LabelControl | Số lượng: |  | 222,178 | 53×14 |
| Properties |  | Thuốc lào |  |  |  |
| Properties |  | Thuốc lá |  |  |  |
| labelControl132 | LabelControl | - Có đang áp dụng BPTT không? |  | 70,398 | 180×14 |
| labelControl131 | LabelControl | - Số lần mổ sản, phụ khoa: |  | 70,374 | 147×14 |
| labelControl130 | LabelControl | - PARA: |  | 70,346 | 42×14 |
| labelControl128 | LabelControl | - Đã lập gia đình: |  | 70,323 | 91×14 |
| labelControl125 | LabelControl | - Tính chất kinh nguyệt: |  | 440,255 | 133×14 |
| labelControl135 | LabelControl | ngày |  | 849,277 | 26×14 |
| labelControl127 | LabelControl | Đau bụng kinh: |  | 490,301 | 83×14 |
| labelControl133 | LabelControl | ngày |  | 661,278 | 26×14 |
| labelControl134 | LabelControl | Lượng kinh: |  | 709,278 | 65×14 |
| labelControl126 | LabelControl | Chu kỳ kinh:  |  | 502,278 | 71×14 |
| labelControl124 | LabelControl | - Bắt đầu thấy kinh nguyệt năm bao nhiêu tuổi: |  | 70,255 | 261×14 |
| labelControl42 | LabelControl | Thói quen: |  | 70,130 | 60×14 |
| labelControl3 | LabelControl | PT - TT: |  | 83,87 | 47×14 |
| labelControl4 | LabelControl | Bản thân: |  | 77,32 | 53×14 |
| labelControl11 | LabelControl | * Tiền sử sản phụ khoa (Đối với nữ): |  | 34,230 | 224×14 |
| labelControl35 | LabelControl | 1. Tiền sử cá nhân |  | 13,10 | 112×14 |
| pageNoiKhoa | XtraTabPage | Khám nội khoa |  |  | 1068×728 |
| labelControl21 | LabelControl | Ng.KB: |  | 78,707 | 33×13 |
| labelControl8 | LabelControl | + Tâm thần: |  | 8,430 | 69×14 |
| labelControl5 | LabelControl | + Thần kinh: |  | 7,372 | 70×14 |
| labelControl59 | LabelControl | + Cơ-xương-khớp: |  | 7,314 | 100×14 |
| labelControl58 | LabelControl | + Nội tiết: |  | 7,256 | 56×14 |
| labelControl57 | LabelControl | + Tiết niệu - Sinh: |  | 7,198 | 100×14 |
| labelControl56 | LabelControl | + Tiêu hóa: |  | 7,140 | 64×14 |
| labelControl113 | LabelControl | ( % ) |  | 1025,454 | 30×14 |
| labelControl112 | LabelControl | ( % ) |  | 1025,396 | 30×14 |
| labelControl111 | LabelControl | ( % ) |  | 1025,338 | 30×14 |
| labelControl110 | LabelControl | ( % ) |  | 1025,281 | 30×14 |
| labelControl109 | LabelControl | ( % ) |  | 1025,222 | 30×14 |
| labelControl108 | LabelControl | ( % ) |  | 1025,163 | 30×14 |
| labelControl107 | LabelControl | ( % ) |  | 1025,50 | 30×14 |
| labelControl106 | LabelControl | ( % ) |  | 1025,105 | 30×14 |
| labelControl55 | LabelControl | + Tuần hoàn: |  | 7,26 | 75×14 |
| labelControl6 | LabelControl | + Hô hấp: |  | 7,87 | 55×14 |
| labelControl9 | LabelControl | Khám các cơ quan: |  | 5,1 | 114×14 |
| pageNgoaiKhoa | XtraTabPage | Khám ngoại khoa |  |  | 1068×728 |
| labelControl114 | LabelControl | ( % ) |  | 1023,73 | 30×14 |
| labelControl37 | LabelControl | Ng.KB: |  | 11,707 | 33×13 |
| labelControl60 | LabelControl | + Ngoại khoa: |  | 8,31 | 76×14 |
| labelControl63 | LabelControl | Khám các cơ quan: |  | 8,4 | 114×14 |
| pageTaiMuiHong | XtraTabPage | Tai - Mũi - Họng |  |  | 1068×728 |
| labelControl115 | LabelControl | ( % ) |  | 1025,197 | 30×14 |
| labelControl38 | LabelControl | Ng.KB: |  | 11,707 | 33×13 |
| labelControl74 | LabelControl | Bệnh tai mũi họng khác (nếu có): |  | 8,154 | 204×14 |
| labelControl73 | LabelControl | m |  | 361,118 | 10×14 |
| labelControl72 | LabelControl | m |  | 361,95 | 10×14 |
| labelControl69 | LabelControl | Nói thường: |  | 213,118 | 66×14 |
| labelControl70 | LabelControl | Nói thầm: |  | 225,95 | 53×14 |
| labelControl71 | LabelControl | Tai phải: |  | 8,75 | 51×14 |
| labelControl67 | LabelControl | m |  | 361,50 | 10×14 |
| labelControl68 | LabelControl | Nói thường: |  | 213,50 | 66×14 |
| labelControl66 | LabelControl | m |  | 361,28 | 10×14 |
| labelControl64 | LabelControl | Nói thầm: |  | 225,28 | 53×14 |
| labelControl65 | LabelControl | Tai trái: |  | 8,6 | 46×14 |
| pageRangHamMat | XtraTabPage | Răng - Hàm - Mặt |  |  | 1068×728 |
| labelControl121 | LabelControl | ( % ) |  | 157,69 | 30×14 |
| labelControl116 | LabelControl | ( % ) |  | 1024,143 | 30×14 |
| labelControl61 | LabelControl | Ng.KB: |  | 11,707 | 33×13 |
| labelControl16 | LabelControl | Khám các cơ quan: |  | 7,3 | 114×14 |
| labelControl17 | LabelControl | Hàm trên: |  | 15,25 | 55×14 |
| labelControl75 | LabelControl | Bệnh răng hàm mặt (nếu có): |  | 7,99 | 180×14 |
| labelControl120 | LabelControl | Sức nhai: |  | 19,70 | 51×14 |
| labelControl77 | LabelControl | Hàm dưới: |  | 14,47 | 56×14 |
| pageMat | XtraTabPage | Mắt |  |  | 1068×728 |
| labelControl117 | LabelControl | ( % ) |  | 1024,156 | 30×14 |
| labelControl62 | LabelControl | Ng.KB: |  | 11,707 | 33×13 |
| labelControl84 | LabelControl | Bệnh khác về mắt (nếu có): |  | 9,112 | 168×14 |
| labelControl79 | LabelControl | + Không kính |  | 417,20 | 73×14 |
| labelControl82 | LabelControl | Mắt trái: |  | 421,79 | 45×14 |
| labelControl83 | LabelControl | Mắt phải: |  | 417,49 | 50×14 |
| labelControl76 | LabelControl | + Có kính |  | 189,20 | 52×14 |
| labelControl78 | LabelControl | Mắt trái: |  | 193,79 | 45×14 |
| labelControl80 | LabelControl | Mắt phải: |  | 189,49 | 50×14 |
| labelControl81 | LabelControl | Thị lực: |  | 9,5 | 44×14 |
| pagePhuKhoa | XtraTabPage | Phụ khoa |  |  | 1068×728 |
| labelControl118 | LabelControl | ( % ) |  | 1024,76 | 30×14 |
| labelControl86 | LabelControl | Ng.KB: |  | 11,707 | 33×13 |
| labelControl19 | LabelControl | Khám các cơ quan: |  | 8,4 | 114×14 |
| labelControl85 | LabelControl | Bệnh về sản phụ khoa: |  | 8,32 | 126×14 |
| pageDaLieu | XtraTabPage | Da liễu |  |  | 1068×728 |
| labelControl119 | LabelControl | ( % ) |  | 1025,75 | 30×14 |
| labelControl87 | LabelControl | Ng.KB: |  | 11,707 | 33×13 |
| labelControl23 | LabelControl | Khám các cơ quan: |  | 9,2 | 114×14 |
| labelControl24 | LabelControl | Bệnh về da: |  | 9,30 | 66×14 |
| pageKetLuan | XtraTabPage | K.Luận - Ph.Loại SK |  |  | 1068×728 |
| but_KL_RefeshKQ_CLS | SimpleButton | Lấy KQ |  | 989,652 | 76×50 |
| labelControl88 | LabelControl | ICD 10 KL: |  | 507,706 | 58×14 |
| labelControl93 | LabelControl | BS. K.Luận: |  | 22,706 | 63×14 |
| labelControl91 | LabelControl | Phân loại: |  | 287,706 | 52×14 |
| rdoKoDuSK | RadioButton | Không đủ SK |  | 955,703 | 96×18 |
| rdoDuSK | RadioButton | Đủ SK |  | 891,703 | 58×18 |
| labelControl92 | LabelControl | Ngày: |  | 749,706 | 31×14 |
| labelControl90 | LabelControl | Đề nghị: |  | 507,634 | 46×14 |
| labelControl89 | LabelControl | Kết luận: |  | 8,634 | 49×14 |
| page_KL_KetQuaKham | XtraTabPage | Kết quả khám |  |  | 1059×599 |
| labelControl26 | LabelControl | Da liễu: |  | 62,549 | 40×14 |
| labelControl94 | LabelControl | Phụ khoa: |  | 47,508 | 55×14 |
| labelControl95 | LabelControl | Mắt: |  | 78,466 | 24×14 |
| labelControl96 | LabelControl | Răng hàm mặt: |  | 19,423 | 83×14 |
| labelControl97 | LabelControl | Tai mũi họng: |  | 27,381 | 75×14 |
| labelControl98 | LabelControl | Ngoại khoa: |  | 38,340 | 64×14 |
| labelControl105 | LabelControl | NK - Tâm thần: |  | 18,297 | 84×14 |
| labelControl104 | LabelControl | NK - Thần kinh: |  | 17,254 | 85×14 |
| labelControl102 | LabelControl | NK - Cơ X.Khớp: |  | 14,214 | 88×14 |
| labelControl103 | LabelControl | NK - Nội tiết: |  | 31,173 | 71×14 |
| labelControl101 | LabelControl | NK - Tiết niệu: |  | 22,131 | 80×14 |
| labelControl100 | LabelControl | NK - Tiêu hóa: |  | 23,91 | 79×14 |
| labelControl41 | LabelControl | NK - Tuần hoàn: |  | 12,49 | 90×14 |
| labelControl99 | LabelControl | NK - Hô hấp: |  | 32,8 | 70×14 |
| page_KL_KetQuaCLS | XtraTabPage | Kết quả cận lâm sàng |  |  | 1059×599 |
| labelControl129 | LabelControl | Đánh giá: |  | 2,9 | 51×14 |
| butToaThuocMuaNgoai | SimpleButton | Toa mua ngoài |  | 794,5 | 98×29 |
| butCloseHS | SimpleButton | Đóng HS |  | 893,5 | 76×29 |
| butChiDinh | SimpleButton | C.Định |  | 388,5 | 85×29 |
| butInHoSoKSK | SimpleButton | In hồ sơ KSK |  | 970,5 | 99×29 |