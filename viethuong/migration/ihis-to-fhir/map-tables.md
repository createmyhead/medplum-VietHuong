# Map bảng iHIS → FHIR (rút gọn GĐ7a)

| Bảng / SP | FHIR / core | Identifier |
|---|---|---|
| `ClinicInformation` | `Organization` | `…/sid/ma-cskcb` |
| `Employee` | `Practitioner` | `…/sid/ihis-employee` |
| `Patient` / HSBA | `Patient` | `…/sid/ihis-patient` |
| `PatientReceive` | `Encounter` | `…/sid/ihis-receive` |
| `ReportBHYT` | `Claim` + Encounter MA_LK | `…/sid/ihis-ma-lk` |
| `ReportBHYTDetail` | `Claim.item` / `ChargeItem` | theo MA_LK + STT |
| `SurviveSign` | `Observation` vital-signs | `…/sid/ihis-survive` |
| Tồn lô đầu kỳ | `inventory_lot` (core) | `…/sid/ihis-lot` |
| `p_130_xml1…15` | nguồn BHYT sạch nhất | đối chiếu `@viethuong/xml130` |

Không migrate: SSRS, kết quả máy thô iLAB (chỉ ConceptMap máy).

## Đồng bộ thật (2026-12-02): `services/legacy-gateway/src/emr-sync.mjs`

Màn HIS **HSBA › Đồng bộ HSBA** (`/hsba/dong-bo`). Đọc CSDL WinSoft của cơ sở (chỉ SELECT) theo ngày tiếp nhận rồi ghi vào Medplum bằng transaction gồm các PUT có điều kiện theo identifier, nên chạy lại không tạo trùng.

Identifier có kèm mã cơ sở, vì mã BN và mã tiếp nhận WinSoft chỉ duy nhất trong CSDL của 1 cơ sở:

| Bảng WinSoft | FHIR | Identifier |
|---|---|---|
| `Patients` | `Patient` (+ CCCD nếu có) | `…/sid/ihis-<CSKCB>-patient` |
| `BHYT` (thẻ theo lượt) | `Coverage` | `…/sid/ma-the-bhyt` |
| `PatientReceive` | `Encounter` (+ `xml130-malik` = MA_LK) | `…/sid/ihis-<CSKCB>-receive` |
| `MedicalRecord` | `Condition` (ICD-10; triệu chứng, điều trị, lời dặn ghi vào note) | `…/sid/ihis-<CSKCB>-record` |
| `SurviveSign` (theo RefID = lượt) | `Observation` sinh hiệu (LOINC) | `…/sid/ihis-<CSKCB>-survive` |

Lượt 2:

| Bảng WinSoft | FHIR | Identifier |
|---|---|---|
| `SuggestedServiceReceipt` (RefID = lượt) | `ServiceRequest` | `…/sid/ihis-<CSKCB>-order` (ReceiptID) |
| `ServiceLaboratoryEntry` | `DiagnosticReport` LAB | `…/sid/ihis-<CSKCB>-lab` |
| `ServiceLaboratoryDetail` | `Observation` laboratory (basedOn = SuggestedID) | `…/sid/ihis-<CSKCB>-labresult` |
| `ServiceRadiologyEntry` | `DiagnosticReport` RAD (mô tả RTF/HTML → presentedForm text) | `…/sid/ihis-<CSKCB>-rad` |
| `MedicalPrescriptionDetail` (+ MedicalRecord) | `MedicationRequest` | `…/sid/ihis-<CSKCB>-rx` |

Lượt 3: `Composition` bệnh án ngoại trú + ký số (TT 13/2025).
