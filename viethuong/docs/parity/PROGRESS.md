# Tiến độ parity WinSoft

Cập nhật: 2026-11-23  
Nguồn: [`winsoft-chuc-nang.csv`](./winsoft-chuc-nang.csv) · Quy tắc: [`README.md`](./README.md)

## Trạng thái dùng trong CSV

| Giá trị | Ý nghĩa |
|---|---|
| `Chưa làm` | Chưa có màn/API tương đương |
| `Lớp1` | Có chức năng/menu trên HIS (chưa đủ 5 lớp) |
| `Đang làm` | Đang triển khai |
| `Giống 100%` | Đủ 5 lớp + người dùng ký (cần S2/S3) |
| `Không làm` | Mục UI/test hoặc hoãn theo §6.3 / P-2 |

## Tổng hợp

| | Số mục |
|---|---|
| Tổng CSV | 670 |
| **Lớp1** | **659** (hub `/parity` + 259 còn lại) |
| Chưa làm | **0** |
| Không làm | 11 (UI/test) |
| Giống 100% | 0 (thiếu S2/S3 — bắt buộc) |

## Đã Lớp1 (GĐ 0)

| WinSoft | HIS |
|---|---|
| ChangePass (+ menu) | `/doi-mat-khau` + QT reset trên `/phan-quyen` |
| His_Login | `StaffSignInForm` |
| His_PhanQuyen / PhanQuyen | `/phan-quyen` |
| His_GioiHanPhong_Module / His_MenuHIS | module + phòng trên `/phan-quyen` |
| His_Staff / His_ViTriNhanVien | cùng màn phân quyền (PractitionerRole) |
| His_ThongTinPK / ThongTinPK | `/cau-hinh/thong-tin-pk` |
| His_Config / His_CauHinhHeThong / ThongSoHeThong | `/cau-hinh/he-thong` |
| His_DMKhoaphong | `/danh-muc/khoa-phong` |

Phiếu đặc tả: [`dac-ta/`](./dac-ta/).

## Blocker nguồn (§2 README)

- **S2** SP/view — chưa có → lớp 3/4  
- **S3** ảnh màn hình — chưa có → lớp 5  
- **S0** config 3 cơ sở còn lại  

## Feature flags (§6.3)

`apps/his/src/lib/feature-flags.ts` — VietQR/Zalo/portal đầy đủ/OHIF/KSK TT25… mặc định **tắt**.

## Đợt A1 Tiếp đón (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| His_TiepDonBHYT_New_130_02Cap / TiepNhan_NhanBenh | `/tiep-don` |
| His_KiemTra_QRCCCD / His_QuetBHYT_CCCD | Ô quét QR + parse |
| His_DoiTuong / His_DSUuTien / His_DSLyDoVaoVien | Select trên form |
| His_CapSTTKL_Kham / CapSTT | Lưu → STT + in phiếu |
| His_ManHinhSTT_LCD (+ 2DaySo gần) | `/lcd` |
| Chonphongkham / PhongKham | Select Location clinic |
| KB_ShowHistoryReceive / PatientDetail | Panel lịch sử phải |
| TiepNhan_ThongKeNhanh | Badge lượt hôm nay |
| His_GetSetCardBHYT / His_CapNhatThongTinBN | Thẻ BHYT + địa chỉ BN |

Chưa Lớp1 trong A1: `His_GopMaHSBA`, `His_TraTheBHYT_CMND`, LCD TTS, gộp hồ sơ.

## Đợt A1 Khám bệnh (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| HoSoNgoaiTru_KB / KB_HoSoKhamBenh | `/kham/:id` tab WinSoft |
| His_ChanDoan / Diagnosis | Tab chẩn đoán + danh sách Condition |
| His_KB_ChuyenPhongThucHien | Select chuyển phòng |
| His_TheoDoiSinhTon / Config_DauHieuSinhTon | Tab sinh hiệu |
| His_HSBA_TraCuu / HSBA_TraCuu | `/hsba` |
| BaoCao_TKeLuotKhamBenh / TKLuotKhamBenh | `/bao-cao/luot-kham` |
| KB_ChiDinhDichVu / toa / phiếu khám | Tab chỉ định · toa · in |

Chưa: chuyên khoa MAT/RHM/TMH, gộp HSBA, hủy đóng HS đầy đủ, pivot BS.

## Đợt A2 CLS (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| Lab_DanhSachLayMau_KQ / XN_DSLayMau_KQ | `/cls` + lọc giai đoạn |
| Lab_LayMau_KetQua_New / ống / hẹn trả | `/cls/xn/:id` |
| CapTure / MauMoTa / máy | `/cls/cdha/:id` |
| KBSoXetNghiem / KBSoCDHA | `/cls/so/xn` · `/cls/so/cdha` |
| Lab_MapMachine / Connect | Device + `/cls/connect` |

Chưa: bộ XN đầy đủ, xuất VTTH, DICOM/OHIF, map ống–DV danh mục.

## Đợt A3 Dược / Viện phí (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| KB_KeToaThuoc / His_LoiDan / DiUngThuoc | `/kham/:id` tab Toa + dị ứng |
| Duoc_CapPhatToa / DanhSachDuyetThuoc / ChonKho | `/duoc` |
| Duoc_NhapKho / KiemKe / TheKho / NXT | `/duoc/kho` |
| Duoc_XuatBanLe_* / NT_KeToa | `/duoc/ban-le` |
| VP_TinhTien / PhieuThu / TamUng / BangKe | `/thu-ngan` |

Chưa: Đông y/YHCT, tủ trực/VTTH CLS, chuyển kho/NCC đầy đủ, khuyến mãi/gift, HDDT, VietQR (flag).

## Đợt A4 BHYT / giám định (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| GDBH_DanhSach / UploadALL / UploadHSGD_130 | `/giam-dinh` |
| BHYT_QD130_DanhSach_CheckIn | Lọc + nút check-in MA_LK |
| His_ChiPhiBHYTTra / ConfirmPatientBV01_* | Bảng kê + split BH/BN |
| BC_BHYT_19_20_21_79_80_TE | `/giam-dinh/bao-cao` |
| His_KiemTraThongTuyenBHYT / GetHistoryPatients | Tiếp đón stub + `/kham` lịch sử |

Chưa: import XML cổng, chỉnh sửa HS đã gửi đầy đủ, chi tiết KQ CLS/XN riêng, VNeID.

## Đợt A5 Liên thông / giấy tờ (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| DonThuocQG_* / DQG_LTDonThuoc | `/lien-thong` tab Đơn thuốc QG |
| DuocQG_* / map / phiếu nhập xuất | tab Dược QG + Map |
| His_ChuyenVien / KB_InGiayChuyenTuyen | tab Chuyển tuyến |
| SoNghiHuongBHXH / KB_ToaGhiThongTinNghiBHXH | tab Nghỉ BHXH |
| KB_SKSS / SoKhamThai | tab SKBMTE/SKSS stub |

Chưa: biên bản hội chẩn/tử vong, ra viện đầy đủ, sổ đẻ/phá thai chi tiết.

## Đợt A6 PTTT / hẹn / CSKH (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| PTTT_ThucHien / Ekip / TuongTrinh | `/mo-rong` tab PTTT |
| VLTL_ThucHien / YHCT_* | tab VLTL / YHCT |
| TC_TiemChung / ImmMenuTimes | tab Tiêm chủng |
| PatientsADR / PhanTichABC | tab ADR · ABC/VEN |
| Hen_QLyLichHen / App_LichHenKB | `/lich-hen` |
| CSKH SMS/Email / NguoiGioiThieu | `/cskh` |

Chưa: TNTT/TT14, ATC sâu, lịch BS trống Slot, Zalo ZNS.

## Đợt B1 KSK công ty (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| StartupMedical_CongTy | `/tiep-don` tab KSK |
| KSK_Company / HopDong / DMGoiKSK | `/mo-rong` tab KSK |
| KSK_ThemMoiNhanVien_FileExcel | tab Import đoàn |
| HoSoNgoaiTru_KSK_CTy / DuyetHS / InHoSo | `/kham/:id` KskExamForm |
| KSK Lab lấy mẫu / KQ | `/cls` (dùng chung) |

Chưa: công nợ KH, phòng NV CTy DM, BC chi phí phát sinh, đồng bộ DM HIS sâu. TT25 flag tắt.

## Đợt vét DM / TNTT / sổ KB (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| His_DanToc / QuocTich / NgheNghiep / ICD10 / … | `/danh-muc` |
| His_DMKhoaphong | `/danh-muc/khoa-phong` |
| KBSoKhamBenh | `/bao-cao` tab sổ khám |
| KB_ThongTinTNTT / His_DMTNTT | `/bao-cao` tab TNTT |
| HSBA_Synchronize | Medplum (thay cloud WinSoft) |
| UI/test (Edit, Exit, ExcelTest…) | `Không làm` |

Chưa: DM tỉnh/huyện/xã, CCHN, import Excel đầy đủ, TT14/BTNGD.

## Đợt chuyên khoa + vét A3 (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| HoSoNgoaiTru_MAT/RHM/TMH · DieuChinh_* | `/kham/:id` tab chuyên khoa |
| His_KB_ChuyenKhoaKB | Select chuyên khoa trên hồ sơ |
| His_DeleteDVKTKhongThucHien | Nút Hủy chỉ định |
| KB_KeToaThuoc_DongY / MuaNgoai | Loại toa trên tab Toa |
| VP_DMDichVu / VP_DMGia / DMThuoc | `/danh-muc` bảng giá seed |

Chưa: gộp mã HSBA, pivot BS, NCC/hoàn NCC, ưu đãi/gift.

## Đợt chuyển kho + truyền dịch (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| Duoc_XuatChuyenKho / ChuyenKho / HoanTraKho | `/duoc/kho` + API `/stock/transfer` |
| CoSoTuTruc / xuất tủ trực | Kho `tutruc` + chuyển FEFO |
| KB_TruyenDich / ThucHienTruyenDich | `/kham/:id` tab Truyền dịch |

Chưa: hoàn NCC, VTTH CLS tủ trực chi tiết, phiếu theo dõi in giấy.

## Đợt gộp HSBA + ưu đãi (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| His_GopMaHSBA | `/hsba` chọn giữ/gộp |
| His_TraTheBHYT_CMND | `/hsba` tra thẻ |
| KhaiBaoChuongTrinhUuDai / Gift | `/thu-ngan` CT + áp % |

## Đợt vét DM + pivot + NCC + HDDT (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| His_DMTinhThanh / Quận / Xã / CCHN / ImportExcel | `/danh-muc` |
| KB_PivotTKeTheoBSY | `/bao-cao/luot-kham` |
| Duoc_HoanTraNCC | `/duoc/kho` + `/stock/return-ncc` |
| VP_XuatHDDT | `/thu-ngan` stub |
| KB_DSDongHSBA_ChuaThanhToanVP · PhongLuu · FileHoSo | `/hsba` |

## Đợt TT14 + MedicalPattern + KSK CN + GDBH (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| KB_BC_TK_KCB_TT_142013* · KB_BTNGD | `/bao-cao` tab TT14 |
| MedicalPattern | `/kham` chọn mẫu |
| KSK_BC_CongNo | `/bao-cao` tab KSK CN |
| GDBH_DSChinhSua… · ImportFileXML | `/giam-dinh` |
| HSBA_Online | `/portal` stub |

## Đợt Lab BoXN / VTTH (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| Lab_BoXetNghiem · LabPatternAttach · BoXN | `/cls/xn/:id` chọn bộ |
| Lab_XuatVTTH_* · CLS_XuatVTTH | xuất từ kho `tutruc` |

## Đợt dược/VP DM + xuất + quyển sổ (2026-11-23) — Lớp1

| WinSoft | HIS |
|---|---|
| Duoc_DMDuongDung / Phân loại / HSX / NCC… | `/danh-muc` |
| TonToiThieu · XuatHaoPhi · XuatNoiBo | `/duoc/kho` |
| BanLe_HoanTraThuoc | `/duoc/ban-le` |
| ToaMau · DuyetDongY · TKToaBS | `/kham` · `/duoc` |
| VP_QuyenSo · VP_DMGoi · DoanhThu/TU | `/thu-ngan` · `/bao-cao` |

## Đợt dọn sạch Chưa làm (2026-11-23) — Lớp1 hub

| | |
|---|---|
| Hub | `/parity` — 259 form/menu · Stub Basic · link màn gần |
| Backup / mẫu in | `/cau-hinh/he-thong` |
| CSV | **Chưa làm = 0** · Lớp1 = 659 |

⚠️ **Lớp1 ≠ Giống 100%.** Còn thiếu S2 (SP) + S3 (ảnh màn). Không đánh Giống 100% khi thiếu S2/S3.

## Đợt đào sâu gần giống (2026-11-23) — vẫn Lớp1

| Cụm | Nâng |
|---|---|
| Kho | Chốt sổ · dự trù/duyệt |
| VP | Giới hạn chỉ định + NoInvoice + nhóm in · chặn trên `/kham` |
| HSBA | Hủy đóng / hủy ĐK · tóm tắt HSSK |
| CLS/CĐHA | Người gửi mẫu · modality Pacs · số film |
| DM | PTTT/VLTL/YHCT/Lab loại+ĐV đo |

## S1/S2 đã có (Định Quán · iHIS_VietHuong · 2026-11-23)

Chỉ đọc `sys.*` trên product — **không** đụng dữ liệu BN. File: [`schema/`](./schema/).

| | |
|---|---|
| Bảng | **356** |
| Cột (S1 CSV) | **~4750** |
| Procedures | **1021** |
| Functions | **42** |
| Modules SQL dump | `schema/s2-sql-modules.sql` (~3 MB) |

Còn: DB khác (iLAB / Base / Img) · S0 3 cơ sở · **S3 ảnh** · đối soát số liệu ca mẫu.

## Đã căn từ S2 (2026-11-23)

| | |
|---|---|
| RateBHYT → `@viethuong/bhyt-calc` | 131 mức thẻ (DN4=80%, TE1=100%…) |
| `p_130_xml1–15` → `@viethuong/xml130` | XML1–5 + 11 + 13 đủ trường data; 6–10/12/14/15 theo schema stub WinSoft |
| `procView_SoLuongTonKho` → `GET /stock` | Alias ItemCode/Shipment/DateEnd/… + FEFO |
| Map SP | [`schema/SP-MAP.md`](./schema/SP-MAP.md) |

## Đợt tiếp theo (bắt buộc để Giống 100%)

1. Ca mẫu S5 đối soát số liệu (XML/BHYT/tiền/kho)  
2. **S3** — ảnh chụp từng màn hình  
3. Đối soát song song + ký người dùng chính

## Đợt R1 — Đối soát số liệu với WinSoft (2026-12-03)

Mục tiêu: chứng minh lớp 3 (quy tắc) và lớp 4 (đầu ra) bằng số liệu thật, không chỉ bằng màn hình.

| Hạng mục | Màn / mã | Tiêu chí đạt |
|---|---|---|
| Tiền BHYT (A4) | BHYT › Đối soát tiền BHYT (`/giam-dinh/doi-soat`) · `packages/bhyt-calc/src/reconcile130.ts` | ≥ 500 MA_LK, 0 hồ sơ "LỆCH" (lệch làm tròn ≤ 1đ chấp nhận, phải giải thích) |
| Báo cáo dược / viện phí | Báo cáo WinSoft (SP gốc, chỉ đọc) | Số liệu = WinSoft (cùng SP); báo cáo do HIS tự tính (tồn kho) so tay với WinSoft 1 kho × 1 ngày |
| Liên thông KSK | Tiện ích › Liên thông KSK | Gửi sandbox thành công 1 hồ sơ; đối chiếu Phụ lục 02/03 |

Quy tắc tiền BHYT dùng chung cho thu ngân, BV01 và đối soát:
- Mức hưởng = 100% khi tổng BH < 15% lương cơ sở **tại ngày khám**. Lương cơ sở 2.340.000đ đến 30/6/2026 và 2.530.000đ từ 01/7/2026 (NĐ 161/2026).
- Quỹ trả = BH × mức hưởng.
- Cùng chi trả = BH − quỹ trả, đã gồm phần Sở Y tế như WinSoft.
- Tự trả = BV − BH.

Đã biết khác biệt cần đối chiếu khi chạy thật: HIS thu ngân làm tròn đồng, WinSoft lưu 2 số lẻ.
