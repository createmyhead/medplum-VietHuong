# CLS Giai đoạn 2 — LIS / CĐHA + Connect

**Status:** `accepted` (GĐ2 **done** — stub lâm sàng + module Connect WinSoft)  
**Date:** 2026-11-22  
**Source:** `docs/flows.md` §5–6, R6; kế hoạch §5.4–5.5

## GĐ2a — lâm sàng

| | Xét nghiệm (LIS) | CĐHA (RIS) |
|---|---|---|
| Worklist | `/cls` lọc `xn` | `/cls` lọc `cdha` |
| Lấy mẫu | `Specimen` + barcode | — |
| Kết quả | Observation + DR **preliminary → final** (R6) | DR + Media |
| Máy | `Device` | `Device` |

## GĐ2b — Connect (WinSoft-compatible)

| WinSoft | Việt Hương |
|---|---|
| MachineCatalog / Lab_MapMachine | `/cls/connect` + `Device`/`Endpoint` |
| MachineParameter | `parameterMap` trên Device |
| Nhận ORU / host query | `@viethuong/connect` + simulator |
| CapTure | getUserMedia trên workbench CĐHA |
| Agent HL7/DICOM tại trạm | Docs ops — cài Agent khi có máy thật |

## Deferred ops (không chặn đóng GĐ2 / sang GĐ3)

- Cài Medplum Agent + Bot deploy trên từng cơ sở
- ASTM middleware vật lý
- OHIF viewer full
- Trừ hóa chất / film
- Mẫu in A4/A5
