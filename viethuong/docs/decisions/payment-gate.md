# Cổng thanh toán trước CLS / cấp thuốc — theo flows.md R1, R3

**Status:** `proposed` (stub GĐ1 đang chạy)  
**Date:** 2026-11-18  
**Source:** `viethuong-docs/flows.md` mục 0 (R1, R3), luồng 4 và 7

## Confirmed from flows

- **R1:** Bệnh nhân **dịch vụ** phải qua cổng thanh toán trước khi CLS/DVKT vào worklist. BHYT trong danh mục không chặn thực hiện (trừ DV ngoài danh mục — F2 mở).
- **R3:** Toa **dịch vụ** chỉ cấp phát sau khi đã thu. Toa BHYT: sau bảng kê + cùng chi trả (full flow GĐ3; stub GĐ1: BHYT không gắn tag chờ thu).

## Stub implementation (HIS)

| | Dịch vụ / KSK (`doi-tuong` 2) | BHYT (1) / miễn phí (3) |
|---|---|---|
| ServiceRequest / MedicationRequest | `meta.tag` `cho-thanh-toan` + `ChargeItem` `billable` | Không tag — vào worklist ngay |
| Worklist CLS / Dược | Chỉ hiện đơn **không** còn tag `cho-thanh-toan` | Hiện bình thường |
| Thu ngân thu tiền | `ChargeItem.status=billed` → gỡ tag trên SR/MR liên kết (`supportingInformation`) | — |

Identifier tag system: `https://viethuong.vn/fhir/CodeSystem/payment-gate` · code `cho-thanh-toan`.

## Deferred

- Bot `bot-kiem-tra-chi-dinh` / `bot-sinh-chargeitem` giá danh mục
- Cho nợ / cấp cứu (quyền + lý do)
- Bảng kê 01/BV + cùng chi trả trước cấp thuốc BHYT
- Hủy/hoàn (luồng 8b)
