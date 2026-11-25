# Danh mục đầy đủ chức năng WinSoft (e.Medical) → HIS Việt Hương trên Medplum

> **Mục đích:** bảo đảm hệ thống mới có **toàn bộ** chức năng của WinSoft. Mỗi form và mỗi mục menu của e.Medical đều được gán vào một luồng, một phân hệ trong kế hoạch, một giai đoạn và một cách làm.
>
> **Nguồn:** trích từ `e.Medical.exe` (tên form `frm*` và tên mục menu `barItem*`, ngày 2026-11-18). Bản này không có chú thích tiếng Việt của menu, nên ý nghĩa suy ra từ tên. Những mục ghi "cần hỏi/xác minh" phải hỏi người dùng thực tế.
>
> **Bản theo dõi tiến độ:** `winsoft-chuc-nang.csv` (cùng thư mục), có cột *Trạng thái* để đánh dấu Chưa làm / Đang làm / Xong / Không làm.
>
> **Quy tắc:** Luồng A (KCB) làm **giống WinSoft** về chức năng. Luồng B (KSK) chỉ dùng form WinSoft để **tham khảo màn hình**; nội dung làm theo mẫu BYT.

**Tổng:** 444 form + 226 mục menu = **670 mục**. Trong đó 10 mục không phải chức năng.

## Tổng hợp theo phân hệ

| # | Phân hệ | Luồng | Mục kế hoạch | Giai đoạn | Form | Menu | Cách làm trên Medplum |
|---|---|---|---|---|---|---|---|
| 1 | Đăng nhập, người dùng, phân quyền | Chung | 3 | 0 | 7 | 2 | AccessPolicy theo cơ sở + ProjectMembership; quản lý user Medplum |
| 2 | Cấu hình hệ thống, sao lưu, mẫu in | Chung | 9 / 7 | 0 | 5 | 5 | Cấu hình app, backup hạ tầng, mẫu in HTML |
| 3 | Danh mục dùng chung | Chung | 4 | 0 | 14 | 5 | CodeSystem/ValueSet + script import Excel |
| 4 | Đồng bộ HSBA cloud (Medplum thay thế) | Chung | 6.11 | 0 | 1 | 0 | Không làm lại – dữ liệu đã tập trung trên Medplum |
| 5 | Tiếp đón, STT, LCD | A | 5.1 | A1 | 15 | 5 | Patient, Coverage, Encounter, Task STT, LCD realtime |
| 6 | Khám bệnh, hồ sơ ngoại trú, thống kê khám | A | 5.2 | A1 | 45 | 13 | Encounter, Condition, Observation, Questionnaire chuyên khoa, báo cáo khám |
| 7 | Chỉ định dịch vụ kỹ thuật | A | 5.3 | A1 | 8 | 0 | ServiceRequest + bot-kiem-tra-chi-dinh + ChargeItem |
| 8 | Xét nghiệm (dùng chung cho B) | A | 5.4 | A2 | 23 | 20 | ServiceRequest/Specimen/Observation/DiagnosticReport + Agent HL7 |
| 9 | Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) | A | 5.5 | A2 | 22 | 11 | DicomStudy/OHIF, Media (capture web), DiagnosticReport |
| 10 | Kê toa thuốc | A | 5.6 | A3 | 16 | 6 | MedicationRequest + cảnh báo (DetectedIssue) |
| 11 | Dược, kho, nhà thuốc | A | 5.7 | A3 | 67 | 39 | viethuong-core (ledger, lô, FEFO) + MedicationDispense/SupplyDelivery |
| 12 | Viện phí, thu ngân, ưu đãi, hóa đơn | A | 5.8 | A3 | 50 | 31 | ChargeItem/Invoice + viethuong-core (quyển sổ, cash_ledger) + HĐĐT |
| 13 | BHYT, giám định, XML 130 | A | 5.9 | A4 | 39 | 12 | Bot BHYT + @viethuong/xml130 + bhyt-calc; danh mục BHYT ở Phần I |
| 14 | PTTT, VLTL/PHCN, YHCT, RHM | A | 5.10 | A6 | 25 | 16 | Procedure, CarePlan, CodeSystem huyệt/vùng |
| 15 | Tiêm chủng | A | 5.12 | A6 | 4 | 3 | Immunization, ImmunizationRecommendation, kho vaccine |
| 16 | Hẹn khám, đặt lịch online, app | A | 5.13 | A6 | 5 | 4 | Schedule/Appointment, react-scheduling, app bệnh nhân |
| 17 | CSKH: SMS, email, người giới thiệu | A | 5.14 | A6 | 8 | 2 | Communication + Bot SMS/ZNS/email |
| 18 | Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong | A | 5.15 | A5 | 9 | 2 | Composition + DocumentReference + ký số |
| 19 | Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN | A | 5.16 | A6 | 25 | 7 | Báo cáo trên kho dữ liệu; ADR/sai sót = AdverseEvent |
| 20 | Liên thông Đơn thuốc QG, Dược QG (GPP) | A | 6.3 / 6.4 | A5 | 8 | 13 | Bot liên thông + sync_queue; map mã thuốc |
| 21 | Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) | A | 5.17 | A5 | 4 | 4 | Bot tổng hợp + báo cáo theo biểu mẫu quy định; liên thông nếu có |
| 22 | Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB | A | 5.17 | A6 | 6 | 5 | Bot tổng hợp + báo cáo theo biểu mẫu quy định; liên thông nếu có |
| 23 | App quản lý, tiện ích khác | A | 5.18 | A6 | 2 | 1 | Tiện ích riêng / dashboard quản lý |
| 24 | Khám sức khỏe | B | 5B | B1–B2 | 30 | 16 | Làm lại THEO MẪU BYT (TT 32/2023 sửa đổi TT 25/2026, TT 36/2024); form WinSoft chỉ tham khảo màn hình |
| 25 | Thành phần giao diện / test (không phải chức năng) | — | — | — | 6 | 4 | Không chuyển (thành phần giao diện/test) |

## Chức năng WinSoft trước đây chưa có trong kế hoạch (đã bổ sung)

| Chức năng | Mục WinSoft | Bổ sung vào |
|---|---|---|
| Sổ SKSS: sinh đẻ, khám thai, phá thai | `KBSoDe`, `KBSoKhamThai`, `KBSoPhaThai`, menu `KB_SKSS`, `SoSinhDe`… | Kế hoạch **5.17** |
| Báo cáo bệnh truyền nhiễm / gây dịch | `BC_DMDC_BenhTruyenNhiem`, menu `KB_BTNGD` | **5.17** |
| Tai nạn thương tích (ghi nhận, danh mục, thống kê) | `KB_ThongTinTNTT`, `His_DMTNTT`, `KB_TK_DanhsachTNTT` | **5.17** |
| Báo cáo hoạt động KCB / thống kê theo TT 14/2013 | `KB_BC_TK_KCB_*`, menu `KB_HDKCB`, `TK_KCB_ThongTu14_2013` | **5.17** (kiểm tra văn bản còn hiệu lực) |
| Báo cáo sai sót thuốc | menu `SaiSotThuoc`, `PhanTichSST` | **5.16** |
| Scan giấy tờ bệnh nhân | menu `Scanner`, `CaptureDocument` | **5.5** (DocumentReference) |
| Hóa đơn điện tử | menu `VP_XuatHDDT` | **5.8** + 6.6 |
| Liên thông hóa đơn bán lẻ GPP | menu `DQG_LTHoaDonBanLeGPP` | **6.4** |
| App quản lý xem doanh thu ngày | `App_LienThong_ThongKeDoanhThuNgay`, menu `BC_AppMobile_LTBaoCaoTKDTNgay` | Kế hoạch **5.18** |
| Phiếu giữ xe | `VP_PhieuGiuXe` | **5.18** |
| Thống kê thời gian làm việc BS/KTV | `KB_TK_ThoiGianLV_BS_KTV` | **5.2** / báo cáo |
| Thống kê toa không nhận thuốc | menu `BCThongKeToaThuocKhongNhan` | **5.6** / báo cáo |
| Danh mục XN theo QĐ 6061 | menu `DMDCXN_QD6061` | **5.4** (xác minh văn bản) |

## Danh sách chi tiết

*Cột GĐ: giai đoạn trong lộ trình (0 = nền tảng; A1–A6 = Luồng A; B1–B4 = Luồng B; — = không làm lại).*

### 1. Đăng nhập, người dùng, phân quyền — Luồng Chung, mục 3 (9 mục)

*Cách làm:* AccessPolicy theo cơ sở + ProjectMembership; quản lý user Medplum

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 1 | `ChangePass` | Form | 0 |  |
| 2 | `His_GioiHanPhong_Module` | Form | 0 | Giới hạn phòng/module theo user |
| 3 | `His_Login` | Form | 0 |  |
| 4 | `His_MenuHIS` | Form | 0 | Menu theo quyền → menu app theo AccessPolicy |
| 5 | `His_PhanQuyen` | Form | 0 |  |
| 6 | `His_Staff` | Form | 0 |  |
| 7 | `His_ViTriNhanVien` | Form | 0 |  |
| 8 | `ChangePass` | Menu | 0 |  |
| 9 | `PhanQuyen` | Menu | 0 |  |

### 2. Cấu hình hệ thống, sao lưu, mẫu in — Luồng Chung, mục 9 / 7 (10 mục)

*Cách làm:* Cấu hình app, backup hạ tầng, mẫu in HTML

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 10 | `BackupDatabase` | Form | 0 | Sao lưu DB → backup Postgres/PITR |
| 11 | `His_CauHinhHeThong` | Form | 0 |  |
| 12 | `His_Config` | Form | 0 |  |
| 13 | `His_ThongTinPK` | Form | 0 |  |
| 14 | `ReportEditGeneral` | Form | 0 | Sửa mẫu báo cáo → trình sửa mẫu in HTML |
| 15 | `CategoryAttach` | Menu | 0 |  |
| 16 | `MenuUnitOfService` | Menu | 0 |  |
| 17 | `TemplateBM05` | Menu | 0 | Mẫu biểu BM05 – cần xác minh |
| 18 | `ThongSoHeThong` | Menu | 0 |  |
| 19 | `ThongTinPK` | Menu | 0 |  |

### 3. Danh mục dùng chung — Luồng Chung, mục 4 (19 mục)

*Cách làm:* CodeSystem/ValueSet + script import Excel

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 20 | `His_DanhMucCCHN` | Form | 0 |  |
| 21 | `His_DanToc` | Form | 0 |  |
| 22 | `His_DM_CDICD10_YHHD` | Form | 0 |  |
| 23 | `His_DMKhoaphong` | Form | 0 |  |
| 24 | `His_DMPXa` | Form | 0 |  |
| 25 | `His_DMQuanHuyen` | Form | 0 |  |
| 26 | `His_DMTinhThanh` | Form | 0 |  |
| 27 | `His_DMVietTat` | Form | 0 |  |
| 28 | `His_DonViTinh` | Form | 0 |  |
| 29 | `His_DSLyDoVaoVien` | Form | 0 |  |
| 30 | `His_ImportFileExcel` | Form | 0 |  |
| 31 | `His_NgheNghiep` | Form | 0 |  |
| 32 | `His_QuocTich` | Form | 0 |  |
| 33 | `His_TrieuChung` | Form | 0 |  |
| 34 | `DanToc` | Menu | 0 |  |
| 35 | `DM_PK_KhaiBaoVietTat` | Menu | 0 |  |
| 36 | `ICD10` | Menu | 0 |  |
| 37 | `TrieuChungBenh` | Menu | 0 |  |
| 38 | `VietTat` | Menu | 0 |  |

### 4. Đồng bộ HSBA cloud (Medplum thay thế) — Luồng Chung, mục 6.11 (1 mục)

*Cách làm:* Không làm lại – dữ liệu đã tập trung trên Medplum

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 39 | `HSBA_Synchronize` | Form | 0 | Đồng bộ HSBA lên cloud – Medplum thay thế |

### 5. Tiếp đón, STT, LCD — Luồng A, mục 5.1 (20 mục)

*Cách làm:* Patient, Coverage, Encounter, Task STT, LCD realtime

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 40 | `Chonphongkham` | Form | A1 |  |
| 41 | `His_CapNhatThongTinBN` | Form | A1 |  |
| 42 | `His_CapSTTKL_Kham` | Form | A1 |  |
| 43 | `His_DoiTuong` | Form | A1 |  |
| 44 | `His_DSUuTien` | Form | A1 |  |
| 45 | `His_GetSetCardBHYT` | Form | A1 |  |
| 46 | `His_GopMaHSBA` | Form | A1 | Gộp hồ sơ trùng (Patient merge) |
| 47 | `His_KiemTra_QRCCCD` | Form | A1 | Đọc QR CCCD |
| 48 | `His_ManHinhSTT_LCD` | Form | A1 | LCD gọi số → apps lcd-display |
| 49 | `His_ManHinhSTT_LCD2DaySo` | Form | A1 | LCD 2 dãy số |
| 50 | `His_QuetBHYT_CCCD` | Form | A1 |  |
| 51 | `His_TiepDonBHYT_New_130_02Cap` | Form | A1 | Màn hình tiếp đón chính (BHYT + dịch vụ, QĐ 130) |
| 52 | `His_TraTheBHYT_CMND` | Form | A1 |  |
| 53 | `KB_ShowHistoryReceive` | Form | A1 |  |
| 54 | `PatientDetail` | Form | A1 |  |
| 55 | `DKKCB` | Menu | A1 | Đăng ký KCB |
| 56 | `DoiTuongUuTien` | Menu | A1 |  |
| 57 | `PhongKham` | Menu | A1 |  |
| 58 | `TiepNhan_NhanBenh` | Menu | A1 |  |
| 59 | `TiepNhan_ThongKeNhanh` | Menu | A1 | Thống kê nhanh tiếp nhận (dashboard) |

### 6. Khám bệnh, hồ sơ ngoại trú, thống kê khám — Luồng A, mục 5.2 (58 mục)

*Cách làm:* Encounter, Condition, Observation, Questionnaire chuyên khoa, báo cáo khám

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 60 | `BaoCao_ThongKeBenhNhan` | Form | A1 |  |
| 61 | `BaoCao_TKeLuotKhamBenh` | Form | A1 |  |
| 62 | `Config_DauHieuSinhTon` | Form | A1 | Cấu hình sinh hiệu bắt buộc |
| 63 | `His_ChanDoan` | Form | A1 |  |
| 64 | `His_HSBA_HoSo` | Form | A1 |  |
| 65 | `His_HSBA_TraCuu` | Form | A1 | Tra cứu HSBA |
| 66 | `His_KB_ChuyenKhoaKB` | Form | A1 |  |
| 67 | `His_KB_ChuyenPhongThucHien` | Form | A1 |  |
| 68 | `His_TheoDoiSinhTon` | Form | A1 |  |
| 69 | `His_ViewDeptOfPatient` | Form | A1 |  |
| 70 | `HoSoNgoaiTru_DieuChinh_KB` | Form | A1 |  |
| 71 | `HoSoNgoaiTru_DieuChinh_MAT` | Form | A1 |  |
| 72 | `HoSoNgoaiTru_DieuChinh_RHM` | Form | A1 |  |
| 73 | `HoSoNgoaiTru_DieuChinh_TMH` | Form | A1 |  |
| 74 | `HoSoNgoaiTru_FileHoSo` | Form | A1 |  |
| 75 | `HoSoNgoaiTru_KB` | Form | A1 |  |
| 76 | `HoSoNgoaiTru_MAT` | Form | A1 |  |
| 77 | `HoSoNgoaiTru_PhieuKham` | Form | A1 |  |
| 78 | `HoSoNgoaiTru_RHM` | Form | A1 |  |
| 79 | `HoSoNgoaiTru_TMH` | Form | A1 |  |
| 80 | `KB_ChiTietDieuTriBN` | Form | A1 |  |
| 81 | `KB_DSDongHSBA_ChuaThanhToanVP` | Form | A1 | Hồ sơ đóng nhưng chưa thanh toán |
| 82 | `KB_GhiTomTat_HSBA` | Form | A1 |  |
| 83 | `KB_Huy_DongHS_DKKham` | Form | A1 |  |
| 84 | `KB_Huy_HoSoDKKB` | Form | A1 |  |
| 85 | `KB_InDanhSachHoSoNgoaiTru` | Form | A1 |  |
| 86 | `KB_PhieuChamSoc_AllowDate` | Form | A1 |  |
| 87 | `KB_PhieuDieuTri_AllowDate` | Form | A1 |  |
| 88 | `KB_PhieuDieuTri_DSDaNhap` | Form | A1 |  |
| 89 | `KB_PhieuPhanUngThuoc` | Form | A1 |  |
| 90 | `KB_PhieuTheoDoiTruyenDich` | Form | A1 |  |
| 91 | `KB_PhongLuu` | Form | A1 |  |
| 92 | `KB_PivotTKeTheoBSY` | Form | A1 |  |
| 93 | `KB_ThucHienTruyenDich` | Form | A1 |  |
| 94 | `KB_TK_ThoiGianLV_BS_KTV` | Form | A1 |  |
| 95 | `KB_TomTatHSSKCaNhan` | Form | A1 | Tóm tắt hồ sơ sức khỏe cá nhân |
| 96 | `KB_ViewChiTiet_ICD10_ICD10KT` | Form | A1 | Xem ICD chính/kèm theo |
| 97 | `KB_ViewContent` | Form | A1 |  |
| 98 | `KBSoKhamBenh` | Form | A1 |  |
| 99 | `KBTKeSoLuongBenh` | Form | A1 |  |
| 100 | `MedicalPattern` | Form | A1 |  |
| 101 | `Rpt_DSDotDieuTri` | Form | A1 |  |
| 102 | `Rpt_KetQuaDieuTri` | Form | A1 |  |
| 103 | `TheoDoiDauHieuSinhTon` | Form | A1 |  |
| 104 | `ThongKeTheoCa` | Form | A1 |  |
| 105 | `Diagnosis` | Menu | A1 |  |
| 106 | `HSBA_TraCuu` | Menu | A1 |  |
| 107 | `KB_HoSoKhamBenh` | Menu | A1 |  |
| 108 | `KB_InDSHoSoNgoaiTru` | Menu | A1 |  |
| 109 | `KB_LuuBenh` | Menu | A1 |  |
| 110 | `KB_TKTheoBSY` | Menu | A1 |  |
| 111 | `KB_TKTheoCa` | Menu | A1 |  |
| 112 | `KB_TruyenDich` | Menu | A1 |  |
| 113 | `rptThongkeKB` | Menu | A1 |  |
| 114 | `SoKhamBenh` | Menu | A1 |  |
| 115 | `TK_DS_ThoiGianLV_BS_KTV` | Menu | A1 |  |
| 116 | `TKeDaily` | Menu | A1 |  |
| 117 | `TKLuotKhamBenh` | Menu | A1 |  |

### 7. Chỉ định dịch vụ kỹ thuật — Luồng A, mục 5.3 (8 mục)

*Cách làm:* ServiceRequest + bot-kiem-tra-chi-dinh + ChargeItem

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 118 | `ChuyenDoiDoiTuong_DVKT_Thuoc` | Form | A1 |  |
| 119 | `His_CDTheoPK` | Form | A1 |  |
| 120 | `His_DeleteDVKTKhongThucHien` | Form | A1 |  |
| 121 | `His_LimitForService` | Form | A1 |  |
| 122 | `KB_ChiDinhDichVu` | Form | A1 |  |
| 123 | `KB_ChiDinhDichVu_Hen` | Form | A1 |  |
| 124 | `KB_ChiDinhDichVu_Truoc` | Form | A1 |  |
| 125 | `PopupCancelServiceDetail` | Form | A1 |  |

### 8. Xét nghiệm (dùng chung cho B) — Luồng A, mục 5.4 (43 mục)

*Cách làm:* ServiceRequest/Specimen/Observation/DiagnosticReport + Agent HL7

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 126 | `ChonLoaiXN` | Form | A2 |  |
| 127 | `ConfirmDiscount_NguoiGuiMau` | Form | A2 |  |
| 128 | `His_NguoiGuiMau` | Form | A2 |  |
| 129 | `KBSoXetNghiem` | Form | A2 |  |
| 130 | `Lab_BoXetNghiem` | Form | A2 |  |
| 131 | `Lab_DanhSachLayMau_KQ` | Form | A2 |  |
| 132 | `Lab_DiaglogKetQuaXNHistory` | Form | A2 |  |
| 133 | `Lab_DMDonViDo` | Form | A2 |  |
| 134 | `Lab_DMOngChuaMau` | Form | A2 |  |
| 135 | `Lab_DS_XuatVTTH_TuTruc` | Form | A2 |  |
| 136 | `Lab_DSBenhNhanGuiMau` | Form | A2 |  |
| 137 | `Lab_HenTraKetQua` | Form | A2 |  |
| 138 | `Lab_LayMau_KetQua_New` | Form | A2 |  |
| 139 | `Lab_LoaiTraKetQuaXN` | Form | A2 |  |
| 140 | `Lab_MapDichVu_OngMau` | Form | A2 |  |
| 141 | `Lab_MapMachine` | Form | A2 | Map chỉ số máy → ConceptMap |
| 142 | `Lab_MauKQXN` | Form | A2 |  |
| 143 | `Lab_PopLabResult` | Form | A2 |  |
| 144 | `Lab_ThongSoXN` | Form | A2 |  |
| 145 | `Lab_XuatVTTH_HoaChat` | Form | A2 |  |
| 146 | `LabPatternAttach` | Form | A2 |  |
| 147 | `Rpt_DSGuiMauXN` | Form | A2 |  |
| 148 | `XN_BC_ThongKeDoanhThu` | Form | A2 |  |
| 149 | `bcxn_TKeTaiChinh` | Menu | A2 |  |
| 150 | `BoXN` | Menu | A2 |  |
| 151 | `CLS_XuatVTTH` | Menu | A2 |  |
| 152 | `DMDCXN_QD6061` | Menu | A2 | Danh mục XN theo QĐ 6061 – xác minh văn bản |
| 153 | `DMMapSample_DV` | Menu | A2 |  |
| 154 | `DMOngChuaMau` | Menu | A2 |  |
| 155 | `DonViDo` | Menu | A2 |  |
| 156 | `Machine` | Menu | A2 | Danh mục máy XN → Device |
| 157 | `MapTypeResult` | Menu | A2 |  |
| 158 | `NhapKQXN` | Menu | A2 |  |
| 159 | `SoXN` | Menu | A2 |  |
| 160 | `ThongSoXN` | Menu | A2 |  |
| 161 | `TKGuiMauXetNghiem` | Menu | A2 |  |
| 162 | `XN_DM_DMLoaiXN` | Menu | A2 |  |
| 163 | `XN_DM_DMNhomXN` | Menu | A2 |  |
| 164 | `XN_DSLayMau_KQ` | Menu | A2 |  |
| 165 | `XN_KetQua` | Menu | A2 |  |
| 166 | `XN_LayMau` | Menu | A2 |  |
| 167 | `XN_LayMau_KetQua` | Menu | A2 |  |
| 168 | `XN_XNDSGuiMau` | Menu | A2 |  |

### 9. Chẩn đoán hình ảnh, TDCN, scan (dùng chung cho B) — Luồng A, mục 5.5 (33 mục)

*Cách làm:* DicomStudy/OHIF, Media (capture web), DiagnosticReport

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 169 | `CapTure` | Form | A2 |  |
| 170 | `CaptureDocument` | Form | A2 | Chụp/scan tài liệu BN |
| 171 | `CapturePatient` | Form | A2 |  |
| 172 | `ChonPhong_MayThucHien` | Form | A2 |  |
| 173 | `His_KB_ChuyenPhongDocTraKQ` | Form | A2 |  |
| 174 | `His_MauMoTa` | Form | A2 |  |
| 175 | `HIS_XemChiTietAnh` | Form | A2 |  |
| 176 | `KBSoCDHA` | Form | A2 |  |
| 177 | `OpenFileDicom` | Form | A2 | Mở file DICOM → OHIF |
| 178 | `Pacs_CTScanner` | Form | A2 |  |
| 179 | `Pacs_DanhMucMay` | Form | A2 |  |
| 180 | `Pacs_DienTim_TDCN` | Form | A2 |  |
| 181 | `Pacs_DoMatDoXuong` | Form | A2 |  |
| 182 | `Pacs_KhaiBaoSoLuongFilm` | Form | A2 |  |
| 183 | `Pacs_MRI` | Form | A2 |  |
| 184 | `Pacs_NoiSoiGeneral` | Form | A2 |  |
| 185 | `Pacs_OpenFileSave` | Form | A2 |  |
| 186 | `Pacs_SieuAmGeneral` | Form | A2 |  |
| 187 | `Pacs_XQuang` | Form | A2 |  |
| 188 | `Pacs_XQuang_Browser` | Form | A2 | Duyệt ảnh X-quang → OHIF |
| 189 | `ViewImage` | Form | A2 |  |
| 190 | `ViewImage_Edit` | Form | A2 |  |
| 191 | `CDHA_DienTim` | Menu | A2 |  |
| 192 | `CDHA_DoMatDoXuong` | Menu | A2 |  |
| 193 | `CDHA_MRI` | Menu | A2 |  |
| 194 | `CDHA_NoiSoi` | Menu | A2 |  |
| 195 | `CDHA_SieuAm` | Menu | A2 |  |
| 196 | `CDHA_XQuang` | Menu | A2 |  |
| 197 | `MauMoTa` | Menu | A2 |  |
| 198 | `Pacs_KhaiBaoSoLuongFilm` | Menu | A2 |  |
| 199 | `Scanner` | Menu | A2 | Scan giấy tờ → DocumentReference |
| 200 | `SoCDHA` | Menu | A2 |  |
| 201 | `XQuang` | Menu | A2 |  |

### 10. Kê toa thuốc — Luồng A, mục 5.6 (22 mục)

*Cách làm:* MedicationRequest + cảnh báo (DetectedIssue)

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 202 | `DiUngThuoc` | Form | A3 |  |
| 203 | `HIS_KeToaThuocTuTruc_PK` | Form | A3 |  |
| 204 | `HIS_KeToaThuocTuTruc_VTTH_CLS` | Form | A3 | Xuất VTTH tủ trực cho CLS |
| 205 | `His_LoiDan` | Form | A3 |  |
| 206 | `His_XemToaThuocCu` | Form | A3 |  |
| 207 | `His_XemToaThuocCu_YHCT` | Form | A3 |  |
| 208 | `KB_DiUng` | Form | A3 |  |
| 209 | `KB_KeToaThuoc` | Form | A3 |  |
| 210 | `KB_KeToaThuoc_DongY` | Form | A3 |  |
| 211 | `KB_KeToaThuoc_MuaNgoai` | Form | A3 |  |
| 212 | `KB_KeToaThuoc_TrucTiep` | Form | A3 |  |
| 213 | `KB_XuatThuocTuTruc_BN` | Form | A3 |  |
| 214 | `PL_KeToaThuoc` | Form | A3 |  |
| 215 | `ThongKeDuyetToaBS` | Form | A3 |  |
| 216 | `ThongKeToaBS` | Form | A3 |  |
| 217 | `ToaBacSiPK` | Form | A3 |  |
| 218 | `BCThongKeToaThuocKhongNhan` | Menu | A3 |  |
| 219 | `DMToaMau` | Menu | A3 |  |
| 220 | `KB_XuatThuocTuTruc` | Menu | A3 |  |
| 221 | `LoiDan` | Menu | A3 |  |
| 222 | `TKToathuoc` | Menu | A3 |  |
| 223 | `TKToaThuocBS` | Menu | A3 |  |

### 11. Dược, kho, nhà thuốc — Luồng A, mục 5.7 (106 mục)

*Cách làm:* viethuong-core (ledger, lô, FEFO) + MedicationDispense/SupplyDelivery

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 224 | `BaoCao_NXT_CT` | Form | A3 |  |
| 225 | `BaoCao_NXT_TH` | Form | A3 |  |
| 226 | `BaoCao_NXT_TH_DuyetBV01` | Form | A3 |  |
| 227 | `BaoCao_ThongKeThuocSuDung` | Form | A3 |  |
| 228 | `BaoCao_TonToiThieu` | Form | A3 |  |
| 229 | `ChonKho` | Form | A3 |  |
| 230 | `ChonKho_Multi` | Form | A3 |  |
| 231 | `ChonKho_Phong` | Form | A3 |  |
| 232 | `CoSoTuTruc` | Form | A3 |  |
| 233 | `DDDonViTinh` | Form | A3 |  |
| 234 | `Duoc_BangKeChiTietThuoc` | Form | A3 |  |
| 235 | `Duoc_BangKeThuocTuTruc` | Form | A3 |  |
| 236 | `Duoc_BangKeThuocXB` | Form | A3 |  |
| 237 | `Duoc_BaoCaoLaiSuat` | Form | A3 |  |
| 238 | `Duoc_BCThuocKhangSinh` | Form | A3 |  |
| 239 | `Duoc_CachDung` | Form | A3 |  |
| 240 | `Duoc_CapNhatToaThuocBanLe` | Form | A3 |  |
| 241 | `Duoc_CapPhatToa` | Form | A3 |  |
| 242 | `Duoc_CapPhatToa_TayY_DongY` | Form | A3 |  |
| 243 | `Duoc_CapPhatToaDongY` | Form | A3 |  |
| 244 | `Duoc_ChotSoLieuKho` | Form | A3 |  |
| 245 | `Duoc_ChotSoLieuKhoChiTiet` | Form | A3 |  |
| 246 | `Duoc_DanhMucDonViThau` | Form | A3 |  |
| 247 | `Duoc_DanhMucKho` | Form | A3 |  |
| 248 | `Duoc_DanhSachDuyetThuoc` | Form | A3 |  |
| 249 | `Duoc_DieuChinhSoLuongKho` | Form | A3 |  |
| 250 | `Duoc_DinhMucHoaChatXN` | Form | A3 |  |
| 251 | `Duoc_DMChuyenMon` | Form | A3 |  |
| 252 | `Duoc_DMDuongDung` | Form | A3 |  |
| 253 | `Duoc_DMThuoc_VTTH` | Form | A3 |  |
| 254 | `Duoc_DuTruKhoCap` | Form | A3 |  |
| 255 | `Duoc_DuTruKhoCapDuyet` | Form | A3 |  |
| 256 | `Duoc_HangSanXuat` | Form | A3 |  |
| 257 | `Duoc_HoanTra_DuyetPhieuHT` | Form | A3 |  |
| 258 | `Duoc_HoanTra_LapPhieuHT` | Form | A3 |  |
| 259 | `Duoc_HoanTraKhoChan` | Form | A3 |  |
| 260 | `Duoc_HoanTraNCC` | Form | A3 |  |
| 261 | `Duoc_KiemKeKho_ChuyenTon` | Form | A3 |  |
| 262 | `Duoc_NhaCungCap` | Form | A3 |  |
| 263 | `Duoc_NhapKho` | Form | A3 |  |
| 264 | `Duoc_NuocSanXuat` | Form | A3 |  |
| 265 | `Duoc_PhanLoaiThuoc` | Form | A3 |  |
| 266 | `Duoc_PhanNhomThuoc` | Form | A3 |  |
| 267 | `Duoc_ShipmentDateEnd` | Form | A3 | Cảnh báo lô sắp hết hạn |
| 268 | `Duoc_TheKhoChiTiet` | Form | A3 |  |
| 269 | `Duoc_ThongKeSoNhapHang` | Form | A3 |  |
| 270 | `Duoc_ThongKeThuocXuatHaoPhiKhoaPhong` | Form | A3 |  |
| 271 | `Duoc_ThongKeToaDuyetKhongCapPhat` | Form | A3 |  |
| 272 | `Duoc_ToaMau` | Form | A3 |  |
| 273 | `Duoc_TTHoatChat` | Form | A3 |  |
| 274 | `Duoc_XemTonTreo` | Form | A3 | Tồn treo (đã kê chưa xuất) |
| 275 | `Duoc_XuatBanLe_HoanTraThuoc` | Form | A3 |  |
| 276 | `Duoc_XuatBanLe_KeToa` | Form | A3 |  |
| 277 | `Duoc_XuatBanLe_KeToa_DongY_PhieuThu` | Form | A3 |  |
| 278 | `Duoc_XuatBanLe_KeToa_PhieuThu` | Form | A3 |  |
| 279 | `Duoc_XuatBanLe_PhieuThu` | Form | A3 |  |
| 280 | `Duoc_XuatChuyenKho` | Form | A3 |  |
| 281 | `Duoc_XuatHaoPhiKhoaPhong` | Form | A3 |  |
| 282 | `Duoc_XuatSuDungNoiBo` | Form | A3 |  |
| 283 | `DuyetToa_BHYT_DV_DongY_MultiKho` | Form | A3 |  |
| 284 | `DuyetToa_BHYT_DV_MultiKho` | Form | A3 |  |
| 285 | `DuyetToaThuocBHYT` | Form | A3 |  |
| 286 | `DuyetToaThuocDongY` | Form | A3 |  |
| 287 | `THBangKeNhapXuatThuoc` | Form | A3 |  |
| 288 | `TheKho` | Form | A3 |  |
| 289 | `TKeBanThuoc` | Form | A3 |  |
| 290 | `UpdateInventory` | Form | A3 | Cập nhật tồn → viethuong-core |
| 291 | `BaoCaoHaoPhiKP` | Menu | A3 |  |
| 292 | `BaoCaoKhangSinh` | Menu | A3 |  |
| 293 | `BaoCaoThongKeSoNhapHang` | Menu | A3 |  |
| 294 | `ChuyenKho` | Menu | A3 |  |
| 295 | `CoSoTuTruc` | Menu | A3 |  |
| 296 | `DinhMucHoaChat` | Menu | A3 |  |
| 297 | `DM_DonViThau` | Menu | A3 |  |
| 298 | `DMCachDung` | Menu | A3 |  |
| 299 | `DMDuongDung` | Menu | A3 |  |
| 300 | `DMDVT` | Menu | A3 |  |
| 301 | `DMKho` | Menu | A3 |  |
| 302 | `DMPhanLoai` | Menu | A3 |  |
| 303 | `DMPhanNhom` | Menu | A3 |  |
| 304 | `DMThuoc` | Menu | A3 |  |
| 305 | `DMThuocChuyenMon` | Menu | A3 |  |
| 306 | `HD_Losx` | Menu | A3 | Hóa đơn / lô sản xuất thuốc |
| 307 | `HoanTraKho` | Menu | A3 |  |
| 308 | `HoanTraNCC` | Menu | A3 |  |
| 309 | `HSX` | Menu | A3 |  |
| 310 | `KeToaNhaThuoc` | Menu | A3 |  |
| 311 | `NCC` | Menu | A3 |  |
| 312 | `NhapKho` | Menu | A3 |  |
| 313 | `NSX` | Menu | A3 |  |
| 314 | `NT_KeToa` | Menu | A3 |  |
| 315 | `NT_KeToa_InPhieu` | Menu | A3 |  |
| 316 | `NT_NhanHoanTraThuoc` | Menu | A3 |  |
| 317 | `NT_XuatKho_InPhieu` | Menu | A3 |  |
| 318 | `NXTChiTiet` | Menu | A3 |  |
| 319 | `NXTTongHop` | Menu | A3 |  |
| 320 | `NXTTongHop_NguonDuyetBHYT` | Menu | A3 |  |
| 321 | `TheKho` | Menu | A3 |  |
| 322 | `THThongKeNhap` | Menu | A3 |  |
| 323 | `TKDuyetToaThuocBS` | Menu | A3 |  |
| 324 | `TKThuoctutruc` | Menu | A3 |  |
| 325 | `TKThuocXB` | Menu | A3 |  |
| 326 | `TonToiThieu` | Menu | A3 |  |
| 327 | `XNDuyetVTTH` | Menu | A3 |  |
| 328 | `XuatDuocNoiBo` | Menu | A3 |  |
| 329 | `XuatKho_InPhieu` | Menu | A3 |  |

### 12. Viện phí, thu ngân, ưu đãi, hóa đơn — Luồng A, mục 5.8 (81 mục)

*Cách làm:* ChargeItem/Invoice + viethuong-core (quyển sổ, cash_ledger) + HĐĐT

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 330 | `BaoCao_ThongKeDoanhThu` | Form | A3 |  |
| 331 | `ConfirmDiscountDoctorDone` | Form | A3 |  |
| 332 | `ConfirmDiscountDoctorPointed` | Form | A3 |  |
| 333 | `ConfirmDiscountIntro` | Form | A3 |  |
| 334 | `DelPhieu` | Form | A3 |  |
| 335 | `His_ChiTietUuDai` | Form | A3 | Chi tiết ưu đãi |
| 336 | `His_DMNhomIn_Thuoc_VienPhi` | Form | A3 |  |
| 337 | `His_DSChuongTrinhKM` | Form | A3 |  |
| 338 | `His_DSChuongTrinhKMChiTiet` | Form | A3 |  |
| 339 | `His_DSUuDai_NhanGiftCode` | Form | A3 | Gift code |
| 340 | `His_DSUuDaiTuSi` | Form | A3 | Ưu đãi tu sĩ |
| 341 | `His_ViewXacNhan_NhanGiftCode` | Form | A3 |  |
| 342 | `KB_ChiDinhDichVu_UuDai` | Form | A3 |  |
| 343 | `LyDoHuyPhieuThu` | Form | A3 |  |
| 344 | `NoInvoice` | Form | A3 | Không xuất hóa đơn / ghi chú hóa đơn |
| 345 | `VP_BangKeChiPhiDV_TienKhamKeToan` | Form | A3 |  |
| 346 | `VP_BangKeHDNgay` | Form | A3 |  |
| 347 | `VP_BangKeHDTamUng` | Form | A3 |  |
| 348 | `VP_BangKeTrongNgay` | Form | A3 |  |
| 349 | `VP_ChonQuyenSo` | Form | A3 |  |
| 350 | `VP_DMDichVu` | Form | A3 |  |
| 351 | `VP_DMGia` | Form | A3 |  |
| 352 | `VP_DMGoi` | Form | A3 |  |
| 353 | `VP_DMLoai` | Form | A3 |  |
| 354 | `VP_DMNhom` | Form | A3 |  |
| 355 | `VP_DMNhomCK_BYT` | Form | A3 | Nhóm chuyên khoa BYT |
| 356 | `VP_DMNhomHeThong` | Form | A3 |  |
| 357 | `VP_DoanhSoKhoaPhong` | Form | A3 |  |
| 358 | `VP_DoanhThu_GoiKham` | Form | A3 |  |
| 359 | `VP_DoanhThuBS_KhamBenh_ChiDinh` | Form | A3 |  |
| 360 | `VP_DoanhThuBSChiDinh` | Form | A3 |  |
| 361 | `VP_DoanhThuBSThucHien` | Form | A3 |  |
| 362 | `VP_DoanhThuTheoDV` | Form | A3 |  |
| 363 | `VP_GioiHanChiDinhCungDV` | Form | A3 |  |
| 364 | `VP_GioiHanThoiGianChiDinh` | Form | A3 |  |
| 365 | `VP_KhaiBao_MaChiSo_CLS` | Form | A3 |  |
| 366 | `VP_KhaiBao_ThoiGianThucHienDVKT` | Form | A3 |  |
| 367 | `VP_KhaiBaoDVKTBatBuocKetQua` | Form | A3 |  |
| 368 | `VP_KhaiBaoGhiChuDVKT` | Form | A3 |  |
| 369 | `VP_MapChiTietDVKT_KhuyenMai` | Form | A3 |  |
| 370 | `VP_MapDanhMucMayCLS` | Form | A3 |  |
| 371 | `VP_MapDVThanhToanDot` | Form | A3 | Thanh toán theo đợt |
| 372 | `VP_PhieuThuTien` | Form | A3 |  |
| 373 | `VP_PhieuThuTien_KT` | Form | A3 |  |
| 374 | `VP_PhieuThuTienTamUng` | Form | A3 |  |
| 375 | `VP_QuyenSo` | Form | A3 |  |
| 376 | `VP_ThongKeDoanhThuNgay` | Form | A3 |  |
| 377 | `VP_ThongKeDoanhThuTheoUser` | Form | A3 |  |
| 378 | `VP_TinhTien` | Form | A3 |  |
| 379 | `VP_VTTHKemTheo` | Form | A3 |  |
| 380 | `AmountVirtual` | Menu | A3 | Chưa rõ nghĩa (số tiền ảo?) – cần hỏi người dùng |
| 381 | `BangKeHD` | Menu | A3 |  |
| 382 | `BangKeTrongNgay` | Menu | A3 |  |
| 383 | `DMLoaiVP` | Menu | A3 |  |
| 384 | `GioihanChidinh` | Menu | A3 |  |
| 385 | `GoiVP` | Menu | A3 |  |
| 386 | `KB_KhuyenMai` | Menu | A3 |  |
| 387 | `KhaiBaoChiTiet_ChuongTrinhUuDai` | Menu | A3 |  |
| 388 | `KhaiBaoChuongTrinhUuDai` | Menu | A3 |  |
| 389 | `KhaiBaoDanhSachNhanGiftCode` | Menu | A3 |  |
| 390 | `KhaiBaoDanhSachUuDai` | Menu | A3 |  |
| 391 | `Khaibaogia` | Menu | A3 |  |
| 392 | `LoaiVP` | Menu | A3 |  |
| 393 | `NhomIn` | Menu | A3 |  |
| 394 | `NhomVP` | Menu | A3 |  |
| 395 | `NhomVP_HT` | Menu | A3 |  |
| 396 | `TKeDoanhThu` | Menu | A3 |  |
| 397 | `TU_BaoCao` | Menu | A3 | Báo cáo tạm ứng |
| 398 | `VP_CanhBaoGhiChuDV` | Menu | A3 |  |
| 399 | `VP_GioiHanDVKTChiDinhCung` | Menu | A3 |  |
| 400 | `VP_GioiHanTGChiDinh` | Menu | A3 |  |
| 401 | `VP_KhaiBaoDVKTBatBuocCoKQ` | Menu | A3 |  |
| 402 | `VP_KhaiBaoMaChiSo_CLS` | Menu | A3 |  |
| 403 | `VP_KhaiBaoQSo` | Menu | A3 |  |
| 404 | `VP_MapDanhMucMayCLS` | Menu | A3 |  |
| 405 | `VP_NhomCKBYT` | Menu | A3 |  |
| 406 | `VP_NhomInDVKT` | Menu | A3 |  |
| 407 | `VP_PhieuThu` | Menu | A3 |  |
| 408 | `VP_PhieuThuTamUng` | Menu | A3 |  |
| 409 | `VP_ThoiGianThucHienDVKT` | Menu | A3 |  |
| 410 | `VP_XuatHDDT` | Menu | A3 | Xuất hóa đơn điện tử |

### 13. BHYT, giám định, XML 130 — Luồng A, mục 5.9 (51 mục)

*Cách làm:* Bot BHYT + @viethuong/xml130 + bhyt-calc; danh mục BHYT ở Phần I

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 411 | `BC_BHYT_19_20_21_79_80_TE` | Form | A4 |  |
| 412 | `BC_BHYT_BangKeDVThem_BV01` | Form | A4 |  |
| 413 | `BC_BHYT_TKChiPhiKCB_ICD` | Form | A4 |  |
| 414 | `BHYT_ChiTietKQCLS` | Form | A4 |  |
| 415 | `BHYT_ChiTietKQXN` | Form | A4 |  |
| 416 | `BHYT_DienBienLamSang` | Form | A4 |  |
| 417 | `BHYT_QD130_DanhSach_CheckIn` | Form | A4 | Check-in QĐ 130 khi tiếp nhận |
| 418 | `BHYT_UploadHSGDBHYT` | Form | A4 |  |
| 419 | `BHYT_UploadHSGDBHYT_130` | Form | A4 | Gửi XML 130 lên cổng giám định |
| 420 | `BHYT_UploadHSGDBHYT_130_HSSK_VNeID` | Form | A4 | Gửi dữ liệu HSSK/VNeID |
| 421 | `ConfirmPatientBV01_KhamBenh_130` | Form | A4 |  |
| 422 | `ConfirmPatientBV01_KhamBenh_130_DaInBV01` | Form | A4 |  |
| 423 | `ConfirmPatientBV01_TrungGio_DVKT` | Form | A4 | Cảnh báo trùng giờ DVKT (validator) |
| 424 | `ConfirmPatientBV01_VP_130` | Form | A4 |  |
| 425 | `ConfirmReportBV01_CapNhat_NgayVaoRa` | Form | A4 |  |
| 426 | `ConfirmReportBV01_GDBH_130` | Form | A4 |  |
| 427 | `Duoc_DMThuoc_VTTH_BHYT` | Form | 0 |  |
| 428 | `Duoc_DMThuocBHYT` | Form | 0 |  |
| 429 | `GDBH_CapNhat_ThuocDuyetBv01` | Form | A4 |  |
| 430 | `GDBH_CapNhatHSGuiGD` | Form | A4 |  |
| 431 | `GDBH_DanhSach` | Form | A4 |  |
| 432 | `GDBH_DanhSachBenhNhanTachToaThuoc` | Form | A4 | Tách toa BHYT/dịch vụ |
| 433 | `GDBH_DSChinhSuaHSBADaGuiBV01` | Form | A4 |  |
| 434 | `GDBH_UploadALL` | Form | A4 |  |
| 435 | `GDBH_UploadALL_QD130` | Form | A4 |  |
| 436 | `GetHistoryPatients` | Form | A4 |  |
| 437 | `His_BC_Popupdate` | Form | A4 |  |
| 438 | `His_BC_Popupdate_QTBHYT` | Form | A4 |  |
| 439 | `His_ChiPhiBHYTTra` | Form | A4 |  |
| 440 | `His_DMDungTuyen` | Form | 0 |  |
| 441 | `His_DMKhoaphongBHYT` | Form | 0 |  |
| 442 | `His_DMQuyenLoi` | Form | 0 |  |
| 443 | `His_ImportFileXML` | Form | A4 | Import XML (danh mục/hồ sơ) → script import |
| 444 | `His_KCBBD` | Form | 0 |  |
| 445 | `His_KiemTraThongTuyenBHYT` | Form | A4 | Tra cứu thông tuyến cổng BHXH → Bot |
| 446 | `His_TiLeBHYT` | Form | 0 |  |
| 447 | `His_ViewHistorySerialBHYT` | Form | A4 |  |
| 448 | `VP_DMDichVuBHYT` | Form | 0 |  |
| 449 | `VP_DMNhomBHYT` | Form | 0 |  |
| 450 | `BHYT_DMDV` | Menu | 0 |  |
| 451 | `BHYT_DMKP` | Menu | 0 |  |
| 452 | `BHYT_DMNhomBHYT` | Menu | 0 |  |
| 453 | `BHYT_DMPTTT` | Menu | 0 |  |
| 454 | `BHYT_DMThuoc` | Menu | 0 |  |
| 455 | `BHYT_DSChinhSuaHSBA` | Menu | A4 |  |
| 456 | `DMQuyenLoi` | Menu | 0 |  |
| 457 | `GioiHanBHYTChiTra` | Menu | A4 | Giới hạn BHYT chi trả theo DV/thuốc |
| 458 | `KhaiBaoDMDungTuyen` | Menu | 0 |  |
| 459 | `NhanTraBHYT` | Menu | A4 | Nhận/trả thẻ BHYT |
| 460 | `ThauBHYT` | Menu | 0 | Thông tin thầu thuốc BHYT |
| 461 | `TiLeCoQuanBHYT` | Menu | 0 | Tỷ lệ thanh toán theo cơ quan BHYT |

### 14. PTTT, VLTL/PHCN, YHCT, RHM — Luồng A, mục 5.10 (41 mục)

*Cách làm:* Procedure, CarePlan, CodeSystem huyệt/vùng

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 462 | `His_DM_CDICD10_YHCT` | Form | A6 |  |
| 463 | `HoSoNgoaiTru_YHCT` | Form | A6 |  |
| 464 | `KB_PhieuLuongGia_PHCN` | Form | A6 | Phiếu lượng giá PHCN |
| 465 | `KB_VLTL_XemThongSoKyThuat` | Form | A6 |  |
| 466 | `KBSo_PhauThuat` | Form | A6 |  |
| 467 | `PTTT_DMLoai` | Form | A6 |  |
| 468 | `PTTT_EkipPTTT` | Form | A6 |  |
| 469 | `PTTT_MauTuongTrinhPTTT` | Form | A6 |  |
| 470 | `PTTT_ThucHien` | Form | A6 |  |
| 471 | `VLTL_DMCuongDo` | Form | A6 |  |
| 472 | `VLTL_MapThongSoKT` | Form | A6 |  |
| 473 | `VLTL_PTTT` | Form | A6 |  |
| 474 | `VLTL_ThucHien` | Form | A6 |  |
| 475 | `VLTL_ThucHien_Old` | Form | — | Bản cũ – không làm lại |
| 476 | `VLTL_VungDieuTri_Ben` | Form | A6 |  |
| 477 | `VLTL_VungDieuTri_ViTri` | Form | A6 |  |
| 478 | `VP_KhaiBaoDVKT_PTTTXM5` | Form | A6 |  |
| 479 | `VungRang` | Form | A6 | Sơ đồ răng (RHM) |
| 480 | `YHCT_DM_VungCoThe` | Form | A6 |  |
| 481 | `YHCT_DMHuyetCoThe` | Form | A6 |  |
| 482 | `YHCT_MapDVKT_PhacDoHuyet` | Form | A6 |  |
| 483 | `YHCT_PTTT` | Form | A6 |  |
| 484 | `YHCT_ThucHien` | Form | A6 |  |
| 485 | `YHCT_View_PhacDoHuyet` | Form | A6 |  |
| 486 | `YHCT_VLTL_ThucHien_Orthers` | Form | A6 |  |
| 487 | `PTTT_ThuThuat` | Menu | A6 |  |
| 488 | `PTTT_TuongTrinh` | Menu | A6 |  |
| 489 | `SoThuThuat` | Menu | A6 |  |
| 490 | `ThuThuat` | Menu | A6 |  |
| 491 | `VLTL` | Menu | A6 |  |
| 492 | `VLTL_CuongDo` | Menu | A6 |  |
| 493 | `VLTL_ThongSoKT` | Menu | A6 |  |
| 494 | `VLTL_VungDieuTri_Ben` | Menu | A6 |  |
| 495 | `VLTL_VungDieuTri_ViTri` | Menu | A6 |  |
| 496 | `VP_KhaiBaoDVKT_PTTTXML5` | Menu | A6 |  |
| 497 | `YHCT` | Menu | A6 |  |
| 498 | `YHCT_DM_VungCoThe` | Menu | A6 |  |
| 499 | `YHCT_DMHuyet` | Menu | A6 |  |
| 500 | `YHCT_DMTheBenh` | Menu | A6 | Danh mục thể bệnh YHCT |
| 501 | `YHCT_KhaiMau_DBThucHien` | Menu | A6 |  |
| 502 | `YHCT_MapDVKT_PhatDoHuyet` | Menu | A6 |  |

### 15. Tiêm chủng — Luồng A, mục 5.12 (7 mục)

*Cách làm:* Immunization, ImmunizationRecommendation, kho vaccine

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 503 | `DuyetCapTiemChung` | Form | A6 |  |
| 504 | `ImmMenuTimes` | Form | A6 |  |
| 505 | `KB_TKeDanhSachHenTiemChung` | Form | A6 |  |
| 506 | `TiemChung_ThucHien` | Form | A6 |  |
| 507 | `KB_TimVaccin` | Menu | A6 |  |
| 508 | `TC_LichTC` | Menu | A6 |  |
| 509 | `TC_TiemChung` | Menu | A6 |  |

### 16. Hẹn khám, đặt lịch online, app — Luồng A, mục 5.13 (9 mục)

*Cách làm:* Schedule/Appointment, react-scheduling, app bệnh nhân

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 510 | `App_ChiTietHenKB` | Form | A6 |  |
| 511 | `App_LichHenKB` | Form | A6 |  |
| 512 | `His_ChonBacSiLichLamViec` | Form | A6 |  |
| 513 | `His_SchedulesForDoctor` | Form | A6 |  |
| 514 | `His_View_DSHenKhamBenhOnline` | Form | A6 |  |
| 515 | `Hen_QLyLichHen` | Menu | A6 |  |
| 516 | `HSBA_Online` | Menu | A6 | HSBA online – app bệnh nhân (5.13) |
| 517 | `KH_DSDangKyKham` | Menu | A6 |  |
| 518 | `LichKhamBS` | Menu | A6 |  |

### 17. CSKH: SMS, email, người giới thiệu — Luồng A, mục 5.14 (10 mục)

*Cách làm:* Communication + Bot SMS/ZNS/email

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 519 | `CSKH_DSBenhNhanTiepNhan` | Form | A6 |  |
| 520 | `CSKHListSendSMS` | Form | A6 |  |
| 521 | `EntryEmail` | Form | A6 |  |
| 522 | `His_NguoiGioiThieu` | Form | A6 |  |
| 523 | `HSBA_SendEmail` | Form | A6 |  |
| 524 | `KB_RelationPatient` | Form | A6 | Quan hệ người thân → RelatedPerson |
| 525 | `KB_SendSMSContent` | Form | A6 |  |
| 526 | `MenuRelationPatient` | Form | A6 | Quan hệ người thân |
| 527 | `KH_SendMail` | Menu | A6 |  |
| 528 | `KH_SendSMS` | Menu | A6 |  |

### 18. Giấy tờ: chuyển tuyến, nghỉ BHXH, ra viện, hội chẩn, tử vong — Luồng A, mục 5.15 (11 mục)

*Cách làm:* Composition + DocumentReference + ký số

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 529 | `BC_KB_SoNghiHuongBHXH` | Form | A5 |  |
| 530 | `His_ChuyenVien` | Form | A5 |  |
| 531 | `His_DMDonVi_CapGiayNghiHuongBHXH` | Form | A5 |  |
| 532 | `KB_BienBanHoiChan` | Form | A5 |  |
| 533 | `KB_BienBanTuVong` | Form | A5 |  |
| 534 | `KB_GiayXinRaVien` | Form | A5 |  |
| 535 | `KB_InGiayChuyenTuyen` | Form | A5 |  |
| 536 | `KB_ToaGhiThongTinNghiBHXH` | Form | A5 |  |
| 537 | `Rpt_DSChuyenVien` | Form | A5 |  |
| 538 | `KB_TKChuyenVien` | Menu | A5 |  |
| 539 | `SoNghiHuongBHXH` | Menu | A5 |  |

### 19. Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN — Luồng A, mục 5.16 (32 mục)

*Cách làm:* Báo cáo trên kho dữ liệu; ADR/sai sót = AdverseEvent

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 540 | `CacPhanTichLienQuanABC` | Form | A6 |  |
| 541 | `Duoc_ATC_ICD10` | Form | A6 |  |
| 542 | `Duoc_DMATC` | Form | A6 |  |
| 543 | `PatientsADR` | Form | A6 |  |
| 544 | `PhanTich` | Form | A6 |  |
| 545 | `PhanTichABC` | Form | A6 |  |
| 546 | `PhanTichADR` | Form | A6 |  |
| 547 | `PhanTichATC` | Form | A6 |  |
| 548 | `PhanTichChiSoGeneral` | Form | A6 |  |
| 549 | `PhanTichChiSoKeDon` | Form | A6 |  |
| 550 | `PhanTichChiSoSuDungTrongBenhVien` | Form | A6 |  |
| 551 | `PhanTichChiSoSuDungTrongBenhVienTungNgay` | Form | A6 |  |
| 552 | `PhanTichChiSoToanDien` | Form | A6 |  |
| 553 | `PhanTichMaTranABCVEN` | Form | A6 |  |
| 554 | `PhanTichNABC` | Form | A6 |  |
| 555 | `PhanTichSST` | Form | A6 | Phân tích sai sót thuốc |
| 556 | `PhanTichTyLeSuDungThuocNoiVaNgoai` | Form | A6 |  |
| 557 | `PhanTichTyLeSuDungThuocNoiVaNgoaiByValue` | Form | A6 |  |
| 558 | `PhanTichVENbyChungLoai` | Form | A6 |  |
| 559 | `PhanTichVenByTime` | Form | A6 |  |
| 560 | `PhanTichVenbyValue` | Form | A6 |  |
| 561 | `PTABCbyChungLoai` | Form | A6 |  |
| 562 | `PTABCbyValue` | Form | A6 |  |
| 563 | `PTABCVENbyChungLoai` | Form | A6 |  |
| 564 | `PTABCVENbyValue` | Form | A6 |  |
| 565 | `DMATC` | Menu | A6 |  |
| 566 | `DMATC_ICD` | Menu | A6 |  |
| 567 | `PTADR` | Menu | A6 |  |
| 568 | `PTVenABC_PTABC` | Menu | A6 |  |
| 569 | `PTVenABC_PTChiSo` | Menu | A6 |  |
| 570 | `PTVenABC_PTVenABC` | Menu | A6 |  |
| 571 | `SaiSotThuoc` | Menu | A6 | Báo cáo sai sót thuốc (AdverseEvent) |

### 20. Liên thông Đơn thuốc QG, Dược QG (GPP) — Luồng A, mục 6.3 / 6.4 (21 mục)

*Cách làm:* Bot liên thông + sync_queue; map mã thuốc

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 572 | `DonThuocQG_LTDonThuocPK` | Form | A5 |  |
| 573 | `DonThuocQG_LTDonThuocPK_KeDon` | Form | A5 |  |
| 574 | `DuocQG_DMThuoc_KetNoiDuocQG` | Form | A5 |  |
| 575 | `DuocQG_LTDuocQG_DonThuocPK` | Form | A5 |  |
| 576 | `DuocQG_LTDuocQG_PhieuNhap` | Form | A5 |  |
| 577 | `DuocQG_LTDuocQG_PhieuXuat` | Form | A5 |  |
| 578 | `DuocQG_LTDuocQG_ToaThuocBanLe` | Form | A5 |  |
| 579 | `DuocQG_Map_DMThuoc_DuocQG` | Form | A5 | Map danh mục thuốc ↔ Dược QG (Items_DuocQG_Map) |
| 580 | `DQG_DMThuoc` | Menu | A5 |  |
| 581 | `DQG_LTDonThuoc` | Menu | A5 |  |
| 582 | `DQG_LTHoaDonBanLeGPP` | Menu | A5 | Liên thông hóa đơn bán lẻ nhà thuốc GPP |
| 583 | `DQG_LTPhieuNhapGPP` | Menu | A5 |  |
| 584 | `DQG_LTPhieuXuatGPP` | Menu | A5 |  |
| 585 | `DQG_MapDanhMucThuocHIS` | Menu | A5 |  |
| 586 | `DuocQG_DonThuoc` | Menu | A5 |  |
| 587 | `DuocQG_MapDanhMucThuocHIS` | Menu | A5 |  |
| 588 | `LKDuLieuQG_LTDonThuoc` | Menu | A5 |  |
| 589 | `LTDuocQG_DMThuoc` | Menu | A5 |  |
| 590 | `LTDuocQG_LienThongPhieuNhapTuCoSoGPP` | Menu | A5 |  |
| 591 | `LTDuocQG_LienThongPhieuXuatTuCoSoGPP` | Menu | A5 |  |
| 592 | `LTDuocQG_ToaThuocBanLe` | Menu | A5 |  |

### 21. Sức khỏe sinh sản, sổ sinh/khám thai/phá thai (+ liên thông SKBMTE/SKSS) — Luồng A, mục 5.17 (8 mục)

*Cách làm:* Bot tổng hợp + báo cáo theo biểu mẫu quy định; liên thông nếu có

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 593 | `KBSoDe` | Form | A5 |  |
| 594 | `KBSode` | Form | A5 |  |
| 595 | `KBSoKhamThai` | Form | A5 |  |
| 596 | `KBSoPhaThai` | Form | A5 |  |
| 597 | `KB_SKSS` | Menu | A5 | Sổ/báo cáo SKSS → liên thông SKBMTE/SKSS (6.5) |
| 598 | `SoKhamThai` | Menu | A5 |  |
| 599 | `SoPhaThai` | Menu | A5 |  |
| 600 | `SoSinhDe` | Menu | A5 |  |

### 22. Báo cáo y tế công: TNTT, bệnh truyền nhiễm, hoạt động KCB — Luồng A, mục 5.17 (11 mục)

*Cách làm:* Bot tổng hợp + báo cáo theo biểu mẫu quy định; liên thông nếu có

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 601 | `BC_DMDC_BenhTruyenNhiem` | Form | A6 | Báo cáo bệnh truyền nhiễm |
| 602 | `His_DMTNTT` | Form | A6 | Danh mục tai nạn thương tích |
| 603 | `KB_BC_TK_KCB_7925_TT_142013` | Form | A6 | Thống kê KCB TT 14/2013 – kiểm tra còn hiệu lực |
| 604 | `KB_BC_TK_KCB_TT_142013_New2020` | Form | A6 | Thống kê KCB theo TT 14/2013 (bản 2020) – kiểm tra còn hiệu lực |
| 605 | `KB_ThongTinTNTT` | Form | A6 | Ghi nhận tai nạn thương tích |
| 606 | `KB_TK_DanhsachTNTT` | Form | A6 |  |
| 607 | `KB_BTNGD` | Menu | A6 | Báo cáo bệnh truyền nhiễm gây dịch |
| 608 | `KB_HDKCB` | Menu | A6 | Báo cáo hoạt động KCB |
| 609 | `KB_TNTT` | Menu | A6 |  |
| 610 | `TK_DS_TNTT` | Menu | A6 |  |
| 611 | `TK_KCB_ThongTu14_2013` | Menu | A6 | Thống kê KCB TT 14/2013 – kiểm tra còn hiệu lực |

### 23. App quản lý, tiện ích khác — Luồng A, mục 5.18 (3 mục)

*Cách làm:* Tiện ích riêng / dashboard quản lý

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 612 | `App_LienThong_ThongKeDoanhThuNgay` | Form | A6 | Liên thông doanh thu ngày lên app quản lý |
| 613 | `VP_PhieuGiuXe` | Form | A6 | In phiếu giữ xe (tiện ích) |
| 614 | `BC_AppMobile_LTBaoCaoTKDTNgay` | Menu | A6 | Liên thông doanh thu ngày lên app quản lý |

### 24. Khám sức khỏe — Luồng B, mục 5B (46 mục)

*Cách làm:* Làm lại THEO MẪU BYT (TT 32/2023 sửa đổi TT 25/2026, TT 36/2024); form WinSoft chỉ tham khảo màn hình

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 615 | `HoSoNgoaiTru_KSK_CTy` | Form | B1–B2 | Phiếu KSK công ty → mẫu KSK định kỳ BYT |
| 616 | `KB_ChiDinhDichVu_KSK_CDThem` | Form | B1–B2 |  |
| 617 | `KBSo_KSK_ThongKe_DVKSK` | Form | B1–B2 |  |
| 618 | `KSK_BC_BangKe_ChiPhiPhatSinhHangNgay` | Form | B1–B2 |  |
| 619 | `KSK_BC_DanhSachKSKTQ` | Form | B1–B2 |  |
| 620 | `KSK_BC_DSNhanVienChuaDuyetHSKham` | Form | B1–B2 |  |
| 621 | `KSK_BC_DSNVChiDinhCLSThem` | Form | B1–B2 |  |
| 622 | `KSK_BC_SoXetNghiem` | Form | B1–B2 |  |
| 623 | `KSK_BC_TheoDoiCongNoKH` | Form | B1–B2 |  |
| 624 | `KSK_BC_TongHopKQCLS_BenhLy` | Form | B1–B2 |  |
| 625 | `KSK_ChucVu` | Form | B1–B2 |  |
| 626 | `KSK_Company` | Form | B1–B2 |  |
| 627 | `KSK_DanhSachHopDong` | Form | B1–B2 |  |
| 628 | `KSK_DanhSachKSK_TienSuBenh` | Form | B1–B2 |  |
| 629 | `KSK_DMGoiKSK` | Form | B1–B2 |  |
| 630 | `KSK_DMPhongNhanVienCongTy` | Form | B1–B2 |  |
| 631 | `KSK_DMPhongThucHien_DVKT` | Form | B1–B2 |  |
| 632 | `KSK_DongBoHIS` | Form | B1–B2 | Đồng bộ KSK↔HIS – không cần (cùng hệ thống) |
| 633 | `KSK_DuyetChiTietGoiDVNhanVien` | Form | B1–B2 |  |
| 634 | `KSK_DuyetHS_KSK_NhanVien` | Form | B1–B2 |  |
| 635 | `KSK_HopDong` | Form | B1–B2 |  |
| 636 | `KSK_InHoSoTraKetQua` | Form | B1–B2 | In hồ sơ KSK → Giấy KSK theo mẫu TT 25/2026 + ký số |
| 637 | `KSK_Lab_DiaglogKetQuaXNHistory` | Form | B1–B2 |  |
| 638 | `KSK_Lab_KetQuaNew_Result` | Form | B1–B2 |  |
| 639 | `KSK_Lab_LayMau` | Form | B1–B2 |  |
| 640 | `KSK_Lab_TemplateResult` | Form | B1–B2 |  |
| 641 | `KSK_NhapTienSuBenhChiTiet` | Form | B1–B2 |  |
| 642 | `KSK_PayContract` | Form | B1–B2 |  |
| 643 | `KSK_ThemMoiNhanVien_FileExcel` | Form | B1–B2 |  |
| 644 | `StartupMedical_CongTy` | Form | B1–B2 | Khởi tạo KSK công ty |
| 645 | `KB_KSK_TienSuBenh` | Menu | B1–B2 |  |
| 646 | `KSK_BC_CongNo` | Menu | B1–B2 |  |
| 647 | `KSK_BC_DSChiPhiPhatSinh` | Menu | B1–B2 |  |
| 648 | `KSK_BC_DSKQXetNghiem` | Menu | B1–B2 |  |
| 649 | `KSK_BC_DSNV_ChuaDuyetHS` | Menu | B1–B2 |  |
| 650 | `KSK_BC_DSNV_KSKTongQuat` | Menu | B1–B2 |  |
| 651 | `KSK_BC_DSNVXepTheoPL` | Menu | B1–B2 |  |
| 652 | `KSK_DMChucVu` | Menu | B1–B2 |  |
| 653 | `KSK_DMGoiKSK` | Menu | B1–B2 |  |
| 654 | `KSK_DMPhong` | Menu | B1–B2 |  |
| 655 | `KSK_DongBo_DMHIS` | Menu | B1–B2 | Đồng bộ danh mục KSK↔HIS – không cần |
| 656 | `KSK_InHoSoKetQua` | Menu | B1–B2 |  |
| 657 | `KSK_KhaiBaoHD` | Menu | B1–B2 |  |
| 658 | `KSK_XN_LayMau` | Menu | B1–B2 |  |
| 659 | `KSK_XN_TraKQ` | Menu | B1–B2 |  |
| 660 | `TK_CDDV_KSK` | Menu | B1–B2 |  |

### 25. Thành phần giao diện / test (không phải chức năng) — Luồng —, mục — (10 mục)

*Cách làm:* Không chuyển (thành phần giao diện/test)

| STT | Tên trong WinSoft | Loại | GĐ | Ghi chú |
|---|---|---|---|---|
| 661 | `App_ChiTietHenKB_CreateControl` | Form | — |  |
| 662 | `ExcelPathName` | Form | — |  |
| 663 | `ExcelTest` | Form | — |  |
| 664 | `TestControl` | Form | — |  |
| 665 | `TheEndReceive` | Form | — |  |
| 666 | `WaitingProcess` | Form | — |  |
| 667 | `Edit` | Menu | — |  |
| 668 | `Exit` | Menu | — |  |
| 669 | `Logout` | Menu | — |  |
| 670 | `XuatExcel` | Menu | — |  |

## Việc cần làm tiếp với danh mục này

1. Đưa file CSV cho người dùng chính của từng bộ phận rà lại: đánh dấu chức năng **không còn dùng**, và bổ sung tên gọi thực tế của từng menu.
2. Mỗi giai đoạn chỉ được nghiệm thu khi mọi mục của giai đoạn đó ở trạng thái *Xong* hoặc *Không làm (có lý do)*.
3. Còn thiếu 2 nguồn: các báo cáo nằm trong thư mục `xml/` (đã map ở Phụ lục B của kế hoạch) và các chức năng chạy trong stored procedure (cần code SP).