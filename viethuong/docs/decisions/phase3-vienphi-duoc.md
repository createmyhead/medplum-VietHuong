# Giai đoạn 3 — Viện phí + Dược/kho (WinSoft §5.7–5.8)

**Status:** `accepted` (GĐ3a + **GĐ3b** shipped)  
**Date:** 2026-11-22  
**Architecture:** phương án B — sổ cái kho/thu trên `viethuong-core`; FHIR giữ Medication*/ChargeItem

## Đã ship

| Phân hệ | Chức năng |
|---|---|
| Kho | warehouse · nhập NCC · tồn lô · **kiểm kê** · **NXT** · cấp phát **FEFO** |
| Nhà thuốc | **Bán lẻ** FEFO + phiếu PT |
| Cấp toa | MedicationDispense + trừ core · **cảnh báo dị ứng / trùng / &lt;6 tuổi** |
| Viện phí | ChargeItem · **bảng giá stub** · thu PT · **tạm ứng TU** · **hoàn ứng HT** · trừ tạm ứng khi thu |
| Quyển sổ | PT / TU / HT — số tăng, không trùng |

## Deferred (không chặn đóng GĐ3 / sang GĐ4)

- Hóa đơn điện tử nhà cung cấp, VietQR webhook
- ChargeItemDefinition FHIR đầy đủ + hiệu lực theo đối tượng
- Dự trù / duyệt dự trù / chuyển kho chẵn↔lẻ
- Cảnh báo tương tác thuốc / ATC–ICD đầy đủ
- BHYT calc + XML 130 → **GĐ4** (đã đóng — xem `phase4-bhyt-xml130.md`)

## UI

- `/duoc` cấp toa · `/duoc/kho` · `/duoc/ban-le` · `/thu-ngan`
