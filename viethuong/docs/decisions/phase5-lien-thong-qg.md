# Giai đoạn 5 — Liên thông quốc gia

**Status:** `accepted` (**GĐ5 đóng** — API/ký số thật vẫn chờ Q5)  
**Date:** 2026-11-22  
**Scope kế hoạch:** Đơn thuốc QG · Dược QG · SKBMTE/SKSS · nghỉ hưởng BHXH + ký số · chuyển tuyến

## Đã ship

| Phân hệ | Chức năng |
|---|---|
| `@viethuong/lien-thong` | Đơn thuốc · Dược QG · SKBMTE · nghỉ BHXH · **chuyển tuyến** · map runtime · `reprocessSyncPayload` · gateway config stub · **tests** |
| `viethuong-core` | `sync_queue` · `/sync/*` · **`duoc_qg_map`** (sql 004+005) · stats |
| HIS `/lien-thong` | Hàng đợi + **retry** · map thuốc · sổ nghỉ · chuyển tuyến · 4 kênh gửi |
| Khám / khóa HS | Gửi stub Đơn thuốc QG |
| Kho / cấp / bán lẻ | Auto Dược QG |
| FHIR | MedicationRequest id DTQG · Composition nghỉ/chuyển · ServiceRequest referral · Binary · AuditEvent |

## Ngoài phạm vi (không chặn đóng GĐ5)

- Endpoint + tài khoản thử thật (Q5)
- USB token / remote signing thật
- Deploy Medplum Bot production (`bots/lien-thong.md`)
- VNeID / HĐĐT / SMS (GĐ khác)

## Nghiệm thu stub

- [x] Đơn thuốc nhận mã stub `DTQG-*`
- [x] Phiếu nhập/xuất/bán lẻ lên Dược QG stub + map mã
- [x] SKBMTE/SKSS xếp hàng
- [x] Nghỉ BHXH ký stub + Composition
- [x] Retry hàng đợi lỗi

## Quy tắc

- Không hard-code secret; live dùng Project Secrets
- Mỗi lần gửi → `sync_queue` với `{ input, snapshot }` để retry
- Không đoán schema API — TODO-VERIFY trước go-live
