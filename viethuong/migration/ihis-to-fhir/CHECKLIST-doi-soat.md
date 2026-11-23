# Checklist đối soát chạy song song / go-live

Cơ sở CSKCB: ________  Ngày cut-over: ________

| Chỉ tiêu | iHIS | Medplum / core | Khớp? |
|---|---|---|---|
| Số bệnh nhân (active) | | | ☐ |
| Lượt khám tháng N-1 | | | ☐ |
| Lượt khám tháng hiện tại (YTD) | | | ☐ |
| Tổng thu tiền mặt ngày mẫu | | | ☐ |
| Tổng Claim BHYT kỳ QT | | | ☐ |
| Tồn kho theo lô (random 20 SKU) | | | ☐ |
| Số giấy nghỉ BHXH tháng | | | ☐ |

## Trước tắt e.Medical

- [ ] Job sync đêm tắt / freeze iHIS ghi mới
- [ ] Dry-run migrate idempotent không tăng số resource
- [ ] Biên bản nghiệm thu ký (điện tử / giấy)
- [ ] Backup Postgres Medplum + core trước cut-over
