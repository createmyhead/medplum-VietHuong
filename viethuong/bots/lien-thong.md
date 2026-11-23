# Bot liên thông quốc gia (GĐ5)

**Status:** logic trong `@viethuong/lien-thong` + HIS + `sync_queue`; Medplum Bot deploy khi có API/Q5.

## Kênh

| Channel | Trigger HIS | FHIR / core |
|---|---|---|
| `don-thuoc-qg` | Khám · khóa hồ sơ · `/lien-thong` | MedicationRequest.identifier |
| `duoc-qg` | Nhập kho · cấp toa · bán lẻ · đồng bộ tồn | `duoc_qg_map` + sync_queue |
| `skbmte` | Tab SKBMTE/SKSS | sync_queue |
| `nghi-bhxh` | Tab nghỉ + ký stub | Composition · DocumentReference |
| `chuyen-tuyen` | Tab chuyển tuyến | ServiceRequest referral · Composition |

## Retry

1. Bản ghi `error` / `pending` trên `/lien-thong` → Retry / Retry lỗi.
2. Payload lưu `{ input, snapshot }` để `reprocessSyncPayload` chạy lại stub (hoặc live khi cấu hình).

## Live mode (sau Q5)

Env / Project Secrets:

- `VIETHUONG_LIEN_THONG_MODE=live`
- `VIETHUONG_DON_THUOC_URL` · `VIETHUONG_DUOC_QG_URL` · `VIETHUONG_SKBMTE_URL` · `VIETHUONG_NGHI_BHXH_URL`

`gatewayConfigFromEnv` đã chuẩn bị — chưa gọi HTTP thật.
