# Cổng thanh toán trước CLS / cấp thuốc — theo flows.md R1, R3

**Status:** `confirmed` (KCB DV — client assert + tag; Bot server-side vẫn deferred)  
**Date:** 2026-11-23  
**Source:** `flows.md` mục 0 (R1, R3), luồng 4 và 7; [kcb-dv-golive.md](./kcb-dv-golive.md)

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

## Hardening (DV)

- `assertPaymentCleared`: chặn nếu còn tag **hoặc** còn ChargeItem `billable` gắn `supportingInformation`.
- Gọi từ CLS (lab/imaging), `completeServiceRequest`, `dispenseMedication`.

## Deferred

- Bot `bot-kiem-tra-chi-dinh` / Subscription gỡ tag phía server
- Cho nợ / cấp cứu (quyền + lý do)
- Bảng kê 01/BV + cùng chi trả trước cấp thuốc BHYT
