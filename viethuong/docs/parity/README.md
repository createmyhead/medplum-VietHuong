# Chiến lược "Giống WinSoft 100%" (parity-first)

> **`Đã chốt` (2026-11-23):** bám sát **100%** WinSoft/e.Medical trước. Khi đã giống 100% mới bổ sung chức năng mới.
> Tài liệu này định nghĩa "giống 100%" là gì, đo bằng cách nào, và việc gì phải **tạm hoãn**.
>
> **Thư mục `docs/parity/`:**
> - `README.md`: tài liệu này
> - `PROGRESS.md`: tiến độ tổng hợp + trạng thái CSV
> - `winsoft-danh-muc-chuc-nang.md` + `winsoft-chuc-nang.csv`: 670 form/menu WinSoft (lớp 1)
> - `mau-in-bao-cao.md` + `mau-in-bao-cao.csv`: 29 mẫu in + 178 dataset báo cáo, gồm trường và nhãn trích tự động (lớp 4)
> - `dac-ta/`: phiếu đặc tả từng chức năng (mẫu ở mục 5)
>
> **Trạng thái CSV:** `Chưa làm` → `Lớp1` (có màn/API) → `Giống 100%` (đủ 5 lớp + ký). Không đánh Giống 100% khi còn thiếu S2/S3.

> **Cập nhật 2026-11-30:** đã có **mã nguồn WinSoft (dịch ngược)** và S1/S2 trong `schema/`. Đặc tả trích từ mã (menu tiếng Việt, 821 form, SP, API liên thông, tham số hệ thống) và quy tắc dùng mã nguồn xem **`winsoft-ma-nguon.md`**. Checklist chính chuyển sang **`winsoft-chuc-nang-v2.csv`** (821 form).

## 1. "Giống 100%" gồm 5 lớp

Một chức năng chỉ được đánh dấu **Giống 100%** khi đạt **cả 5 lớp**:

| Lớp | Nội dung | Nguồn sự thật (WinSoft) | Cách đo | Tình trạng nguồn |
|---|---|---|---|---|
| **1. Chức năng** | Có đủ mọi form, menu, nút lệnh của WinSoft | 670 mục trích từ `e.Medical.exe` | Checklist `winsoft-chuc-nang.csv`, từng mục *Xong* | ✅ Có |
| **2. Dữ liệu** | Mọi trường WinSoft lưu đều có chỗ lưu tương ứng (FHIR/core) | Schema iHIS (khoảng 322 bảng), iLAB, winsoftBase, winsoft_Img | Bảng map cột → trường; không còn cột nghiệp vụ nào "không có chỗ" | ✅ `schema/s1-tables-columns.csv` |
| **3. Quy tắc nghiệp vụ** | Tính tiền, tỷ lệ BHYT, cảnh báo, chặn, đánh số, trạng thái… cho **kết quả giống hệt** | Khoảng 996 stored procedure + hành vi màn hình | Cùng dữ liệu đầu vào → so kết quả với WinSoft | ✅ `schema/s2-sql-modules.sql` + mã nguồn (form → SP) |
| **4. Đầu ra** | Mẫu in, báo cáo, XML 130, file liên thông: đủ trường, đúng nhãn, **cùng số liệu** | 29 thiết kế mẫu in, 178 dataset, `p_130_xml1..15`, SP báo cáo | So từng trường; so số liệu báo cáo; so XML byte-theo-trường | 🟡 Mẫu in đã trích; còn thiếu code SP |
| **5. Thao tác + bố cục** | Cùng bố cục (khung, lưới, tab, vị trí nút), trình tự màn hình, trường bắt buộc, phím tắt, cách tìm kiếm | Màn hình WinSoft thực tế | Ảnh chụp từng màn hình + người dùng chính thao tác thử và ký xác nhận | 🟡 Bố cục/vị trí điều khiển có từ mã (`winsoft-forms/`); vẫn cần ảnh để so màu/giao diện |

> **`Đã chốt` P-1 (2026-11-23): lớp 5 = giống cả bố cục giao diện.** Vị trí khung, lưới, tab, nút, thứ tự trường, phím tắt phải sát WinSoft. Ảnh chụp màn hình (S3) trở thành **bắt buộc** cho mọi chức năng. Mỗi màn hình mới được so cạnh nhau với ảnh WinSoft khi nghiệm thu.

## 1b. Quyết định đã chốt (2026-11-23)

| # | Quyết định | Hệ quả |
|---|---|---|
| P-1 | Giống **cả bố cục giao diện** | S3 (ảnh màn hình) bắt buộc; nghiệm thu bằng so ảnh cạnh nhau. Lưới dữ liệu cần thư viện grid đủ mạnh (cột cố định, nhóm, lọc theo cột) giống DevExpress XtraGrid |
| P-2 | KSK: **giống WinSoft hoàn toàn** | Luồng B làm theo các form `KSK_*`/`HoSoNgoaiTru_KSK_CTy` của WinSoft. Kế hoạch Phần III (TT 25/2026, `apps/ksk`, V1–V10, cổng KSK BYT) chuyển sang **Sau parity**. ⚠️ Rủi ro pháp lý: mẫu giấy KSK theo TT 25/2026 đã áp dụng từ 01/7/2026. Nếu WinSoft hiện chưa in theo mẫu mới, hệ thống mới cũng sẽ chưa đúng mẫu cho đến khi nâng cấp |
| P-3 | **Mỗi cơ sở giữ cấu hình riêng** | Parity tính **theo từng cơ sở**: cần thư mục e.Medical (config `xml/`, `EditReport/`, `Reports/`) và CSDL của **cả 4 cơ sở**. Hiện mới có bản của Định Quán. Cấu hình theo cơ sở lưu thành dữ liệu cấu hình gắn mã CSKCB, không hard-code |

## 2. Nguồn đặc tả còn thiếu (cần anh/chị cung cấp)

| # | Cần | Dùng cho lớp | Cách lấy (chỉ đọc, không đụng dữ liệu bệnh nhân) |
|---|---|---|---|
| S1 | **Danh sách đầy đủ bảng + cột** của 4 DB | 2 | Query số 1 đã gửi (sys.tables/sys.columns), xuất CSV |
| S2 | **Code toàn bộ stored procedure, view, function** (`sys.sql_modules`) | 3, 4 | Query số 3, hoặc SSMS → Generate Scripts → *Schema only* |
| S3 | **Ảnh chụp từng màn hình WinSoft** (theo danh sách 670 mục), dùng **dữ liệu thử**, không dùng bệnh nhân thật | 5 | Nhân viên chụp, hoặc Claude chụp qua computer use trên máy có e.Medical, đăng nhập tài khoản/CSDL thử |
| S0 | **Thư mục e.Medical của 3 cơ sở còn lại** (Tân Phú, Phú Túc, Vĩnh Cửu): chỉ cần `xml/config*.xml`, `his_ConfigOption.xml`, `kb_*.xml`, `EditReport/`, `Reports/`, **không lấy file dataset chứa dữ liệu bệnh nhân** | 3, 4, 5 | Copy từ máy trạm từng cơ sở |
| S4 | Các file cấu hình `e.Medical/xml/config*.xml`, `his_ConfigOption.xml`, `kb_*.xml` (chỉ phần cấu hình) | 3 | Đã có trong thư mục e.Medical. Cần xác nhận cấu hình nào đang dùng ở từng cơ sở |
| S5 | Bộ **ca mẫu đã ẩn danh** (50–100 đợt khám BHYT + dịch vụ, 1 tháng báo cáo) | 3, 4 | Chạy SP trên DB thử, ẩn danh họ tên/CCCD/mã thẻ |
| S6 | Người dùng chính từng bộ phận (tiếp đón, BS, thu ngân, dược, XN, CĐHA, giám định) | 5 | Rà checklist, ký nghiệm thu |

> **Lưu ý pháp lý:** không dịch ngược (decompile) `e.Medical.exe`/DLL nếu chưa có văn bản đồng ý của WinSoft. Chỉ dùng: dữ liệu và CSDL của phòng khám, file cấu hình/mẫu in đi kèm, quan sát màn hình. Các file `e.Medical/xml/*.xml` chứa dữ liệu bệnh nhân thật: **không chép vào repo**. Tài liệu chỉ trích tên trường.

## 3. Quy trình làm một chức năng

```mermaid
flowchart LR
    A["Chọn mục trong<br/>winsoft-chuc-nang.csv"] --> B["Lập phiếu đặc tả<br/>(ảnh màn hình, trường,<br/>quy tắc, SP, mẫu in)"]
    B --> C["Người dùng chính<br/>xác nhận đặc tả"]
    C --> D["Làm trên HIS mới"]
    D --> E["Đối soát song song<br/>cùng dữ liệu đầu vào"]
    E --> F{"Khớp 5 lớp?"}
    F -- Không --> D
    F -- Có --> G["Người dùng ký<br/>→ trạng thái Giống 100%"]
```

## 4. Đối soát song song (cách chứng minh "giống")

| Đầu ra | Cách so | Tự động hóa |
|---|---|---|
| XML 130 / 4750 | Cùng MA_LK: XML từ `@viethuong/xml130` so với kết quả `EXEC p_130_xmlN` | Script `parity/compare-xml130`: so từng bảng, từng trường, báo chênh lệch |
| Báo cáo số liệu (doanh thu, NXT, sổ, BHYT 19/20/21/79a/80a…) | Cùng kỳ: số liệu HIS mới so với kết quả SP WinSoft | Script so CSV theo khóa (mã BN, mã DV, ngày…) |
| Mẫu in | Đủ **trường** và **nhãn** theo `mau-in-bao-cao.md`; so ảnh PDF hai bên | Checklist + so ảnh thủ công |
| Tính tiền / BHYT | 100 ca mẫu: T_TONGCHI, T_BHTT, T_BNCCT, T_BNTT khớp từng đồng | Unit test dùng ca thật đã ẩn danh |
| Đánh số (STT, phiếu thu, mã HSBA, MA_LK) | Cùng định dạng và quy tắc tăng | Unit test |
| Thao tác | Người dùng làm cùng ca trên 2 hệ thống | Biên bản ký |

**Giai đoạn chạy song song tại cơ sở thí điểm:** nhập trùng trên cả hai hệ thống trong tối thiểu 2 tuần. Mọi chênh lệch phải được giải thích hoặc sửa trước khi tắt WinSoft.

## 5. Mẫu phiếu đặc tả chức năng (`dac-ta/<ma-chuc-nang>.md`)

```markdown
# <Tên chức năng> — WinSoft: `<frm/menu>`
- Luồng / mục kế hoạch / giai đoạn:
- Người dùng chính:
## Màn hình WinSoft
- Ảnh: (đường dẫn ảnh, dữ liệu thử)
- Trường nhập: | Nhãn | Bắt buộc | Kiểu | Giá trị mặc định | Danh mục nguồn |
- Nút / phím tắt:
## Quy tắc nghiệp vụ
- (mỗi quy tắc một dòng, ghi nguồn: SP nào / quan sát)
## Dữ liệu
- Bảng/cột WinSoft → FHIR/core:
## Đầu ra
- Mẫu in / báo cáo / XML liên quan:
## Tiêu chí đối soát
- Ca thử + kết quả mong đợi:
## Xác nhận
- Người dùng: … Ngày: … Kết quả: Giống 100% / Chênh lệch: …
```

## 6. Phân loại lại kế hoạch

### 6.1 Làm ngay: giống WinSoft

Toàn bộ 670 mục trong `winsoft-chuc-nang.csv` (trừ 10 mục không phải chức năng), theo đúng hành vi WinSoft hiện tại.

### 6.2 Bắt buộc dù WinSoft chưa có (không coi là "bổ sung")

| Hạng mục | Lý do |
|---|---|
| Phân quyền theo cơ sở, bảo mật core/Binary, sao lưu | Nền tảng; WinSoft dùng DB riêng từng cơ sở nên không cần |
| XML 130/4750 **đúng văn bản hiện hành**, mức hưởng BHYT theo quy định hiện hành | Pháp lý. Nếu WinSoft đang cập nhật theo văn bản mới thì đây vẫn là "giống WinSoft" |
| ~~Mẫu giấy KSK theo TT 25/2026~~ | Đã quyết định hoãn (P-2), chấp nhận rủi ro đã nêu |

### 6.3 Tạm hoãn: bổ sung sau khi đạt 100%

Các hạng mục sau **có trong kế hoạch hoặc code hiện tại nhưng WinSoft không có**. Chuyển sang giai đoạn "Sau parity":

| Hạng mục | Vị trí trong kế hoạch / code | Ghi chú |
|---|---|---|
| VietQR động, đối soát chuyển khoản tự động (PayOS/SePay) | KH 5.8, 6.9 | WinSoft: thu tiền thường |
| Zalo ZNS | KH 5.14, 6.8 | WinSoft chỉ có SMS (VNPT) + email → làm SMS/email trước |
| App/web bệnh nhân kiểu foomedical, đăng nhập bệnh nhân | KH 5.13, `apps/patient-portal` | Chỉ làm tương đương `HSBA_Online`, đặt hẹn online, app mobile của WinSoft |
| Dashboard Metabase/Superset, KPI toàn chuỗi | KH 5.18, 7.2 | Chỉ làm đúng báo cáo app doanh thu ngày của WinSoft |
| OHIF/DICOMweb đầy đủ, Medplum DICOM | KH 5.5 | Parity: mở/xem file DICOM như `OpenFileDicom`, `Pacs_XQuang_Browser` |
| Validator/cảnh báo **nhiều hơn** WinSoft (tương tác thuốc, ATC–ICD tự động…) | KH 5.3, 5.6 | Chỉ giữ cảnh báo WinSoft đang có (dị ứng, trùng giờ DVKT, giới hạn chỉ định…) |
| Luồng KSK mới theo TT 25/2026 (`apps/ksk`, V1–V10, cổng KSK BYT) | KH Phần III | **Hoãn** (P-2). Luồng B làm giống `KSK_*` của WinSoft |
| Chế độ offline, kho dữ liệu/warehouse, ABC/VEN trên warehouse | KH 7.3, 9 | Báo cáo ABC/VEN làm giống WinSoft trước |

### 6.4 Kiểm tra code hiện tại theo nguyên tắc mới

Những thứ đã làm vượt WinSoft thì **không xóa**, nhưng **ẩn sau cờ tính năng** (feature flag) cho đến sau parity. Cách làm này tránh nhân viên quen với chức năng mà WinSoft không có, và không làm lệch lúc đối soát.

## 7. Câu hỏi mở

| # | Câu hỏi |
|---|---|
| ~~P-1~~ | Đã chốt: giống cả bố cục |
| ~~P-2~~ | Đã chốt: KSK giống WinSoft hoàn toàn |
| ~~P-3~~ | Đã chốt: mỗi cơ sở cấu hình riêng |
| P-4 | Thứ tự cung cấp nguồn: đề xuất **S2 (code SP) → S3 (ảnh màn hình) → S0 (cấu hình 3 cơ sở) → S1**. |
| P-5 | WinSoft ở 4 cơ sở có **cùng phiên bản** `e.Medical.exe` không? (Nếu khác, danh mục 670 chức năng phải trích lại cho từng cơ sở.) |
