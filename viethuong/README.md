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

## Máy mới / bản clone mới: 1 lệnh

Cần cài: **Git** + **Docker Desktop** (không cần Node).

```bat
git clone https://github.com/createmyhead/medplum-VietHuong.git
cd medplum-VietHuong\viethuong
.\setup.cmd      REM PowerShell (VS Code Terminal) phải có .\ ; trong cmd gõ setup.cmd
```

`setup.cmd` tự làm theo thứ tự:
1. Kiểm tra Docker và tự mở Docker Desktop nếu chưa chạy.
2. Tạo `.env` (và `services/legacy-gateway/.env` lấy từ file mẫu).
3. Bật các DB.
4. Bật Medplum API (tự migrate DB) và core (tự migrate DB core).
5. Lấy project ID, rồi seed cơ sở, AccessPolicy và tài khoản demo (chỉ chạy lần đầu).
6. Build và bật HIS, Kiosk, LCD.

Tùy chọn: `setup.cmd -Demo` (thêm dữ liệu demo) · `setup.cmd -Reseed` (seed lại) · `setup.cmd -NoBuild`.
Lần sau chỉ cần `docker-up.cmd -NoBuild`. Muốn đọc dữ liệu WinSoft thì điền `LEGACY_DQ_*` vào `services/legacy-gateway/.env` rồi chạy lại.

## Chạy bằng Docker (một lệnh)

Yêu cầu: **Docker Desktop** đang chạy (Compose ≥ 2.24).

```bat
cd viethuong
.\docker-up.cmd          REM build + bật toàn bộ (lần đầu 5–10 phút)
docker-up.cmd -NoBuild   REM bật nhanh khi code không đổi
docker-up.cmd -Seed      REM bật + seed cơ sở/AccessPolicy/tài khoản demo (DB mới)
docker-down.cmd          REM tắt (GIỮ dữ liệu)
```

Hoặc: `npm run docker:up` · `docker:up:fast` · `docker:down` · `docker:logs` · `docker:ps` · `docker:seed`.

| Dịch vụ | URL |
|---|---|
| HIS | http://localhost:3010 |
| Kiosk STT / LCD gọi số | http://localhost:3011 · http://localhost:3012 |
| Medplum API | http://localhost:8103 |
| viethuong-core / legacy-gateway | http://localhost:4100/health · http://localhost:4110/health |

**Ghi chú:**
- `docker-up` tự dừng stack kiểu cũ (Node chạy tay, `infra/docker-compose.core.yml`) để không trùng cổng. **Không xóa dữ liệu.**
- Dữ liệu được giữ:
  - Postgres Medplum: volume `medplum-viethuong_medplum-postgres-data` (cùng volume với `docker compose up` ở thư mục gốc).
  - Postgres core: volume `infra_viethuong_core_pg` (đổi bằng biến `CORE_PG_VOLUME` nếu tên volume cũ khác; xem `docker volume ls`).
  - File đính kèm: `../packages/server/binary`.
- `viethuong/.env` (tự tạo lần đầu, không commit) chứa `MEDPLUM_PROJECT_ID` lấy từ `apps/his/.env`. Đổi project hoặc URL thì sửa file này rồi chạy lại `docker-up.cmd` (cần build lại web).
- legacy-gateway đọc thông tin kết nối WinSoft từ `services/legacy-gateway/.env` (không đưa vào image). Container phải truy cập được IP VPN của server WinSoft; nếu không kết nối được thì chạy riêng legacy-gateway bằng `npm run dev:legacy` trên máy.
- Medplum server dùng image `medplum/medplum-server:5.2.17` (cùng phiên bản mã nguồn). Đổi bằng biến `MEDPLUM_SERVER_IMAGE` trong `.env`.
- Cách chạy cũ (mở từng cửa sổ Node, có hot-reload khi sửa code) vẫn dùng được: `npm run dev:all`.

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
