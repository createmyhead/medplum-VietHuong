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
