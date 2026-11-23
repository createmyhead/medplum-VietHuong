# Tenancy design — Việt Hương

**Status:** `confirmed`  
**Date:** 2026-03-26  
**Phase:** 0

## Decisions locked (Q1–Q3)

| ID | Question | Choice | Rationale |
|---|---|---|---|
| Q1 | Hosting | **A — Self-host Medplum** (Docker/k8s on VN infra; local clone for dev) | Clinic data residency; already running Medplum locally from `medplum-VietHuong` |
| Q2 | Inventory / cash | **A — Accept plan option B:** `services/core` (`viethuong-core`) with dedicated Postgres | Ledger, lots, document numbers do not map cleanly to FHIR alone |
| Q3 | Multi-site | **A — One Project**, shared Patient across 4 sites; staff see **only** their Organization via AccessPolicy | Matches plan §3.1 đề xuất and Phase 0 acceptance |
| App folder | Location | **B —** `medplum-VietHuong/viethuong/` (inside this clone) | Same workspace as self-hosted Medplum; still outside Medplum core packages |

## Model

- **One Medplum Project** named `Việt Hương`.
- **Business key for site = mã CSKCB** (`Organization.identifier` system `https://viethuong.vn/fhir/sid/ma-cskcb`, values `75440` / `75298` / `75461` / `75466`). App session, UI, and viethuong-core doc numbers key off this code — not the FHIR Organization UUID.
- **Four Organization** resources, one per mã CSKCB. UUID chỉ là tham chiếu FHIR nội bộ (`Organization/{id}`, `meta.accounts`, AccessPolicy `%organization`).
- **Location** resources under each Organization (clinic rooms, labs, pharmacy, cash desk); Location identifier cũng gắn mã (`{cskcb}-{kind}`).
- Business resources carry `meta.accounts` → Organization of the site.
- Patient is **not** site-scoped; Encounter and downstream clinical/billing resources are.

## Open (not blocking Phase 0)

- Practitioners working at multiple sites: multiple ProjectMembership vs multi-org policy — defer to Phase 1.
