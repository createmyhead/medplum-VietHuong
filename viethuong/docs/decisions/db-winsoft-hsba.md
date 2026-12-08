# Kiến trúc DB: DB WinSoft (nghiệp vụ) + DB Hồ sơ bệnh án điện tử

**Status:** `accepted` (2026-12-08). Người dùng xác nhận trong luồng dự án: *"Đồng ý: HIS mới được ghi vào DB WinSoft qua stored procedure của WinSoft. Trước mắt chỉ ghi vào bản sao trong Docker; server thật của cơ sở chỉ bật khi tôi đồng ý riêng."*
Văn bản này **thay** mục 7 "Ghi ngược vào CSDL WinSoft: không làm" trong `legacy-data-bridge.md`.
**Liên quan:** `legacy-data-bridge.md`, `tenancy-design.md`, `luu-tru-o-dia-khac.md`, `parity/README.md`

## 1. Yêu cầu

- **Chức năng phải theo WinSoft.** HIS mới dùng lại **DB WinSoft** (SQL Server, schema WinSoft) làm DB nghiệp vụ, để WinSoft và HIS mới cùng làm việc trên **một dữ liệu**.
- **HSBA điện tử là phần thêm.** Có **một DB riêng** cho hồ sơ bệnh án điện tử theo yêu cầu BYT. Dữ liệu được đồng bộ một chiều từ DB WinSoft sang DB này.
- **Thiết lập kết nối có 2 mục:**
  1. Kết nối DB WinSoft.
  2. Kết nối DB HSBA điện tử.

## 2. Ba câu đã chốt

| Câu | Nội dung | Chốt |
|---|---|---|
| A | HIS mới có **ghi** vào DB WinSoft không? | **Có, qua stored procedure của WinSoft.** Trước mắt **chỉ ghi vào bản sao trong Docker**. Server thật của cơ sở chỉ bật khi người dùng đồng ý riêng, theo từng cơ sở. |
| B | DB HSBA điện tử dùng gì? | **Medplum (FHIR).** Đồng bộ một chiều WinSoft → HSBA ĐT, dùng lại `emr-sync.mjs`. |
| C | 813 chức năng đã làm (ghi Medplum + core) xử lý thế nào? | **Chuyển dần** từng phân hệ sang đọc/ghi schema WinSoft. Phần WinSoft không có bảng thì giữ ở core. |

## 3. Kiến trúc

```mermaid
flowchart LR
    subgraph CS["Mỗi cơ sở"]
        WS["Phần mềm WinSoft"] --> DW[("DB WinSoft<br/>SQL Server<br/>iHIS / iLAB / winsoftBase / Img")]
    end
    HIS["HIS mới (apps/his)"] -->|"đọc + ghi (SP WinSoft)"| GW["legacy-gateway"]
    GW -->|"SELECT"| DW
    GW -->|"ghi: chỉ SP trong danh sách,<br/>chỉ bản sao (hoặc cơ sở được bật)"| DW
    HIS --> CORE[("viethuong-core<br/>phần WinSoft không có")]
    DW -->|"đồng bộ 1 chiều<br/>(lịch / chạy tay)"| SY["emr-sync"]
    SY --> EMR[("DB HSBA điện tử<br/>Medplum FHIR")]
    HIS -->|"xem / ký số HSBA"| EMR
```

| DB | Vai trò | Ai ghi |
|---|---|---|
| **DB WinSoft** (mỗi cơ sở) | DB nghiệp vụ chính: tiếp đón, khám, chỉ định, viện phí, dược, CLS, BHYT, KSK | Phần mềm WinSoft. HIS mới ghi qua gateway (mục 5). |
| **DB HSBA điện tử** (Medplum, dùng chung) | Hồ sơ bệnh án điện tử: lưu trữ, ký số, phiên bản, liên thông | Chỉ `emr-sync` (từ DB WinSoft) và chức năng ký số HSBA |
| **viethuong-core** (Postgres) | Phần WinSoft **không có bảng**: tủ trực, chiết khấu / ưu đãi, chốt kho, gửi doanh thu App, lịch làm việc, nhật ký sao lưu… | HIS mới |

## 4. Thiết lập kết nối (đã làm)

Màn **Hệ thống › Thiết lập kết nối DB** (`/cau-hinh/ket-noi-db`):

1. **DB WinSoft.**
   - Hiện nguồn đang dùng của cơ sở: bản sao dev hoặc server cơ sở, cùng host và DB.
   - Có nút **Kiểm tra kết nối**.
   - Khai báo chi tiết và bản sao dev vẫn ở màn **DB WinSoft** (`/cau-hinh/winsoft-db`). Kết nối phía server khai bằng `.\cau-hinh-winsoft.cmd` (lưu trong `.env`).
2. **DB HSBA điện tử.** Có hai lựa chọn:
   - **Medplum của hệ thống** (mặc định).
   - **Server HSBA ĐT riêng**: địa chỉ server + Client ID / Client Secret của một ClientApplication.
   
   Cấu hình này:
   - Có nút **Kiểm tra**: đăng nhập server và kiểm tra đủ Organization của các cơ sở.
   - Chỉ quản trị dự án được đổi.
   - Được lưu ở `EMR_TARGET_DIR` (Docker: volume `legacy_gateway_data`). Secret mã hóa AES-256-GCM bằng khóa `EMR_TARGET_KEY` và **không trả về trình duyệt**.
3. **Lịch đồng bộ WinSoft → HSBA ĐT theo cơ sở.**
   - Cài đặt: bật/tắt, chu kỳ 15–1440 phút, quét lại 1–31 ngày tiếp nhận gần nhất.
   - Có nút **Chạy thử** và **Đồng bộ ngay**.
   - Hiện trạng thái lần chạy gần nhất: số bản ghi và lỗi.
   - Lịch chạy trong gateway; tắt hẳn bằng `EMR_SCHEDULER=0`.
   - Chỉ dùng kết nối WinSoft lưu **phía server**. Kết nối chỉ lưu trên trình duyệt không dùng được cho lịch.

API (legacy-gateway):

| Lệnh | Việc làm | Ai được gọi |
|---|---|---|
| `GET /legacy/emr-target` | Đọc cấu hình | Người đăng nhập; chỉ thấy lịch của cơ sở mình |
| `POST /legacy/emr-target` | Lưu DB HSBA ĐT | Admin |
| `POST /legacy/emr-target/test` | Kiểm tra DB HSBA ĐT | Admin |
| `POST /legacy/emr-target/schedule` | Lưu lịch đồng bộ | Người có quyền cơ sở |
| `POST /legacy/emr-target/run-now` | Chạy đồng bộ ngay | Người có quyền cơ sở |

Đồng bộ theo khoảng ngày (`/hsba/dong-bo`) cũng ghi vào DB HSBA ĐT đã chọn.

Test: `services/legacy-gateway/test/emr-target.test.mjs`.

## 5. Ghi vào DB WinSoft: nguyên tắc

1. **Chỉ gọi stored procedure của WinSoft**, giống cách phần mềm WinSoft gọi (`eClinicDAL`, mã nguồn dịch ngược trong `eMedical_MaNguon/emedical_src`).
   - Không `INSERT` / `UPDATE` thẳng vào bảng, không tạo bảng / SP mới trong DB WinSoft.
   - Nhờ vậy trigger, sinh mã, cập nhật tồn kho và tiền chạy đúng như WinSoft.
   - Nội dung SP lấy trên bản sao bằng `sys.sql_modules`. Mã nguồn C# chỉ cho biết **tên SP và tham số**.
2. **Danh sách SP được phép** khai trong code theo từng phân hệ (`winsoft-write.mjs`).
   - Gateway vẫn **chặn mọi SQL khác**: giữ nguyên chặn chung (`sp-guard.mjs`), thêm **đường ghi riêng**.
   - Tham số lấy theo `sys.parameters` của SP trên DB đang nối. SP không có hoặc tham số lệch thì không ghi.
3. **Chỉ bật khi an toàn:**
   - Ghi được khi nguồn của cơ sở là **bản sao trong Docker** (container `winsoft-<cơ sở>` / bản sao chọn ở màn DB WinSoft).
   - Server thật của cơ sở: **không ghi**, cho tới khi người dùng đồng ý riêng. Khi đó bật theo từng cơ sở bằng `WINSOFT_WRITE_LIVE=<mã cơ sở,...>` trong `.env`.
4. **Một nghiệp vụ = một giao dịch SQL.** Ví dụ tiếp đón gồm: bệnh nhân + lượt tiếp nhận + hàng đợi. Có lỗi thì rollback hết.
5. **Nhật ký ghi:** mỗi lần ghi lưu người làm, cơ sở, nguồn (bản sao / server), SP, kết quả và thời gian vào `winsoft-write.log.jsonl` trong `EMR_TARGET_DIR`. Không ghi giá trị tham số có thông tin cá nhân.
6. **Kiểm thử từng phân hệ trên bản sao:**
   - Ghi bằng HIS mới rồi đọc lại bằng truy vấn WinSoft (SP `View`).
   - Đối chiếu với bản ghi do WinSoft tạo cho cùng ca.

### Rủi ro và cách xử lý

| Rủi ro | Xử lý |
|---|---|
| WinSoft và HIS mới **ghi cùng lúc** (cùng sinh mã, cùng hàng đợi) | Dùng SP sinh mã của WinSoft (`pro_GetPatientCode`…) trong giao dịch. Không tự sinh mã ở HIS. Kiểm tra trùng trước khi ghi. |
| Trigger / logic trong SP không thấy trong C# | Đọc `sys.sql_modules` trên bản sao trước khi dùng mỗi SP. Có test so sánh kết quả với bản ghi WinSoft tạo. |
| Tham số SP thay đổi theo bản WinSoft | Đọc `sys.parameters` trước khi gọi. Thiếu hoặc lệch tham số bắt buộc thì báo lỗi, không ghi. |
| Ghi nhầm server thật | Mặc định chỉ bản sao. Server thật cần bật theo từng cơ sở sau khi người dùng đồng ý riêng. |
| Bản quyền / hỗ trợ WinSoft | Không sửa schema, không tạo bảng / SP mới trong DB WinSoft. Chỉ gọi SP có sẵn. |
| Dữ liệu bệnh nhân thật trên bản sao | Bản sao chỉ dùng trên máy dev nội bộ; file `.bak` để trong `BACKUP_DIR`, không commit. |

## 6. Yêu cầu HSBA điện tử của BYT

- **Căn cứ:** **Thông tư 13/2025/TT-BYT** (06/06/2025, hiệu lực 21/07/2025) hướng dẫn triển khai HSBA điện tử. Thông tư này **thay Thông tư 46/2018/TT-BYT**.
- **Lộ trình:** bệnh viện hoàn thành trước 30/09/2025. Cơ sở khám chữa bệnh khác chậm nhất 31/12/2026. Hai mốc này lấy từ bài tóm tắt; cần đối chiếu nguyên văn trước khi chốt mốc cho phòng khám.
- **Đã có:**
  - Đồng bộ WinSoft → FHIR: người bệnh, thẻ BHYT, lượt khám, chẩn đoán, sinh hiệu, chỉ định, kết quả XN/CĐHA, toa.
  - Ký số HSBA (`emr-sign.mjs`).
  - Ghép bệnh nhân trùng giữa cơ sở.
- **Cần bổ sung**, theo từng mục của Thông tư, sẽ đối chiếu nguyên văn khi làm:
  - Bệnh án ngoại trú đầy đủ (Composition).
  - Lưu phiên bản và nhật ký truy cập.
  - Thời hạn lưu trữ.
  - Trích xuất / liên thông theo chuẩn BYT.
  - Quy trình khi hệ thống gặp sự cố.

## 7. Thứ tự chuyển phân hệ sang DB WinSoft

Mỗi bước gồm:
- danh sách SP dùng lại;
- endpoint ghi trên gateway;
- màn HIS chuyển sang gọi endpoint;
- test trên bản sao (ghi → đọc lại bằng SP View của WinSoft);
- đối chiếu với WinSoft.

Phân hệ chưa chuyển vẫn chạy như hiện tại (Medplum + core).

| # | Phân hệ | SP WinSoft chính (theo `eClinicDAL`) | Ghi chú |
|---|---|---|---|
| 1 | **Tiếp đón** | `pro_GetPatientCode`, `pro_Ins_Patients`, `pro_UpdPatients`, `pro_Ins_PatientReceive`, `pro_InsPatientWaiting`, `procUpdateSTT`, `p_PatientReceive_Upd_CCCD`, `p_PatientReceive_Upd_MA_LOAI_KCB` | Làm trước. Nền cho các phân hệ sau. |
| 2 | **Khám bệnh / chỉ định** | `pro_Ins_MedicalRecord`, `pro_Ins_Diagnosis`, `proIU_MedicalRecordOutput*`, `pro_Ins_SuggestedServiceReceipt`, `pro_Del_SuggestedServiceReceipt`, `pro_Ins_MedicinesForPatients(Detail)` | Toa, chỉ định, kết luận khám |
| 3 | **Viện phí** | `proIUFee_Advance_Payment`, `proIUFee_NoteBook`, `pEnvoice_InsUpdate(_Detail)`, `proUpd_Suggested_ReceiptID_*` | Thu tiền, tạm ứng, hóa đơn điện tử |
| 4 | **Dược** | `pro_Ins_Warehousing(Detail)`, `pro_Ins_ExportWarehousing(Detail)`, `pro_Ins_MedicinesRetail*`, `pro_Ins_RealMedicinesForPatients*`, `pro_Ins_InventoryGeneral`, `proIU_Inventory_DuTru*` | Nhập, xuất, bán lẻ, phát thuốc, kiểm kê |
| 5 | **CLS** | `pro_Ins_ServiceLaboratoryEntry/Detail`, `pro_Ins_ServiceRadiologyEntry/DetailEntry`, `proIU_ServiceYHCT_Result*` | Kết quả XN, CĐHA, YHCT |
| 6 | **BHYT** | `proIUReportBHYT`, `proIUReportBHYTDetail`, `proUpd_ReportBHYT*`, các SP `p_130_xml*` (đọc) | Làm sau cùng vì phải khớp cổng giám định |
| 7 | **KSK** | `proKSK_Ins_Contract`, `proKSK_Ins_Payment`, `proKSK_Upd_*`, `proKSK_Del_*` | Hợp đồng, thanh toán, kết quả KSK |

Danh mục (thuốc, dịch vụ, giá, nhân viên) vẫn **đọc từ WinSoft**. Sửa danh mục làm sau cùng, theo yêu cầu.

## 8. Việc mở

- Bật ghi server thật theo cơ sở: cần người dùng đồng ý riêng (mục 5.3).
- Đối chiếu nguyên văn TT 13/2025/TT-BYT để lập danh sách yêu cầu HSBA ĐT chi tiết (mục 6).
- Bản sao để test: máy dev cần Docker Desktop chạy, và một file `.bak` của từng cơ sở (`.\restore-winsoft.cmd -Site <mã>`).
