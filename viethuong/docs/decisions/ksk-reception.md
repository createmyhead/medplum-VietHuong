# Tiếp đón KSK

**Status:** `proposed` (UI lát cắt)  
**Date:** 2026-03-26  
**Refs:** Luật KB/CB 2023 Điều 83; TT 25/2026/TT-BYT Phụ lục XXIV; feature plan §5.11

## Confirmed product split

Tiếp đón có **2 phần**:

1. **Khám chữa bệnh (KCB)** — form hiện có (BHYT/DV/MP).
2. **Khám sức khỏe (KSK)** — chọn **hình thức** + **biểu mẫu**, điền thông tin theo quy định BYT.

## Hình thức (Điều 83)

`dinh-ky` | `phan-loai-hoc-lam` | `hoc-sinh-sinh-vien` | `nghe-nghiep-dac-thu` | `benh-nghe-nghiep` | `theo-yeu-cau` | `khac`

## Biểu mẫu (TT 25/2026 Phụ lục XXIV)

| Mã | Đối tượng | Gợi ý tuổi | Mã cổng BYT (QĐ 2062) |
|---|---|---|---|
| 01 | &lt; 6 tuổi | age &lt; 6 | 18 |
| 02 | 6–&lt;18 | 6 ≤ age &lt; 18 | 19 |
| 03 | ≥ 18 | age ≥ 18 | 20 |
| 04 | Tâm thần | thủ công | — |

## FHIR (tiếp đón)

- `Encounter.type` + `meta.tag`: `KSK`, hình thức, biểu mẫu.
- `Encounter.reasonCode`: lý do KSK.
- `identifier`: số HĐ / mã NV công ty khi có.
- `meta.accounts`: Organization cơ sở (site isolation).
- Patient extensions: nghề nghiệp, nơi làm việc (tạm).

## Implemented next

- Hàng đợi lọc KCB / KSK (tag trên Task).
- Màn khám: Encounter KSK → phiếu lát cắt mẫu 03 (`Questionnaire`/`QuestionnaireResponse`).

## Later

- Đủ trường phiếu mẫu 01–04; Contract/Account công ty; import Excel đoàn; cổng BYT 6.12.
