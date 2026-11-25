# Việt Hương HIS

Application workspace for the Việt Hương clinic network (Medplum FHIR + `viethuong-core`).

Lives at `medplum-VietHuong/viethuong/` so it stays in the same clone as the self-hosted Medplum server, but **outside** Medplum core packages (`packages/*`). Custom HIS code belongs here.

## Quick start

```bash
# From this folder (viethuong/)
npm install

# One command: Docker + Medplum API + core + HIS (opens 3 PowerShell windows)
# Neu PowerShell bao ExecutionPolicy: dung .\\dev-all.cmd  (hoac npm.cmd run dev:all)
.\\dev-all.cmd
# Stop all: .\\dev-down.cmd

# Seed 4 Organizations + Locations + AccessPolicies (Medplum API must be up on :8103)
npm run seed:orgs

# Or start pieces separately:
#   npm run dev:his   → http://localhost:3010
#   npm run dev:core  → http://localhost:4100
```

## Workspaces

| Path | Package |
|---|---|
| `apps/his` | `@viethuong/his` |
| `services/core` | `@viethuong/core` |
| `packages/i18n` | `@viethuong/i18n` |
| `packages/terminology` | `@viethuong/terminology` |
| `packages/bhyt-calc` | `@viethuong/bhyt-calc` |
| `packages/xml130` | `@viethuong/xml130` |
| `packages/print-templates` | `@viethuong/print-templates` |
| `migration/ihis-to-fhir` | dry-run + map iHIS → FHIR |

## Docs

- [Application plan](docs/application-plan.md)
- [Tenancy](docs/decisions/tenancy-design.md)
- [Access control](docs/decisions/access-control.md)
- [Full feature plan](docs/ke-hoach-chuc-nang-winsoft.md)

## Phase 0 sites

| Code | Name |
|---|---|
| 75440 | PKĐK Việt Hương CN Tân Phú |
| 75298 | PKĐK Việt Hương – Định Quán |
| 75461 | PKĐK Việt Hương Phú Túc |
| 75466 | PKĐK Việt Hương Vĩnh Cửu |
