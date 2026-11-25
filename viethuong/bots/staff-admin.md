# Bot `staff-admin`

WinSoft `His_PhanQuyen` / `His_GioiHanPhong_Module` / `His_MenuHIS` / `ChangePass` — quản user theo cơ sở.

| | |
|---|---|
| Identifier | `https://viethuong.vn/fhir/sid/bot\|staff-admin` |
| Source | `bots/staff-admin/staff-admin.ts` · deploy `staff-admin.deploy.js` |
| Seed | `npm run seed:staff-admin` |

## Actions

| Action | Ý nghĩa |
|---|---|
| `list` | User thuộc org + `roleCode` + `locationIds` + `moduleCodes` |
| `invite` | Tạo user + AccessPolicy + phòng + module (mặc định theo role nếu không gửi) |
| `setRole` | Đổi AccessPolicy; áp dụng mặc định module (hoặc `moduleCodes` gửi kèm) |
| `setRooms` | `PractitionerRole.location[]` |
| `setModules` | Extension `module-permissions` trên PractitionerRole |
| `setPassword` | Đặt lại mật khẩu (invite upsert) |
| `deactivate` | `membership.active` |

Caller phải là **QT hệ thống** (`admin` hoặc policy `quan-tri-he-thong`) hoặc **QT cơ sở** với `%organization` trùng org mục tiêu.

## Deploy

Bot membership cần **project admin** để `invite`. Script seed gắn `admin: true` trên membership của Bot.

Sau khi sửa code: `npm run seed:staff-admin` (esbuild đã tạo `staff-admin.deploy.js`).
