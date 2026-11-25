# KCB dịch vụ thuần — go-live checklist

**Status:** `confirmed` (mục tiêu A — không BHYT/cổng QG thật)  
**Date:** 2026-11-23  
**Depends on:** [payment-gate.md](./payment-gate.md), [access-control.md](./access-control.md), [flows.md](../flows.md) Luồng A

## Scope

Hoàn thiện Luồng A cho **bệnh nhân dịch vụ**: tiếp đón → STT → khám → chỉ định/toa → thu trước → CLS/cấp thuốc → khóa R5 → in phiếu.  
**Ngoài phạm vi:** thông tuyến BHXH thật, XML 130 cổng, Đơn thuốc QG, KSK đầy đủ, kiosk/LCD.

## Implemented (A)

| Hạng mục | Ghi chú |
|---|---|
| P0-1 meta.accounts | Client không gắn accounts; `AccessPolicy.compartment` trong `seed-orgs.mjs`; QT hệ thống vẫn gắn theo CSKCB đang chọn |
| P0-2 core auth | Bearer Medplum → membership → `cskcbCode`; CORS theo `CORS_ORIGINS` |
| Payment gate | Tag + `assertPaymentCleared` (tag hoặc ChargeItem billable) trên CLS/dược |
| Catalog DV/thuốc | `price-catalog.ts` / `exam-services.ts`; mã kho trên MedicationRequest |
| In phiếu | STT, chỉ định, toa, phiếu khám, phiếu thu (`@viethuong/print-templates`) |
| Clinical tối thiểu | Dị ứng, ICD thường gặp, lịch sử khám cơ sở, arrived/onleave/finished |
| Reserve / hoàn | `stock_reserve` + `/stock/reserve|release-reserve|return`; hoàn tiền thu ngân |

## Ops trước khi chạy thật

1. `npm run seed:orgs` (có `compartment`) rồi `seed:demo-users` nếu cần.
2. Apply SQL `services/core/sql/007_kcb_dv_reserve.sql`.
3. Chạy `viethuong-core` **không** set `CORE_AUTH_OPTIONAL=1` trên production.
4. `npm run smoke:flows` bằng tài khoản `tiepdon.*` (không admin) — xác nhận `meta.accounts` được stamp.
5. `npm run seed:pharmacy` (hoặc nhập kho) mã `PARACETAMOL-500MG-FAKE`, `AMOXICILLIN-500MG`, …

## Acceptance (DV)

- [ ] Tiếp đón DV → in STT → hàng đợi → gọi khám
- [ ] Kê CLS/toa → thu ngân mở khóa → CLS/dược làm được; chưa thu thì bị chặn
- [ ] Cấp thuốc trừ FEFO đúng mã kho trên coding
- [ ] Hoàn tiền dòng đã billed; hủy toa nhả reserve
- [ ] Nhân viên cơ sở A không đọc Encounter cơ sở B (`smoke` isolation)

## Deferred (sau A)

BHYT entitlement đúng, Bot `$set-accounts`/XML, kiosk/LCD, form chuyên khoa đầy đủ.
