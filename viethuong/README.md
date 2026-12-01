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
Lần sau chỉ cần `.\docker-up.cmd -NoBuild`.

**Kết nối WinSoft:** lần đầu, `setup.cmd` hỏi kết nối SQL (chỉ đọc) của từng cơ sở. Nó thử kết nối trước, đúng mới lưu vào `services/legacy-gateway/.env` (không commit), nên lần sau không phải nhập lại trên màn đăng nhập. Muốn sửa hoặc thêm cơ sở thì chạy `.\cau-hinh-winsoft.cmd`. Mỗi cơ sở dùng biến riêng `LEGACY_<mã CSKCB>_*`, không dùng chung.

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

## DB cho máy dev

### 1. Sync CSDL WinSoft về SQL Server dev

**Từ giao diện (khuyên dùng):** HIS › Cấu hình HT › **DB WinSoft** (`/cau-hinh/winsoft-db`, tài khoản quản trị).
Nhập server → **Kiểm tra kết nối** → hiện câu hỏi **Sync CSDL server này về máy dev?** → chọn CSDL → **Sync ngay** (xem tiến độ + log ngay trên trang).

- Mỗi server nguồn (host:port) có **1 container SQL Server riêng** `vh-winsoft-<server>`, volume riêng, cổng máy riêng (14400–14499, xem cột "Kết nối bản sao" để mở bằng SSMS, user `sa`).
- Bảng "Bản sao trên máy dev": **Dùng cho CS …** (cơ sở đó đọc bản sao thay vì server thật — áp dụng ngay, không cần khởi động lại), **về server thật**, **Sync lại**, **Xóa**.
- Để trống mật khẩu = dùng mật khẩu đã lưu bằng `cau-hinh-winsoft.cmd` (khi cùng server với cơ sở đang chọn). Mật khẩu server nguồn không được lưu ở đâu khác.
- **Khoảng thời gian:** Toàn bộ / Từ ngày–đến ngày / N ngày gần nhất. Lọc theo ngày tiếp nhận (`PatientReceive.CreateDate`): bảng có `PatientReceiveID`, `MedicalRecordCode` hoặc `PatientCode` chỉ lấy phần thuộc các lượt tiếp nhận trong khoảng; danh mục, cấu hình (bảng không có các cột đó) luôn chép đủ.
- **Cách ghi** khi chọn khoảng: *Bổ sung vào bản sao hiện có* (xóa phần trong khoảng trên bản sao rồi chép lại — giữ dữ liệu cũ) hoặc *Thay thế bản sao* (bản sao chỉ còn dữ liệu trong khoảng).
- **Đặt lịch** (nút trên từng bản sao): hằng ngày hoặc theo thứ, giờ Việt Nam; mỗi lượt lấy N ngày gần nhất (bổ sung) hoặc toàn bộ. Lịch cần mật khẩu server nguồn: dùng kết nối đã lưu của cơ sở (`cau-hinh-winsoft.cmd`) hoặc nhập để lưu mã hóa trên máy dev. Chỉ chạy khi máy dev bật và Docker chạy; lỡ giờ thì chạy bù nếu bật lại trong 6 giờ.
- Chạy bởi dịch vụ `winsoft-sync-agent` (:4120, profile `dev`, `docker-up.cmd` tự bật). Dịch vụ này điều khiển Docker của máy → **không bật trên server production**.

**Từ dòng lệnh:**

```powershell
.\sync-winsoft.cmd                 # hỏi cơ sở cần sync
.\sync-winsoft.cmd -Site 75461     # 1 cơ sở (nhiều: -Site 75461,75440)
.\sync-winsoft.cmd -Mode live      # gateway đọc lại WinSoft thật
.\sync-winsoft.cmd -Mode dev       # gateway đọc bản sao dev
```

- Chọn cơ sở xong, script hỏi server SQL nguồn (IP VPN, port, DB, user, mật khẩu). Nhập server nào thì sync DB của server đó; Enter để giữ kết nối đã lưu. Script thử kết nối trước, lỗi thì cho nhập lại; nhập server mới thì hỏi có lưu làm kết nối của cơ sở không. Bỏ qua bước hỏi: `-NoPrompt`.
- Kết nối đi qua VPN. Nên dùng **user SQL chỉ đọc** (`db_datareader` + `VIEW DEFINITION`). Script chỉ chạy SELECT, đọc kiểu READ UNCOMMITTED để không khóa WinSoft đang chạy.
- Đích là SQL Server 2022 Developer trong Docker (`winsoft-<mã>`, cổng máy 14340 / 14398 / 14361 / 14366, user `sa`). Mật khẩu `sa` tự sinh một lần, lưu ở `viethuong/.env` (`WINSOFT_DEV_SA_PASSWORD`).
- Chép `iHIS_VietHuong`, `iLAB_VietHuong`, `winsoftBase` (DB nào không có thì bỏ qua): bảng kèm khóa chính, rồi function / view / procedure. Không chép trigger. `winsoft_Img` chỉ chép khi thêm `-WithImages`.
- Mỗi lần sync là làm mới toàn bộ (DROP + CREATE). Bị ngắt giữa chừng thì chạy lại với `-SkipExisting`. Chỉ một số bảng: `-Tables "^Patient|^Tiep"`. Log nằm ở `.bootstrap/sync-winsoft-*.log`.
- Sync xong, gateway tự chuyển sang bản sao dev cho các cơ sở đã sync (các cơ sở khác vẫn đọc WinSoft thật). `docker-up.cmd` tự bật lại container SQL dev (`COMPOSE_PROFILES` trong `.env`).
- **Dữ liệu bệnh nhân thật, không ẩn danh.** Chỉ dùng trên máy dev nội bộ.

### 2. Xuất / nhập DB của hệ thống mới giữa các máy

```powershell
.\db-export.cmd                    # → .dbdumps\viethuong-db-<thời gian>.zip
.\db-import.cmd                    # nhập file mới nhất trong .dbdumps\ (GHI ĐÈ DB hiện tại)
.\db-import.cmd -File D:\x.zip
```

Gói gồm DB Medplum, DB viethuong-core, file đính kèm (Binary) và project ID. Nhập xong, script xóa cache Redis, đặt `MEDPLUM_PROJECT_ID`, đánh dấu đã seed rồi build lại web. File zip có dữ liệu bệnh nhân và tài khoản: `.dbdumps/` đã gitignore, chỉ chuyển qua kênh nội bộ.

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
