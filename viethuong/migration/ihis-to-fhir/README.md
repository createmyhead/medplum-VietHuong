# iHIS → FHIR migration (GĐ7a)

Chuyển lịch sử WinSoft/iHIS (SQL Server) sang Medplum FHIR bằng **batch Bundle + conditional create** theo `identifier`.

## Quy tắc idempotent

| Nguồn iHIS | System identifier |
|---|---|
| `PatientReceive` / mã BN | `https://viethuong.vn/fhir/sid/ihis-patient` |
| Mã tiếp nhận | `https://viethuong.vn/fhir/sid/ihis-receive` |
| `ReportBHYT.MA_LK` | `https://viethuong.vn/fhir/sid/ihis-ma-lk` |
| `Employee` | `https://viethuong.vn/fhir/sid/ihis-employee` |
| Lô tồn đầu kỳ | `https://viethuong.vn/fhir/sid/ihis-lot` (+ core `inventory_lot`) |

Chạy lại cùng fixture → không sinh trùng (PUT `?identifier=system|value`).

## Thứ tự (ke-hoach §8)

1. Danh mục → 2. Tổ chức/nhân sự → 3. BN + thẻ BHYT → 4. Encounter/Condition  
5. CLS → 6. Toa → 7. Viện phí tổng hợp → 8. Tồn kho đầu kỳ

## Dry-run (không cần SQL Server)

```bash
# Từ viethuong/
node migration/ihis-to-fhir/migrate-dry-run.mjs
# In Bundle transaction JSON + đếm entry; không POST Medplum trừ khi --post
```

Fixture mẫu: `fixtures/sample-patients.json`.

## Live (deferred — cần Q credentials / VPN)

- `mssql` → đọc `iHIS_VietHuong` (+ iLAB / winsoftBase / winsoft_Img)
- Job đêm sync một chiều đến ngày cut-over
- Đối soát: số BN, lượt/tháng, tổng tiền, tồn lô — xem `CHECKLIST-doi-soat.md`

Map bảng chi tiết: [Phụ lục D](../../docs/ke-hoach-chuc-nang-winsoft.md#d2-tài-sản-quan-trọng-nhất-p_130_xml1--p_130_xml15).
