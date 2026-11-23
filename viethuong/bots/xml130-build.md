# Bot xml130-build (stub)

**Status:** chưa deploy Medplum Bot — logic nằm trong HIS `@viethuong/xml130` + `apps/his/src/lib/bhyt-claim.ts`.

## Khi nào chạy

1. **Check-in:** tiếp đón BHYT → `stubCheckIn130` (XML0 + MA_LK).
2. **Khóa hồ sơ:** `finishEncounter` → `maybeDraftClaimOnFinish` (best-effort Claim ready).
3. **Giám định viên:** `/giam-dinh` sinh lại XML1–15 → gửi stub / theo lô.

## Deploy sau (khi có cổng thử Q5)

- Subscription `Encounter?status=finished` + type BHYT → Bot gọi cùng mapper.
- Bot submit thật thay `stubSubmitClaim`.
- Không sửa XML tay — chỉ sửa nguồn FHIR rồi build lại.
