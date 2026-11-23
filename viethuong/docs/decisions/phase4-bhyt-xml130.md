# Giai đoạn 4 — BHYT + XML 130

**Status:** `accepted` (GĐ4 shipped — cổng BHXH thật / schema chính thức vẫn TODO-VERIFY)  
**Date:** 2026-11-22  
**Scope kế hoạch:** tính BHYT · check-in · XML đủ bảng · validator · gửi giám định · báo cáo 19/20/21/79a/80a/BV01

## Đã ship

| Phân hệ | Chức năng |
|---|---|
| `@viethuong/bhyt-calc` | Đồng chi trả stub + **unit tests** |
| `@viethuong/xml130` | XML0 check-in · XML1–5 luôn · XML6–15 khi có dữ liệu · XML12 opt · validator · `summarizeBhytReport` + **tests** |
| Tiếp đón | Check-in: MA_LK + tag + DocumentReference XML0 (Binary) |
| Khóa hồ sơ | `finishEncounter` BHYT → draft Claim best-effort |
| Giám định `/giam-dinh` | Bảng kê · sinh XML · Claim status draft/validation-error/ready/submitted/rejected · gửi từng HS / **lô** |
| Báo cáo `/giam-dinh/bao-cao` | Tổng hợp stub 19/20/21/79a/80a/BV01 từ Claim |
| AccessPolicy | `giam-dinh-bhyt` + tiep-don: Binary/DocumentReference; ClinicalImpression |

## Còn ngoài phạm vi app (chờ Q5 / GĐ5+)

- API cổng giám định BHXH / môi trường thử thật
- Schema trường-by-trường khớp phụ lục QĐ 130/4750 (mọi XML gắn TODO-VERIFY)
- Bot Medplum deploy (xem `bots/xml130-build.md`)
- Đơn thuốc QG / Dược QG → **GĐ5** (đã ship stub — `phase5-lien-thong-qg.md`)
- HĐĐT / VietQR (defer từ GĐ3)

## UI

- `/giam-dinh` · `/giam-dinh/bao-cao`
- Role `giam-dinh-bhyt` (`giamdinh@viethuong.local`)

## Quy tắc

- Không sửa tay file XML — sửa nguồn rồi sinh lại
- File XML lưu qua `createAttachment` → Binary (không nhét base64 vào Attachment.data)
