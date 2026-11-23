# Vòng đời Encounter — theo flows.md R5 / §12.1

**Status:** `proposed` (stub GĐ1)  
**Date:** 2026-11-20  
**Source:** `docs/flows.md` R5, mục 8a và 12.1

## Stub HIS

| Thao tác UI | Encounter.status | Ghi chú |
|---|---|---|
| Tiếp đón | `in-progress` (hiện tại; đủ `arrived` sau) | STT ready |
| BS gọi khám | Task `in-progress` | Giữ Encounter in-progress |
| **Cho BN đi CLS / thu ngân** | `onleave` | Đóng Task STT phòng; BN làm CLS/thu |
| **Khóa hồ sơ (R5)** | `finished` | Chỉ khi: không còn SR chờ thu / CLS mở / toa chờ thu |
| Hủy chỉ định chưa làm | SR `revoked` + ChargeItem `entered-in-error` | R4 stub |

## Deferred

- `arrived` lúc tiếp đón; Encounter con theo phòng
- Mở khóa finished + AuditEvent lý do
- Thu đủ + bảng kê BHYT trước finished (GĐ3)
