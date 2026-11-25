# Access control — Việt Hương

**Status:** `confirmed`  
**Date:** 2026-11-23  
**Phase:** 0 + His_PhanQuyen (đầy đủ WinSoft)  
**Depends on:** [tenancy-design.md](./tenancy-design.md) (Q3 = A)  
**WinSoft:** `His_PhanQuyen`, `His_GioiHanPhong_Module`, `His_MenuHIS`, `His_ViTriNhanVien`, `ChangePass`

## Principle

**Phân chia cơ sở phải rõ ràng.** Enforce site isolation with **AccessPolicy + ProjectMembership** (`%organization`). Never rely on UI-only filtering.

Staff of site A must not see site B’s Organization list, Locations, Encounters, charges, pharmacy, or cash docs in normal flows. Only `quan-tri-he-thong` (or an explicitly multi-site membership) may cross sites. Patient remains shared; everything about a visit is site-tagged via `meta.accounts` (server stamp via `AccessPolicy.compartment`).

## Roles (AccessPolicy — His_PhanQuyen lớp FHIR)

| Role code | Label | Scope |
|---|---|---|
| `tiep-don` | Tiếp đón | Patient, Coverage, Encounter create, Appointment, Task |
| `bac-si` | Bác sĩ khám | Encounter, Condition, Observation, ServiceRequest, MedicationRequest, AllergyIntolerance |
| `ktv-xn` | KTV xét nghiệm | ServiceRequest read, Specimen, Observation, DiagnosticReport |
| `ktv-cdha` | KTV CĐHA | ServiceRequest, ImagingStudy, DiagnosticReport, Media |
| `duoc` | Dược | Medication*, MedicationDispense; core inventory APIs |
| `thu-ngan` | Thu ngân | ChargeItem, Invoice; core cash APIs |
| `giam-dinh-bhyt` | Giám định BHYT | Encounter/Coverage/ChargeItem; Claim · ClaimResponse · DocumentReference (XML130) |
| `quan-tri-coso` | Quản trị cơ sở | All resources within `%organization`; màn `/phan-quyen` |
| `quan-tri-he-thong` | Quản trị hệ thống | Full Project; chọn CSKCB rồi phân quyền user cơ sở đó |

## Ba lớp giống WinSoft

| WinSoft | HIS Việt Hương |
|---|---|
| `His_PhanQuyen` | Gán **vai trò** = AccessPolicy `VH <code>` trên `ProjectMembership` |
| `His_GioiHanPhong_Module` | **Phòng** = `PractitionerRole.location[]` + **module** = extension `module-permissions` trên cùng PractitionerRole |
| `His_MenuHIS` | Menu/route theo `moduleCodes` (fallback mặc định theo vai trò nếu chưa gán tay) |
| `His_ViTriNhanVien` | PractitionerRole (org + phòng + code staff) |
| `ChangePass` | `/doi-mat-khau` (self) + QT đặt lại MK trên `/phan-quyen` |

URI extension module: `https://viethuong.vn/fhir/StructureDefinition/module-permissions` (`valueCode` = mã module, xem [`modules.ts`](../../apps/his/src/lib/modules.ts)).

## Quản trị hệ thống — chọn cơ sở

1. Seed: `ProjectMembership.admin=true` + AccessPolicy `VH quan-tri-he-thong`.
2. Đăng nhập HIS → bắt buộc chọn một CSKCB.
3. Sau khi chọn: nghiệp vụ + **Phân quyền** theo Organization đó.
4. Chưa chọn cơ sở → không vào `/tiep-don`, `/phan-quyen`, …

## Phân quyền (His_PhanQuyen UI)

| Ai | Được làm | Không được |
|---|---|---|
| **QT cơ sở** | Invite / đổi vai trò staff / gắn phòng / tick module / bật-tắt / đặt lại MK user org mình | User cơ sở khác; gán `quan-tri-he-thong`; gán `quan-tri-coso` |
| **QT hệ thống** | Sau khi chọn CSKCB: mọi thao tác trên user cơ sở đó, gồm gán `quan-tri-coso` | Sửa membership `admin:true` qua màn HIS |

- UI: `/phan-quyen` — danh sách user + panel: vai trò, checkbox phòng, checkbox module theo nhóm.
- Bot [`staff-admin`](../../bots/staff-admin.md): `list` · `invite` · `setRole` · `setRooms` · `setModules` · `setPassword` · `deactivate`.
- Đổi vai trò áp dụng **mặc định module** theo role (có nút «Áp dụng mặc định»); QT có thể tick/bỏ từng module.

## Policy shape

```text
AccessPolicy.resource[].criteria includes _compartment=%organization
AccessPolicy.compartment = Organization/%organization
```

Seed: `scripts/seed-orgs.mjs`. Bot: `npm run seed:staff-admin`.

## Acceptance

- [ ] QT Tân Phú chỉ thấy/sửa user CSKCB 75440; invite gắn đúng `%organization`.
- [ ] QT Tân Phú không gán `quan-tri-he-thong` / `quan-tri-coso` và không đụng user Định Quán.
- [ ] QT hệ thống: chưa chọn CSKCB → không vào `/phan-quyen`; chọn 75440 → quản user 75440; gán được `quan-tri-coso`.
- [ ] Tick bỏ module «Thu ngân» → user không thấy menu `/thu-ngan` (sau đăng nhập lại).
- [ ] Gán phòng → `PractitionerRole.location` đúng; tiếp đón lọc BS theo cơ sở.
- [ ] Đổi mật khẩu self tại `/doi-mat-khau`; QT đặt lại MK trên panel user.
