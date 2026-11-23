# `@viethuong/core` (viethuong-core)

Postgres-backed business service for inventory lots, cash ledger, and document number sequences.

## Local

```bash
# Example Postgres (separate from Medplum's DB)
docker run --name viethuong-core-pg -e POSTGRES_USER=viethuong -e POSTGRES_PASSWORD=viethuong \
  -e POSTGRES_DB=viethuong_core -p 5433:5432 -d postgres:16

npm run db:migrate -w @viethuong/core
npm run dev -w @viethuong/core
```

Health: `GET http://localhost:4100/health`
