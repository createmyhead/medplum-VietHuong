# Access control — Việt Hương

**Status:** `confirmed`  
**Date:** 2026-03-26  
**Phase:** 0  
**Depends on:** [tenancy-design.md](./tenancy-design.md) (Q3 = A)

## Principle

**Phân chia cơ sở phải rõ ràng.** Enforce site isolation with **AccessPolicy + ProjectMembership** (`%organization`). Never rely on UI-only filtering.

Staff of site A must not see site B’s Organization list, Locations, Encounters, charges, pharmacy, or cash docs in normal flows. Only `quan-tri-he-thong` (or an explicitly multi-site membership) may cross sites. Patient remains shared; everything about a visit is site-tagged via `meta.accounts`.

## Roles (Phase 0 skeleton)

| Role code | Label | Scope |
|---|---|---|
| `tiep-don` | Tiếp đón | Patient, Coverage, Encounter create, Appointment, Task |
| `bac-si` | Bác sĩ khám | Encounter, Condition, Observation, ServiceRequest, MedicationRequest, AllergyIntolerance |
| `ktv-xn` | KTV xét nghiệm | ServiceRequest read, Specimen, Observation, DiagnosticReport |
| `ktv-cdha` | KTV CĐHA | ServiceRequest, ImagingStudy, DiagnosticReport, Media |
| `duoc` | Dược | Medication*, MedicationDispense; core inventory APIs |
| `thu-ngan` | Thu ngân | ChargeItem, Invoice; core cash APIs |
| `giam-dinh-bhyt` | Giám định BHYT | Encounter/Coverage/ChargeItem; Claim · ClaimResponse · DocumentReference (XML130) |
| `quan-tri-coso` | Quản trị cơ sở | All resources within `%organization` |
| `quan-tri-he-thong` | Quản trị hệ thống | Full Project (no org criterion); **UI chọn CSKCB** rồi xem/sửa mọi dữ liệu cơ sở đó |

## Quản trị hệ thống — chọn cơ sở

1. Seed: `ProjectMembership.admin=true` + AccessPolicy `VH quan-tri-he-thong` (không gắn `%organization`). Demo: `quantri.hethong@viethuong.local`.
2. Đăng nhập HIS → trang chủ liệt kê **4 CSKCB**; bắt buộc chọn một cơ sở (hoặc Select trên header).
3. Sau khi chọn: mọi màn nghiệp vụ lọc/ghi theo `Organization` + `cskcb_code` của cơ sở đó (cùng luồng như QT cơ sở), nhưng server vẫn cho phép cross-site nếu đổi CSKCB.
4. Chưa chọn cơ sở → redirect về `/` (không vào tiếp đón/kho/…).
5. Nhân viên thường: chỉ thấy cơ sở gắn trên membership — **không** hiện danh sách 4 phòng khám.

## Policy shape

Each site-scoped membership binds:

```text
AccessPolicy.resource[].criteria includes
  meta.account = Organization/{%organization}
```

Patients remain readable project-wide (shared chart). Writes that create Encounter/ChargeItem require the member’s Organization in `meta.accounts`.

Seed script: `scripts/seed-orgs.mjs` creates one AccessPolicy template per role using criteria `_compartment=%organization`, plus sample Location under each Organization. Bind via `ProjectMembership.access.parameter` with `name: "organization"`.

## Phase 0 acceptance

- Sign-in is associated with a site Organization (membership parameter).
- Staff of site A cannot search clinical resources tagged only to site B.
