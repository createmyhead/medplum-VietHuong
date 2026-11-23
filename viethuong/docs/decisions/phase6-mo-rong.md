# Giai đoạn 6 — Mở rộng

**Status:** `accepted` (**GĐ6 đóng**)  
**Date:** 2026-11-22  
**Scope:** PTTT · VLTL/YHCT · KSK công ty · tiêm · ADR · lịch hẹn · CSKH · portal BN · ABC/VEN · import đoàn

## Đã ship

| Phân hệ | Chức năng | UI |
|---|---|---|
| PTTT | `Procedure` + ekip | `/mo-rong` |
| VLTL / YHCT | `CarePlan` + buổi `Procedure` | `/mo-rong` |
| KSK công ty | `Organization` + `Contract` · **import CSV đoàn** | `/mo-rong` |
| Tiêm chủng | `Immunization` | `/mo-rong` |
| ADR | `AdverseEvent` | `/mo-rong` |
| ABC / VEN | Phân lớp stub từ MedicationRequest | `/mo-rong` |
| Lịch hẹn | `Appointment` + `Slot` **chỉ khi book** · check-in / hủy | `/lich-hen` |
| CSKH | SMS stub `Communication` · hoa hồng `Basic` | `/cskh` |
| Portal BN | Tra CCCD → hẹn / toa / CLS (demo phiên staff) | `/portal` |

## Deferred → sau GĐ7a

- Patient login thật (`%patient`) / app riêng foomedical
- Nhà mạng / Zalo ZNS thật
- Liên thông tiêm chủng quốc gia (Q12)
- Questionnaire KSK đủ trường TT 25/2026
- (Migrate live + 178 báo cáo: xem [phase7](./phase7-bao-cao-migrate.md))

## Quy tắc

- `meta.accounts` theo CSKCB
- **Không** tạo Slot cho giờ trống
- SMS/portal stub — không lộ PHI qua tra cứu công khai không auth
