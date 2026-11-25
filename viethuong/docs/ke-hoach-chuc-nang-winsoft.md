# Kế hoạch bổ sung Medplum để đạt đủ chức năng e.Medical (WinSoft / iHIS)

> **Phạm vi:** Hệ thống Việt Hương gồm 4 cơ sở: PKĐK Việt Hương CN Tân Phú (75440), PKĐK Việt Hương – Định Quán (75298), PKĐK Việt Hương Phú Túc (75461) và PKĐK Việt Hương Vĩnh Cửu (75466).
> **Nền tảng:** Medplum (server 5.2.17, commit `5da0aa972`), FHIR R4.
> **Đối chiếu với:** e.Medical (`e.Medical.exe`, `eClinic*.dll`). Phần mềm này có khoảng 930 form và khoảng 180 mẫu báo cáo XML/REPX.
> **Ngày lập:** 2026-11-18. Đã tổ chức lại theo **2 luồng**: KCB (theo WinSoft) và KSK (theo quy định BYT).
> **Trạng thái quyết định:** `đề xuất` là kiến nghị chưa chốt, `mở` là câu hỏi chưa trả lời, `đã chốt` là việc người dùng đã xác nhận. Tài liệu này do AI soạn, nên mọi quyết định đều đang ở trạng thái **đề xuất** cho đến khi anh/chị xác nhận.
> **Sơ đồ luồng nghiệp vụ:** xem `flows.md` cùng thư mục. File này có cả phần rà soát R1–R7, bổ sung thu tiền trước CLS, cấp phát sau thanh toán và hủy/hoàn.
> **Tham chiếu:** `AGENTS.md`, `packages/docs/static/ai/medplum-rules.md`, `packages/docs/static/ai/planning.md`, `packages/docs/content/docs/decision-guides/*`.

---

## Mục lục

Tài liệu gồm 4 phần: **Phần I** là nền tảng dùng chung; **Phần II** là Luồng A – Khám chữa bệnh (theo WinSoft); **Phần III** là Luồng B – Khám sức khỏe (theo quy định BYT); **Phần IV** là phần tích hợp, báo cáo, triển khai cho cả hai luồng.

**PHẦN I – NỀN TẢNG CHUNG**
1. [Tổng quan và nguyên tắc](#1-tổng-quan-và-nguyên-tắc), trong đó có 1.3 Hai luồng nghiệp vụ
2. [Kiến trúc tổng thể](#2-kiến-trúc-tổng-thể)
3. [Tổ chức đa cơ sở và phân quyền](#3-tổ-chức-đa-cơ-sở-và-phân-quyền)
4. [Danh mục dùng chung (terminology)](#4-danh-mục-dùng-chung-terminology)

**PHẦN II – LUỒNG A: KHÁM CHỮA BỆNH (theo WinSoft)**

5. [Các phân hệ khám chữa bệnh](#5-luồng-a--các-phân-hệ-khám-chữa-bệnh)
   - 5.1 Tiếp đón, STT, LCD · 5.2 Khám bệnh, hồ sơ ngoại trú · 5.3 Chỉ định DVKT · 5.4 Xét nghiệm · 5.5 CĐHA
   - 5.6 Kê toa · 5.7 Dược, kho · 5.8 Viện phí, thu ngân · 5.9 BHYT, XML 130 · 5.10 PTTT, VLTL, YHCT
   - 5.12 Tiêm chủng · 5.13 Hẹn khám · 5.14 CSKH · 5.15 Giấy tờ · 5.16 Dược lâm sàng
   - 5.17 SKSS, bệnh truyền nhiễm, TNTT, hoạt động KCB · 5.18 App quản lý, tiện ích
   - (5.11 đã chuyển sang Luồng B)

**PHẦN III – LUỒNG B: KHÁM SỨC KHỎE (theo quy định BYT)**

5B. [Khám sức khỏe](#phần-iii--luồng-b-khám-sức-khỏe-theo-quy-định-bộ-y-tế)
   - 5B.1 Căn cứ pháp lý · 5B.2 Các loại KSK · 5B.3 Vai trò · 5B.4 Danh mục, cấu hình · 5B.5 Mô hình FHIR
   - 5B.6 Nghiệp vụ chi tiết · 5B.7 Quy tắc kiểm soát · 5B.8 Ký số, liên thông · 5B.9 Thu tiền
   - 5B.10 Báo cáo · 5B.11 Giao diện · 5B.12 Dữ liệu cũ · 5B.13 Lộ trình · 5B.14 Câu hỏi mở

**PHẦN IV – TÍCH HỢP, BÁO CÁO, TRIỂN KHAI (cả hai luồng)**

6. [Liên thông bên ngoài](#6-liên-thông-bên-ngoài)
7. [Báo cáo và in ấn](#7-báo-cáo-và-in-ấn)
8. [Chuyển đổi dữ liệu từ iHIS (SQL Server)](#8-chuyển-đổi-dữ-liệu-từ-ihis-sql-server)
9. [Hạ tầng, triển khai, bảo mật](#9-hạ-tầng-triển-khai-bảo-mật)
10. [Lộ trình và tiêu chí nghiệm thu](#10-lộ-trình-và-tiêu-chí-nghiệm-thu)
11. [Câu hỏi mở](#11-câu-hỏi-mở)

**PHỤ LỤC** (cùng với file **`winsoft-danh-muc-chuc-nang.md`**: danh mục đầy đủ 670 form/menu WinSoft → luồng/phân hệ/giai đoạn)
- [A: Bảng map form e.Medical](#phụ-lục-a-bảng-map-form-emedical-sang-phân-hệ-mới)
- [B: Map báo cáo](#phụ-lục-b-map-báo-cáo)
- [C: Cấu trúc repo](#phụ-lục-c-cấu-trúc-repo-đề-xuất)
- [D: Schema WinSoft và map sang FHIR](#phụ-lục-d-schema-winsoft-và-map-sang-medplumfhir)

---

# PHẦN I – NỀN TẢNG CHUNG

## 1. Tổng quan và nguyên tắc

### 1.1 Medplum cho gì và không cho gì

| Medplum **có sẵn** | Medplum **không có**, phải tự làm |
|---|---|
| FHIR server (Postgres), REST/GraphQL API, Subscription/WebSocket | Nghiệp vụ đặc thù Việt Nam: BHYT, XML 130, liên thông quốc gia |
| Xác thực, MFA, AccessPolicy, AuditEvent | Kho dược (nhập, xuất, tồn, lô, hạn) |
| Bots (TypeScript serverless) để viết logic và tích hợp | Viện phí, thu ngân, quyển sổ, hóa đơn |
| Medplum Agent: HL7 v2 (máy xét nghiệm), DICOM DIMSE (máy CĐHA) | Bộ ~180 báo cáo, sổ sách theo TT 29/TT 32… |
| DICOM / DICOMweb (Beta): DicomStudy, OHIF viewer | Màn hình gọi số, cấp STT |
| `@medplum/react`: form, bảng tìm kiếm, timeline, Questionnaire | Giao diện tiếng Việt hoàn chỉnh (mới làm một phần) |
| `react-scheduling`: đặt lịch | Danh mục chuẩn của BYT/BHXH (phải nạp) |
| App mẫu **Medplum Provider** (`examples/medplum-provider`) | |

### 1.2 Nguyên tắc (`đề xuất`)

0. **`Đã chốt` (2026-11-23): Giống WinSoft 100% trước, bổ sung sau.** Mọi chức năng làm đúng như WinSoft/e.Medical đang chạy. Những gì WinSoft không có được chuyển sang giai đoạn "Sau parity", trừ phần bắt buộc về pháp lý và bảo mật. Định nghĩa 5 lớp "giống 100%", cách đối soát, và danh sách hạng mục tạm hoãn nằm ở **`docs/parity/README.md`**. Danh mục chức năng: `docs/parity/winsoft-chuc-nang.csv`. Đặc tả mẫu in/báo cáo: `docs/parity/mau-in-bao-cao.md`.

1. **Không sửa lõi Medplum.** `AGENTS.md` yêu cầu giữ tùy biến trong repo ứng dụng riêng. Mọi chức năng mới đặt trong `viethuong/` (xem Phụ lục C). Nhờ vậy vẫn cập nhật được upstream Medplum.
   - 14 file đang sửa trong `packages/react` và `packages/app` (i18n, Header, Navbar…) nên tách ra gói `@viethuong/i18n` và component bọc riêng.
2. **FHIR R4 trước, ngoài FHIR sau.** Dữ liệu lâm sàng, hành chính và danh mục để trong FHIR. Riêng **sổ cái kho** và **sổ cái thu chi** cần giao dịch nguyên tử và tổng hợp nhanh. Phần này đề xuất đặt ở một service phụ có Postgres riêng (xem 2.2), liên kết sang FHIR qua id.
3. **Ghi idempotent theo `identifier`** (dùng `createResourceIfNoneExist` hoặc conditional update), không dùng kiểu search rồi mới create.
4. **Không bịa mã.** Mã ICD-10, mã DVKT, mã thuốc BHYT, mã nhóm chi phí… chỉ được lấy từ file danh mục chính thức của BYT/BHXH. Chỗ nào chưa có thì ghi `TODO-VERIFY`.
5. **File đính kèm** (ảnh nội soi, PDF kết quả) phải lưu qua `createAttachment`/`Binary`, không nhúng base64.
6. **Phân quyền bằng AccessPolicy**, không lọc dữ liệu ở tầng giao diện.

### 1.3 Hai luồng nghiệp vụ (`đã chốt`, 2026-11-18)

| | **Luồng A – Khám chữa bệnh** (Phần II) | **Luồng B – Khám sức khỏe** (Phần III) |
|---|---|---|
| Chuẩn nghiệp vụ | Theo e.Medical/WinSoft | Theo quy định BYT (TT 32/2023 sửa đổi bởi TT 25/2026, TT 36/2024…) |
| Mục đích | Chẩn đoán, điều trị | Đánh giá/phân loại sức khỏe, cấp Giấy KSK |
| Thanh toán | BHYT + dịch vụ | Cá nhân / công ty, **không BHYT** |
| Đầu ra | Toa, kết quả, XML 130 | Giấy KSK ký số, báo cáo công ty, liên thông |
| Ứng dụng | `apps/his` | `apps/ksk` |
| `Encounter.serviceType` | `kcb` | `ksk-*` |

**Dùng chung (Phần I + một số phân hệ Luồng A):** Patient, phân quyền theo cơ sở, danh mục, XN/CĐHA (5.4, 5.5), thu ngân/quyển sổ/hóa đơn (5.8), ký số, hạ tầng.

**Không dùng chung:** biểu mẫu, quy tắc kết luận, hàng đợi, dãy số chứng từ, báo cáo, liên thông. Luồng B không dùng BHYT/XML 130, kê toa, kho dược.

---

## 2. Kiến trúc tổng thể

### 2.1 Sơ đồ

```mermaid
flowchart LR
  subgraph PK["Mỗi phòng khám (LAN)"]
    MXN["Máy xét nghiệm<br/>(HL7/ASTM/serial)"]
    MCD["Máy siêu âm / X-quang / CT<br/>(DICOM)"]
    CAP["Card capture nội soi"]
    QR["Đầu đọc QR CCCD / thẻ BHYT"]
    LCD["Màn hình LCD gọi số"]
    AG["Medplum Agent"]
    MXN --> AG
    MCD --> AG
  end

  subgraph Cloud["Máy chủ trung tâm"]
    MP["Medplum Server<br/>(FHIR + Bots)"]
    PG[("Postgres FHIR")]
    ERP["viethuong-core service<br/>(kho, thu chi, số chứng từ)"]
    PG2[("Postgres nghiệp vụ")]
    RPT["Báo cáo<br/>(read replica / warehouse + mẫu in)"]
    MP --- PG
    ERP --- PG2
    MP <--> ERP
    PG -. replica/ETL .-> RPT
    PG2 -.-> RPT
  end

  subgraph UI["Ứng dụng web"]
    HIS["viethuong-his<br/>(React + @medplum/react)"]
    KIOSK["kiosk-stt / lcd-display"]
    PT["app bệnh nhân / đặt lịch"]
  end

  AG <-->|HTTPS/WebSocket| MP
  HIS --> MP
  HIS --> ERP
  KIOSK --> MP
  PT --> MP

  MP -->|Bots| BHXH["Cổng giám định BHXH<br/>(thông tuyến, XML 130, check-in)"]
  MP -->|Bots| DTQG["Đơn thuốc quốc gia"]
  MP -->|Bots| DQG["Dược quốc gia"]
  MP -->|Bots| HDDT["Hóa đơn điện tử"]
  MP -->|Bots| SKSS["SKBMTE / SKSS BYT"]
  MP -->|Bots| SMS["SMS brandname / Zalo ZNS"]
```

### 2.2 Quyết định: kho và thu chi đặt ở đâu? (`mở`, chặn mục 5.7 và 5.8)

| Phương án | Ưu điểm | Nhược điểm |
|---|---|---|
| **A. Toàn bộ trong FHIR**: SupplyDelivery, MedicationDispense, Basic làm sổ cái, ChargeItem, Invoice | Một nguồn dữ liệu duy nhất, có audit sẵn | FHIR R4 không có tài nguyên tồn kho (InventoryItem chỉ có từ R5). Hosted Medplum **không có transaction nguyên tử**, nên xuất kho đồng thời dễ bị âm tồn. Báo cáo NXT chậm |
| **B. Service phụ `viethuong-core`** (Node/TS + Postgres): bảng `stock_ledger`, `stock_balance`, `cash_ledger`, `receipt_book`. FHIR vẫn giữ MedicationRequest, MedicationDispense, ChargeItem, Invoice làm chứng từ lâm sàng | Giao dịch SQL nguyên tử, khóa tồn chính xác, báo cáo nhanh, dễ chuyển từ iHIS | Có thêm một service phải vận hành. Phải đồng bộ hai chiều qua Bot/Subscription |
| **C. Tích hợp phần mềm kế toán/kho có sẵn** | Ít code | Phụ thuộc bên ngoài, khó liên thông Dược quốc gia |

**Đề xuất: B.** Nếu tự host Medplum thì có thể dùng transaction Postgres, nhưng vẫn nên tách sổ cái ra cho gọn.

---

## 3. Tổ chức đa cơ sở và phân quyền

Tham chiếu: `decision-guides/tenancy-design.md`, `decision-guides/access-control.md`, `access/access-policies`.

### 3.1 Mô hình (`đề xuất`)

- **Một Project** "Việt Hương" để bệnh nhân dùng chung một hồ sơ trên cả 4 cơ sở.
- **Organization** cho mỗi cơ sở:
  - `identifier`: `system = https://viethuong.vn/fhir/sid/ma-cskcb`, `value = 75461`
  - `type`: phòng khám đa khoa
  - Địa chỉ, giấy phép hoạt động, mã cơ sở trên Dược quốc gia và Đơn thuốc quốc gia.
- **Location** cho phòng khám, phòng xét nghiệm, phòng siêu âm, kho, quầy thu ngân (`partOf` trỏ về cơ sở). Ứng với các form `His_DMKhoaphong` và `His_DMKhoaphongBHYT`.
- **Practitioner**: bác sĩ, KTV, điều dưỡng, dược sĩ. Thông tin gồm:
  - `qualification`: chứng chỉ hành nghề (CCHN), phạm vi hành nghề (form `His_DanhMucCCHN`)
  - `identifier`: mã BHXH của nhân viên y tế, mã liên thông đơn thuốc quốc gia.
- **PractitionerRole**: gắn người với cơ sở, phòng và vai trò (form `His_ViTriNhanVien`, `His_Staff`).
- **Tag `meta.accounts`** trỏ tới Organization cơ sở trên mọi tài nguyên nghiệp vụ. Mục đích là lọc dữ liệu và báo cáo theo cơ sở.

### 3.2 Vai trò và AccessPolicy (thay cho form `His_PhanQuyen` và `His_GioiHanPhong_Module`)

| Vai trò | Quyền chính |
|---|---|
| Tiếp đón | Patient, Coverage, Encounter (tạo), Appointment, Task cấp STT |
| Bác sĩ khám | Encounter, Condition, Observation, ServiceRequest, MedicationRequest, AllergyIntolerance, các form hồ sơ |
| KTV xét nghiệm | ServiceRequest (đọc), Specimen, Observation, DiagnosticReport |
| KTV CĐHA | ServiceRequest, ImagingStudy/DicomStudy, DiagnosticReport, Media |
| Dược | Medication, MedicationDispense, viethuong-core/kho |
| Thu ngân | ChargeItem, Invoice, viethuong-core/thu chi |
| Giám định BHYT | Đọc toàn bộ hồ sơ của đợt khám, chạy Bot xuất XML |
| Quản trị cơ sở | Mọi thứ trong `%organization` |
| *(Luồng B)* Tiếp đón KSK, điều phối đoàn, BS chuyên khoa KSK, **người kết luận KSK**, phát hành/ký số, phụ trách liên thông KSK | Xem 5B.3 |
| Quản trị hệ thống | Toàn Project |

Mỗi ProjectMembership gắn một AccessPolicy có tham số `%organization` để giới hạn quyền theo cơ sở.

**`Đã chốt` (2026-11-18):** nhân viên được quản lý theo từng cơ sở. Nhân viên thuộc cơ sở nào thì chỉ thấy dữ liệu của cơ sở đó.

Cách làm (`đề xuất`):
- Gán `meta.accounts` bằng `$set-accounts` qua Bot.
- AccessPolicy với điều kiện `?_compartment=%organization`, tham số đặt trên ProjectMembership.
- Bác sĩ làm nhiều cơ sở thì có nhiều membership và chọn cơ sở khi đăng nhập.

Chi tiết và sơ đồ: `flows.md` mục 0.2.

---

## 4. Danh mục dùng chung (terminology)

Tất cả danh mục được nạp bằng **CodeSystem/ValueSet** hoặc bằng tài nguyên chuyên biệt (Medication, ActivityDefinition, ChargeItemDefinition). Có sẵn công cụ import Excel để thay form `His_ImportFileExcel` và các file trong thư mục `FileExcel_DanhMuc/`.

| Danh mục | Nguồn | Biểu diễn FHIR | Form e.Medical |
|---|---|---|---|
| ICD-10 (YHHĐ) bản BYT | File BYT | CodeSystem `…/icd10-byt` | `His_DM_CDICD10_YHHD` |
| ICD YHCT | File BYT | CodeSystem `…/icd-yhct` | `His_DM_CDICD10_YHCT` |
| Tỉnh/thành, quận/huyện, phường/xã | Danh mục hành chính. **Lưu ý:** từ 2025 chuyển sang mô hình 2 cấp, cần giữ cả mã cũ để tra dữ liệu lịch sử | CodeSystem + `Address` extension | `His_DMTinhThanh`, `His_DMQuanHuyen`, `His_DMPXa` |
| Dân tộc, quốc tịch, nghề nghiệp | BYT/BHXH | CodeSystem | `His_DanToc`, `His_QuocTich`, `His_NgheNghiep` |
| Đối tượng (BHYT, dịch vụ, miễn phí…) | Nội bộ | CodeSystem + `Coverage.type` | `His_DoiTuong` |
| Mã quyền lợi, tỷ lệ BHYT, đúng tuyến, KCB ban đầu | BHXH | CodeSystem; nơi KCB ban đầu là Organization | `His_DMQuyenLoi`, `His_TiLeBHYT`, `His_DMDungTuyen`, `His_KCBBD` |
| Dịch vụ kỹ thuật (mã tương đương TT 23/2024, TT 43/50…) | BYT | `ActivityDefinition` + `ChargeItemDefinition` | `VP_DMDichVu`, `VP_DMDichVuBHYT` |
| Giá viện phí, giá BHYT, giá theo đối tượng | Nội bộ/BHXH | `ChargeItemDefinition.propertyGroup` | `VP_DMGia` |
| Nhóm chi phí BHYT (mã nhóm 1–18…) | BHXH | CodeSystem | `VP_DMNhomBHYT` |
| Thuốc, VTYT (mã BHYT, số đăng ký, hoạt chất, đường dùng, ATC) | BYT/BHXH, gói thầu | `Medication`, `MedicationKnowledge` | `Duoc_DMThuoc*`, `Duoc_DMATC`, `Duoc_DMDuongDung`, `Duoc_TTHoatChat` |
| Đơn vị tính, cách dùng, hãng sản xuất, nước sản xuất, nhà cung cấp | Nội bộ | CodeSystem; nhà cung cấp là Organization | `His_DonViTinh`, `Duoc_CachDung`, `Duoc_HangSanXuat`, `Duoc_NuocSanXuat`, `Duoc_NhaCungCap` |
| Gói thầu, công ty trúng thầu | Nội bộ | `Contract` hoặc bảng trong viethuong-core | `Duoc_DanhMucDonViThau`, `Duoc_DanhMucCongTyThau` |
| Thông số xét nghiệm, đơn vị đo, ống mẫu, chỉ số bình thường | Nội bộ + LOINC (nếu map được) | `ObservationDefinition`, `SpecimenDefinition` | `Lab_ThongSoXN`, `Lab_DMDonViDo`, `Lab_DMOngChuaMau` |
| Máy CLS | Nội bộ | `Device` | `Pacs_DanhMucMay`, `Lab_MapMachine` |
| Triệu chứng, lời dặn, mẫu mô tả, viết tắt | Nội bộ | CodeSystem / `Basic` template | `His_TrieuChung`, `His_LoiDan`, `His_MauMoTa`, `His_DMVietTat` |
| Lý do vào viện, lý do hủy, ưu tiên | Nội bộ | CodeSystem | `His_DSLyDoVaoVien`, `His_DSUuTien` |

**URI hệ thống (`đề xuất`):** `https://viethuong.vn/fhir/CodeSystem/<ten>` và `https://viethuong.vn/fhir/sid/<ten>` cho identifier.

**Câu hỏi mở:** có dùng IG FHIR quốc gia của BYT không? Nếu có thì thay URI theo IG đó.

**Identifier bệnh nhân cần có:**
- Mã BN nội bộ
- Mã hồ sơ bệnh án (HSBA) theo năm
- Số CCCD (12 số)
- Mã thẻ BHYT (đặt trong `Coverage`, không đặt trong `Patient`)
- Mã định danh VNeID nếu có

---

# PHẦN II – LUỒNG A: KHÁM CHỮA BỆNH (theo WinSoft)

## 5. Luồng A – Các phân hệ khám chữa bệnh

> Nghiệp vụ làm theo e.Medical/WinSoft đang chạy. Sơ đồ: `flows.md` Phần A (mục 1–10). Các phân hệ 5.4 (XN), 5.5 (CĐHA), 5.8 (thu ngân) cũng phục vụ Luồng B.

Mỗi phân hệ được trình bày theo cùng một khung: **Chức năng cần có**, **Mô hình FHIR**, **Logic/Bot**, **Giao diện**, **Ghi chú**.

### 5.1 Tiếp đón, cấp STT, màn hình LCD

**Form e.Medical:** `His_TiepDonBHYT_New_130_02Cap`, `His_CapSTT`, `His_CapSTTKL_Kham`, `His_ManHinhSTT_LCD`, `His_ManHinhSTT_LCD2DaySo`, `His_CapNhatThongTinBN`, `His_QuetBHYT_CCCD`, `His_KiemTra_QRCCCD`, `His_GetSetCardBHYT`, `His_TraTheBHYT_CMND`, `His_ViewHistorySerialBHYT`, `KB_RelationPatient`, `GetHistoryPatients`, `His_GopMaHSBA`, `eMedicalLCD.exe`.

**Chức năng cần có:**
- Tìm bệnh nhân cũ (theo tên, ngày sinh, SĐT, CCCD, mã thẻ). Gộp trùng hồ sơ.
- Quét QR CCCD gắn chip: đọc chuỗi QR (số CCCD, CMND cũ, họ tên, ngày sinh, giới tính, địa chỉ, ngày cấp) rồi điền form.
- Quét QR thẻ BHYT hoặc tra thẻ theo CCCD, sau đó **kiểm tra thông tuyến** trên cổng BHXH (xem mục 6.1).
- Chọn đối tượng, phòng khám, bác sĩ, dịch vụ khám. Tính đúng tuyến/trái tuyến và tỷ lệ hưởng.
- Cấp STT theo phòng, in phiếu STT, hiển thị LCD, gọi số bằng giọng nói (TTS).
- Người thân/người giám hộ (trẻ em); người giới thiệu (`His_NguoiGioiThieu`).
- **Check-in QĐ 130** (`BHYT_QD130_DanhSach_CheckIn`): gửi dữ liệu check-in lên cổng BHXH khi bệnh nhân BHYT vào khám.

**Mô hình FHIR:**
- `Patient`: identifier, name, birthDate, gender, address (có extension mã xã/huyện/tỉnh), telecom, extension dân tộc, nghề nghiệp, quốc tịch, nơi làm việc.
- `RelatedPerson`: người thân, người giám hộ.
- `Coverage`:
  - `subscriberId` là mã thẻ, `period` là hạn thẻ, `payor` là BHXH.
  - Extension: mã nơi KCB ban đầu, mã quyền lợi, thời điểm đủ 5 năm liên tục, miễn cùng chi trả, mức hưởng.
  - Lưu kết quả lần kiểm tra thông tuyến gần nhất bằng `CoverageEligibilityResponse`.
- `Encounter` (đợt khám = một mã liên kết/MA_LK):
  - `class = AMB`; `serviceProvider` là cơ sở; `location` là phòng.
  - Extension: lý do vào viện, mã đối tượng, đúng tuyến/cấp cứu/trái tuyến, mã nơi chuyển đến.
- `Task` (code `cap-stt`): STT, phòng, trạng thái chờ/gọi/đang khám/xong. Có thể dùng `Appointment` nếu đến theo lịch hẹn.

**Bot:**
- `bot-tiep-don-kiem-tra-the`: được gọi qua `$execute`, trả kết quả thông tuyến.
- `bot-cap-stt`: cấp số tăng dần theo (phòng, ngày). Bộ đếm phải nguyên tử nên dùng sequence trong viethuong-core.
- `bot-checkin-130`: chạy khi Encounter được tạo và có Coverage BHYT.

**Giao diện:**
- Màn hình **Tiếp đón** dạng một trang, ưu tiên phím tắt giống e.Medical (F2 tìm, F5 lưu…).
- **Kiosk cấp STT** (web full-screen) và **LCD display** (web, nhận realtime qua WebSocket Subscription trên `Task`).
- Đầu đọc QR dùng chế độ HID keyboard, chỉ cần parse chuỗi.

### 5.2 Khám bệnh và hồ sơ ngoại trú

**Form e.Medical:** `HoSoNgoaiTru_KB/MAT/RHM/TMH/YHCT`, `HoSoNgoaiTru_DieuChinh_*`, `HoSoNgoaiTru_PhieuKham`, `His_ChanDoan`, `KB_ViewChiTiet_ICD10_ICD10KT`, `His_TheoDoiSinhTon`, `TheoDoiDauHieuSinhTon`, `Config_DauHieuSinhTon`, `KB_DiUng`, `DiUngThuoc`, `KB_KB_ChuyenKhoaKB`, `His_KB_ChuyenPhongThucHien`, `KB_ChiTietDieuTriBN`, `KB_GhiTomTat_HSBA`, `KB_PhongLuu`, `KB_PhieuDieuTri`, `KB_PhieuChamSoc`, `KB_PhieuTheoDoiTruyenDich`, `KB_ThucHienTruyenDich`, `KB_PhieuPhanUngThuoc`, `KB_TomTatHSSKCaNhan`, `BHYT_DienBienLamSang`, `MedicalPattern`, `VungRang`, `His_HSBA_HoSo`, `His_HSBA_TraCuu`, `HSBA_SendEmail`, `HSBA_Synchronize`.

**Chức năng cần có:**
- Danh sách chờ khám theo phòng (realtime). Gọi bệnh nhân vào khám.
- Sinh hiệu: mạch, nhiệt độ, huyết áp, nhịp thở, chiều cao, cân nặng, BMI, SpO2. Có cấu hình bắt buộc nhập.
- Lý do khám, bệnh sử, tiền sử, khám toàn thân và khám các cơ quan, triệu chứng (chọn từ mẫu).
- Chẩn đoán chính và chẩn đoán kèm theo ICD-10. Chẩn đoán YHCT.
- Hồ sơ chuyên khoa:
  - Mắt (thị lực, nhãn áp)
  - RHM (sơ đồ răng 32 răng, tình trạng từng răng)
  - TMH
  - YHCT (tứ chẩn, bát cương, tạng phủ…)
- Dị ứng thuốc, có cảnh báo khi kê toa.
- Chuyển phòng hoặc chuyển chuyên khoa trong cùng đợt khám, khám nhiều phòng.
- Lưu bệnh nhân theo dõi (phòng lưu), phiếu điều trị, phiếu chăm sóc, truyền dịch.
- Kết thúc khám: hướng xử trí (cấp toa về, chuyển tuyến, hẹn tái khám, nhập viện).
- Xem lịch sử khám, kết quả CLS cũ, toa cũ (`His_XemToaThuocCu`) và **lịch sử KCB từ cổng BHXH**.
- Tra cứu, đóng/mở hồ sơ bệnh án, khóa HSBA sau khi thanh toán.

**Mô hình FHIR:**
- `Encounter` lồng nhau: đợt khám cha, mỗi lượt khám ở một phòng là Encounter con (`partOf`).
- `Observation` (category `vital-signs`) cho sinh hiệu. Dùng mã LOINC chuẩn của vital signs, Medplum có sẵn hướng dẫn trong `charting`.
- `Condition` (category `encounter-diagnosis`, `code` theo ICD-10 BYT). `Encounter.diagnosis.rank`/`use` phân biệt chẩn đoán chính và kèm theo.
- `AllergyIntolerance`.
- `Questionnaire` + `QuestionnaireResponse` cho từng loại hồ sơ chuyên khoa. Trích dữ liệu sang Observation/Condition bằng SDC `templateExtract` hoặc Bot (chọn **một** trong hai cách).
- `ClinicalImpression` cho tóm tắt hoặc kết luận.
- `Composition` + `DocumentReference` cho hồ sơ ngoại trú hoàn chỉnh dạng PDF đã ký.
- Sơ đồ răng: `Observation` với `bodySite` là mã răng (CodeSystem FDI nội bộ).

**Giao diện:**
- Màn hình **Khám bệnh** gồm 3 cột: danh sách chờ | form khám (tab: Khám – Chỉ định – Toa – Kết luận) | lịch sử. Tham khảo `examples/medplum-provider/src/pages/encounter`.
- Trình soạn mẫu mô tả, mẫu khám, viết tắt (gõ tắt tự bung).

### 5.3 Chỉ định dịch vụ kỹ thuật

**Form e.Medical:** `KB_ChiDinhDichVu`, `KB_ChiDinhDichVu_Hen`, `KB_ChiDinhDichVu_Truoc`, `KB_ChiDinhDichVu_UuDai`, `KB_ChiDinhDichVu_KSK_CDThem`, `His_CDTheoPK`, `VP_GioiHanChiDinhCungDV`, `VP_GioiHanThoiGianChiDinh`, `VP_KhaiBaoDVKTBatBuocKetQua`, `VP_KhaiBao_ThoiGianThucHienDVKT`, `ConfirmPatientBV01_TrungGio_DVKT`, `His_DeleteDVKTKhongThucHien`, `PopupCancelServiceDetail`, `His_LimitForService`, `ChuyenDoiDoiTuong_DVKT_Thuoc`.

**Chức năng cần có:**
- Chọn dịch vụ theo nhóm, theo gói, theo mẫu chỉ định của bác sĩ. Giá hiển thị theo đối tượng.
- Kiểm tra các ràng buộc:
  - Giới hạn chỉ định đồng thời.
  - Giới hạn số lần trong khoảng thời gian.
  - **Trùng giờ thực hiện DVKT** (lỗi giám định thường gặp).
  - Dịch vụ BHYT có nằm trong phạm vi hành nghề của bác sĩ không.
- Chỉ định trước (trước khám) và chỉ định hẹn (ngày khác).
- Chuyển đối tượng của từng dịch vụ (BHYT sang dịch vụ).
- Hủy dịch vụ chưa thực hiện, có lý do.
- In phiếu chỉ định, barcode mẫu.

**Mô hình FHIR:**
- `ServiceRequest`:
  - `instantiatesCanonical` trỏ tới ActivityDefinition DVKT; `requester`, `performer` (phòng/máy).
  - `occurrence` là thời gian dự kiến; `insurance` là Coverage.
  - Extension đối tượng thanh toán.
- `RequestGroup` cho một phiếu chỉ định gồm nhiều dịch vụ.
- `ChargeItem` sinh tự động cho mỗi dịch vụ (xem 5.8).

**Bot:**
- `bot-kiem-tra-chi-dinh` (gọi qua `$execute` trước khi lưu): trả về danh sách cảnh báo/lỗi.
- `bot-sinh-chargeitem`: Subscription trên ServiceRequest khi create/update.

### 5.4 Xét nghiệm (LIS)

**Form e.Medical:** `Lab_LayMau_KetQua_New`, `Lab_DanhSachLayMau_KQ`, `Lab_PopLabResult`, `Lab_MauKQXN`, `Lab_BoXetNghiem`, `Lab_ThongSoXN`, `Lab_MapMachine`, `Lab_MapDichVu_OngMau`, `Lab_HenTraKetQua`, `Lab_LoaiTraKetQuaXN`, `Lab_DiaglogKetQuaXNHistory`, `Lab_DSBenhNhanGuiMau`, `Lab_XuatVTTH_HoaChat`, `Lab_DS_XuatVTTH_TuTruc`, `Duoc_DinhMucHoaChatXN`, `His_NguoiGuiMau`, `ChonLoaiXN`; cấu hình `configiLAB.xml`, `MachineCatalog.xml`, `MachineParameter.xml`, `LabTypeResult.xml`, `XNKetquaTemplate.xml`.

**Chức năng cần có:**
- Danh sách chờ lấy mẫu. In barcode ống mẫu. Ghi nhận người lấy mẫu và giờ lấy mẫu.
- **Kết nối máy xét nghiệm hai chiều:**
  - Gửi order xuống máy (host query).
  - Nhận kết quả từ máy. Máy thường dùng HL7 v2 (ORU^R01) hoặc ASTM qua TCP/serial.
- Nhập tay kết quả. Hiển thị cờ cao/thấp theo khoảng tham chiếu (theo tuổi/giới). Xem kết quả cũ để so sánh.
- Duyệt kết quả (KTV, sau đó bác sĩ). In phiếu kết quả theo nhóm (sinh hóa, huyết học, nước tiểu, miễn dịch, vi sinh…). Hẹn trả kết quả.
- Mẫu gửi ngoài (gửi lab khác), người gửi mẫu, chiết khấu/hoa hồng người gửi mẫu (`ConfirmDiscount_NguoiGuiMau`).
- Định mức hóa chất cho từng xét nghiệm, tự trừ kho hóa chất khi chạy.
- Sổ xét nghiệm (TT 29/TT 32), danh sách gửi mẫu.

**Mô hình FHIR:**
- `ServiceRequest` → `Specimen` (identifier là barcode, `type`, `collection.collector/collectedDateTime`) → `Observation` (mỗi thông số một bản ghi, `referenceRange`, `interpretation`) → `DiagnosticReport` (`result[]`, `status`: preliminary rồi final, `resultsInterpreter`).
- `ObservationDefinition` cho thông số và khoảng tham chiếu; `SpecimenDefinition` cho ống mẫu.
- `PlanDefinition`/`ActivityDefinition` cho bộ xét nghiệm (panel).
- `Device` cho máy XN; bảng map mã thông số máy sang ObservationDefinition để trong `Device.property` hoặc `ConceptMap`.

**Tích hợp máy:**
- Cài **Medplum Agent** trên máy tính tại phòng XN, tạo `Endpoint`/channel HL7 cho từng máy. Bot nhận ORU sẽ parse (`@medplum/hl7`) rồi tạo Observation.
- Máy chỉ có **ASTM/serial**: Agent không đọc ASTM gốc, nên cần bộ chuyển (middleware ASTM sang HL7, hoặc một tiến trình nhỏ đọc serial rồi đẩy lên). **Câu hỏi mở:** liệt kê model máy ở 4 cơ sở và giao thức của từng máy.

### 5.5 Chẩn đoán hình ảnh, thăm dò chức năng (RIS/PACS)

**Form e.Medical:** `Pacs_SieuAmGeneral`, `Pacs_XQuang`, `Pacs_XQuang_Browser`, `Pacs_NoiSoiGeneral`, `Pacs_CTScanner`, `Pacs_MRI`, `Pacs_DienTim_TDCN`, `Pacs_DoMatDoXuong`, `Pacs_KhaiBaoSoLuongFilm`, `Pacs_OpenFileSave`, `OpenFileDicom`, `CapTure`, `CapturePatient`, `CaptureDocument`, `ViewImage`, `ViewImage_Edit`, `HIS_XemChiTietAnh`, `His_MauMoTa`, `His_KB_ChuyenPhongDocTraKQ`, `ChonPhong_MayThucHien`; thư viện `DShowNET.dll`, `DirectX.Capture.dll`, `VideoCapture2002.dll`, `NReco.VideoConverter.dll`, `DicomDataDLL.dll`, `iHISOpenImageDicom.dll`.

**Chức năng cần có:**
- Worklist theo phòng/máy. Chọn mẫu mô tả theo loại khám (siêu âm bụng tổng quát, tuyến giáp, thai…).
- **Chụp ảnh từ card capture** (nội soi, siêu âm có video out): xem live, chụp nhiều ảnh, chọn ảnh in, quay video ngắn.
- Nhận ảnh DICOM từ máy X-quang/CT/siêu âm. Xem bằng viewer.
- Soạn kết quả có ảnh, in A4/A5 theo mẫu (`rptCLS_SieuamA4.repx`…). Đọc kết quả, trả kết quả, chuyển phòng đọc.
- Khai báo số film dùng, trừ kho film.

**Mô hình FHIR:**
- `ServiceRequest` → `ImagingStudy` hoặc DicomStudy/DicomSeries/DicomInstance của Medplum (Beta) → `DiagnosticReport` (`conclusion`, `presentedForm` là PDF, `media[]` trỏ `Media` ảnh chụp).
- `Media` (ảnh JPEG từ capture), lưu qua `createMedia`.
- `Device` cho máy.

**Tích hợp:**
- DICOM: Medplum Agent làm Storage SCP (DIMSE C-STORE), xem bằng **OHIF** (theo `docs/dicom`). Worklist (MWL) để máy lấy thông tin bệnh nhân: **câu hỏi mở**, cần kiểm tra Agent có hỗ trợ C-FIND MWL hay phải dùng Orthanc với plugin worklist.
- Capture nội soi/siêu âm trên web: dùng `navigator.mediaDevices.getUserMedia()`, vì card capture USB/PCIe hiện ra như webcam. Chụp khung hình bằng canvas rồi upload Binary. Bàn đạp chân (foot switch) thường giả lập phím, bắt được bằng keydown.
- Điện tim: nhận file PDF/XML từ máy và đính vào DiagnosticReport.

### 5.6 Kê toa thuốc

**Form e.Medical:** `KB_KeToaThuoc`, `KB_KeToaThuoc_DongY`, `KB_KeToaThuoc_MuaNgoai`, `KB_KeToaThuoc_TrucTiep`, `PL_KeToaThuoc`, `Duoc_ToaMau`, `HIS_KeToaThuocTuTruc_PK`, `HIS_KeToaThuocTuTruc_VTTH_CLS`, `KB_XuatThuocTuTruc_BN`, `KB_ToaGhiThongTinNghiBHXH`, `iHISDrugInformation.dll`, `Duoc_ATC_ICD10`, `DonThuocQG_*`.

**Chức năng cần có:**
- Kê thuốc từ kho (hiển thị tồn khả dụng), thuốc mua ngoài, thuốc Đông y (thang, vị), VTYT.
- Liều dùng sáng/trưa/chiều/tối, số ngày, tự tính số lượng, cách dùng, lời dặn.
- **Cảnh báo:**
  - Dị ứng
  - Tương tác thuốc
  - Trùng hoạt chất
  - Vượt liều
  - Thuốc BHYT không phù hợp ICD (ATC–ICD)
  - Thuốc kháng sinh
  - Thuốc gây nghiện/hướng thần (toa riêng)
  - Trẻ em dưới 6 tuổi (ghi tên cha/mẹ)
- Toa mẫu theo bác sĩ/chẩn đoán. Copy toa cũ.
- Tách toa BHYT và toa dịch vụ (`GDBH_DanhSachBenhNhanTachToaThuoc`).
- **Liên thông Đơn thuốc quốc gia**: gửi toa, nhận mã đơn thuốc, in mã trên toa (xem mục 6.3).
- Thuốc tủ trực dùng tại phòng khám (thủ thuật, CLS).

**Mô hình FHIR:**
- `MedicationRequest`:
  - `medicationReference`; `dosageInstruction` (timing, doseAndRate, route, text); `dispenseRequest.quantity`.
  - `groupIdentifier` là mã toa; `insurance`; `category` (BHYT/DV/mua ngoài/YHCT).
  - Extension mã đơn thuốc quốc gia.
- `Medication`: `code` theo mã nội bộ + mã BHYT + số đăng ký; `ingredient` là hoạt chất; `form`. Thuốc thang Đông y là `Medication.ingredient` nhiều vị.
- `MedicationKnowledge`: ATC, chống chỉ định, tương tác (nếu có nguồn dữ liệu).
- `DetectedIssue` cho các cảnh báo đã hiển thị và lý do bác sĩ bỏ qua.

**Lưu ý:** các tích hợp DoseSpot, Photon, ScriptSure trong repo chỉ phục vụ thị trường Mỹ, **không dùng**.

### 5.7 Dược và kho

**Form e.Medical:** khoảng 70 form `Duoc_*`, ví dụ:
- Nhập, chuyển, hoàn trả, xuất: `Duoc_NhapKho`, `Duoc_XuatChuyenKho`, `Duoc_HoanTraNCC`, `Duoc_HoanTraKhoChan`, `Duoc_HoanTra_LapPhieuHT/DuyetPhieuHT`, `Duoc_XuatHaoPhiKhoaPhong`, `Duoc_XuatSuDungNoiBo`
- Dự trù, cấp phát, duyệt toa: `Duoc_DuTruKhoCap`, `Duoc_DuTruKhoCapDuyet`, `Duoc_CapPhatToa*`, `DuyetToa_*`, `DuyetToaThuocBHYT`, `DuyetToaThuocDongY`
- Bán lẻ: `Duoc_XuatBanLe_*`, `Duoc_CapNhatToaThuocBanLe`
- Kiểm kê, chốt số liệu: `Duoc_KiemKeKho_ChuyenTon`, `Duoc_DieuChinhSoLuongKho`, `Duoc_ChotSoLieuKho`
- Thẻ kho, tồn: `Duoc_TheKhoChiTiet`, `TheKho`, `Duoc_XemTonTreo`, `Duoc_ShipmentDateEnd`, `BaoCao_TonToiThieu`, `BaoCao_NXT_*`
- Danh mục kho, thầu: `Duoc_DanhMucKho`, `CoSoTuTruc`, `Duoc_DanhSachDuyetThuoc`, `Duoc_DanhMucDonViThau`
- Liên thông Dược quốc gia: `DuocQG_*`.

**Chức năng cần có:**
- Danh mục kho:
  - Kho chẵn (tổng), kho lẻ (cấp phát), nhà thuốc (bán lẻ), tủ trực từng phòng.
  - Mỗi cơ sở có bộ kho riêng.
- **Nhập kho** từ NCC: số hóa đơn, ngày, VAT, chiết khấu. Từng dòng có thuốc, **số lô**, **hạn dùng**, số lượng, đơn giá, giá bán, gói thầu.
- Xuất chuyển kho, dự trù và duyệt dự trù, hoàn trả về kho chẵn/NCC.
- **Cấp phát theo toa**: duyệt toa BHYT/dịch vụ, xuất theo lô **FEFO** (hết hạn trước xuất trước), hỗ trợ nhiều kho.
- **Bán lẻ nhà thuốc**: kê toa bán lẻ, thu tiền, in hóa đơn VAT, hoàn trả.
- Xuất hao phí khoa phòng, xuất sử dụng nội bộ, xuất hóa chất theo định mức XN.
- Kiểm kê, điều chỉnh tồn, chốt số liệu kỳ, chuyển tồn sang kỳ mới.
- Cảnh báo tồn tối thiểu, sắp hết hạn, **tồn treo** (đã kê chưa xuất).
- Thẻ kho chi tiết, báo cáo NXT chi tiết/tổng hợp, sổ nhập hàng, lãi suất (lợi nhuận), thuốc kháng sinh, thuốc gây nghiện/hướng thần.
- **Liên thông Dược quốc gia**: phiếu nhập, phiếu xuất, đơn bán lẻ, map danh mục thuốc (xem mục 6.4).

**Mô hình (theo phương án B, mục 2.2):**

FHIR giữ phần chứng từ lâm sàng:
- `Medication` (danh mục)
- `MedicationRequest` (toa)
- `MedicationDispense` (cấp phát cho bệnh nhân, có `whenHandedOver`; extension lô và kho)
- `SupplyRequest` (dự trù)
- `SupplyDelivery` (nhập/chuyển)

viethuong-core giữ các bảng SQL sau:

```sql
-- Kho
warehouse(id, organization_fhir_id, code, name, type) -- type: chan|le|nha_thuoc|tu_truc
-- Lô
stock_lot(id, medication_fhir_id, lot_no, expiry_date, unit_cost, sell_price, bid_package_id, supplier_id)
-- Chứng từ
stock_doc(id, doc_no, doc_type, warehouse_from, warehouse_to, doc_date, status, ref_fhir, created_by, approved_by)
--   doc_type: NHAP_NCC|XUAT_CHUYEN|CAP_PHAT_TOA|BAN_LE|HOAN_TRA|HAO_PHI|KIEM_KE|DIEU_CHINH
stock_doc_line(id, doc_id, lot_id, qty, unit_price, vat, discount)
-- Sổ cái (append-only)
stock_ledger(id, warehouse_id, lot_id, doc_line_id, qty_in, qty_out, at)
-- Tồn hiện tại (cập nhật trong cùng transaction với ledger, có SELECT ... FOR UPDATE)
stock_balance(warehouse_id, lot_id, qty_on_hand, qty_reserved)
-- Chốt kỳ
period_close(id, warehouse_id, period, closed_at, closed_by)
```

**Luồng xử lý:**
1. Bác sĩ lưu `MedicationRequest`. Subscription gọi Bot, Bot gọi viethuong-core `reserve` để tăng `qty_reserved` (đây là tồn treo).
2. Dược duyệt. viethuong-core `issue` chọn lô FEFO, ghi ledger, giảm tồn, rồi tạo `MedicationDispense` trong FHIR.
3. Hoàn trả thì làm ngược lại.

### 5.8 Viện phí và thu ngân

**Form e.Medical:**
- Thu tiền, tạm ứng: `VP_TinhTien`, `VP_PhieuThuTien`, `VP_PhieuThuTienTamUng`, `VP_PhieuThuTien_KT`, `LyDoHuyPhieuThu`, `DelPhieu`, `NoInvoice`
- Quyển sổ: `VP_QuyenSo`, `VP_ChonQuyenSo`
- Danh mục dịch vụ, giá, gói: `VP_DMGia`, `VP_DMGoi`, `VP_DMLoai`, `VP_DMNhom*`, `VP_MapDVThanhToanDot`, `VP_VTTHKemTheo`
- Ưu đãi, khuyến mãi: `His_ChiTietUuDai`, `His_DSUuDai*`, `His_DSChuongTrinhKM*`, `VP_MapChiTietDVKT_KhuyenMai`, `ConfirmDiscount*`
- Bảng kê: `VP_BangKe*`
- Doanh thu, thống kê: `VP_DoanhThu*`, `VP_ThongKe*`, `VP_DoanhSoKhoaPhong`
- Khác: `KB_DSDongHSBA_ChuaThanhToanVP`, `VP_PhieuGiuXe`
- DLL: `winsoft_portal_invoice.dll` (hóa đơn điện tử).

**Chức năng cần có:**
- Tổng hợp chi phí của đợt khám:
  - Công khám, DVKT, thuốc, VTYT.
  - Tách phần BHYT chi trả, phần bệnh nhân cùng chi trả, phần tự túc.
  - Có trần thanh toán, tỷ lệ 15%, miễn cùng chi trả, chi phí dưới 15% lương cơ sở…
- Thu tiền theo nhiều lần (thanh toán theo đợt). Tạm ứng và hoàn ứng. Thu thiếu hoặc nợ.
- **Quyển sổ biên lai**: ký hiệu, số từ–đến, cấp cho thu ngân. Số phiếu tăng liên tục, không trùng.
- Hủy phiếu có lý do và phân quyền. Hoàn tiền.
- Ưu đãi/giảm giá theo đối tượng, theo chương trình khuyến mãi, gift code, tu sĩ, người giới thiệu.
- Phương thức thanh toán: tiền mặt, chuyển khoản, **VietQR động** (đối soát tự động nếu ngân hàng hỗ trợ webhook), thẻ.
- **Hóa đơn điện tử** (theo NĐ 123/2020/NĐ-CP, TT 78/2021/TT-BTC, đối chiếu quy định hiện hành) qua nhà cung cấp, xem mục 6.6.
- Khóa hồ sơ khi đã thanh toán. Mở khóa phải qua quyền đặc biệt.
- Bảng kê chi phí **mẫu 01/BV** (BHYT) và bảng kê dịch vụ.
- Báo cáo doanh thu theo ngày, thu ngân, bác sĩ chỉ định, bác sĩ thực hiện, khoa phòng, dịch vụ, gói. Hoa hồng/chiết khấu.

**Mô hình:**
- FHIR:
  - `ChargeItemDefinition`: bảng giá theo đối tượng/hiệu lực.
  - `ChargeItem`: mỗi dịch vụ, thuốc, VTYT trong đợt khám. Có `priceOverride`, `quantity`, extension phần BHYT/phần BN/phần giảm.
  - `Account`: tài khoản viện phí của đợt khám.
  - `Invoice`: phiếu thu, có `identifier` là ký hiệu và số; `totalNet`; `lineItem`.
  - `PaymentReconciliation`: ghi nhận nếu cần.
- viethuong-core:

```sql
receipt_book(id, organization_fhir_id, symbol, from_no, to_no, current_no, assigned_user, type) -- type: thu|tam_ung|hoan
cash_ledger(id, receipt_book_id, receipt_no, encounter_fhir_id, invoice_fhir_id, amount, method, at, cashier, status, cancel_reason)
```

- Phần **tính chi phí BHYT** viết thành thư viện TypeScript thuần (`@viethuong/bhyt-calc`), có test đầy đủ. Bot và giao diện cùng dùng thư viện này.

### 5.9 BHYT: tiếp đón, giám định, XML 130

**Form e.Medical:**
- Upload hồ sơ giám định: `BHYT_UploadHSGDBHYT`, `BHYT_UploadHSGDBHYT_130`, `BHYT_UploadHSGDBHYT_QD4750`, `BHYT_UploadHSGDBHYT_130_HSSK_VNeID`
- Check-in: `BHYT_QD130_DanhSach_CheckIn`
- Danh sách giám định, cập nhật hồ sơ: `GDBH_DanhSach`, `GDBH_UploadALL`, `GDBH_UploadALL_QD130`, `GDBH_CapNhatHSGuiGD`, `GDBH_CapNhat_ThuocDuyetBv01`, `GDBH_DSChinhSuaHSBADaGuiBV01`
- Xác nhận BV01: `ConfirmPatientBV01_*`, `ConfirmReportBV01_*`
- Chi tiết gửi kèm: `BHYT_ChiTietKQCLS`, `BHYT_ChiTietKQXN`, `BHYT_DienBienLamSang`
- Báo cáo BHYT: `BC_BHYT_19_20_21_79_80_TE`, `BC_BHYT_BangKeDVThem_BV01`, `BC_BHYT_TKChiPhiKCB_ICD`, `His_BC_Popupdate_QTBHYT`, `His_ChiPhiBHYTTra`
- Kiểm tra thẻ, import: `His_KiemTraThongTuyenBHYT`, `His_ImportFileXML`
- Cấu hình, DLL: thư mục `xml_4750`, `xml_4750_checkin`, `xml_9324`; `eMedicalPortalBHYT.dll`; `bh_config_file_vneid.xml`.

**Chức năng cần có:**
1. **Kiểm tra thông tuyến** khi tiếp đón (mục 6.1).
2. **Check-in** ngay khi tiếp nhận, sau khi thẻ hợp lệ (QĐ 130 và sửa đổi QĐ 4750; đối chiếu thời hạn gửi trong văn bản). Xem `flows.md`, luồng 2.
3. **Sinh bộ XML theo QĐ 130/QĐ 4750** cho mỗi đợt khám (mỗi MA_LK). Các bảng chính:

| Bảng | Nội dung | Lấy từ |
|---|---|---|
| XML1 | Tổng hợp KCB | Patient, Coverage, Encounter, Condition, tổng ChargeItem |
| XML2 | Chi tiết thuốc | MedicationRequest/MedicationDispense + ChargeItem |
| XML3 | Chi tiết DVKT, VTYT | ServiceRequest/Procedure + ChargeItem |
| XML4 | Chi tiết chỉ số CLS | Observation, DiagnosticReport |
| XML5 | Diễn biến lâm sàng | ClinicalImpression / ghi chú khám |
| XML7 | Giấy ra viện | Composition |
| XML8 | Tóm tắt HSBA | Composition |
| XML11 | Giấy chứng nhận nghỉ hưởng BHXH | Composition/DocumentReference |
| XML13 | Giấy chuyển tuyến | ServiceRequest (referral) + Composition |
| XML14 | Giấy hẹn khám lại | Appointment |
| XML6, 9, 10, 12, 15 | HIV, chứng sinh, nghỉ dưỡng thai, giám định y khoa, lao | Chỉ làm khi phòng khám có các dịch vụ này |

   > ⚠️ Danh sách bảng và trường **phải đối chiếu lại** với văn bản QĐ 130/QĐ-BYT, QĐ 4750/QĐ-BYT và các công văn hướng dẫn mới nhất. Bảng trên chỉ là khung. Tham khảo thêm cấu trúc trong thư mục `e.Medical/xml_4750`.

4. **Kiểm tra trước khi gửi (validator)**: trường bắt buộc, định dạng ngày (yyyyMMddHHmm), mã ICD hợp lệ, trùng giờ DVKT, bác sĩ có CCHN đúng phạm vi, thuốc đúng mã BHYT và giá thầu, thẻ còn hạn ngày khám.
5. **Gửi lên cổng giám định**:
   - Gửi từng hồ sơ hoặc gửi hàng loạt.
   - Lưu mã giao dịch và kết quả. Xử lý hồ sơ bị từ chối, chỉnh sửa, gửi lại.
   - Lưu lịch sử phiên bản đã gửi.
6. **Báo cáo quyết toán**: mẫu 19/20/21, 79a, 80a, mẫu C79… theo quy định hiện hành. Đối chiếu số liệu với cổng.
7. **Hồ sơ sức khỏe VNeID** (`BHYT_UploadHSGDBHYT_130_HSSK_VNeID`): đẩy dữ liệu sang hồ sơ sức khỏe điện tử, nếu bắt buộc.

**Hiện thực:**
- Gói `@viethuong/xml130` (TypeScript): bộ mapper từ FHIR Bundle sang XML (dùng `xmlbuilder2`), validator, và test bằng XML mẫu thật lấy từ e.Medical (đã ẩn danh).
- Bot `bot-xml130-build`, `bot-xml130-validate`, `bot-xml130-submit`. Kết quả lưu thành `Claim` (đại diện hồ sơ đề nghị thanh toán) và `ClaimResponse` (kết quả giám định), kèm `DocumentReference` chứa file XML đã gửi.
- Giao diện **Giám định BHYT**: danh sách MA_LK theo trạng thái (chưa tạo, lỗi kiểm tra, sẵn sàng, đã gửi, bị từ chối), xem chi tiết từng bảng, sửa nhanh, gửi lại.

### 5.10 Phẫu thuật thủ thuật, VLTL/PHCN, YHCT

**Form e.Medical:**
- PTTT: `PTTT_ThucHien`, `PTTT_EkipPTTT`, `PTTT_MauTuongTrinhPTTT`, `PTTT_DMLoai`, `EkipPTTT`, `VP_KhaiBaoDVKT_PTTTXM5`
- VLTL/PHCN: `VLTL_*`, `KB_PhieuLuongGia_PHCN`, `KB_VLTL_XemThongSoKyThuat`
- YHCT: `YHCT_*` (huyệt, vùng cơ thể, phác đồ huyệt), `YHCT_VLTL_ThucHien_Orthers`.

**Chức năng cần có:**
- Thực hiện PTTT: ekip (phẫu thuật viên, phụ, gây mê…), thời gian bắt đầu/kết thúc, phương pháp, tường trình theo mẫu, VTYT tiêu hao.
- VLTL: chỉ định liệu trình nhiều buổi. Mỗi buổi ghi KTV, giờ, vùng điều trị, cường độ, thông số máy. Có phiếu xác nhận thực hiện theo QĐ 3730.
- YHCT: phác đồ huyệt theo bệnh, chọn huyệt, điện châm/thủy châm/xoa bóp, phiếu theo dõi điều trị.

**Mô hình FHIR:**
- `Procedure`: `performer[]` với `function` là vai trò trong ekip; `performedPeriod`; `bodySite`; `usedReference` (VTYT); `report` (tường trình).
- `CarePlan` cho liệu trình VLTL/YHCT; mỗi buổi là một `Procedure` (`basedOn` trỏ CarePlan).
- CodeSystem huyệt và vùng cơ thể. `PlanDefinition` cho phác đồ huyệt.

### 5.11 (Đã chuyển) Khám sức khỏe → Luồng B

Toàn bộ KSK (cá nhân, định kỳ/đoàn, theo yêu cầu, lái xe…) đã chuyển sang **Phần III – Luồng B**. Không còn xử lý KSK trong Luồng A.

### 5.12 Tiêm chủng

**Form e.Medical:** `TiemChung_ThucHien`, `DuyetCapTiemChung`, `KB_TKeDanhSachHenTiemChung`, `ImmMenuTimes`; báo cáo `rptTiemChung`, `kb_phieusangloctiemchung`.

**Chức năng cần có:** phiếu khám sàng lọc trước tiêm, chỉ định vaccine, duyệt cấp vaccine từ kho, ghi nhận mũi tiêm (lô, vị trí, người tiêm), theo dõi phản ứng sau tiêm, hẹn mũi tiếp theo, thống kê lịch hẹn.

**Mô hình FHIR:**
- `Questionnaire` sàng lọc
- `ImmunizationRecommendation` (lịch)
- `Immunization` (`lotNumber`, `site`, `performer`)
- `AdverseEvent` (phản ứng)
- `Appointment` (hẹn mũi sau)

Phân hệ kho vaccine dùng chung với mục 5.7.

**Câu hỏi mở:** có cần liên thông Hệ thống thông tin tiêm chủng quốc gia không?

### 5.13 Hẹn khám, đặt lịch online, app bệnh nhân

**Form e.Medical:** `App_LichHenKB`, `App_ChiTietHenKB`, `His_View_DSHenKhamBenhOnline`, `His_SchedulesForDoctor`, `His_ChonBacSiLichLamViec`, `rptPhieuHenKhamBenh`; DLL `winsoftAppointmentOnline.dll`, `winsoftAppMobile.dll`.

**Chức năng cần có:** lịch làm việc bác sĩ, đặt hẹn tại quầy hoặc online, nhắc hẹn qua SMS/Zalo, check-in hẹn, app hoặc web bệnh nhân (xem kết quả, toa, lịch sử, hóa đơn).

**Mô hình FHIR:** dùng `Schedule`, `Slot`, `Appointment` và gói `@medplum/react-scheduling`.

> Theo quy tắc Medplum: **không tạo Slot cho giờ trống**. Lịch trống là ngầm định; chỉ tạo Slot cho giờ đã đặt hoặc bị khóa.

App bệnh nhân có thể khởi đầu từ `examples/foomedical`.

### 5.14 CSKH: SMS, email, ưu đãi, người giới thiệu

**Form e.Medical:** `CSKH_*`, `KB_SendSMSContent`, `EntryEmail`, `His_NguoiGioiThieu`, `ConfirmDiscountIntro`, `ConfirmDiscountDoctor*`; DLL `eMedicalSMS.dll`, `iHISSendSMS.dll`.

**Chức năng cần có:**
- Gửi SMS brandname hoặc Zalo ZNS: nhắc hẹn, có kết quả, chúc mừng sinh nhật, chương trình khuyến mãi.
- Danh sách bệnh nhân theo bộ lọc để chăm sóc.
- Theo dõi hoa hồng người giới thiệu và bác sĩ chỉ định.

**Mô hình FHIR:**
- `Communication`, `CommunicationRequest` (nhắc lịch).
- Bot gửi qua API nhà mạng/ZNS.
- `Basic` hoặc bảng viethuong-core cho cấu hình hoa hồng.

### 5.15 Giấy tờ: chuyển tuyến, nghỉ hưởng BHXH, ra viện, hội chẩn, tử vong

**Form e.Medical:** `His_ChuyenVien`, `KB_InGiayChuyenTuyen`, `BC_KB_SoNghiHuongBHXH`, `KB_GiayXinRaVien`, `KB_BienBanHoiChan`, `KB_BienBanTuVong`, `His_DMDonVi_CapGiayNghiHuongBHXH`, `rptGiayCV`, `rpt_kb_capgiaynghihuongbhxh`; cấu hình `kb_giaynghihuongbhxh.xml`, `kb_sobaocaonghihuongbhxh*.xml`.

**Hiện thực:**
- Mỗi loại giấy là một `Composition`, gồm section có cấu trúc và `DocumentReference` PDF.
- Giấy chuyển tuyến dùng thêm `ServiceRequest` (referral).
- Giấy nghỉ hưởng BHXH:
  - Cần liên thông lên cổng BHXH, có mẫu XML riêng (bảng XML11 hoặc API giấy chứng nhận).
  - Cần **ký số** của người có thẩm quyền.
  - **Câu hỏi mở:** dùng chữ ký số nào (USB token hay ký số từ xa/remote signing)?

### 5.16 Dược lâm sàng: ADR, ATC, ABC/VEN

**Form e.Medical:** `PhanTich*`, `PTABC*`, `PhanTichADR`, `PatientsADR`, `CacPhanTichLienQuanABC`, `Duoc_ATC_ICD10`, `Duoc_BCThuocKhangSinh`; báo cáo `rptThongKeABC`, `rptThongKeVEN`, `rptThongKeMaTran`, `rptADR_*`, `rptTongKetADR`, `rptTongKetSST`.

**Hiện thực:**
- ADR: dùng `AdverseEvent` + form báo cáo phản ứng có hại (mẫu của Trung tâm DI&ADR quốc gia).
- Phân tích ABC/VEN/ma trận, chỉ số kê đơn, tỷ lệ kháng sinh: là truy vấn báo cáo trên kho dữ liệu (mục 7). Không cần màn hình nhập liệu.
- Phân loại VEN cho từng thuốc: extension trên `Medication`.

### 5.17 Sổ sách và báo cáo y tế công: SKSS, bệnh truyền nhiễm, tai nạn thương tích, hoạt động KCB

**WinSoft:**
- SKSS: `KBSoDe`/`KBSode`, `KBSoKhamThai`, `KBSoPhaThai`; menu `KB_SKSS`, `SoSinhDe`, `SoKhamThai`, `SoPhaThai`
- Bệnh truyền nhiễm: `BC_DMDC_BenhTruyenNhiem`; menu `KB_BTNGD`
- Tai nạn thương tích: `KB_ThongTinTNTT`, `His_DMTNTT`, `KB_TK_DanhsachTNTT`; menu `KB_TNTT`, `TK_DS_TNTT`
- Hoạt động KCB: `KB_BC_TK_KCB_7925_TT_142013`, `KB_BC_TK_KCB_TT_142013_New2020`; menu `KB_HDKCB`, `TK_KCB_ThongTu14_2013`.

**Chức năng cần có:**
- **SKSS:**
  - Khám thai: tuổi thai, ngày dự sinh, lần khám, xét nghiệm thai.
  - Sổ đẻ, sổ phá thai, kế hoạch hóa gia đình (nếu có).
  - Đây cũng là **nguồn dữ liệu cho liên thông SKBMTE/SKSS** (6.5) mà anh/chị đang phụ trách. Dữ liệu phải nhập có cấu trúc ngay khi khám, không phải gõ lại để báo cáo.
- **Bệnh truyền nhiễm:** khi bác sĩ chẩn đoán ICD thuộc danh mục bệnh truyền nhiễm phải báo cáo, hệ thống cảnh báo và tạo phiếu báo cáo. Có báo cáo định kỳ theo biểu mẫu y tế dự phòng.
- **Tai nạn thương tích:** khi Encounter có lý do là tai nạn thương tích, ghi nhận nguyên nhân, nơi xảy ra, bộ phận bị thương; thống kê theo biểu mẫu.
- **Hoạt động KCB:** số lượt khám, cơ cấu bệnh tật (ICD) theo biểu mẫu thống kê hiện hành. WinSoft đang dùng TT 14/2013 nên **phải kiểm tra văn bản thay thế**.

**Mô hình FHIR:**
- Khám thai: `Observation` (category `pregnancy`), `Condition` (thai kỳ), `EpisodeOfCare` (theo dõi thai kỳ).
- Thủ thuật sản khoa: `Procedure`.
- Báo cáo bệnh truyền nhiễm: `Communication`/`DocumentReference`. Danh sách ICD phải báo cáo lưu trong `ValueSet`.
- Tai nạn thương tích: Questionnaire riêng → `Observation`.
- Báo cáo tổng hợp: sinh từ kho dữ liệu (mục 7).

### 5.18 App quản lý và tiện ích khác

**WinSoft:**
- App quản lý xem doanh thu: `App_LienThong_ThongKeDoanhThuNgay`, menu `BC_AppMobile_LTBaoCaoTKDTNgay` (DLL `winsoftAppMobile.dll`)
- Phiếu giữ xe: `VP_PhieuGiuXe`
- Thống kê nhanh tiếp nhận: `TiepNhan_ThongKeNhanh`.

**Chức năng cần có:**
- **Dashboard quản lý** (web, dùng tốt trên điện thoại): doanh thu ngày, lượt khám, KSK, theo từng cơ sở và toàn chuỗi. Phân quyền theo vai trò ban giám đốc.
- **Phiếu giữ xe**: in kèm phiếu STT nếu cơ sở còn dùng.
- Mục `AmountVirtual` trên menu WinSoft chưa rõ chức năng → hỏi người dùng (danh mục chức năng).

> **Danh mục đầy đủ:** toàn bộ 670 mục (form + menu) của WinSoft được map trong `winsoft-danh-muc-chuc-nang.md` (bản theo dõi: `winsoft-chuc-nang.csv`).

---

# PHẦN III – LUỒNG B: KHÁM SỨC KHỎE (theo quy định Bộ Y tế)

> ⚠️ **Cập nhật 2026-11-23 (P-2):** giai đoạn hiện tại làm **KSK giống WinSoft hoàn toàn** (form `KSK_*`, `HoSoNgoaiTru_KSK_CTy`, KSK công ty). Nội dung Phần III dưới đây (mẫu TT 25/2026, `apps/ksk`, V1–V10, ký số, liên thông cổng) chuyển sang **giai đoạn Sau parity**. Xem `docs/parity/README.md` mục 1b.

> **`Đã chốt` (2026-11-18):** KSK là một luồng nghiệp vụ riêng. Luồng này **không** làm theo WinSoft mà làm theo các quy định của BYT. Sơ đồ ở `flows.md` Phần B (mục 11).
>
> Luồng B **dùng lại từ Phần I và Luồng A**:
> - Hồ sơ bệnh nhân (Patient)
> - Phân quyền theo cơ sở
> - Xét nghiệm, CĐHA (5.4, 5.5)
> - Thu ngân, quyển sổ, hóa đơn điện tử (5.8)
> - Danh mục dịch vụ, giá
>
> Luồng B **có riêng**: biểu mẫu, quy tắc kết luận, giấy KSK, ký số, liên thông, báo cáo, hàng đợi, dãy số. Luồng B **không dính** BHYT/XML 130, kê toa hay kho dược (trừ VTTH cho CLS).

## 5B.1 Căn cứ pháp lý

> ⚠️ Bảng dưới đây tổng hợp từ nguồn thứ cấp (tháng 11/2026). Trước khi dựng từng biểu mẫu, **phải đối chiếu văn bản gốc và phụ lục mẫu**, rồi ghi số hiệu và ngày hiệu lực vào `Questionnaire.version`/`effectivePeriod`.

| Văn bản | Nội dung dùng cho hệ thống | Ghi chú |
|---|---|---|
| Luật Khám bệnh, chữa bệnh 15/2023/QH15; NĐ 96/2023/NĐ-CP | Cơ sở pháp lý chung về KSK | |
| **TT 32/2023/TT-BYT**, chương KSK (Điều 31–38) | Nguyên tắc KSK, chi phí, hồ sơ (Điều 34), nội dung khám (Điều 36), cấp và lưu giấy (Điều 38) | Giấy cấp 01 bản cho người khám, 01 bản lưu tại cơ sở. Giá trị theo Điều 38 (thường 12 tháng kể từ ngày ký kết luận) |
| **TT 25/2026/TT-BYT** (30/6/2026), sửa đổi TT 32/2023 | **Thay các mẫu tại Phụ lục XXIV**, sửa nội dung khám (Điều 36) | Phần mẫu giấy và nội dung khám có hiệu lực 01/7/2026, phần còn lại từ 15/8/2026. **Hệ thống chỉ làm theo mẫu mới** |
| TT 32/2023, Phụ lục XXIV | Mẫu 01 (trẻ < 6 tuổi), Mẫu 02 (6 đến < 18 tuổi), mẫu cho người ≥ 18 tuổi, Mẫu 04 (KSK tâm thần), mẫu KSK định kỳ | Số hiệu chính xác của từng mẫu sau TT 25/2026: `TODO-VERIFY` |
| TT 32/2023, Phụ lục XXV | Danh mục khám chuyên khoa phụ sản cho lao động nữ khi KSK định kỳ | |
| **TT 36/2024/TT-BYT** (hiệu lực 01/01/2025) | KSK người lái xe, người điều khiển xe máy chuyên dùng; KSK định kỳ lái xe ô tô; CSDL sức khỏe người lái xe | 3 nhóm tiêu chuẩn theo hạng bằng. Giấy có giá trị 12 tháng |
| CV 874/BYT-KCB (2023) và các văn bản Đề án 06 | Ký số và chuyển dữ liệu **giấy KSK lái xe** lên **Cổng giám định BHYT** | Cần đặc tả kỹ thuật bản tin và chứng thư số |
| QĐ 2062 (theo tài liệu schema nội bộ) | Cổng KSK BYT nhận **phiếu KSK Phụ lục 01**, mã mẫu `18`/`19`/`20` theo tuổi | Cần file `MAP-KSK-VS-DB-SCHEMA.md` và đặc tả cổng. Đối chiếu số hiệu QĐ: `TODO-VERIFY` |
| QĐ 1266/QĐ-BYT (2020), TT 22/2017/TT-BYT, TT 42/2025/TT-BYT… | KSK cán bộ, thuyền viên, người điều khiển phương tiện đường sắt… | **Chỉ làm khi cơ sở được phép và có nhu cầu** (giai đoạn sau) |
| TT 53/2017/TT-BYT | Thời hạn lưu trữ hồ sơ KSK | Áp dụng cho chính sách lưu trữ |

## 5B.2 Các loại KSK hệ thống hỗ trợ

| Mã loại (`Encounter.serviceType`) | Loại KSK | Mẫu | Phân loại sức khỏe? | Liên thông | Giai đoạn |
|---|---|---|---|---|---|
| `ksk-nguoi-lon` | KSK người từ đủ 18 tuổi (đi làm, đi học, hồ sơ) | Mẫu ≥ 18 tuổi (PL XXIV, TT 25/2026) | Có | Cổng KSK BYT, mẫu `20`* | B1 |
| `ksk-theo-yeu-cau` | KSK theo yêu cầu (một vài chuyên khoa) | Phiếu theo yêu cầu | **Không**, chỉ kết luận từng chuyên khoa | Không | B1 |
| `ksk-dinh-ky` | KSK định kỳ người lao động (cá nhân hoặc đoàn) | Mẫu KSK định kỳ + PL XXV (nữ) | Có | Theo quy định* | B2 |
| `ksk-lai-xe` | KSK lái xe, xe máy chuyên dùng | Mẫu TT 36/2024 | Kết luận **đủ / không đủ** theo nhóm 1/2/3 | **Cổng giám định BHYT**, ký số | B3 |
| `ksk-6-18` | KSK người từ 6 đến dưới 18 tuổi | Mẫu 02 | Có | Cổng KSK BYT, mẫu `19`* | B4 |
| `ksk-duoi-6` | KSK trẻ dưới 6 tuổi | Mẫu 01 | Theo mẫu | Cổng KSK BYT, mẫu `18`* | B4 |
| `ksk-tam-than` | KSK tâm thần | Mẫu 04 | Theo mẫu | `TODO-VERIFY` | B4 (nếu cơ sở được phép) |
| `ksk-nganh-*` | Ngành đặc thù | Theo thông tư ngành | Theo thông tư | Theo thông tư | Sau B4, tùy nhu cầu |

\* Cách map mã mẫu `18/19/20` của cổng sang mẫu nào phải xác nhận lại từ đặc tả cổng (câu hỏi KB-4).

## 5B.3 Vai trò và phân quyền riêng của KSK

Các vai trò dưới đây bổ sung cho bảng 3.2. Mọi vai trò vẫn bị giới hạn theo cơ sở (`%organization`). Thay cho cờ `Employee.PermissionModule_KSK` của WinSoft.

| Vai trò | Quyền chính | Ghi chú |
|---|---|---|
| Tiếp đón KSK | Patient, Encounter `ksk-*`, QuestionnaireResponse (phần tự khai), Media (ảnh chân dung), Task hàng đợi KSK | Không thấy Encounter KCB nếu không cần (tùy chọn) |
| Điều phối đoàn KSK | Contract, Group, Account công ty; xem tiến độ cả đoàn | |
| Bác sĩ chuyên khoa KSK | Ghi kết quả và phân loại **chuyên khoa mình** trong QuestionnaireResponse | Ghi lại người khám và thời gian từng khối (Provenance) |
| **Người kết luận KSK** | Kết luận, phân loại sức khỏe, ký giấy | Điều kiện người kết luận phải theo quy định (`TODO-VERIFY`). Lưu thành `PractitionerRole` code `nguoi-ket-luan-ksk` + `qualification`, có thể giới hạn theo loại KSK (ví dụ chỉ lái xe) |
| Ký số / phát hành giấy | Gọi dịch vụ ký số, phát hành, hủy giấy | Có thể trùng với người kết luận |
| Phụ trách liên thông KSK | Xem hàng đợi gửi cổng, gửi lại, xử lý lỗi | |
| Quản lý KSK cơ sở | Toàn bộ dữ liệu KSK của cơ sở, báo cáo, hủy giấy | |

## 5B.4 Danh mục và cấu hình riêng của KSK

| Danh mục | Biểu diễn | Ghi chú |
|---|---|---|
| **Biểu mẫu KSK** (mỗi mẫu, mỗi phiên bản thông tư) | `Questionnaire` (`url` cố định, `version` = số thông tư + ngày hiệu lực, `effectivePeriod`) | Hồ sơ cũ giữ tham chiếu đúng phiên bản. Không bao giờ sửa một Questionnaire đã dùng; muốn đổi thì tạo phiên bản mới |
| **Bộ khám bắt buộc** theo mẫu (chuyên khoa + CLS) | `PlanDefinition` → `ActivityDefinition` | Ví dụ: XN ma túy cho lái xe; phụ sản cho nữ (định kỳ) |
| Tiêu chuẩn phân loại sức khỏe | `CodeSystem` `…/phan-loai-suc-khoe` | Giá trị theo văn bản hiện hành: `TODO-VERIFY` |
| Nhóm tiêu chuẩn lái xe và hạng bằng | `CodeSystem` `…/nhom-tieu-chuan-lai-xe` (1/2/3) + `ConceptMap` hạng bằng → nhóm | Theo TT 36/2024 |
| Kết luận lái xe | `CodeSystem` (đủ / không đủ / đủ có điều kiện nếu có) | `TODO-VERIFY` |
| Gói KSK và giá | `PlanDefinition` (gói) + `ChargeItemDefinition` | Dùng chung bảng giá của 5.8, nhưng **không có giá BHYT** |
| Dãy số giấy KSK | viethuong-core `doc_sequence(organization, loai_ksk, nam)` | Riêng từng cơ sở, từng loại; cấp số nguyên tử khi phát hành |
| Mẫu in | Template HTML theo đúng khổ/bố cục của mẫu quy định, có ô ảnh để đóng dấu giáp lai | `packages/print-templates/ksk/*` |

## 5B.5 Mô hình dữ liệu FHIR

```text
Encounter (serviceType = ksk-*, serviceProvider = cơ sở, account = Account cá nhân hoặc công ty)
 ├─ QuestionnaireResponse (questionnaire = mẫu@version)   ← toàn bộ phiếu: tự khai + từng chuyên khoa + kết luận
 │    └─ (trích sang) Observation: sinh hiệu, thị lực, thính lực… để thống kê và tái sử dụng
 ├─ ServiceRequest (theo PlanDefinition của mẫu) → DiagnosticReport/Observation (XN, CĐHA dùng chung luồng A)
 ├─ Media (ảnh chân dung, securityContext = Encounter)
 ├─ Provenance (ai khám khối nào, khi nào; chữ ký người kết luận)
 ├─ Composition "Giấy KSK"
 │    identifier = số giấy (dãy số 5B.4); status final; attester = người kết luận
 │    relatesTo.replaces → Giấy cũ khi hủy rồi cấp lại
 ├─ DocumentReference (PDF đã ký số, docStatus final; hash/serial chứng thư)
 └─ Task (liên thông cổng: requested → completed/failed, output = mã tiếp nhận)

KSK đoàn:
Organization (công ty, type = khach-hang-ksk) ─ Contract (hợp đồng) ─ Group (danh sách NV) ─ Account (công nợ)
```

**Quy tắc lưu trữ:**
- Toàn bộ nội dung phiếu nằm trong **một** `QuestionnaireResponse` theo đúng cấu trúc mẫu, để in lại và liên thông chính xác.
- Các chỉ số cần thống kê được trích sang `Observation`. Chọn **một** cơ chế trích: SDC `templateExtract` **hoặc** Bot. Không dùng cả hai, tránh ghi trùng.

## 5B.6 Nghiệp vụ chi tiết

### 5B.6.1 KSK cá nhân (≥ 18 tuổi, 6–18 tuổi, dưới 6 tuổi)

1. **Tiếp đón KSK:**
   - Quét CCCD, chụp ảnh chân dung (webcam).
   - Chọn mục đích. Hệ thống **tự chọn mẫu** theo tuổi và mục đích (`flows.md` 11.1). Nhân viên không được chọn sai nhóm tuổi.
   - Với trẻ em: ghi thông tin người giám hộ (`RelatedPerson`).
2. **Phần tự khai:** người khám tự khai tiền sử trên máy tính bảng/kiosk, hoặc tiếp đón nhập theo lời khai. Người khám xác nhận (ký trên màn hình hoặc ký trên giấy in).
3. **Thu tiền trước:** cá nhân đóng trọn gói tại thu ngân (dùng 5.8, đối tượng KSK, không BHYT).
4. **Khám theo khối:**
   - Hệ thống sinh danh sách khối khám và CLS bắt buộc của mẫu.
   - Màn hình **điều phối** hiển thị người khám đã/chưa qua khối nào. Người khám đi theo thứ tự phòng trống.
5. **Bác sĩ chuyên khoa:** chỉ nhập phần của chuyên khoa mình trên cùng phiếu. Mỗi phần ghi người khám và thời gian.
6. **CLS:** dùng luồng XN/CĐHA của Luồng A. Kết quả tự điền vào phiếu.
7. **Kết luận:** người kết luận chỉ mở được hồ sơ khi đã đủ khối bắt buộc (5B.7). Sau đó phân loại sức khỏe theo tiêu chuẩn.
8. **Phát hành:**
   - Cấp số giấy, dựng `Composition`, render PDF đúng mẫu.
   - **Ký số**.
   - In giấy, dán ảnh, đóng dấu giáp lai.
   - Giao 01 bản cho người khám, lưu 01 bản.
9. **Liên thông:** nếu loại giấy thuộc diện phải gửi cổng thì gửi (5B.8).

### 5B.6.2 KSK định kỳ và KSK đoàn (hợp đồng công ty)

**Form e.Medical tương ứng:**
- Công ty, hợp đồng, gói: `KSK_Company`, `KSK_HopDong`, `KSK_DanhSachHopDong`, `KSK_DMGoiKSK`, `KSK_ChucVu`, `KSK_DMPhongNhanVienCongTy`
- Nhân viên, duyệt: `KSK_ThemMoiNhanVien_FileExcel`, `KSK_DuyetHS_KSK_NhanVien`, `KSK_DuyetChiTietGoiDVNhanVien`
- Kết quả, in, đồng bộ: `KSK_Lab_*`, `KSK_InHoSoTraKetQua`, `KSK_DongBoHIS`
- Thanh toán, báo cáo: `KSK_PayContract`, `KSK_BC_*`
- Khác: `HoSoNgoaiTru_KSK_CTy`, `KBSo_KSK_ThongKe_DVKSK`.

Các form này chỉ dùng để tham khảo màn hình. **Nội dung khám làm theo mẫu BYT**, không theo WinSoft.

**Chức năng cần có:**
- **Hợp đồng:**
  - Công ty, số người, giá trị, thời hạn.
  - Gói theo giới tính, độ tuổi, vị trí công việc (có thể thêm xét nghiệm nghề nghiệp).
  - Hình thức khám tại phòng khám hoặc lưu động.
  - Người phụ trách hợp đồng.
- **Danh sách nhân viên:**
  - Import Excel. Hệ thống tự ghép Patient theo CCCD, nếu không có CCCD thì ghép theo họ tên + ngày sinh và báo nghi trùng.
  - Gán gói tự động theo giới/tuổi/vị trí. Nữ tự thêm khám phụ sản theo PL XXV.
- **Ngày khám:**
  - In sẵn phiếu và barcode theo danh sách.
  - Tiếp đón theo STT đoàn. Bảng **tiến độ đoàn** (bao nhiêu người đã xong từng khối).
- **Ngoài gói:** chỉ định thêm thì người khám tự trả (thu ngay) hoặc công ty trả (người phụ trách hợp đồng duyệt).
- **Kết quả:**
  - Kết luận, phân loại từng người. In sổ/giấy hàng loạt, ký số hàng loạt.
  - **Báo cáo tổng hợp cho công ty**: phân loại sức khỏe, tỷ lệ bệnh lý theo nhóm, danh sách cần khám chuyên sâu.
- **Quyết toán:** nghiệm thu số người thực khám, `Invoice` gửi công ty, hóa đơn điện tử, theo dõi công nợ.

**Lưu động (nếu có):** tạo "điểm khám" tạm (`Location` type `luu-dong`). **Câu hỏi mở KB-6:** có cần nhập liệu khi mất mạng không.

### 5B.6.3 KSK theo yêu cầu

- Chỉ khám các chuyên khoa người khám yêu cầu. Mỗi chuyên khoa có kết luận riêng. **Không phân loại sức khỏe** (Điều 36 sửa đổi).
- Hệ thống **khóa trường phân loại** trên mẫu này để không phân loại nhầm.

### 5B.6.4 KSK lái xe (TT 36/2024)

- Chọn **hạng bằng**. Hệ thống tự suy ra **nhóm tiêu chuẩn** (1/2/3) và bộ khám bắt buộc, trong đó có xét nghiệm ma túy theo quy định. Nồng độ cồn chỉ làm khi có chỉ định.
- Kết luận đủ hoặc không đủ điều kiện theo nhóm. Giấy có giá trị 12 tháng.
- **Ký số bắt buộc** trước khi gửi **Cổng giám định BHYT** (luồng `flows.md` 11.4). Chỉ coi là hoàn tất khi có mã tiếp nhận.
- Hủy giấy đã gửi: phải gửi thông báo hủy lên cổng nếu đặc tả có hỗ trợ (`TODO-VERIFY`).

### 5B.6.5 KSK tâm thần, ngành đặc thù

- Chỉ bật khi cơ sở **đủ điều kiện** theo quy định. Cấu hình bật/tắt **theo từng cơ sở** (`HealthcareService` của cơ sở chỉ liệt kê các loại KSK được phép).
- Mẫu và bộ khám theo văn bản ngành. Làm sau giai đoạn B4.

## 5B.7 Quy tắc kiểm soát

Bot `bot-ksk-validate` chạy trước khi kết luận và trước khi phát hành giấy:

| # | Quy tắc | Mức |
|---|---|---|
| V1 | Mẫu khớp tuổi tại ngày khám và khớp mục đích | Chặn |
| V2 | Đủ **mọi** khối chuyên khoa và CLS bắt buộc theo `PlanDefinition` của mẫu | Chặn kết luận |
| V3 | Mỗi khối chuyên khoa có người khám đủ điều kiện (PractitionerRole/CCHN đúng chuyên khoa) | Chặn |
| V4 | Người kết luận có vai trò `nguoi-ket-luan-ksk` hợp lệ cho loại KSK đó | Chặn |
| V5 | Có ảnh chân dung (với mẫu yêu cầu ảnh) | Chặn phát hành |
| V6 | KSK theo yêu cầu: trường phân loại sức khỏe phải trống | Chặn |
| V7 | Lái xe: hạng bằng → nhóm tiêu chuẩn nhất quán; có kết quả XN bắt buộc | Chặn |
| V8 | Giấy đã ký số: không cho sửa. Chỉ được hủy (có lý do) rồi cấp giấy mới | Chặn |
| V9 | Người khám đã có giấy cùng loại còn hiệu lực ở cơ sở này | Cảnh báo |
| V10 | Hồ sơ KSK chưa thu đủ tiền (cá nhân) hoặc chưa thuộc hợp đồng hiệu lực (đoàn) | Chặn phát hành |

## 5B.8 Ký số và liên thông

| Kênh | Dữ liệu | Thời điểm | Bot |
|---|---|---|---|
| **Cổng giám định BHYT** | Giấy KSK lái xe đã ký số | Ngay sau khi ký | `bot-ksk-laixe` |
| **Cổng KSK BYT** (Phụ lục 01, mẫu `18/19/20`) | Phiếu KSK theo tuổi | Sau khi phát hành (tùy quy định) | `bot-ksk-byt` |
| VNeID / sổ sức khỏe điện tử | Theo lộ trình quy định | `TODO-VERIFY` | Sau |
| Dịch vụ ký số | PDF giấy KSK | Khi phát hành | `bot-ky-so` (dùng chung với 5.15) |

**Lợi thế so với WinSoft:** schema iHIS cho thấy WinSoft **không có bảng phiếu KSK đủ trường**, phải ghép tạm từ `p_130_xml1` + `SurviveSign` + `ClinicInformation`. Trên Medplum, `QuestionnaireResponse` đã có đủ toàn bộ trường của mẫu, nên bản tin liên thông được sinh trực tiếp và đầy đủ.

**Quy tắc chung:**
- Mọi lần gửi đều lưu request/response.
- Gửi lỗi thì tạo `Task` để gửi lại.
- Không tự đoán định dạng; chỉ làm theo đặc tả chính thức.

## 5B.9 Thu tiền và công nợ KSK

- Đối tượng **KSK**: không bao giờ dùng Coverage BHYT. Bot chặn nếu có ai gắn Coverage BHYT vào Encounter `ksk-*`.
- **Cá nhân:** thu trọn gói trước khi khám (cổng thanh toán, `flows.md` 4). Chỉ định thêm thì thu thêm.
- **Đoàn:** mọi ChargeItem tính vào `Account` của hợp đồng. Phần ngoài gói do NV tự trả thì vào Account cá nhân.
- Đơn giá và gói lấy từ bảng giá KSK riêng. Hóa đơn điện tử xuất cho cá nhân hoặc công ty.
- **Theo dõi doanh thu KSK tách khỏi KCB** trong mọi báo cáo.

## 5B.10 Báo cáo KSK

| Báo cáo | Nguồn | Ghi chú |
|---|---|---|
| Sổ KSK (danh sách người khám, loại, kết luận, số giấy) | Encounter + Composition | Đáp án đối chiếu: SP `p_baocao_view_tk_dvksk_soksk` của iHIS |
| Thống kê giấy KSK đã cấp / hủy / cấp lại theo loại, theo người kết luận | Composition | Phục vụ thanh tra |
| Tình trạng liên thông (đã gửi / lỗi / chờ) | Task | Theo ngày |
| Báo cáo tổng hợp sức khỏe cho công ty | QuestionnaireResponse + Observation | Theo hợp đồng |
| Tiến độ đoàn | Task / ServiceRequest | Realtime trong ngày khám |
| Doanh thu, công nợ KSK | ChargeItem / Invoice / viethuong-core | Tách khỏi KCB |
| Báo cáo gửi cơ quan quản lý (nếu được yêu cầu, ví dụ danh sách cơ sở/khối lượng KSK lái xe) | Tổng hợp | Theo biểu mẫu từng đợt |

## 5B.11 Giao diện riêng

| Màn hình | Người dùng | Điểm chính |
|---|---|---|
| Tiếp đón KSK | Tiếp đón KSK | Quét CCCD, chụp ảnh, chọn mục đích, tự chọn mẫu, in phiếu |
| Kiosk tự khai | Người khám | Phần tiền sử, ký xác nhận |
| Bảng điều phối | Điều phối/tiếp đón | Ai đang ở khối nào, khối nào đang trống, cảnh báo người chờ lâu |
| Khám chuyên khoa KSK | BS chuyên khoa | Chỉ mở phần chuyên khoa của mình trên phiếu; xem kết quả CLS |
| Kết luận KSK | Người kết luận | Xem toàn phiếu, chạy validator, phân loại, ký |
| Phát hành và in | Ký số/phát hành | Ký hàng loạt, in đúng mẫu, hủy/cấp lại |
| Quản lý hợp đồng/đoàn | Điều phối đoàn | Hợp đồng, import NV, tiến độ, báo cáo công ty |
| Liên thông KSK | Phụ trách liên thông | Hàng đợi, gửi lại, lỗi |

Đề xuất làm thành **một ứng dụng riêng** `apps/ksk`. Ứng dụng dùng chung thư viện component với `apps/his` nhưng có menu và luồng riêng. Như vậy người dùng KSK không phải đi qua giao diện KCB.

## 5B.12 Dữ liệu KSK cũ trong iHIS

| Nguồn iHIS | Tình trạng | Xử lý |
|---|---|---|
| `bn_ksk` | Danh sách người, không phải phiếu khám | Migrate thành Patient (ghép theo `MABN_PM`). Không tạo phiếu |
| `PatientReceive.KSK_*` | Probe 2026-07-31: **chưa có hồ sơ gắn cờ** | Không cần migrate |
| `ServicePackage.isGoiKSK`, `SuggestedServiceReceipt.KSK_*` | Gói và chỉ định KSK | Tham khảo để dựng gói/giá. Không migrate lịch sử |
| `SurviveSign`, `View_HSBA_Medical` | Sinh hiệu | Theo Phụ lục D |
| `p_baocao_view_tk_dvksk_soksk` | Sổ KSK | Dùng làm đáp án đối chiếu báo cáo sổ KSK |

**Kết luận:** dữ liệu KSK cũ rất ít, nên Luồng B gần như **khởi đầu sạch**. Đây là lý do có thể cho Luồng B chạy thật sớm (5B.13).

## 5B.13 Lộ trình riêng của Luồng B

Luồng B chạy **song song** với Luồng A sau Giai đoạn 0. Cần ít nhất 1 lập trình viên chuyên cho Luồng B.

| GĐ | Nội dung | Phụ thuộc | Thời gian ước | Tiêu chí nghiệm thu |
|---|---|---|---|---|
| **B1** | `apps/ksk` khung; mẫu ≥ 18 tuổi + KSK theo yêu cầu; tự chọn mẫu; phiếu một QuestionnaireResponse; validator V1–V6; kết luận; in đúng mẫu; thu tiền cá nhân | GĐ 0. XN/CĐHA: ban đầu **nhập tay kết quả**, chưa cần nối máy | 2 tháng | 20 hồ sơ thử in ra giống mẫu TT 25/2026; không kết luận được khi thiếu khối; KSK theo yêu cầu không phân loại được |
| **B2** | Hợp đồng, import NV, gói tự động, PL XXV, bảng điều phối đoàn, in và ký hàng loạt, báo cáo công ty, công nợ | B1, thu ngân cơ bản (5.8) | 1,5 tháng | Đoàn thử 50 người: import → khám → kết luận → báo cáo công ty → Invoice, không sai người |
| **B3** | KSK lái xe: hạng bằng → nhóm, XN bắt buộc, **ký số**, `bot-ksk-laixe` gửi Cổng giám định BHYT | B1; chứng thư số; đặc tả cổng | 1–1,5 tháng | Gửi thử thành công trên môi trường thử; giấy đã ký không sửa được |
| **B4** | Mẫu 01, Mẫu 02; cổng KSK BYT (`bot-ksk-byt`); Mẫu 04 tâm thần (nếu được phép); toàn bộ báo cáo KSK | B1; đặc tả cổng KSK BYT | 1–1,5 tháng | Liên thông thử thành công cho đủ 3 mẫu tuổi |

**Tổng Luồng B:** khoảng 5,5–6,5 tháng.

**Đề xuất go-live sớm:** đưa Luồng B vào dùng thật tại một cơ sở ngay sau B1/B2, trong khi KCB vẫn chạy trên WinSoft.
- Ưu điểm: có kết quả sớm; WinSoft vốn yếu ở mảng KSK; không đụng BHYT.
- Nhược điểm: trong một giai đoạn sẽ có 2 hệ thống song song (hồ sơ bệnh nhân, thu ngân tách). Chấp nhận được vì thu tiền KSK đã tách riêng.
- **Câu hỏi mở KB-7.**

## 5B.14 Câu hỏi mở của Luồng B

| # | Câu hỏi | Chặn |
|---|---|---|
| KB-1 | Mỗi cơ sở đang và sẽ làm những loại KSK nào (người lớn, trẻ em, định kỳ, lái xe, tâm thần, ngành)? Có giấy phép/đủ điều kiện cho loại nào? | 5B.2, 5B.6.5 |
| KB-2 | Ai là người kết luận KSK ở từng cơ sở? Có giới hạn theo loại KSK không? | 5B.3, V4 |
| KB-3 | Bản gốc TT 25/2026 + các mẫu Phụ lục XXIV mới (file Word/PDF) để dựng biểu mẫu chính xác | B1 |
| KB-4 | Đặc tả cổng KSK BYT (QĐ 2062, Phụ lục 01, mã mẫu 18/19/20) và file `MAP-KSK-VS-DB-SCHEMA.md` | B4 |
| KB-5 | Đặc tả bản tin giấy KSK lái xe lên Cổng giám định BHYT + chứng thư số của cơ sở/người kết luận đang dùng | B3 |
| KB-6 | Có khám đoàn lưu động không? Có cần nhập offline không? | B2 |
| KB-7 | Đồng ý go-live Luồng B trước, song song với WinSoft cho KCB? | 5B.13 |
| KB-8 | Ảnh chân dung: chụp tại chỗ hay nhận ảnh người khám mang theo (scan)? | B1 |

---

# PHẦN IV – TÍCH HỢP, BÁO CÁO, TRIỂN KHAI (cả hai luồng)

## 6. Liên thông bên ngoài

Tất cả liên thông được viết thành **Medplum Bot**. Thông tin đăng nhập lưu trong **Project Secrets**, không hard-code.

Mỗi lần gọi API đều phải ghi log: lưu request/response vào `AuditEvent` hoặc `DocumentReference`. Lỗi được đưa vào hàng đợi thử lại (dùng `Task`).

| # | Hệ thống | Mục đích | Ghi chú triển khai |
|---|---|---|---|
| 6.1 | **Cổng giám định BHYT (BHXH VN)**: tra cứu thông tuyến, lịch sử KCB | Kiểm tra thẻ khi tiếp đón | Cần tài khoản cơ sở KCB và tài liệu API chính thức do BHXH cấp. Dùng lại cấu hình đang có trong e.Medical (`configiHIS.xml`, `eMedicalPortalBHYT.dll`) để biết endpoint |
| 6.2 | Cổng giám định BHYT: **check-in**, **gửi XML 130** | Thanh toán BHYT | Xem mục 5.9 |
| 6.3 | **Đơn thuốc quốc gia** | Gửi đơn thuốc ngoại trú, nhận mã đơn | Cần tài khoản cơ sở và mã liên thông của từng bác sĩ. Có các bản API theo quy định về kê đơn điện tử; kiểm tra phiên bản hiện hành |
| 6.4 | **Cơ sở dữ liệu Dược quốc gia** | Liên thông nhà thuốc/quầy thuốc: phiếu nhập, xuất, bán lẻ | Áp dụng cho nhà thuốc trong phòng khám. Phải map danh mục thuốc nội bộ với mã Dược QG (`DuocQG_Map_DMThuoc_DuocQG`) |
| 6.5 | **SKBMTE/SKSS (BYT)** | Báo cáo sức khỏe bà mẹ trẻ em, sức khỏe sinh sản | Anh/chị đang phụ trách liên thông này từ iHIS. Chuyển logic sang Bot: lấy dữ liệu từ Encounter/Observation thai sản, phụ khoa, kế hoạch hóa gia đình |
| 6.6 | **Hóa đơn điện tử** (VNPT, Viettel, MISA, BKAV… *câu hỏi mở: đang dùng nhà cung cấp nào?*) | Phát hành hóa đơn khi thu tiền/bán thuốc | Bot gọi API phát hành, lưu số hóa đơn và mã tra cứu vào `Invoice.identifier` |
| 6.7 | **VNeID / hồ sơ sức khỏe điện tử** | Đồng bộ hồ sơ sức khỏe | Theo lộ trình và văn bản hiện hành; `bh_config_file_vneid.xml` |
| 6.8 | **SMS / Zalo ZNS** | CSKH, nhắc hẹn | Mục 5.14 |
| 6.9 | **Ngân hàng / VietQR** | Thanh toán chuyển khoản, đối soát | Webhook từ ngân hàng hoặc cổng thanh toán (PayOS, SePay…) |
| 6.10 | **Lab gửi ngoài** | Gửi mẫu và nhận kết quả từ lab đối tác | HL7/FHIR hoặc file, tùy đối tác |
| 6.11 | **HSBA đồng bộ cloud** (`HSBA_Synchronize`, `imgHISCloud.png`) | Lưu trữ hồ sơ | Không cần nữa vì Medplum đã là trung tâm dữ liệu |
| 6.12 | *(Luồng B)* **Cổng KSK BYT (QĐ 2062): phiếu KSK Phụ lục 01** | Liên thông giấy khám sức khỏe. Có 3 mẫu theo tuổi, cổng BYT đánh mã mẫu là `18`, `19`, `20` | iHIS **không có bảng phiếu đủ trường**, hiện phải ghép tạm từ `p_130_xml1` + `SurviveSign` + `ClinicInformation`. Trên Medplum, phiếu KSK là `Questionnaire`/`QuestionnaireResponse` có đủ trường (mục 5.11), nên Bot sinh được bản tin đầy đủ. Cần tài liệu đặc tả của cổng và file `MAP-KSK-VS-DB-SCHEMA.md` |
| 6.13 | *(Luồng B)* **Cổng giám định BHYT: giấy KSK lái xe** | Liên thông giấy KSK lái xe đã ký số (TT 36/2024, CV 874/BYT-KCB) | Xem 5B.6.4, 5B.8 và `flows.md` 11.4 |

> **Không đoán endpoint hay định dạng.** Mỗi liên thông phải có tài liệu kỹ thuật chính thức từ cơ quan quản lý hoặc nhà cung cấp, và được kiểm thử trên môi trường thử nghiệm trước khi chạy thật.

---

## 7. Báo cáo và in ấn

### 7.1 Hiện trạng e.Medical

- Khoảng 178 định nghĩa báo cáo XML trong `xml/`, các file `.repx` (DevExpress) trong `EditReport/` và `Reports/`, cùng các mẫu Excel trong `ExportToExcel/`.
- Có trình sửa mẫu tại chỗ (`ReportEditGeneral`).

### 7.2 Phân loại và cách làm (`đề xuất`)

| Loại | Ví dụ | Cách làm |
|---|---|---|
| **Phiếu in tại chỗ** (1 bệnh nhân) | Phiếu chỉ định, toa thuốc, kết quả XN/SA, phiếu thu, bảng kê 01/BV, giấy chuyển tuyến, phiếu hẹn, barcode, phiếu STT | Mẫu **HTML/CSS in** (React component + `@media print`, khổ A4/A5/K80). Muốn có PDF lưu trữ thì Bot render bằng Puppeteer rồi lưu Binary. Trình sửa mẫu: mẫu Handlebars lưu trong `Basic`/`Binary` để người dùng tự chỉnh logo, chữ ký |
| **Sổ sách theo quy định** | Sổ khám bệnh, sổ XN, sổ CĐHA, sổ thủ thuật, sổ nghỉ hưởng BHXH | Truy vấn SQL trên kho báo cáo, xuất Excel/PDF theo mẫu |
| **Báo cáo BHYT** | 19/20/21/79a/80a, bảng kê BV01, chi phí theo ICD | Sinh từ chính dữ liệu XML 130 đã tạo, đảm bảo số liệu khớp với hồ sơ đã gửi |
| **Báo cáo kho** | NXT chi tiết/tổng hợp, thẻ kho, tồn tối thiểu, hạn dùng, lãi suất | SQL trên Postgres của viethuong-core |
| **Doanh thu / quản trị** | Doanh thu ngày, theo BS chỉ định/thực hiện, theo dịch vụ, theo thu ngân, pivot | Dashboard (Metabase / Apache Superset) + export Excel |
| **KSK (Luồng B)** | Sổ KSK, giấy đã cấp/hủy, báo cáo sức khỏe cho công ty, tiến độ đoàn, doanh thu KSK | Xem 5B.10. Luôn tách khỏi số liệu KCB |
| **Dược lâm sàng** | ABC/VEN, ATC, kháng sinh, chỉ số kê đơn | SQL/Python trên warehouse |

### 7.3 Kho dữ liệu báo cáo

- **Tự host:** dùng Postgres read replica của Medplum, thêm một lớp view phẳng hóa (`vw_encounter`, `vw_chargeitem`, `vw_observation`…) đọc từ cột `content` JSONB, cộng với DB của viethuong-core.
- **Quy mô lớn hơn:** đồng bộ sang warehouse (Medplum hỗ trợ Snowflake, Redshift, Iceberg; xem `docs/analytics`), hoặc Bot ETL định kỳ sang DuckDB/ClickHouse.

**Tiêu chí:** báo cáo không được truy vấn trực tiếp DB chính trong giờ khám.

---

## 8. Chuyển đổi dữ liệu từ iHIS (SQL Server)

> **Cập nhật 2026-11-23:** đổi từ "migrate một lần" sang **cầu nối dữ liệu WinSoft theo từng cơ sở**: `legacy-gateway` chỉ đọc, staging, đồng bộ liên tục, chuyển dần từng phân hệ (L0–L4). Identifier phải có mã cơ sở. Hệ thống mới **không ghi** vào CSDL WinSoft. Xem `docs/decisions/legacy-data-bridge.md`.

Tham chiếu: `decision-guides/data-migration.md`, `docs/migration`.

1. **Khảo sát schema:** gồm 4 DB là `iHIS_VietHuong`, `iLAB_VietHuong`, `winsoftBase`, `winsoft_Img`. Chi tiết và bảng map xem **Phụ lục D**.
   - Nguồn dữ liệu sạch nhất cho các đợt khám BHYT là các SP `p_130_xml1` … `p_130_xml15`. Dữ liệu ở đây đã chuẩn hóa theo MA_LK.
2. **Thứ tự chuyển:**
   1. Danh mục
   2. Tổ chức, nhân sự
   3. Bệnh nhân + thẻ BHYT
   4. Lịch sử khám (Encounter, Condition)
   5. Kết quả CLS (Observation, DiagnosticReport, ảnh)
   6. Toa thuốc
   7. Viện phí (chỉ dữ liệu tổng hợp, chỉ để tra cứu)
   8. Tồn kho đầu kỳ (theo lô)
3. **Công cụ:** script Node/TS đọc SQL Server (`mssql`), map sang FHIR, đẩy bằng **batch bundle với conditional create theo `identifier`** (mã gốc iHIS lưu ở `identifier` system `…/sid/ihis-<bang>`). Nhờ vậy chạy lại nhiều lần vẫn không sinh trùng.
4. **Ảnh** trong `e.Medical/Image/yyMMdd/`: upload Binary/Media, gắn vào DiagnosticReport tương ứng.
5. **Chạy song song:** giai đoạn đầu cả hai hệ thống cùng chạy. Có job đồng bộ một chiều iHIS → Medplum mỗi đêm cho đến ngày chuyển hẳn.
6. **Đối soát:** số bệnh nhân, số lượt khám theo tháng, tổng tiền, tồn kho theo lô phải khớp trước khi tắt e.Medical.

---

## 9. Hạ tầng, triển khai, bảo mật

- **Hosting (`mở`):** Medplum hosted (dữ liệu ở nước ngoài) hay **tự host tại Việt Nam**? Cần cân nhắc quy định bảo vệ dữ liệu cá nhân (NĐ 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân) cùng quy định về hồ sơ bệnh án điện tử. *Đề xuất: tự host* bằng `docker-compose.full-stack.yml` hoặc K8s (thư mục `charts/`) trên VPS/cloud trong nước. Lý do: dữ liệu y tế; cần transaction Postgres; Agent cần kết nối ổn định.
- **Mạng:** mỗi cơ sở có 1 máy chạy Medplum Agent (máy XN, CĐHA, LCD). Internet dự phòng (2 đường truyền).
  - **Câu hỏi mở:** có cần chế độ offline khi mất mạng không? Medplum là web nên cần mạng; có thể dùng server đặt tại một cơ sở + VPN.
- **Sao lưu:** backup Postgres hằng ngày + PITR, lưu Binary (S3-compatible) có versioning, thay cho form `BackupDatabase`.
- **Bảo mật:** MFA cho tài khoản quản trị, AccessPolicy theo cơ sở, AuditEvent bật mặc định, mã hóa đường truyền. Mỗi máy trạm đăng nhập bằng tài khoản cá nhân, không dùng chung.
- **Ký số:** hồ sơ bệnh án điện tử và giấy tờ BHXH cần ký số. Tích hợp qua dịch vụ ký số từ xa (remote signing). **Câu hỏi mở.**
- **Cập nhật:** thay `eMedicalUpdate.exe` bằng CI/CD (web không cần cài đặt trên máy trạm).

---

## 10. Lộ trình và tiêu chí nghiệm thu

Thời gian ước lượng cho đội **3–4 lập trình viên full-stack**: 2–3 người cho Luồng A, ít nhất 1 người cho Luồng B. Đây là ước lượng thô, cần điều chỉnh sau giai đoạn 0.

```mermaid
gantt
    dateFormat YYYY-MM
    axisFormat %m/%y
    title Hai luồng chạy song song sau Giai đoạn 0 (mốc tương đối)
    section Nền tảng
    GĐ0 Nền tảng chung            :g0, 2027-01, 2M
    section Luồng A – KCB
    A1 Lâm sàng lõi               :a1, after g0, 3M
    A2 CLS                        :a2, after a1, 2M
    A3 Viện phí + Dược            :a3, after a2, 4M
    A4 BHYT XML 130               :a4, after a3, 3M
    A5 Liên thông QG              :a5, after a4, 2M
    A6 Mở rộng                    :a6, after a5, 3M
    section Luồng B – KSK
    B1 KSK người lớn + theo yêu cầu :b1, after g0, 2M
    B2 KSK đoàn / định kỳ         :b2, after b1, 45d
    B3 KSK lái xe + ký số         :b3, after b2, 45d
    B4 Trẻ em, tâm thần, cổng BYT :b4, after b3, 45d
    section Chung
    Báo cáo + chuyển đổi + go-live :r1, after a3, 6M
```

*Mốc 01/2027 chỉ để minh họa thứ tự, chưa phải ngày cam kết.*

| Giai đoạn | Luồng | Nội dung | Thời gian ước | Tiêu chí nghiệm thu chính |
|---|---|---|---|---|
| **0. Nền tảng** | Chung | Tách repo `viethuong/`, gói i18n, tự host Medplum, Organization/Location 4 cơ sở, **AccessPolicy theo cơ sở**, import danh mục, viethuong-core khung, thu ngân/quyển sổ cơ bản | 1–2 tháng | Nhân viên cơ sở A không xem được dữ liệu cơ sở B; danh mục khớp số dòng với e.Medical |
| **A1. Lâm sàng lõi** | A | Tiếp đón (QR CCCD, thông tuyến), STT/LCD, khám bệnh, chẩn đoán, chỉ định, hồ sơ ngoại trú KB + 1 chuyên khoa, in phiếu | 2–3 tháng | Đi trọn một đợt khám dịch vụ dưới 3 phút thao tác; thông tuyến đúng trên môi trường thử |
| **A2. CLS** | A (B dùng lại) | LIS (1 máy XN qua Agent), CĐHA (capture web, DICOM + OHIF) | 2 tháng | Kết quả máy XN tự về đúng bệnh nhân; in kết quả siêu âm có ảnh |
| **A3. Viện phí + Dược** | A | Bảng giá, ChargeItem, thu tiền, tạm ứng, hóa đơn điện tử; kho; kê toa đầy đủ cảnh báo | 3–4 tháng | Tồn kho không âm khi xuất đồng thời; NXT khớp; phiếu thu không nhảy số |
| **A4. BHYT** | A | Tính chi phí BHYT, check-in, XML 130, validator, gửi giám định, báo cáo 19/20/21/79a/80a, BV01 | 2–3 tháng | XML khớp `p_130_xml*` trên ≥ 500 MA_LK; gửi thử thành công |
| **A5. Liên thông QG** | A | Đơn thuốc QG, Dược QG (GPP), **SKSS (5.17) + liên thông SKBMTE/SKSS**, nghỉ hưởng BHXH + ký số | 1–2 tháng | Đơn thuốc nhận mã; phiếu nhập/xuất lên Dược QG thành công |
| **A6. Mở rộng** | A | PTTT, VLTL, YHCT, tiêm chủng, CSKH, app bệnh nhân, đặt lịch, ADR/ABC/VEN/sai sót thuốc, báo cáo y tế công (5.17), app quản lý (5.18) | 3–4 tháng | Theo từng phân hệ |
| **B1–B4** | B | Xem **5B.13** | 5,5–6,5 tháng (song song với A1–A3) | Xem 5B.13 |
| **R. Báo cáo + Chuyển đổi** | Chung | Kho báo cáo, báo cáo ưu tiên, migrate iHIS, chạy song song, go-live từng cơ sở | 2–3 tháng (song song từ A3) | Đối soát số liệu khớp; nghiệm thu từng cơ sở |

**Tổng ước lượng:** Luồng A khoảng 14–20 tháng để tương đương e.Medical. **Luồng B có thể dùng thật sau khoảng 3,5–4 tháng** (GĐ0 + B1 + B2), nếu chấp nhận câu hỏi KB-7.

**Điều kiện nghiệm thu "giống WinSoft 100%" (xem `docs/parity/README.md`, 5 lớp):** mọi mục trong `winsoft-chuc-nang.csv` thuộc giai đoạn đó phải ở trạng thái *Xong* hoặc *Không làm (có lý do được duyệt)*.

**Kiểm tra trước mỗi lần bàn giao:**
- `npm run build` và type-check
- Test đơn vị cho `bhyt-calc`, `xml130`, kho, validator KSK (V1–V10)
- Test phân quyền (đăng nhập bằng tài khoản từng vai trò)
- Đối soát với dữ liệu e.Medical.

---

## 11. Câu hỏi mở

| # | Câu hỏi | Chặn phần việc |
|---|---|---|
| Q1 | Tự host tại VN hay dùng Medplum hosted? | Toàn bộ hạ tầng; phương án kho (transaction) |
| Q2 | Kho/thu chi: phương án B (service phụ) có được chấp nhận? | 5.7, 5.8 |
| Q3 | ~~Nhân viên có xem chéo cơ sở không?~~ **Đã chốt: không**, nhân viên chỉ thấy dữ liệu cơ sở mình. Còn mở: xem chéo lịch sử bệnh nhân (flows F8) | 3.x AccessPolicy |
| Q4 | Danh sách model máy XN/CĐHA tại 4 cơ sở và giao thức kết nối (HL7/ASTM/serial/DICOM, có MWL không)? | 5.4, 5.5 |
| Q5 | Tài liệu API chính thức đang dùng: cổng BHXH, Đơn thuốc QG, Dược QG, SKBMTE/SKSS; tài khoản môi trường thử? | 6.x, 5.9 |
| Q6 | Nhà cung cấp hóa đơn điện tử và chữ ký số hiện tại? | 5.8, 5.15 |
| Q7 | Có dùng IG FHIR quốc gia của BYT (nếu đã ban hành) để đặt URI/profile không? | 4 |
| Q8 | Có cần chạy khi mất Internet tại cơ sở không? | 9 |
| Q9 | Báo cáo nào ưu tiên? Đề xuất lấy 30 báo cáo dùng nhiều nhất trước. | 7 |
| Q10 | Quy mô đội phát triển và thời hạn mong muốn? | 10 |
| Q11 | Phòng khám có dịch vụ HIV, sinh, lao, giám định y khoa không (để biết có cần XML 6/9/10/12/15)? | 5.9 |
| Q12 | Có liên thông Hệ thống tiêm chủng quốc gia không? | 5.12 |
| KB-1…KB-8 | Câu hỏi riêng của Luồng B | Xem **5B.14** |

---

## Phụ lục A: Bảng map form e.Medical sang phân hệ mới

> Bảng dưới đây chỉ là tóm tắt theo nhóm. **Danh mục đầy đủ từng form và từng mục menu** (670 mục) nằm trong `winsoft-danh-muc-chuc-nang.md`, kèm file CSV để theo dõi tiến độ.

Nhóm theo tiền tố tên form (lấy từ `e.Medical.exe`):

| Tiền tố / nhóm form | Số lượng (xấp xỉ) | Phân hệ mới |
|---|---|---|
| `His_TiepDon*`, `His_CapSTT*`, `His_ManHinhSTT*`, `His_Quet*`, `His_KiemTra*`, `His_GetSetCardBHYT`, `His_TraTheBHYT_CMND` | 12 | 5.1 Tiếp đón |
| `HoSoNgoaiTru_*`, `His_ChanDoan`, `KB_*` (khám, phiếu điều trị/chăm sóc/truyền dịch), `His_TheoDoiSinhTon`, `VungRang`, `MedicalPattern` | 45 | 5.2 Khám bệnh |
| `KB_ChiDinhDichVu*`, `His_CDTheoPK`, `VP_GioiHan*`, `VP_KhaiBao*` | 12 | 5.3 Chỉ định |
| `Lab_*`, `KSK_Lab_*` | 22 | 5.4 Xét nghiệm |
| `Pacs_*`, `CapTure*`, `Capture*`, `ViewImage*`, `OpenFileDicom` | 18 | 5.5 CĐHA |
| `KB_KeToaThuoc*`, `PL_KeToaThuoc`, `Duoc_ToaMau`, `HIS_KeToaThuocTuTruc*`, `DonThuocQG_*` | 12 | 5.6 Kê toa |
| `Duoc_*`, `DuyetToa*`, `TheKho`, `BaoCao_NXT*`, `BaoCao_TonToiThieu`, `UpdateInventory`, `ChonKho*`, `DuocQG_*` | 75 | 5.7 Dược và kho |
| `VP_*` (thu tiền, quyển sổ, giá, gói, doanh thu), `His_DSUuDai*`, `His_DSChuongTrinhKM*`, `ConfirmDiscount*`, `LyDoHuyPhieuThu`, `NoInvoice` | 55 | 5.8 Viện phí |
| `BHYT_*`, `GDBH_*`, `ConfirmPatientBV01*`, `ConfirmReportBV01*`, `BC_BHYT_*`, `His_ChiPhiBHYTTra`, `His_ImportFileXML` | 30 | 5.9 BHYT |
| `PTTT_*`, `VLTL_*`, `YHCT_*`, `EkipPTTT` | 25 | 5.10 |
| `KSK_*`, `StartupMedical_CongTy` | 30 | **Luồng B** (5B.6.2). Chỉ tham khảo màn hình; nội dung theo mẫu BYT |
| `TiemChung_*`, `DuyetCapTiemChung`, `ImmMenuTimes` | 4 | 5.12 Tiêm chủng |
| `App_*`, `His_SchedulesForDoctor`, `His_ChonBacSiLichLamViec`, `His_View_DSHenKhamBenhOnline` | 6 | 5.13 Hẹn khám |
| `CSKH*`, `KB_SendSMSContent`, `EntryEmail`, `His_NguoiGioiThieu` | 6 | 5.14 CSKH |
| `His_ChuyenVien`, `KB_InGiayChuyenTuyen`, `KB_GiayXinRaVien`, `KB_BienBan*`, `BC_KB_SoNghiHuongBHXH` | 8 | 5.15 Giấy tờ |
| `PhanTich*`, `PTABC*`, `PatientsADR`, `CacPhanTichLienQuanABC` | 25 | 5.16 Dược lâm sàng |
| `His_DM*`, `His_DanToc`, `His_QuocTich`, `His_NgheNghiep`, `His_DoiTuong`, `His_TiLeBHYT`, `His_KCBBD`, `His_DonViTinh`, `His_TrieuChung`, `His_LoiDan`, `His_MauMoTa`, `His_ImportFileExcel` | 30 | 4 Danh mục |
| `His_Login`, `ChangePass`, `His_PhanQuyen`, `His_GioiHanPhong_Module`, `His_Config`, `His_CauHinhHeThong`, `His_ThongTinPK`, `His_MenuHIS`, `BackupDatabase` | 10 | 3 Phân quyền + 9 Hạ tầng |
| `KBSo*`, `Rpt_*`, `BaoCao_*`, `ThongKe*`, `XN_BC_*`, `KB_BC_*`, `KB_TK*`, `ReportEditGeneral` | 40 | 7 Báo cáo |

---

## Phụ lục B: Map báo cáo

Nguồn là thư mục `e.Medical/xml/` (178 file). Mỗi báo cáo cần ghi rõ: tên, mẫu quy định (nếu có), tham số, nguồn dữ liệu, độ ưu tiên. Đề xuất lập bảng tính theo dõi riêng. Nhóm chính:

- **Phiếu in lâm sàng:**
  - Chỉ định: `rptChidinh*`
  - Toa: `rptToathuoc*`, `rptToaThuoc*`, `rptHSBA_Toathuoc`
  - Kết quả CLS: `rptKetqua*` (Sinh hóa, Huyết học, Nước tiểu, Miễn dịch, Vi sinh, Siêu âm, X-quang, CT, MRI, Nội soi, Điện tim, Mật độ xương, VLTL, YHCT), `rpt_XN_General`
  - Hồ sơ ngoại trú: `rptHoSoNgoaiTru_*`, `rptViewHSBA_*`
  - Phiếu điều trị, chăm sóc, sinh hiệu: `rptKB_Phieu*`, `rptDauSinhTon`, `rptKB_theodoichucnangsong`
  - Giấy tờ: `rptGiayCV`, `rptPhieuHenKhamBenh`, `rptXNHenTraKQ`, `rptBarCode`, `rptTag`
  - KSK: `rptKB_HSSK_*`
  - PTTT: `rptPhauThuThuat*`, `rptyhct_*`, `rptPTT_VLTL_ThucHien`
- **Viện phí:** `rptVienPhi_*`, `rptVP_*`, `rptChiphidieutri*`, `rptMauBV01*`, `rpt_VP_TKeDoanhThu*`, `rpt_VP_ThongKeDoanhThuNgay*`, `viewVP_InvoiceForDate`
- **BHYT:** `rptBM19`, `rptBM20*`, `rptBM21*`, `rptBM79a*`, `rptBM80a`, `rptBMTE`
- **Sổ sách:** `rptBC_TT29_SoKB`, `rpt_xn_soxetnghiem`, `rpt_cls_sobaocao_cdha`, `rpt_cls_soxetcdha`, `rpt_pttt_sobaocao_tt`, `rpt_kb_capgiaynghihuongbhxh`
- **Dược:**
  - NXT, xuất kho: `rpt_NhapXuatTon*`, `rptXuatKho`
  - Lãi suất: `rpt_Thuoc_BCLaiSuat*`
  - Thống kê theo bệnh nhân, dự trù, hoàn trả: `rptDuoc_*`, `rptHoantraNCC`
  - Tủ trực: `rptThuocTuTruc`, `rptTKeThuocXuatTuTrucTH`
  - Bảng kê, kháng sinh: `xmlTH_BangKeNhapThuoc`, `xmlVviewTH_BangKeXuatBanThuoc`, `xmlDuoc_BCThuocKhangSinh`
  - Danh mục: `rptDMThuoc`
- **Dược lâm sàng:** `rptThongKeABC`, `rptThongKeNABC`, `rptThongKeVEN`, `rptThongKeMaTran`, `rptPhanTichATC`, `rptADR_*`, `rptTongKetADR`, `rptTongKetSST`
- **Khác:** `rptTiemChung`, `rptDanhSachTiepNhan`, `rptDMKhoaPhong`, `rptKetQuaDieuTri`, `rpt_KB_BangKeToaThuocBacSi*`, `rptKB_congkhai*`

---

## Phụ lục C: Cấu trúc repo đề xuất

Đề xuất để **riêng khỏi** mã nguồn Medplum. Medplum được dùng như dependency npm (`@medplum/core`, `@medplum/react`…) và tự host bằng Docker image chính thức hoặc build từ clone này.

```
viethuong/
├── apps/
│   ├── his/                 # Luồng A – KCB (khởi đầu từ examples/medplum-provider)
│   ├── ksk/                 # Luồng B – Khám sức khỏe (ứng dụng riêng, dùng chung component)
│   ├── kiosk-stt/           # Cấp STT
│   ├── lcd-display/         # Màn hình gọi số
│   └── patient-portal/      # App/web bệnh nhân (từ examples/foomedical)
├── services/
│   └── core/                # viethuong-core: kho, thu chi, số chứng từ (Node + Postgres)
├── bots/
│   ├── bhyt-thong-tuyen/
│   ├── bhyt-checkin-130/
│   ├── xml130-build/  xml130-validate/  xml130-submit/
│   ├── ksk-validate/  ksk-laixe/  ksk-byt/  ky-so/
│   ├── donthuoc-qg/  duoc-qg/  skbmte-skss/
│   ├── hoadon-dientu/  sms-zns/
│   ├── lis-hl7-inbound/
│   ├── cap-stt/  sinh-chargeitem/  kiem-tra-chi-dinh/
│   └── ...
├── packages/
│   ├── i18n/                # Bộ dịch tiếng Việt (chuyển từ packages/react/src/i18n)
│   ├── bhyt-calc/           # Tính chi phí BHYT (thuần TS, test kỹ)
│   ├── xml130/              # Mapper FHIR -> XML 130/4750 + validator
│   ├── terminology/         # Script import danh mục Excel -> CodeSystem/Medication/...
│   ├── ksk-forms/           # Questionnaire/PlanDefinition các mẫu KSK theo thông tư (có phiên bản) + validator V1–V10
│   ├── print-templates/     # Mẫu in HTML (KCB + giấy KSK)
│   └── fhir-profiles/       # StructureDefinition/extension VN (FSH)
├── migration/
│   └── ihis-to-fhir/        # Script chuyển dữ liệu iHIS
├── reports/                 # SQL view, cấu hình Metabase/Superset
├── infra/                   # docker-compose / k8s / backup
└── docs/
    ├── application-plan.md  # Bản rút gọn của tài liệu này
    └── decisions/           # Mỗi decision guide một file (tenancy, access-control, rcm-billing, ...)
```

**Extension/profile VN cần định nghĩa** (FSH, tham khảo `examples/medplum-fsh-profiles`):

- Patient: dân tộc, nghề nghiệp, nơi làm việc, địa chỉ có mã hành chính.
- Coverage-BHYT: mã nơi KCB BĐ, mã quyền lợi, thời điểm đủ 5 năm, miễn CCT, mức hưởng.
- Encounter-VN: MA_LK, mã đối tượng, mã loại KCB, lý do vào viện, đúng tuyến/cấp cứu/trái tuyến, nơi chuyển đi/đến.
- ChargeItem-VN: phần BHYT, phần BN cùng chi trả, phần tự túc, phần giảm, mã nhóm chi phí, tỷ lệ thanh toán DV.
- MedicationRequest-VN: mã đơn thuốc quốc gia, loại toa.
- Medication-VN: mã BHYT, số đăng ký, gói thầu, VEN, ATC.

---

## Phụ lục D: Schema WinSoft và map sang Medplum/FHIR

Nguồn: bộ tài liệu `DB-SCHEMA*.md` (server Định Quán, cập nhật 2026-07-31). **Thông tin kết nối (IP, user) không được chép vào tài liệu này.**

### D.1 Các database

| DB | Vai trò | Hướng xử lý |
|---|---|---|
| `iHIS_VietHuong` | HIS chính: khoảng 322 bảng, 996 SP. Có XML 4750/130, KSK nội bộ, sinh hiệu | Nguồn migrate chính và nguồn đối chiếu XML |
| `iLAB_VietHuong` (schema `mediLAB`) | LIS: máy XN, map chỉ số, kết quả máy | Migrate danh mục + cấu hình máy; kết quả lấy từ iHIS (đã duyệt) |
| `winsoftBase` | Hàng đợi đồng bộ Dược quốc gia | Migrate trạng thái đồng bộ + bảng map mã thuốc |
| `winsoft_Img` | Ảnh CĐHA | Upload thành Binary/Media |
| `ReportServer$SQL2K16`, `TempDB` | SSRS | Không migrate |

### D.2 Tài sản quan trọng nhất: `p_130_xml1` … `p_130_xml15`

```sql
EXEC p_130_xml1 @frDate, @toDate, @MA_LK='', @SendFile=1|2, @THANG_QT=0, @NAM_QT=0, @isFor_QT_BHYT=0
```

Bộ SP này có 3 công dụng:

1. **Nguồn migrate lịch sử BHYT.** Mỗi MA_LK đã có sẵn đủ thông tin hành chính, thẻ, chẩn đoán, thuốc, DVKT, CLS, diễn biến. Chỉ cần map từng bảng XML sang FHIR (theo bảng ở mục 5.9) là dựng lại được Encounter đầy đủ.
2. **Bộ "đáp án" để test gói `@viethuong/xml130`.** Lấy cùng một MA_LK: chạy SP cũ, rồi chạy mapper mới trên dữ liệu đã migrate, so khớp từng trường. **Tiêu chí nghiệm thu GĐ 4: khớp 100% trên mẫu ≥ 500 MA_LK.**
3. **Đặc tả ngầm.** Đọc code các SP sẽ biết chính xác công thức tính `T_BHTT`, `T_BNCCT`, tỷ lệ, trần… Phần này dùng để viết `@viethuong/bhyt-calc`.

**Cần lấy thêm:** code (`sys.sql_modules.definition`) của 15 SP này.

**Câu hỏi mở:** SP có trả về các đợt khám **dịch vụ (không BHYT)** không? Nếu không, phải tìm bảng nguồn cho bệnh nhân dịch vụ (D.5).

### D.3 Bảng map iHIS_VietHuong

| Bảng / view iHIS | Cột chính | FHIR / viethuong-core | Ghi chú |
|---|---|---|---|
| `ClinicInformation` | `DT_MaBH_CSKCB`/`KCBBDCode`, `DT_MaLienThong_CSKCB` | `Organization.identifier`: `…/sid/ma-cskcb` (MA_CSKCB), `…/sid/ma-lien-thong` (MA_GTIN_CSKCB/GLN) | Mỗi server/cơ sở có một dòng. Chạy cho cả 4 cơ sở |
| `PatientReceive` | Tiếp nhận; `KSK_ContractNumber`, `KSK_ContractCode`, `KSK_StaffCode`, `KSK_EmployeeCode`, `KSK_CTy`, `KSK_CaNhan`, `KSK_CTy_Paid`, `STT_KSK` | `Encounter` (identifier là mã tiếp nhận). Phần KSK: `Encounter.account` → `Account` công ty, `Contract` (số/mã HĐ), extension mã NV/STT KSK | Probe 2026-07-31 chưa có hồ sơ gắn cờ KSK, nên chưa có dữ liệu KSK cần migrate |
| `ReportBHYT` | `MA_LK`, `ReportID`, `PatientCode`, `DateInto`, `DateOut`, `PostingDate`, `SendFile`, `NAM_QT`, `THANG_QT`, `Cancel` | `Claim` (identifier MA_LK + ReportID; `billablePeriod`; `status`: `Cancel`=1 → cancelled); extension `trang-thai-gui` (1 = lưu BV, 2 = đã gửi GĐ), kỳ quyết toán | Mỗi MA_LK cũng là identifier của `Encounter` gốc |
| `ReportBHYTDetail` | Chi tiết DVKT, thuốc | `Claim.item` + `ChargeItem` | Phân loại thuốc/DVKT theo mã nhóm |
| `ReportBHYTDetail_KetQuaCLS` | `MA_CHI_SO`, `GIA_TRI`… (xml4) | `Observation` (`code` = MA_CHI_SO trong CodeSystem nội bộ) + `DiagnosticReport` | Dùng khi iLAB không còn dữ liệu |
| `ReportBHYTDetail_DienBienLamSang` | xml5 | `ClinicalImpression` hoặc `Observation` (category `exam`) | |
| `SurviveSign` | `PatientCode`, `ReferenceCode`, `Hight`, `Weight`, `BloodPressure`, `BloodPressure1`, `Pulse`, `BMI`, `CreateDate` | `Observation` vital-signs: chiều cao, cân nặng, huyết áp (panel tâm thu = `BloodPressure`, tâm trương = `BloodPressure1`), mạch, BMI. `encounter` tìm qua `ReferenceCode`, `effectiveDateTime` = `CreateDate` | Mã LOINC vital-signs lấy theo hướng dẫn charting của Medplum, không tự đặt. Cột `Hight` sai chính tả nhưng giữ nguyên tên khi đọc |
| `View_HSBA_Medical` | `CHIEUCAO`, `CANNANG`, `HUYETAP`, `HUYETAP1`, `MACH` | Như trên | Nguồn dự phòng khi `SurviveSign` thiếu |
| `bn_ksk` | `HOTEN`, `GIOITINH`, `NGAYSINH`, `NAMSINH`, `DIACHI`, `MABN_PM` | `Group` (danh sách đoàn KSK) → `Patient` (match theo `MABN_PM`) | Chỉ là danh sách người, không phải phiếu khám |
| `ServicePackage.isGoiKSK` | Gói dịch vụ | `PlanDefinition` (type `goi-ksk`) + `ChargeItemDefinition` | Gói thường (không KSK) cũng map như vậy |
| `SuggestedServiceReceipt.KSK_*` | Đề xuất/duyệt chỉ định KSK | `ServiceRequest` (`intent=proposal`, sau đó `order` khi duyệt) | |
| `Employee` (`PermissionModule_KSK`…) | Nhân viên, quyền module | `Practitioner` + `ProjectMembership` + `AccessPolicy` | Map quyền module sang vai trò ở mục 3.2 |
| SP `p_baocao_view_tk_dvksk_soksk`, `pro_PatientWaiting_KSK` | Sổ KSK, hàng đợi KSK | Báo cáo (mục 7) / màn hình hàng đợi | Dùng làm đáp án đối chiếu báo cáo |

### D.4 Bảng map iLAB, winsoftBase, winsoft_Img

| Bảng | FHIR / viethuong-core | Ghi chú |
|---|---|---|
| `dbo.PSThongTinTrungTam` | `Organization` (phòng XN) | |
| `mediLAB.LabMachine`, `LabMachineCategory`, `LabManufacturer` | `Device` (`type`, `manufacturer`, `modelNumber`) | Liệt kê máy để trả lời Q4 |
| `mediLAB.LabMachineConfigure` | Cấu hình kênh Medplum Agent (`Endpoint`) | Cổng COM/TCP, giao thức. Đọc kỹ để biết máy dùng HL7 hay ASTM |
| `mediLAB.LabMachineMap` | `ConceptMap`: mã chỉ số máy → `ObservationDefinition` | Tài sản quý, migrate nguyên vẹn |
| `mediLAB.LabTest`, `LabUnits` | `ObservationDefinition` (đơn vị, khoảng tham chiếu) | Đơn vị map sang UCUM nếu được |
| `mediLAB.LabMachineResult`, `LabMachineResultDetail` | Không migrate kết quả thô. Kết quả đã duyệt lấy từ iHIS/xml4 | Chỉ giữ một tháng gần nhất để test parser |
| `mediLAB.LabUser` | Không migrate (dùng tài khoản Medplum) | |
| `DuocQG_DonThuoc_DongBo` (+`_CT`) | `MedicationRequest` extension `ma-don-thuoc-quoc-gia` + bảng `sync_queue` trong viethuong-core | Cột: `ma_co_so_kcb`, `ma_benh_nhan`, `ngay_ke_don`, `ma_don_thuoc_quoc_gia`, `can_nang`, `chieu_cao`, `cancel` |
| `DuocQG_PhieuNhap_DongBo`, `DuocQG_PhieuXuat_DongBo`, `DuocQG_ToaThuocBanLe_DongBo` (+`_CT`) | `stock_doc` + `sync_queue` (trạng thái gửi Dược QG) | |
| `Items_DuocQG` | `CodeSystem` danh mục thuốc Dược QG | |
| `Items_DuocQG_Map` | `ConceptMap` ItemCode HIS → mã Dược QG, hoặc `Medication.code.coding` thêm system Dược QG | |
| `winsoft_Img.ServiceRadiologyDetailEntry` (`RowID`, `RadiologyRowID`, `Image`, `PathImage`, `PostingDate`, `Checked`, `SetSize`) | `Binary` + `Media` (identifier = RowID); `Media.partOf`/`DiagnosticReport.media` tìm qua `RadiologyRowID`; `Checked` = ảnh được chọn in → `DiagnosticReport.media.comment` hoặc extension | Ảnh có thể nằm ở cột `Image` (blob) **hoặc** file theo `PathImage` (thư mục `Image/yyMMdd`). Script phải xử lý cả hai. Bảng này có bản sao trong `winsoftBase`, chỉ lấy ở `winsoft_Img` |

### D.5 Còn thiếu để hoàn thiện map

Bộ tài liệu hiện có mô tả khoảng 15 trên ~322 bảng của iHIS. Để làm đủ các phân hệ, cần **danh sách cột** (query số 1 đã gửi) của nhóm bảng sau:

| Nhóm | Cần cho | Gợi ý tên bảng cần tìm |
|---|---|---|
| Bệnh nhân, thẻ BHYT | Patient, Coverage | bảng chứa `PatientCode`, mã thẻ, hạn thẻ |
| Tiếp nhận đầy đủ, khám, chẩn đoán | Encounter, Condition | `PatientReceive` (đủ cột), bảng khám/ICD |
| Chỉ định + kết quả CLS, CĐHA | ServiceRequest, DiagnosticReport | bảng `ServiceReceipt*`, `ServiceRadiology*` (`RadiologyRowID` trỏ tới) |
| Toa thuốc | MedicationRequest | bảng toa/chi tiết toa |
| Kho | viethuong-core | bảng `Items`, nhập/xuất/tồn, lô, hạn |
| Viện phí | ChargeItem, Invoice, quyển sổ | bảng phiếu thu, quyển sổ, giá |
| Danh mục | mục 4 | bảng dịch vụ, giá, ICD, khoa phòng |
| Code 15 SP `p_130_xml*` | D.2 | `sys.sql_modules` |
| `MAP-KSK-VS-DB-SCHEMA.md` | 6.12 | File được nhắc trong mục lục nhưng chưa gửi |

---

*Tài liệu này là bản kế hoạch khởi điểm. Bước tiếp theo đề xuất: trả lời các câu hỏi Q1–Q5, sau đó tách thành `docs/application-plan.md` và `docs/decisions/*.md` theo quy trình trong `packages/docs/static/ai/planning.md`, rồi bắt đầu Giai đoạn 0.*
