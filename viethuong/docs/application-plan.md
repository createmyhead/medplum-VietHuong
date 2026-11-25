# Application plan — HIS Việt Hương

**Status:** Phase 0–**7a done**; **KCB DV (mục tiêu A)** hardened 2026-11-23 — see `docs/decisions/kcb-dv-golive.md`  
**Nguyên tắc (2026-11-23): giống WinSoft 100% trước, bổ sung sau** → [parity/README.md](./parity/README.md)  
**Dữ liệu WinSoft (2026-11-23):** dùng lại qua cầu nối theo cơ sở, xây dần server mới → [decisions/legacy-data-bridge.md](./decisions/legacy-data-bridge.md)  
**Source of truth (full):** [ke-hoach-chuc-nang-winsoft.md](./ke-hoach-chuc-nang-winsoft.md)  
**Flows:** [flows.md](./flows.md)  
**Decisions:** [tenancy](./decisions/tenancy-design.md), [access](./decisions/access-control.md), [reception-stt](./decisions/reception-stt.md), [payment-gate](./decisions/payment-gate.md), [encounter-lifecycle](./decisions/encounter-lifecycle.md), [cls-phase2](./decisions/cls-phase2.md), [phase3](./decisions/phase3-vienphi-duoc.md), [phase4](./decisions/phase4-bhyt-xml130.md), [phase5](./decisions/phase5-lien-thong-qg.md), [phase6](./decisions/phase6-mo-rong.md), [phase7](./decisions/phase7-bao-cao-migrate.md)

## Product

Clinic network HIS for four CSKCB sites (75440 Tân Phú, 75298 Định Quán, 75461 Phú Túc, 75466 Vĩnh Cửu), replacing WinSoft/e.Medical workflows on Medplum FHIR + `viethuong-core`.

## Locked architecture (Phase 0)

1. **Self-host Medplum** (Q1=A); app lives at `medplum-VietHuong/viethuong/` (same clone, outside Medplum core packages).
2. **`viethuong-core`** Postgres service for inventory/cash/document numbers (Q2=A / plan option B).
3. **One Project**, shared Patient; site isolation via AccessPolicy (Q3=A).
4. **No Medplum core forks** for features — customize in this monorepo; `@viethuong/i18n` owns Vietnamese UI.

## Repo layout (Phụ lục C)

See root `README.md`. Apps: `his`, `kiosk-stt`, `lcd-display`, `patient-portal`. Packages: `i18n`, `bhyt-calc`, `xml130`, `terminology`, `print-templates`, `fhir-profiles`. Service: `services/core`.

## Phase 0 deliverables

| Item | Location |
|---|---|
| Docs + decisions | `docs/` |
| HIS scaffold (from medplum-provider patterns) | `apps/his` |
| Vietnamese i18n package | `packages/i18n` |
| Org/Location/AccessPolicy seed | `scripts/seed-orgs.mjs` |
| Core Postgres skeleton | `services/core` |
| Terminology import scaffold | `packages/terminology` |

## Later phases (summary)

- **1:** Reception, Encounter, STT, clinical chart  
- **2:** Orders, LIS/PACS hooks, pharmacy dispense  
- **3:** Billing, cash, pharmacy (**done**)  
- **4:** BHYT / XML 130 (**done** stub)  
- **5:** Liên thông QG (**done** stub — API thật Q5)  
- **6:** Mở rộng lâm sàng + lịch + CSKH + portal (**done** stub)  
- **7:** Báo cáo + migrate iHIS (**done** GĐ7a stub — live DB / 178 mẫu deferred)  


## Medplum clone used for local API

Dev default: `http://localhost:8103` (API) / app HIS on Vite. Point `MEDPLUM_BASE_URL` at the self-hosted instance.
