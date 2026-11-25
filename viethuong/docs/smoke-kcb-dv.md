# Smoke checklist — KCB dịch vụ

Chạy trên máy có Medplum `:8103` + Postgres core `:5433`.

```bash
# 1) Seed policy + compartment
cd viethuong
node scripts/seed-orgs.mjs

# 2) Migration reserve
psql "$DATABASE_URL" -f services/core/sql/007_kcb_dv_reserve.sql

# 3) Core (auth bắt buộc)
cd services/core && node src/server.mjs

# 4) Smoke non-admin
cd ../.. && node scripts/smoke-flows.mjs
```

Thủ công trên HIS (`:3010`):

1. Login `tiepdon.tanphu@viethuong.local` / `VietHuong123!`
2. Tiếp đón DV → nhận STT + cửa sổ in
3. Login bác sĩ → gọi khám → dị ứng + ICD + chỉ định + toa (mã kho)
4. Thu ngân → thu PT → in phiếu thu
5. CLS / Dược → thực hiện (không còn chờ thu)
6. Khóa hồ sơ R5
7. (Tuỳ chọn) Hoàn tiền dòng đã billed
