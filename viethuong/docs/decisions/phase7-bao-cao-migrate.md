# Giai đoạn 7 — Báo cáo + chuyển đổi iHIS

**Status:** `accepted` (GĐ7a shipped — đối soát go-live từng CSKCB khi có DB iHIS thật)  
**Date:** 2026-11-22  
**Scope:** báo cáo ưu tiên · in phiếu HTML · migrate scaffold + dry-run · checklist chạy song song

## Đã ship

| Phân hệ | Chức năng |
|---|---|
| HIS `/bao-cao` | Sổ khám · doanh thu ngày · NXT/hạn dùng · sổ nghỉ BHXH · link BHYT · CSV |
| `@viethuong/print-templates` | Phiếu khám / toa HTML in (`@media print`) |
| `viethuong-core` | `/reports/revenue` · `/reports/expiry` (sql 006) |
| `migration/ihis-to-fhir` | Map bảng · fixture · `migrate-dry-run.mjs` (idempotent identifier) |
| Đối soát | Checklist số BN / lượt / tiền / tồn lô |

## Deferred (cần dữ liệu / hạ tầng thật)

- Kết nối SQL Server iHIS + job đồng bộ đêm
- 178 mẫu báo cáo e.Medical đầy đủ / Metabase
- Go-live từng cơ sở + biên bản nghiệm thu ký số
- Read-replica Medplum views JSONB production

## Quy tắc

- Báo cáo giờ cao điểm: ưu tiên FHIR search + core API, không query DB Medplum chính nặng
- Migrate: conditional create theo `identifier` system `https://viethuong.vn/fhir/sid/ihis-*`
