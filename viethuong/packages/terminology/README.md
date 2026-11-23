# `@viethuong/terminology`

Import danh mục (Excel/CSV) → FHIR `CodeSystem`.

Phase 0 ships the import framework and a tiny sample (`data/sample-doituong.csv`). Real BYT/BHXH workbooks are supplied separately; reconcile row counts with e.Medical when available.

```bash
npm run import -w @viethuong/terminology -- \
  --file packages/terminology/data/sample-doituong.csv \
  --system https://viethuong.vn/fhir/CodeSystem/doi-tuong \
  --name "Đối tượng" \
  --dry-run
```
