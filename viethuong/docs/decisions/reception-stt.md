# Tiếp đón & STT — bám WinSoft §5.1

**Status:** `accepted` (lát cắt KCB WinSoft)  
**Date:** 2026-11-22  
**Guide refs:** feature plan §5.1–5.2; access-control.md; site-isolation

## Confirmed (Phase 0)

- One Project; site isolation via `%organization` / `meta.accounts`.
- STT counter: **số tăng trong ngày theo mã CSKCB** — `viethuong-core` `doc_sequence` với `doc_type=STT-{yyyy-mm-dd}`; fallback FHIR = `max(identifier STT hôm nay) + 1`. (WinSoft gốc là theo phòng; sequence CSKCB giữ đơn giản — hàng đợi vẫn lọc theo phòng.)

## WinSoft trên form tiếp đón (bắt buộc)

| Trường | FHIR |
|---|---|
| Đối tượng BHYT/DV/MP | `Encounter.type` + Coverage khi BHYT |
| **Phòng khám** | `Encounter.location` + `Task.location` — user **chọn** trên UI |
| **Bác sĩ** | `Encounter.participant` (PPRF) + `ServiceRequest.performer` |
| **Dịch vụ khám** | `Encounter.serviceType` / `type` + `ServiceRequest` category `kham` |
| **Lý do / triệu chứng** | `Encounter.reasonCode` |
| **Sinh hiệu** | `Observation` vital-signs (LOINC) — đo tại tiếp đón, phòng khám prefill |
| STT | `Task` code `cap-stt` |

## Implemented slice

| Topic | Choice |
|---|---|
| Encounter | `class=AMB`, `serviceProvider` + `meta.accounts` = site |
| BHYT | `Coverage` + stub `CoverageEligibilityResponse` |
| Hàng đợi | Lọc theo phòng đang chọn / tất cả phòng + KCB/KSK |
| Kiosk / LCD | Tạm khóa |
| UI | `/tiep-don`, `/hang-doi`, `/kham/:id` |

## KSK

Tab KSK đã có stub (hình thức + biểu mẫu). **Hoàn thiện luồng KSK sau** khi KCB WinSoft ổn — xem [ksk-reception.md](./ksk-reception.md).

## Deferred

- Kiosk / LCD / TTS
- QR CCCD, bot thông tuyến thật, check-in 130
- ActivityDefinition / bảng giá DVKT thay stub `exam-services.ts`
- STT sequence tách theo từng phòng (nếu nghiệp vụ yêu cầu đúng WinSoft CapSTT)
