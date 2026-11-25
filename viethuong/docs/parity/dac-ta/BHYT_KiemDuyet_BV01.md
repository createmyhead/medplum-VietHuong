# BHYT — Kiểm duyệt BV01 — WinSoft: `ConfirmPatientBV01_*` / `ReportBHYT`
- Luồng / mục kế hoạch / giai đoạn: A · 5.9 · A4
- Người dùng: Giám định BHYT / IT (`minhtan`)
## Màn hình WinSoft
- Ảnh S3 (2026-11-23): `docs/parity/screenshots/BHYT_KiemDuyet_BV01/01-kiem-duyet-bv01.jpg`
- Tab ribbon **BHYT** · sub **Kiểm Duyệt BV01**
- Trái: DS khám bệnh + lọc ngày + Chờ lưu BV / Đã lưu BV / Đã gửi GĐ
- Giữa: thông tin khám, ICD, sinh hiệu, tiền BH/BN, lưới DV/thuốc
## Dữ liệu L1 (chỉ đọc)
- `PatientReceive.ConfirmBV01` — 0 chờ · 1 đã lưu
- `ReportBHYT` (+ `SendFile` = đã gửi GĐ)
- `ReportBHYTDetail` — dòng DV/chi phí
## HIS
- Route `/giam-dinh` — layout giống S3, đọc SQL qua gateway
- Ghi BV / gửi GĐ / XML: vẫn WinSoft (L3 sau)
## Xác nhận
- Lớp1 đọc + S3 layout
