# Luồng nghiệp vụ chuẩn – HIS Việt Hương trên Medplum

> Đi kèm: `ke-hoach-chuc-nang-winsoft.md`
> Ngày: 2026-11-18
> Trạng thái: **đề xuất**, cần anh/chị và các bộ phận (tiếp đón, bác sĩ, thu ngân, dược, giám định BHYT) duyệt.
> Sơ đồ viết bằng Mermaid. GitHub, VS Code (cài extension Markdown Preview Mermaid) và GitLab đều hiển thị trực tiếp.

## 0. Kết quả rà soát luồng trong kế hoạch cũ

| # | Vấn đề trong bản kế hoạch trước | Sửa thành |
|---|---|---|
| R1 | Không có bước **thu tiền trước khi làm CLS/dịch vụ** cho bệnh nhân dịch vụ. Thực tế phòng khám tư thường thu trước, nếu không sẽ thất thu | Thêm **cổng thanh toán** trước khi thực hiện. Cổng này cấu hình theo đối tượng: dịch vụ thì thu trước; BHYT thì không thu trước (trừ phần dịch vụ yêu cầu/ngoài danh mục) – *câu hỏi mở F1* |
| R2 | Mục 5.1 ghi check-in BHYT khi **tạo Encounter**, mục 5.9 lại ghi khi **bắt đầu khám**, hai chỗ mâu thuẫn | Thống nhất: check-in gửi **ngay khi tiếp nhận** (sau khi thẻ hợp lệ). Thời hạn gửi cụ thể phải đối chiếu QĐ 130/4750 |
| R3 | Dược cấp phát ngay sau khi "duyệt", chưa ràng buộc thanh toán | Toa **dịch vụ/bán lẻ**: chỉ xuất sau khi đã thu tiền. Toa **BHYT**: xuất sau khi bệnh nhân đã ký bảng kê 01/BV và đóng phần cùng chi trả |
| R4 | Chưa có luồng **hủy dịch vụ đã thu tiền** (hoàn tiền) và **hoàn trả thuốc** | Thêm luồng 8 (hủy/hoàn) |
| R5 | Chưa nói rõ khi nào **khóa hồ sơ**, khi nào sinh **XML 130** | Encounter chỉ `finished` khi: bác sĩ kết thúc, CLS đã có kết quả hoặc đã hủy, thanh toán đủ. XML được sinh sau `finished`. Mở khóa phải qua quyền và lưu lý do |
| R6 | Kết quả xét nghiệm từ máy chưa có bước **duyệt** trước khi bác sĩ xem | Máy trả về → `preliminary` → KTV/BS XN duyệt → `final`, sau đó mới thông báo cho bác sĩ chỉ định (Subscription) |
| R7 | Mã đơn thuốc quốc gia chưa rõ thời điểm | Gửi khi bác sĩ **chốt toa, trước khi in**, để in được mã lên toa. Nếu cổng lỗi thì vẫn in toa, đưa vào hàng đợi gửi lại và in bổ sung sau |

## 0.1 Hai luồng nghiệp vụ (`đã chốt`, 2026-11-18)

| | **Luồng A – Khám chữa bệnh (KCB)** | **Luồng B – Khám sức khỏe (KSK)** |
|---|---|---|
| Chuẩn nghiệp vụ | Theo e.Medical/WinSoft đang chạy | Theo quy định BYT: TT 32/2023/TT-BYT (sửa đổi bởi TT 25/2026/TT-BYT), TT 36/2024/TT-BYT (lái xe), các thông tư ngành đặc thù |
| Mục đích | Chẩn đoán, điều trị | Đánh giá, **phân loại sức khỏe** / kết luận đủ điều kiện, cấp **Giấy KSK** |
| Thanh toán | BHYT và/hoặc dịch vụ | Người khám hoặc tổ chức đề nghị trả, **không BHYT** |
| Đầu ra | Toa thuốc, kết quả CLS, XML 130 | Giấy KSK theo mẫu (ký số), sổ KSK định kỳ, liên thông cổng BYT/BHXH |
| Phân biệt trong FHIR | `Encounter.serviceType` = `kcb`, HealthcareService "Khám bệnh" | `Encounter.serviceType` = `ksk-<loại>`, HealthcareService "Khám sức khỏe", hàng đợi và dãy số giấy riêng |

Hai luồng **dùng chung** các phần: hồ sơ bệnh nhân, CLS (XN, CĐHA), thu ngân, danh mục. Chúng **tách riêng** ở: biểu mẫu khám, kết luận, đầu ra và liên thông.

## 0.2 Phạm vi dữ liệu theo cơ sở (`đã chốt`: nhân viên chỉ thấy dữ liệu cơ sở của mình)

```mermaid
flowchart LR
    NV1(["NV Phú Túc<br/>1 membership<br/>organization = 75461"])
    BS2(["BS làm 2 cơ sở<br/>2 membership: 75461, 75466<br/>chọn cơ sở khi đăng nhập"])
    BGD(["Ban giám đốc /<br/>tổng hợp BHYT<br/>policy toàn chuỗi"])

    D1[("Dữ liệu Tân Phú<br/>meta.accounts = Org 75440")]
    D2[("Dữ liệu Định Quán<br/>meta.accounts = Org 75298")]
    D3[("Dữ liệu Phú Túc<br/>meta.accounts = Org 75461")]
    D4[("Dữ liệu Vĩnh Cửu<br/>meta.accounts = Org 75466")]
    DM[("Danh mục dùng chung<br/>CodeSystem, ActivityDefinition,<br/>Medication, ChargeItemDefinition")]

    NV1 -- "đọc/ghi<br/>_compartment=%organization" --> D3
    NV1 -. "chỉ đọc" .-> DM
    BS2 -- "đọc/ghi" --> D3
    BS2 -- "đọc/ghi" --> D4
    BS2 -. "chỉ đọc" .-> DM
    BGD --> D1
    BGD --> D2
    BGD --> D3
    BGD --> D4
```

**Cơ chế (theo tài liệu Medplum `access/access-policies`, mục tenant):**

1. Mỗi cơ sở là một `Organization`, có identifier là mã CSKCB.
2. Mọi tài nguyên nghiệp vụ được gán `meta.accounts = Organization/<cơ sở>` qua thao tác **`$set-accounts`**. Việc gán do một Bot thực hiện ngay khi tài nguyên được tạo; cơ sở lấy từ membership của người tạo. Không để giao diện tự gán.
3. Có một AccessPolicy mẫu dùng chung, với điều kiện `<Resource>?_compartment=%organization` cho từng loại tài nguyên. Mỗi `ProjectMembership` truyền tham số `organization` là cơ sở của nhân viên đó.
4. `Binary` (ảnh, PDF) không lọc được theo criteria, nên phải đặt `securityContext` trỏ tới tài nguyên đã gắn cơ sở.
5. Bác sĩ làm ở nhiều cơ sở thì có **nhiều membership**, mỗi membership một cơ sở. Khi đăng nhập, bác sĩ chọn cơ sở làm việc (xem tài liệu `access/tenant-selector`). Dữ liệu tạo ra thuộc cơ sở đang chọn.
6. Bệnh nhân đến khám ở cơ sở thứ hai:
   - `Patient.meta.accounts` được **thêm** cơ sở đó (một tài nguyên có thể thuộc nhiều tenant).
   - Encounter và kết quả vẫn chỉ gắn cơ sở nơi phát sinh. Nhờ vậy nhân viên cơ sở B thấy hành chính của bệnh nhân nhưng **không thấy lịch sử khám ở cơ sở A**.
   - Xem chéo lịch sử là *câu hỏi mở F8*.
7. Bộ đếm (STT, số phiếu thu, số giấy KSK) và kho cũng tách theo cơ sở trong viethuong-core.

## Mục lục

**Phần A – Khám chữa bệnh (theo WinSoft)**

1. [Toàn cảnh một lượt khám ngoại trú](#1-toàn-cảnh-một-lượt-khám-ngoại-trú)
2. [Tiếp đón](#2-tiếp-đón)
3. [Khám bệnh](#3-khám-bệnh)
4. [Chỉ định và cổng thanh toán](#4-chỉ-định-và-cổng-thanh-toán)
5. [Xét nghiệm](#5-xét-nghiệm)
6. [Chẩn đoán hình ảnh](#6-chẩn-đoán-hình-ảnh)
7. [Kê toa → đơn thuốc QG → cấp phát](#7-kê-toa--đơn-thuốc-qg--cấp-phát)
8. [Thanh toán ra về, hủy và hoàn](#8-thanh-toán-ra-về-hủy-và-hoàn)
9. [Giám định BHYT – XML 130](#9-giám-định-bhyt--xml-130)
10. [Nhập kho và liên thông Dược QG](#10-nhập-kho-và-liên-thông-dược-qg)


**Phần B – Khám sức khỏe (theo quy định BYT)**

11. [Khám sức khỏe](#11-phần-b--khám-sức-khỏe-theo-quy-định-byt)
    - 11.1 Chọn loại KSK và mẫu
    - 11.2 KSK cá nhân
    - 11.3 KSK đoàn / định kỳ (hợp đồng)
    - 11.4 KSK lái xe và liên thông
    - 11.5 Vòng đời Giấy KSK

**Chung**

12. [Vòng đời trạng thái](#12-vòng-đời-trạng-thái)
13. [Câu hỏi mở về luồng](#13-câu-hỏi-mở-về-luồng)

**Ký hiệu dùng trong sơ đồ:**
- Hình thoi: điểm quyết định.
- `[[...]]`: Bot/tự động.
- `[(...)]`: lưu dữ liệu.
- Tên tài nguyên FHIR ghi trong ngoặc, ví dụ `(Encounter)`.

---

# PHẦN A – KHÁM CHỮA BỆNH (theo WinSoft)

## 1. Toàn cảnh một lượt khám ngoại trú

```mermaid
flowchart TD
    A([Bệnh nhân đến]) --> B["Tiếp đón<br/>tìm/tạo hồ sơ, đối tượng"]
    B --> C{Có thẻ BHYT?}
    C -- Có --> D[["Kiểm tra thông tuyến<br/>+ check-in BHXH"]]
    C -- Không --> E["Đối tượng dịch vụ"]
    D --> F{Thẻ hợp lệ?}
    F -- Không --> E
    F -- Có --> G["Đối tượng BHYT"]
    E --> H{"Thu trước<br/>tiền khám?"}
    G --> I["Cấp STT, vào hàng đợi phòng khám"]
    H -- "Có (dịch vụ)" --> H1["Thu ngân: phiếu thu công khám"] --> I
    H -- Không --> I
    I --> J["Bác sĩ khám<br/>sinh hiệu, triệu chứng, chẩn đoán"]
    J --> K{Cần CLS?}
    K -- Có --> L["Chỉ định CLS"] --> M{"Cổng thanh toán<br/>(R1)"}
    M -- "Đã thu / BHYT" --> N["Thực hiện XN / CĐHA"]
    M -- "Chưa thu" --> M1["Thu ngân"] --> N
    N --> O["Kết quả về bác sĩ"] --> J2["Bác sĩ đọc kết quả,<br/>kết luận"]
    K -- Không --> J2
    J2 --> P{Hướng xử trí}
    P -- "Kê toa" --> Q["Kê toa<br/>+ đơn thuốc QG"]
    P -- "Chuyển tuyến" --> R["Giấy chuyển tuyến"]
    P -- "Hẹn tái khám" --> S["Phiếu hẹn"]
    P -- "Không thuốc" --> T
    Q --> T["Thanh toán ra về<br/>bảng kê 01/BV nếu BHYT"]
    R --> T
    S --> T
    T --> U["Nhận thuốc tại nhà thuốc/kho lẻ"]
    U --> V(["Kết thúc đợt khám<br/>Encounter = finished"])
    V --> W[["BHYT: sinh XML 130<br/>→ gửi giám định"]]
```

---

## 2. Tiếp đón

```mermaid
sequenceDiagram
    autonumber
    actor BN as Bệnh nhân
    participant TD as Quầy tiếp đón (HIS)
    participant MP as Medplum
    participant Bot as Bot BHYT
    participant BHXH as Cổng BHXH
    participant LCD as Kiosk/LCD

    BN->>TD: Đưa CCCD / thẻ BHYT / app VNeID
    TD->>TD: Quét QR CCCD → điền họ tên, ngày sinh, giới, địa chỉ, số CCCD
    TD->>MP: Tìm Patient theo identifier CCCD / mã BN / SĐT
    alt Chưa có hồ sơ
        TD->>MP: Tạo Patient (conditional create theo CCCD)
    else Có hồ sơ, trùng nhiều bản
        TD->>TD: Cảnh báo trùng → gộp hồ sơ (quyền riêng)
    end
    opt Bệnh nhân BHYT
        TD->>Bot: $execute kiểm tra thẻ (mã thẻ/CCCD, họ tên, ngày sinh)
        Bot->>BHXH: Tra cứu thông tuyến
        BHXH-->>Bot: Kết quả, hạn thẻ, nơi ĐKBĐ, lịch sử KCB
        Bot->>MP: Lưu CoverageEligibilityResponse, cập nhật Coverage
        Bot-->>TD: Hợp lệ / sai thông tin / hết hạn
    end
    TD->>MP: Tạo Encounter (đợt khám, MA_LK, đối tượng, tuyến, phòng)
    opt Encounter có Coverage BHYT hợp lệ
        MP-)Bot: Subscription → bot-checkin-130
        Bot->>BHXH: Gửi check-in
        BHXH-->>Bot: Mã giao dịch (lỗi thì đưa vào Task hàng đợi gửi lại)
    end
    TD->>MP: Tạo ChargeItem công khám
    TD->>MP: $execute bot-cap-stt → Task STT (phòng, số)
    MP-)LCD: WebSocket: STT mới trong hàng đợi phòng
    TD-->>BN: Phiếu STT + hướng dẫn (đóng tiền trước nếu là dịch vụ)
```

**Quy tắc:**
- Mỗi bệnh nhân chỉ có tối đa **1 Encounter `in-progress`/ngày/cơ sở**. Muốn khám thêm phòng thì tạo Encounter con, không tạo đợt mới.
- Thẻ BHYT trả về sai thông tin: không cho chọn đối tượng BHYT, trừ khi người có quyền xác nhận và ghi lý do.

---

## 3. Khám bệnh

```mermaid
sequenceDiagram
    autonumber
    actor BS as Bác sĩ
    participant UI as Màn hình khám
    participant MP as Medplum
    participant LCD as LCD gọi số

    UI->>MP: Subscription: hàng đợi phòng (Task STT status=ready)
    BS->>UI: Gọi số tiếp theo
    UI->>MP: Task STT → in-progress
    MP-)LCD: Hiển thị + đọc số
    UI->>MP: Encounter con (phòng khám) → in-progress
    BS->>UI: Nhập sinh hiệu (hoặc điều dưỡng nhập trước)
    UI->>MP: Observation vital-signs
    BS->>UI: Lý do khám, bệnh sử, khám cơ quan
    UI->>MP: QuestionnaireResponse (mẫu theo chuyên khoa)
    BS->>UI: Chẩn đoán ICD-10 chính + kèm theo
    UI->>MP: Condition + Encounter.diagnosis
    par Song song tùy ca
        BS->>UI: Chỉ định CLS (luồng 4)
    and
        BS->>UI: Chuyển phòng khám khác
        UI->>MP: Encounter con mới + Task STT phòng mới
    end
    Note over BS,UI: Kết quả CLS về (luồng 5, 6) → BS xem, kết luận
    BS->>UI: Hướng xử trí: toa / chuyển tuyến / hẹn / không thuốc
    UI->>MP: Encounter con → finished, Task STT → completed
```

---

## 4. Chỉ định và cổng thanh toán

```mermaid
flowchart TD
    A["BS chọn dịch vụ<br/>(ActivityDefinition)"] --> B[["bot-kiem-tra-chi-dinh"]]
    B --> C{"Vi phạm?<br/>trùng giờ DVKT, giới hạn số lần,<br/>đồng thời, phạm vi CCHN,<br/>ngoài danh mục BHYT"}
    C -- "Lỗi chặn" --> A
    C -- "Cảnh báo" --> D["BS xác nhận + lý do<br/>(DetectedIssue)"]
    C -- "OK" --> E
    D --> E["Lưu ServiceRequest<br/>(RequestGroup = phiếu chỉ định)"]
    E --> F[["bot-sinh-chargeitem<br/>giá theo đối tượng"]]
    F --> G{"Đối tượng thanh toán<br/>của dịch vụ"}
    G -- "BHYT trong danh mục" --> H["ChargeItem: BHYT + cùng chi trả<br/>KHÔNG chặn thực hiện"]
    G -- "Dịch vụ / yêu cầu" --> I["ChargeItem: tự túc<br/>ServiceRequest chờ thanh toán"]
    I --> J["Thu ngân thu tiền<br/>(phiếu thu, quyển sổ)"]
    J --> K[["Cập nhật ChargeItem = billed<br/>mở khóa ServiceRequest"]]
    H --> L["Vào worklist XN / CĐHA"]
    K --> L
    L --> M["In phiếu chỉ định + barcode"]
```

**Quy tắc cổng thanh toán:**
- Worklist XN/CĐHA **chỉ hiện** các ServiceRequest đủ điều kiện. Điều kiện là: BHYT, hoặc ChargeItem đã thu, hoặc được miễn/cho nợ có người duyệt.
- Cờ "cho nợ / làm trước thu sau" (ví dụ cấp cứu) do người có quyền bật, phải ghi lý do.

---

## 5. Xét nghiệm

```mermaid
sequenceDiagram
    autonumber
    actor KTV as KTV lấy mẫu
    participant LIS as Màn hình XN
    participant MP as Medplum
    participant AG as Medplum Agent (LAN)
    participant MAY as Máy XN
    actor BSXN as BS/KTV duyệt
    actor BS as BS chỉ định

    LIS->>MP: Worklist: ServiceRequest XN đủ điều kiện
    KTV->>LIS: Gọi BN, lấy mẫu
    LIS->>MP: Specimen (barcode, ống, giờ lấy, người lấy)
    LIS-->>KTV: In barcode dán ống
    KTV->>MAY: Đặt ống vào máy
    MAY->>AG: Hỏi order theo barcode (host query, nếu máy hỗ trợ)
    AG->>MP: Bot tra ServiceRequest theo Specimen
    MP-->>AG: Danh sách chỉ số (map qua ConceptMap máy)
    AG-->>MAY: Order
    MAY->>AG: Kết quả (HL7 ORU / ASTM qua middleware)
    AG->>MP: bot-lis-hl7-inbound
    MP->>MP: Observation (preliminary) + cờ cao/thấp theo referenceRange
    BSXN->>LIS: Xem, so kết quả cũ, sửa/chạy lại nếu cần
    BSXN->>LIS: Duyệt
    LIS->>MP: Observation + DiagnosticReport → final
    MP-)BS: Subscription: có kết quả (màn hình khám)
    MP-)MP: Bot trừ hóa chất theo định mức (viethuong-core)
```

**Lưu ý:**
- Máy không hỗ trợ host query: KTV nhập order trên máy, hoặc máy gửi kết quả theo barcode rồi Bot tự ghép.
- Kết quả nhập tay đi qua cùng bước duyệt như kết quả từ máy.

---

## 6. Chẩn đoán hình ảnh

```mermaid
sequenceDiagram
    autonumber
    participant RIS as Màn hình CĐHA
    participant MP as Medplum
    participant AG as Medplum Agent
    participant MAY as Máy X-quang/CT/SA
    actor KTV as KTV / BS CĐHA
    actor BS as BS chỉ định

    RIS->>MP: Worklist ServiceRequest CĐHA đủ điều kiện (theo phòng/máy)
    KTV->>RIS: Gọi BN, chọn máy (Device)
    alt Máy DICOM (X-quang, CT, SA có DICOM)
        MAY->>AG: C-STORE ảnh
        AG->>MP: STOW-RS → DicomStudy/Series/Instance
        MP->>MP: Bot ghép study với ServiceRequest (accession/mã BN)
    else Nội soi / SA qua card capture
        RIS->>RIS: getUserMedia: xem live, bàn đạp chụp
        RIS->>MP: createMedia (Binary + Media)
    end
    KTV->>RIS: Chọn mẫu mô tả, nhập kết quả, chọn ảnh in
    RIS->>MP: DiagnosticReport (preliminary)
    KTV->>RIS: Ký / duyệt
    RIS->>MP: DiagnosticReport final + presentedForm PDF
    MP-)BS: Subscription: có kết quả
    RIS-->>KTV: In kết quả có ảnh
    opt Khai báo film / VTTH
        RIS->>MP: Ghi tiêu hao → viethuong-core trừ kho
    end
```

---

## 7. Kê toa → đơn thuốc QG → cấp phát

```mermaid
flowchart TD
    A["BS kê toa<br/>chọn kho, thuốc, liều, số ngày"] --> B[["Kiểm tra: dị ứng, tương tác,<br/>trùng hoạt chất, liều, ATC–ICD,<br/>gây nghiện/hướng thần, trẻ dưới 6 tuổi"]]
    B --> C{"Có cảnh báo?"}
    C -- "Chặn" --> A
    C -- "Cảnh báo, BS bỏ qua" --> C1["DetectedIssue + lý do"] --> D
    C -- "Không" --> D["Lưu MedicationRequest<br/>(groupIdentifier = mã toa)"]
    D --> E[["viethuong-core: reserve<br/>(tồn treo)"]]
    E --> F{"Toa thuộc diện<br/>gửi đơn thuốc QG?"}
    F -- Có --> G[["bot-donthuoc-qg"]]
    G --> G1{"Cổng trả mã?"}
    G1 -- Có --> H["Ghi mã đơn QG<br/>vào MedicationRequest"]
    G1 -- "Lỗi" --> G2["Task gửi lại<br/>in toa, bổ sung mã sau"]
    F -- Không --> I
    H --> I["In toa"]
    G2 --> I
    I --> J{"Loại toa"}
    J -- "BHYT" --> K["Chờ bảng kê 01/BV ký<br/>+ đóng cùng chi trả (luồng 8)"]
    J -- "Dịch vụ" --> L["Thu ngân / nhà thuốc thu tiền"]
    J -- "Mua ngoài" --> Z(["Không qua kho<br/>hủy reserve"])
    K --> M["Dược duyệt cấp phát"]
    L --> M
    M --> N[["viethuong-core: issue<br/>chọn lô FEFO, ghi ledger"]]
    N --> O["MedicationDispense<br/>(lô, kho, người phát)"]
    O --> P(["Giao thuốc cho BN"])
```

---

## 8. Thanh toán ra về, hủy và hoàn

### 8a. Thanh toán ra về

```mermaid
flowchart TD
    A["Thu ngân mở đợt khám"] --> B[["Tổng hợp ChargeItem<br/>@viethuong/bhyt-calc"]]
    B --> C["Hiển thị: tổng chi phí, BHYT trả,<br/>BN cùng chi trả, tự túc,<br/>đã thu trước, tạm ứng, còn phải thu"]
    C --> D{"BHYT?"}
    D -- Có --> E["In bảng kê 01/BV<br/>BN ký xác nhận"]
    D -- Không --> F
    E --> F["Thu tiền: mặt / chuyển khoản / VietQR / thẻ"]
    F --> G[["viethuong-core: cấp số phiếu<br/>từ quyển sổ (nguyên tử)"]]
    G --> H["Invoice + cash_ledger"]
    H --> I[["Hóa đơn điện tử<br/>(nếu cần)"]]
    I --> J{"Mọi CLS có kết quả/đã hủy<br/>+ BS đã kết thúc?"}
    J -- Có --> K(["Encounter = finished<br/>khóa hồ sơ"])
    J -- Chưa --> L["Chờ, hồ sơ treo<br/>(báo cáo hồ sơ chưa đóng)"]
```

### 8b. Hủy dịch vụ / hoàn trả thuốc

```mermaid
flowchart TD
    X1["Yêu cầu hủy DV hoặc trả thuốc"] --> X2{"Đã thực hiện / đã phát?"}
    X2 -- "DV đã có kết quả" --> X3(["Không cho hủy"])
    X2 -- "Chưa thực hiện" --> X4["ServiceRequest = revoked<br/>ChargeItem = entered-in-error"]
    X2 -- "Thuốc đã phát" --> X5["Phiếu hoàn trả thuốc<br/>→ nhập lại kho đúng lô"]
    X4 --> X6{"Đã thu tiền?"}
    X5 --> X6
    X6 -- Có --> X7["Phiếu hoàn tiền<br/>(quyển sổ hoàn, có duyệt)"]
    X6 -- Không --> X8(["Xong"])
    X7 --> X8
```

**Mở khóa hồ sơ đã `finished`:**
- Chỉ người có quyền mới mở được; phải ghi lý do (lưu trong AuditEvent).
- Nếu XML của hồ sơ đã gửi giám định thì phải đi theo luồng gửi lại (luồng 9).

---

## 9. Giám định BHYT – XML 130

```mermaid
sequenceDiagram
    autonumber
    participant MP as Medplum
    participant Bot as Bot xml130
    participant GD as Giám định viên (HIS)
    participant BHXH as Cổng giám định BHXH

    MP-)Bot: Subscription: Encounter BHYT → finished
    Bot->>MP: Đọc Bundle: Patient, Coverage, Encounter, Condition,<br/>ChargeItem, MedicationDispense, Procedure, Observation...
    Bot->>Bot: @viethuong/xml130 → XML1..XML15 (bảng có dữ liệu)
    Bot->>Bot: Validator: trường bắt buộc, ngày, ICD, trùng giờ,<br/>CCHN, mã/giá thuốc thầu, hạn thẻ
    alt Có lỗi
        Bot->>MP: Claim status=draft + danh sách lỗi
        MP-)GD: Hồ sơ cần sửa
        GD->>MP: Sửa dữ liệu nguồn (không sửa XML tay)
        MP-)Bot: Sinh lại
    else Hợp lệ
        Bot->>MP: Claim active + DocumentReference (file XML)
    end
    GD->>Bot: Gửi (từng hồ sơ / hàng loạt / tự động theo lịch)
    Bot->>BHXH: Đẩy hồ sơ XML
    BHXH-->>Bot: Mã giao dịch / kết quả tiếp nhận
    Bot->>MP: ClaimResponse + trạng thái "đã gửi"
    opt Cổng từ chối / xuất toán
        BHXH-->>Bot: Lý do
        Bot->>MP: ClaimResponse error → hàng đợi GĐ
        GD->>MP: Sửa → sinh lại → gửi lại (lưu phiên bản cũ)
    end
    Note over MP,BHXH: Cuối tháng/quý: báo cáo 19/20/21/79a/80a<br/>tổng hợp từ đúng các XML đã gửi
```

**Quy tắc:**
- **Không bao giờ sửa trực tiếp file XML.** Mọi sửa đổi làm trên dữ liệu nguồn rồi sinh lại XML, để báo cáo và XML luôn khớp nhau.
- Lần gửi đầu tiên dùng `p_130_xml*` của iHIS làm đáp án đối chiếu (xem Phụ lục D của kế hoạch).

---

## 10. Nhập kho và liên thông Dược QG

```mermaid
flowchart TD
    A["Dự trù (SupplyRequest)<br/>kho lẻ / nhà thuốc"] --> B{"Duyệt dự trù"}
    B -- "Mua từ NCC" --> C["Phiếu nhập NCC<br/>HĐ, VAT, lô, hạn, giá, gói thầu"]
    B -- "Chuyển từ kho chẵn" --> D["Phiếu xuất chuyển kho"]
    C --> E{"Kiểm nhập / duyệt"}
    E -- Đạt --> F[["viethuong-core: ledger nhập<br/>tạo stock_lot"]]
    E -- "Không đạt" --> C
    D --> G[["ledger: xuất kho A, nhập kho B<br/>cùng 1 transaction"]]
    F --> H{"Kho là nhà thuốc<br/>liên thông Dược QG?"}
    G --> H
    H -- Có --> I[["bot-duoc-qg: gửi phiếu nhập/xuất<br/>map mã qua Items_DuocQG_Map"]]
    I --> J{"Thành công?"}
    J -- Không --> K["sync_queue: gửi lại"]
    J -- Có --> L(["Hoàn tất"])
    H -- Không --> L

    subgraph KY["Cuối kỳ"]
        M["Kiểm kê thực tế"] --> N["Phiếu điều chỉnh chênh lệch"] --> O["Chốt số liệu kỳ<br/>khóa chứng từ trước ngày chốt"]
    end
```

---

## 11. Phần B – Khám sức khỏe (theo quy định BYT)

> ⚠️ **2026-11-23:** giai đoạn hiện tại làm KSK **giống WinSoft hoàn toàn**. Các luồng 11.1–11.5 bên dưới (theo TT 25/2026) dùng cho giai đoạn **Sau parity**. Luồng KSK giống WinSoft sẽ vẽ lại sau khi có ảnh màn hình `KSK_*`.

**Căn cứ** (bắt buộc đối chiếu văn bản gốc trước khi dựng biểu mẫu; nội dung dưới đây tổng hợp từ nguồn thứ cấp):
- **TT 32/2023/TT-BYT**: KSK tại Điều 31–38, mẫu giấy tại Phụ lục XXIV, khám phụ sản cho lao động nữ tại Phụ lục XXV. Được **sửa đổi bởi TT 25/2026/TT-BYT** (ban hành 30/6/2026). Phần sửa đổi về mẫu giấy và nội dung khám có hiệu lực **01/7/2026**, phần còn lại từ 15/8/2026. → Biểu mẫu phải theo **mẫu mới** của TT 25/2026.
- Các mẫu theo nhóm tuổi: Mẫu 01 (trẻ < 6 tuổi), Mẫu 02 (6 đến < 18 tuổi), mẫu cho người ≥ 18 tuổi, Mẫu 04 (KSK tâm thần). Mẫu KSK định kỳ dùng riêng. Ba mẫu theo tuổi khớp với 3 mã mẫu `18/19/20` của cổng KSK BYT trong tài liệu schema (QĐ 2062).
- **KSK theo yêu cầu:** chỉ khám, kết luận từng chuyên khoa được yêu cầu, **không phân loại sức khỏe** (Điều 36 sửa đổi).
- Giấy KSK cấp 01 bản cho người khám và lưu 01 bản tại cơ sở (Điều 38). Giấy dùng cho hồ sơ xin việc có giá trị trong 12 tháng kể từ ngày ký kết luận.
- **KSK lái xe:** TT 36/2024/TT-BYT (hiệu lực 01/01/2025). Có 3 nhóm tiêu chuẩn theo hạng bằng; giấy có giá trị 12 tháng. Dữ liệu giấy KSK lái xe được **ký số và liên thông lên Cổng giám định BHYT** (CV 874/BYT-KCB).
- Ngành đặc thù có tiêu chuẩn riêng, ví dụ cán bộ (QĐ 1266/QĐ-BYT), thuyền viên (TT 22/2017), người điều khiển phương tiện đường sắt (TT 42/2025). Chỉ làm khi phòng khám có cung cấp các loại KSK này.

### 11.1 Chọn loại KSK và mẫu

```mermaid
flowchart TD
    A(["Người đến KSK / đoàn KSK"]) --> B{"Mục đích"}
    B -- "Đi học, đi làm,<br/>hồ sơ cá nhân" --> C{"Tuổi"}
    C -- "< 6" --> M1["Mẫu 01 – trẻ dưới 6 tuổi"]
    C -- "6 đến < 18" --> M2["Mẫu 02 – 6 đến dưới 18 tuổi"]
    C -- "≥ 18" --> M3["Mẫu người từ đủ 18 tuổi"]
    B -- "Định kỳ người lao động<br/>(hợp đồng công ty)" --> M5["Mẫu KSK định kỳ<br/>+ phụ sản PL XXV nếu lao động nữ"]
    B -- "Lái xe / xe máy chuyên dùng" --> L{"Hạng bằng"}
    L --> M6["Giấy KSK lái xe – TT 36/2024<br/>tiêu chuẩn nhóm 1 / 2 / 3"]
    B -- "Tâm thần" --> M4["Mẫu 04 – KSK tâm thần"]
    B -- "Theo yêu cầu<br/>(một vài chuyên khoa)" --> M7["Phiếu KSK theo yêu cầu<br/>KHÔNG phân loại sức khỏe"]
    B -- "Ngành đặc thù" --> M8["Mẫu theo thông tư ngành<br/>(nếu cơ sở được phép)"]
    M1 & M2 & M3 & M4 & M5 & M6 & M7 & M8 --> Q[["Sinh Encounter KSK<br/>+ Questionnaire đúng mẫu<br/>+ ServiceRequest khối khám/CLS bắt buộc theo mẫu"]]
```

*Mỗi mẫu là một `Questionnaire` có phiên bản (`version` = số thông tư), nên hồ sơ cũ vẫn hiển thị đúng mẫu tại thời điểm khám. Danh sách chuyên khoa và CLS bắt buộc của từng mẫu lưu trong `PlanDefinition`.*

### 11.2 KSK cá nhân

```mermaid
sequenceDiagram
    autonumber
    actor NK as Người khám
    participant TD as Tiếp đón KSK
    participant TN as Thu ngân
    participant MP as Medplum
    participant CK as Các phòng khám chuyên khoa
    participant CLS as XN / CĐHA
    actor KL as Người kết luận KSK
    participant Bot as Bot liên thông

    NK->>TD: CCCD, ảnh chân dung, mục đích KSK
    TD->>MP: Patient + Encounter (serviceType=ksk-*)
    TD->>MP: Chọn mẫu (11.1) → PlanDefinition → ServiceRequest các khối khám + CLS
    NK->>NK: Tự khai tiền sử (phần người khám tự khai, ký)
    TD->>MP: QuestionnaireResponse phần tiền sử + Media ảnh chân dung
    TD->>TN: Gói KSK
    TN->>MP: Thu tiền (không BHYT) → Invoice
    loop Mỗi chuyên khoa theo mẫu
        CK->>MP: Kết quả khám + phân loại từng chuyên khoa (ký tên BS chuyên khoa)
    end
    CLS->>MP: Kết quả XN / CĐHA theo mẫu (luồng A5, A6)
    MP-)KL: Đủ chuyên khoa + CLS bắt buộc → hồ sơ sẵn sàng kết luận
    KL->>MP: Kết luận: phân loại sức khỏe / đủ – không đủ điều kiện<br/>(KSK theo yêu cầu: chỉ kết luận chuyên khoa)
    MP->>MP: Composition "Giấy KSK" + số giấy (dãy số riêng theo cơ sở)
    KL->>MP: Ký số → DocumentReference (PDF đã ký)
    opt Loại có liên thông (lái xe, cổng KSK BYT)
        MP-)Bot: Gửi giấy KSK đã ký số
        Bot-->>MP: Mã tiếp nhận / lỗi → hàng đợi gửi lại
    end
    TD-->>NK: In Giấy KSK, đóng dấu giáp lai ảnh, giao 01 bản, lưu 01 bản
```

**Quy tắc chặn:**
- Không cho kết luận khi còn chuyên khoa hoặc CLS **bắt buộc theo mẫu** chưa có kết quả.
- Người kết luận phải có quyền **kết luận KSK** (PractitionerRole riêng).
- Giấy đã ký số không được sửa. Muốn sửa phải hủy và cấp lại (xem 11.5).

### 11.3 KSK đoàn / định kỳ (hợp đồng)

```mermaid
flowchart TD
    A["Hợp đồng (Contract)<br/>công ty, số người, gói theo giới tính/độ tuổi/vị trí,<br/>giá, khám tại PK hay lưu động"] --> B["Import danh sách NV từ Excel<br/>(Group)"]
    B --> C[["Ghép/tạo Patient theo CCCD<br/>+ Encounter ksk-dinh-ky<br/>+ ServiceRequest theo gói<br/>+ phụ sản PL XXV nếu nữ"]]
    C --> D["Ngày khám: tiếp đón theo STT đoàn<br/>(in sẵn phiếu, barcode)"]
    D --> E["Đi các khối khám + CLS<br/>không thu tại chỗ, tính vào Account công ty"]
    E --> F{"Chỉ định thêm ngoài gói?"}
    F -- "NV tự trả" --> G["Thu ngân thu NV"] --> H
    F -- "Công ty trả" --> G2["Duyệt theo HĐ<br/>(người phụ trách HĐ)"] --> H
    F -- Không --> H["Người kết luận: phân loại sức khỏe<br/>(QuestionnaireResponse mẫu định kỳ)"]
    H --> I["In sổ / giấy KSK định kỳ hàng loạt<br/>+ ký số"]
    I --> J[["Liên thông cổng KSK BYT<br/>(nếu loại hồ sơ thuộc diện)"]]
    I --> K["Báo cáo tổng hợp cho công ty:<br/>phân loại sức khỏe, bệnh lý, đề xuất"]
    K --> L["Nghiệm thu, Invoice công ty,<br/>theo dõi công nợ"]
```

### 11.4 KSK lái xe và liên thông

```mermaid
sequenceDiagram
    autonumber
    participant MP as Medplum
    actor KL as Người kết luận
    participant KS as Dịch vụ ký số
    participant Bot as bot-ksk-laixe
    participant GD as Cổng giám định BHYT

    Note over MP: Hồ sơ KSK lái xe đã đủ chuyên khoa + XN theo TT 36/2024<br/>(ma túy, nồng độ cồn chỉ khi có chỉ định)
    KL->>MP: Kết luận theo nhóm tiêu chuẩn của hạng bằng
    MP->>KS: Ký số giấy KSK (người kết luận + cơ sở)
    KS-->>MP: File đã ký → DocumentReference
    MP-)Bot: Subscription: giấy KSK lái xe đã ký
    Bot->>Bot: Dựng bản tin theo đặc tả cổng (không tự đoán trường)
    Bot->>GD: Gửi dữ liệu giấy KSK lái xe
    alt Thành công
        GD-->>Bot: Mã tiếp nhận
        Bot->>MP: Lưu mã, trạng thái "đã liên thông"
    else Lỗi
        GD-->>Bot: Lỗi
        Bot->>MP: Task gửi lại + báo người phụ trách
    end
    Note over MP,GD: Người dân dùng dữ liệu này để cấp/đổi GPLX trực tuyến
```

### 11.5 Vòng đời Giấy KSK

```mermaid
stateDiagram-v2
    [*] --> dang_kham: Tiếp đón, chọn mẫu
    dang_kham --> cho_ket_luan: Đủ chuyên khoa + CLS bắt buộc
    cho_ket_luan --> dang_kham: Thiếu / cần khám lại
    cho_ket_luan --> da_ket_luan: Người kết luận ký kết luận
    da_ket_luan --> da_ky_so: Ký số
    da_ky_so --> da_lien_thong: Gửi cổng thành công (nếu thuộc diện)
    da_ky_so --> da_cap: Giao giấy (không thuộc diện liên thông)
    da_lien_thong --> da_cap: Giao giấy
    da_cap --> da_huy: Phát hiện sai, hủy (có lý do, báo hủy lên cổng)
    da_huy --> [*]
    da_cap --> [*]
```

*Hủy rồi cấp lại thì giấy mới lấy số mới và tham chiếu giấy cũ qua `Composition.relatesTo` = `replaces`.*

---

## 12. Vòng đời trạng thái

### 12.1 Encounter (đợt khám)

```mermaid
stateDiagram-v2
    [*] --> arrived: Tiếp đón tạo
    arrived --> in_progress: BS gọi khám
    in_progress --> onleave: Chờ CLS / chuyển phòng
    onleave --> in_progress: Có kết quả / vào phòng mới
    in_progress --> finished: Đủ điều kiện R5
    arrived --> cancelled: BN bỏ về trước khám
    finished --> in_progress: Mở khóa (có quyền + lý do)
    finished --> [*]
    cancelled --> [*]
```

### 12.2 ServiceRequest (chỉ định)

```mermaid
stateDiagram-v2
    [*] --> draft: BS đang chọn
    draft --> active_cho_thu: Lưu (dịch vụ, chưa thu)
    draft --> active: Lưu (BHYT / miễn / cho nợ)
    active_cho_thu --> active: Đã thu tiền
    active --> completed: Có kết quả final
    active_cho_thu --> revoked: Hủy
    active --> revoked: Hủy khi chưa thực hiện
    completed --> [*]
    revoked --> [*]
```

*`active_cho_thu` là trạng thái nghiệp vụ, biểu diễn bằng `status=active` + tag `cho-thanh-toan` (FHIR không có trạng thái này).*

### 12.3 Claim (hồ sơ XML 130)

```mermaid
stateDiagram-v2
    [*] --> draft: Sinh XML
    draft --> draft: Lỗi validator, sửa nguồn, sinh lại
    draft --> active: Hợp lệ
    active --> da_gui: Gửi cổng thành công
    da_gui --> bi_tu_choi: Cổng từ chối / xuất toán
    bi_tu_choi --> draft: Sửa nguồn, sinh lại
    da_gui --> quyet_toan: Đưa vào kỳ quyết toán
    active --> cancelled: Hủy hồ sơ
    quyet_toan --> [*]
    cancelled --> [*]
```

---

## 13. Câu hỏi mở về luồng

| # | Câu hỏi | Ảnh hưởng |
|---|---|---|
| F1 | Bệnh nhân dịch vụ: thu tiền khám ở quầy tiếp đón hay ở thu ngân riêng? Có thu trước CLS ở cả 4 cơ sở không? | Luồng 1, 2, 4 |
| F2 | Bệnh nhân BHYT có dịch vụ ngoài danh mục: thu trước hay thu cuối? | Luồng 4 |
| F3 | Nhà thuốc (bán lẻ) và kho cấp phát BHYT là một quầy hay tách riêng? | Luồng 7, 10 |
| F4 | Toa nào phải gửi đơn thuốc QG (toa BHYT, dịch vụ, cả hai)? | Luồng 7 |
| F5 | XML 130 gửi tự động ngay khi đóng hồ sơ, hay giám định viên duyệt rồi gửi theo lô? | Luồng 9 |
| F6 | Có tạm ứng cho bệnh nhân ngoại trú (thủ thuật, gói) không? | Luồng 8 |
| F7 | Máy XN nào hỗ trợ host query (hai chiều)? | Luồng 5 |
| F8 | Bác sĩ cơ sở B có được xem lịch sử khám của bệnh nhân tại cơ sở A không (ví dụ khi BN đồng ý)? Mặc định đề xuất: **không** | 0.2 |
| F9 | Cơ sở nào được phép KSK lái xe / KSK tâm thần / ngành đặc thù? Ai là người kết luận KSK ở từng cơ sở? | 11.1, 11.4 |
| F10 | Có KSK lưu động (đoàn khám tại công ty) không? Nếu có, có cần chế độ nhập offline không? | 11.3 |
| F11 | Giấy KSK cá nhân (không lái xe) có phải gửi cổng KSK BYT không, áp dụng từ khi nào? Cần đặc tả cổng và file `MAP-KSK-VS-DB-SCHEMA.md` | 11.2 |
