# `@viethuong/connect` — module Connect (WinSoft-compatible)

Tương đương cấu hình máy WinSoft / e.Medical:

| WinSoft | Module này |
|---|---|
| `MachineCatalog.xml` | `defaultMachineCatalog()` / FHIR `Device` + `Endpoint` |
| `MachineParameter.xml` | `ParameterMapRow[]` trên profile |
| `Lab_MapMachine` | UI HIS `/cls/connect` |
| `configiLAB.xml` | `listenAddress` + protocol |
| Nhận ORU / host query | `parseOruR01` · `buildOrmForHostQuery` · simulator |

## Luồng thật (ops)

1. Cài **Medplum Agent** tại phòng XN/CĐHA.
2. `Endpoint` `mllp://…` hoặc `dicom://…` + `Agent.channel` → Bot.
3. Bot gọi `parseOruR01` rồi ghi `Observation` preliminary (HIS duyệt final).

## Simulator (dev, không cần máy)

```bash
npm run sim:lis
```

Gửi ORU ảo theo barcode Specimen → preliminary trên workbench XN.
