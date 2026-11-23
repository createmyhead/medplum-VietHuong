# Module Connect CLS — WinSoft-compatible (GĐ2)

Tương đương WinSoft: `MachineCatalog.xml`, `MachineParameter.xml`, `Lab_MapMachine`, `configiLAB.xml`, CapTure.

## Đã ship trong repo

| Thành phần | Đường dẫn |
|---|---|
| Package parse/map/catalog | `@viethuong/connect` |
| UI cấu hình + simulator ORU | HIS `/cls/connect` |
| Seed Device + Endpoint | `npm run seed:connect` |
| CLI giả lập máy | `npm run sim:lis -- <barcode>` |
| Capture USB CĐHA | Workbench CĐHA → **Capture USB (WinSoft)** |
| Áp ORU → Observation preliminary | `lib/connect-inbound.ts` |

## WinSoft → Medplum

```
Máy XN (HL7/ASTM) ──► Medplum Agent (MLLP) ──► Bot ORU ──► Observation preliminary
                                                              └──► KTV duyệt final (HIS)
Máy ASTM/serial ──► middleware ASTM→HL7 ──► Agent (như trên)
Card capture SA/NS ──► getUserMedia (web) ──► createMedia
Máy XQ DICOM ──► Agent dicom:// ──► STOW / DicomStudy ──► OHIF (ops)
```

## Ops (máy thật)

1. `npm run seed:connect` — tạo Device + Endpoint theo CSKCB.
2. Cài Medplum Agent tại phòng; gắn `Agent.channel.endpoint` → Endpoint MLLP/DICOM; `targetReference` → Bot.
3. Bot gọi `parseOruR01` + cùng logic `applyOruToOrder` (hoặc `$execute` Bot deploy từ `@viethuong/connect`).
4. Host query: Agent nhận query barcode → `buildOrmForHostQuery`.

## Dev không cần máy

1. Workbench XN → Lấy mẫu → copy barcode.
2. `/cls/connect` → Sinh ORU mẫu → Giả lập máy gửi kết quả.
3. Hoặc: `npm run sim:lis -- <barcode>`.
4. Quay lại workbench → Duyệt final (R6).
