# Map SP WinSoft → HIS (Định Quán · iHIS)

Nguồn: `s2-sql-modules.sql` (chỉ đọc). Cập nhật khi đối chiếu xong từng cụm.

| WinSoft SP | HIS / package | Trạng thái |
|---|---|---|
| `p_130_xml1` | `@viethuong/xml130` `buildXml1` | **Đã căn trường** (MA_BN, MA_THE_BHYT, T_TONGCHI_BH/BV, …) |
| `p_130_xml2` | `buildXml2` | **Đã căn** THANH_TIEN_BH/BV, MUC_HUONG, TYLE_TT_BH… |
| `p_130_xml3` | `buildXml3` | **Đã căn** DON_GIA_BH/BV, MA_VAT_TU… |
| `p_130_xml4` | `buildXml4` | **Đã căn** MA_DICH_VU, MA_CHI_SO, DON_VI_DO, MO_TA, KET_LUAN, NGAY_KQ, MA_BS_DOC_KQ |
| `p_130_xml5` | `buildXml5` | **Đã căn** DIEN_BIEN_LS, GIAI_DOAN_BENH, HOI_CHAN, PHAU_THUAT, THOI_DIEM_DBLS |
| `p_130_xml6` | `buildXml6` | Schema WinSoft (prod stub `-01`) — đủ trường HIV chính |
| `p_130_xml7` | `buildXml7` | Schema WinSoft stub — SO_LUU_TRU, MA_KHOA_RV, CHAN_DOAN_RV… |
| `p_130_xml8` | `buildXml8` | Schema WinSoft stub — TOMTAT_KQ, QT_BENHLY, PP_DIEUTRI… |
| `p_130_xml9` | `buildXml9` | Schema WinSoft stub — chứng sinh |
| `p_130_xml10` | `buildXml10` | Schema WinSoft stub — nghỉ dưỡng thai |
| `p_130_xml11` | `buildXml11` | **Đã căn** SO_CT/SERI, SO_NGAY_NGHI, MAU_SO=CT07 (có data MedicalRecordOff_BHXH) |
| `p_130_xml12` | `buildXml12` | Schema WinSoft stub GĐYK — ngoài gói KCB thường |
| `p_130_xml13` | `buildXml13` | **Đã căn** MA_CSKCB_DEN, MA_LYDO_CT, PP_DIEUTRI, HUONG_DIEU_TRI… |
| `p_130_xml14` | `buildXml14` | Schema WinSoft stub — NGAY_HEN_KL |
| `p_130_xml15` | `buildXml15` | Schema WinSoft stub — phân loại lao / phác đồ |
| `p_130_checkin` | `buildXml0CheckIn` | Lớp1 |
| `RateBHYT` + `pro_Ins_RateBHYT` | `@viethuong/bhyt-calc` `RATE_BHYT_CATALOG` | **131 mức** từ DB |
| `proIUReportBHYT` / Detail | `bhyt-claim.ts` Claim + XML | Lớp1 — Claim FHIR + `splitBangKe` |
| `pro_Ins_ThuChi*` | DM danh mục thu/chi (không phải phiếu thu BN) | Catalog — phiếu thu HIS = `cash_ledger` + `receipt_book` |
| `procView_SoLuongTonKho` | core `GET /stock` | **Alias WinSoft** ItemCode/Shipment/DateEnd/TotalQuantityEnd/UnitPrice/SalesPrice · FEFO `ORDER BY expiry_date` |
| `proView_TK_DoanhThu_*` | `/bao-cao` revenue | Lớp1 stub tổng hợp |
| `pro_BM_79a*` | `BhytReportPage` | Lớp1 stub |

**Không đánh Giống 100%** đến khi: đối soát số liệu ca mẫu (S5) + ảnh màn (S3) + ký.
