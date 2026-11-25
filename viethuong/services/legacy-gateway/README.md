# Legacy gateway (L0)

Kết nối **chỉ đọc** tới SQL Server WinSoft (Định Quán / từng CSKCB).

## Chức năng

- Test / preview danh mục (`ping`, `sys-tables`, `RateBHYT`) — cần Bearer Medplum.
- **`POST /legacy/auth/winsoft-login`** — xác thực `Employee.Username` + `[Password]` trên SQL, rồi invite/upsert user Medplum và trả `code` cho HIS đăng nhập (cho phép MK WinSoft ngắn).

## Bảo mật

- Không ghi WinSoft; không SQL tùy ý; không đọc bảng BN.
- User SQL chỉ đọc. MK SQL + `LEGACY_BRIDGE_SECRET` chỉ trong `.env` — **không commit**.
- Endpoint login có rate-limit theo IP.

```bash
# từ viethuong/
cp services/legacy-gateway/.env.example services/legacy-gateway/.env
# điền LEGACY_DQ_* + MEDPLUM_*
npm install
npm run dev:legacy
# → http://localhost:4110/health
```

HIS: đăng nhập chọn **WinSoft DB**; cấu hình SQL: `/cau-hinh/winsoft-db`.
