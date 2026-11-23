# Kế hoạch bổ sung Medplum để đạt đủ chức năng e.Medical (WinSoft / iHIS)

> **Phạm vi:** Hệ thống Việt Hương gồm 4 cơ sở: PKĐK Việt Hương CN Tân Phú (75440), PKĐK Việt Hương – Định Quán (75298), PKĐK Việt Hương Phú Túc (75461) và PKĐK Việt Hương Vĩnh Cửu (75466).
> **Nền tảng:** Medplum (server 5.2.17, commit `5da0aa972`), FHIR R4.
> **Đối chiếu với:** e.Medical (`e.Medical.exe`, `eClinic*.dll`). Phần mềm này có khoảng 930 form và khoảng 180 mẫu báo cáo XML/REPX.
> **Ngày lập:** 2026-11-18.
> **Trạng thái quyết định:** `đề xuất` là kiến nghị chưa chốt, `mở` là câu hỏi chưa trả lời, `đã chốt` là việc người dùng đã xác nhận. Tài liệu này do AI soạn, nên mọi quyết định đều đang ở trạng thái **đề xuất** cho đến khi anh/chị xác nhận.
> **Sơ đồ luồng nghiệp vụ:** xem `flows.md` cùng thư mục. File này có cả phần rà soát R1–R7, bổ sung thu tiền trước CLS, cấp phát sau thanh toán và hủy/hoàn.
> **Tham chiếu:** `AGENTS.md`, `packages/docs/static/ai/medplum-rules.md`, `packages/docs/static/ai/planning.md`, `packages/docs/content/docs/decision-guides/*`.

---

## Mục lục

1. [Tổng quan và nguyên tắc](#1-tổng-quan-và-nguyên-tắc)
2. [Kiến trúc tổng thể](#2-kiến-trúc-tổng-thể)
3. [Tổ chức đa cơ sở và phân quyền](#3-tổ-chức-đa-cơ-sở-và-phân-quyền)
4. [Danh mục dùng chung (terminology)](#4-danh-mục-dùng-chung-terminology)
5. [Các phân hệ chức năng](#5-các-phân-hệ-chức-năng)
   - 5.1 Tiếp đón, cấp STT, màn hình LCD
   - 5.2 Khám bệnh và hồ sơ ngoại trú
   - 5.3 Chỉ định dịch vụ kỹ thuật
   - 5.4 Xét nghiệm (LIS)
   - 5.5 Chẩn đoán hình ảnh, thăm dò chức năng (RIS/PACS)
   - 5.6 Kê toa thuốc
   - 5.7 Dược và kho
   - 5.8 Viện phí và thu ngân
   - 5.9 BHYT: tiếp đón, giám định, XML 130
   - 5.10 Phẫu thuật thủ thuật, VLTL/PHCN, YHCT
   - 5.11 Khám sức khỏe công ty (KSK hợp đồng)
   - 5.12 Tiêm chủng
   - 5.13 Hẹn khám, đặt lịch online, app bệnh nhân
   - 5.14 CSKH: SMS, email, ưu đãi, người giới thiệu
   - 5.15 Giấy tờ: chuyển tuyến, nghỉ hưởng BHXH, ra viện, hội chẩn, tử vong
   - 5.16 Dược lâm sàng: ADR, ATC, ABC/VEN
6. [Liên thông bên ngoài](#6-liên-thông-bên-ngoài)
7. [Báo cáo và in ấn](#7-báo-cáo-và-in-ấn)
8. [Chuyển đổi dữ liệu từ iHIS (SQL Server)](#8-chuyển-đổi-dữ-liệu-từ-ihis-sql-server)
9. [Hạ tầng, triển khai, bảo mật](#9-hạ-tầng-triển-khai-bảo-mật)
10. [Lộ trình và tiêu chí nghiệm thu](#10-lộ-trình-và-tiêu-chí-nghiệm-thu)
11. [Câu hỏi mở](#11-câu-hỏi-mở)
12. [Phụ lục A: Bảng map form e.Medical sang phân hệ mới](#phụ-lục-a-bảng-map-form-emedical-sang-phân-hệ-mới)
13. [Phụ lục B: Map báo cáo](#phụ-lục-b-map-báo-cáo)
14. [Phụ lục C: Cấu trúc repo đề xuất](#phụ-lục-c-cấu-trúc-repo-đề-xuất)
15. [Phụ lục D: Schema WinSoft và map sang Medplum/FHIR](#phụ-lục-d-schema-winsoft-và-map-sang-medplumfhir)

---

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

1. **Không sửa lõi Medplum.** `AGENTS.md` yêu cầu giữ tùy biến trong repo ứng dụng riêng. Mọi chức năng mới đặt trong `viethuong/` (xem Phụ lục C). Nhờ vậy vẫn cập nhật được upstream Medplum.
   - 14 file đang sửa trong `packages/react` và `packages/app` (i18n, Header, Navbar…) nên tách ra gói `@viethuong/i18n` và component bọc riêng.
2. **FHIR R4 trước, ngoài FHIR sau.** Dữ liệu lâm sàng, hành chính và danh mục để trong FHIR. Riêng **sổ cái kho** và **sổ cái thu chi** cần giao dịch nguyên tử và tổng hợp nhanh. Phần này đề xuất đặt ở một service phụ có Postgres riêng (xem 2.2), liên kết sang FHIR qua id.
3. **Ghi idempotent theo `identifier`** (dùng `createResourceIfNoneExist` hoặc conditional update), không dùng kiểu search rồi mới create.
4. **Không bịa mã.** Mã ICD-10, mã DVKT, mã thuốc BHYT, mã nhóm chi phí… chỉ được lấy từ file danh mục chính thức của BYT/BHXH. Chỗ nào chưa có thì ghi `TODO-VERIFY`.
5. **File đính kèm** (ảnh nội soi, PDF kết quả) phải lưu qua `createAttachment`/`Binary`, không nhúng base64.
6. **Phân quyền bằng AccessPolicy**, không lọc dữ liệu ở tầng giao diện.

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

## 5. Các phân hệ chức năng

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

### 5.11 Khám sức khỏe (luồng B, tách khỏi KCB)

> **`Đã chốt` (2026-11-18):** hệ thống có 2 luồng.
> - **KCB** làm theo WinSoft.
> - **KSK** làm theo quy định BYT: TT 32/2023/TT-BYT sửa đổi bởi TT 25/2026/TT-BYT (mẫu giấy mới từ 01/7/2026), TT 36/2024/TT-BYT (lái xe), và thông tư ngành đặc thù.
>
> Gồm KSK cá nhân theo mẫu tuổi, KSK định kỳ/đoàn, KSK theo yêu cầu (không phân loại), KSK lái xe (ký số, liên thông Cổng giám định BHYT). Sơ đồ ở `flows.md` Phần B (mục 11). Phần dưới đây mô tả riêng mảng KSK hợp đồng công ty.

**Form e.Medical:** `KSK_*` (khoảng 30 form):
- Công ty, hợp đồng, gói: `KSK_Company`, `KSK_HopDong`, `KSK_DanhSachHopDong`, `KSK_DMGoiKSK`, `KSK_ChucVu`, `KSK_DMPhongNhanVienCongTy`
- Nhân viên, duyệt: `KSK_ThemMoiNhanVien_FileExcel`, `KSK_DuyetHS_KSK_NhanVien`, `KSK_DuyetChiTietGoiDVNhanVien`
- Kết quả, đồng bộ: `KSK_Lab_*`, `KSK_InHoSoTraKetQua`, `KSK_DongBoHIS`
- Thanh toán, báo cáo: `KSK_PayContract`, `KSK_BC_*`
- Khác: `HoSoNgoaiTru_KSK_CTy`, `KBSo_KSK_ThongKe_DVKSK`.

**Chức năng cần có:**
- Danh mục công ty, hợp đồng (giá trị, thời hạn, gói theo chức vụ/giới tính).
- Import danh sách nhân viên từ Excel. Tạo hàng loạt Patient và Encounter.
- Khám theo đoàn: phiếu khám có các khối khám theo mẫu TT 32/2023 hoặc TT 14/2013 (chọn đúng mẫu), phân loại sức khỏe.
- Chỉ định thêm ngoài gói (bệnh nhân tự trả).
- In hồ sơ trả kết quả hàng loạt. Tổng hợp bệnh lý theo công ty. Theo dõi công nợ công ty.

**Mô hình FHIR:**
- `Organization` (công ty, `type = khach-hang-ksk`).
- `Contract` (hợp đồng), `InsurancePlan` hoặc `PlanDefinition` (gói KSK).
- `Encounter` (`type = KSK`, `account` trỏ Account công ty).
- `Questionnaire` cho phiếu KSK theo thông tư.
- `Account` + `Invoice` cho công nợ.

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

---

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
| 6.12 | **Cổng KSK BYT (QĐ 2062): phiếu KSK Phụ lục 01** | Liên thông giấy khám sức khỏe. Có 3 mẫu theo tuổi, cổng BYT đánh mã mẫu là `18`, `19`, `20` | iHIS **không có bảng phiếu đủ trường**, hiện phải ghép tạm từ `p_130_xml1` + `SurviveSign` + `ClinicInformation`. Trên Medplum, phiếu KSK là `Questionnaire`/`QuestionnaireResponse` có đủ trường (mục 5.11), nên Bot sinh được bản tin đầy đủ. Cần tài liệu đặc tả của cổng và file `MAP-KSK-VS-DB-SCHEMA.md` |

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
| **Dược lâm sàng** | ABC/VEN, ATC, kháng sinh, chỉ số kê đơn | SQL/Python trên warehouse |

### 7.3 Kho dữ liệu báo cáo

- **Tự host:** dùng Postgres read replica của Medplum, thêm một lớp view phẳng hóa (`vw_encounter`, `vw_chargeitem`, `vw_observation`…) đọc từ cột `content` JSONB, cộng với DB của viethuong-core.
- **Quy mô lớn hơn:** đồng bộ sang warehouse (Medplum hỗ trợ Snowflake, Redshift, Iceberg; xem `docs/analytics`), hoặc Bot ETL định kỳ sang DuckDB/ClickHouse.

**Tiêu chí:** báo cáo không được truy vấn trực tiếp DB chính trong giờ khám.

---

## 8. Chuyển đổi dữ liệu từ iHIS (SQL Server)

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

Thời gian ước lượng cho đội **2–3 lập trình viên full-stack**. Đây là ước lượng thô và cần điều chỉnh sau giai đoạn 0.

| Giai đoạn | Nội dung | Thời gian ước | Tiêu chí nghiệm thu chính |
|---|---|---|---|
| **0. Nền tảng** | Tách repo `viethuong/`, gói i18n, tự host Medplum, Organization/Location 4 cơ sở, AccessPolicy, import danh mục (ICD, hành chính, DVKT, giá, thuốc), viethuong-core khung | 1–2 tháng | Đăng nhập theo cơ sở; nhân viên cơ sở A không xem được dữ liệu cơ sở B (nếu chốt như vậy); danh mục khớp số dòng với e.Medical |
| **1. Lâm sàng lõi** | Tiếp đón (QR CCCD, thông tuyến), STT/LCD, khám bệnh, chẩn đoán, chỉ định, hồ sơ ngoại trú KB + 1 chuyên khoa, in phiếu | 2–3 tháng | Đi trọn một đợt khám dịch vụ từ tiếp đón đến kết thúc dưới 3 phút thao tác; thông tuyến trả kết quả đúng trên môi trường thử |
| **2. CLS** | LIS (1 máy XN qua Agent), CĐHA (siêu âm + capture web, X-quang DICOM + OHIF) | 2 tháng | Kết quả từ máy XN tự về đúng bệnh nhân; in kết quả siêu âm có ảnh |
| **3. Viện phí + Dược** | Bảng giá, ChargeItem, thu tiền, quyển sổ, tạm ứng, hóa đơn điện tử; kho (nhập/xuất/cấp phát theo toa/bán lẻ/kiểm kê), kê toa đầy đủ cảnh báo | 3–4 tháng | Tồn kho không âm khi 2 người xuất đồng thời; NXT khớp; phiếu thu không nhảy số |
| **4. BHYT** | Tính chi phí BHYT, check-in, XML 130 đủ bảng, validator, gửi giám định, báo cáo 19/20/21/79a/80a, BV01 | 2–3 tháng | 100 hồ sơ thật (ẩn danh) tạo XML giống e.Medical; gửi thử thành công trên cổng thử nghiệm |
| **5. Liên thông QG** | Đơn thuốc QG, Dược QG, SKBMTE/SKSS, nghỉ hưởng BHXH + ký số | 1–2 tháng | Đơn thuốc nhận được mã; phiếu nhập/xuất lên Dược QG thành công |
| **6. Mở rộng** | KSK công ty, PTTT, VLTL, YHCT, tiêm chủng, CSKH SMS, app bệnh nhân, đặt lịch online, ADR/ABC/VEN | 3–4 tháng | Theo từng phân hệ |
| **7. Báo cáo + Chuyển đổi** | Kho báo cáo, toàn bộ báo cáo ưu tiên, migrate dữ liệu iHIS, chạy song song, go-live từng cơ sở | 2–3 tháng (song song từ GĐ 3) | Đối soát số liệu khớp; ký biên bản nghiệm thu từng cơ sở |

**Tổng ước lượng:** khoảng 14–20 tháng để đạt tương đương e.Medical. Go-live đề xuất tại **một cơ sở thí điểm** (ví dụ Phú Túc), sau đó mở rộng ra các cơ sở còn lại.

**Kiểm tra trước mỗi lần bàn giao:**
- `npm run build` và type-check
- Test đơn vị cho `bhyt-calc`, `xml130`, kho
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

---

## Phụ lục A: Bảng map form e.Medical sang phân hệ mới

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
| `KSK_*`, `StartupMedical_CongTy` | 30 | 5.11 KSK |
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
│   ├── his/                 # Ứng dụng chính (khởi đầu từ examples/medplum-provider)
│   ├── kiosk-stt/           # Cấp STT
│   ├── lcd-display/         # Màn hình gọi số
│   └── patient-portal/      # App/web bệnh nhân (từ examples/foomedical)
├── services/
│   └── core/                # viethuong-core: kho, thu chi, số chứng từ (Node + Postgres)
├── bots/
│   ├── bhyt-thong-tuyen/
│   ├── bhyt-checkin-130/
│   ├── xml130-build/  xml130-validate/  xml130-submit/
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
│   ├── print-templates/     # Mẫu in HTML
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
