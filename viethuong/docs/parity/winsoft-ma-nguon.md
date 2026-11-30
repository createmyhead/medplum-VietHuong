# Dùng mã nguồn WinSoft (dịch ngược) làm đặc tả parity

**Ngày:** 2026-11-30
**Nguồn:** `viethuong/eMedical_MaNguon/emedical_src/`. Đây là mã **dịch ngược bằng ILSpy 9.1** (25/11/2026): 17 project C#, 1.851 file `.cs`, WinForms + DevExpress 15.2.

## 0. Quy tắc dùng mã nguồn này

| Quy tắc | Lý do |
|---|---|
| **Không commit** thư mục `eMedical_MaNguon/` (đã thêm vào `viethuong/.gitignore`) | Mã thuộc bản quyền WinSoft; trong mã có thông tin đăng nhập viết cứng |
| **Không sao chép mã C#** sang dự án. Chỉ trích **đặc tả**: tên chức năng, bố cục, trường, quy tắc, SP, endpoint | Tách "đọc đặc tả" khỏi "viết mã mới" (clean-room), giảm rủi ro bản quyền |
| Tài liệu trong `docs/parity/` chỉ chứa đặc tả sinh từ mã. **Không có giá trị bệnh nhân, không có mật khẩu** | Bảo mật |
| Trước khi dùng rộng rãi hoặc chia sẻ ra ngoài, nên **hỏi ý kiến pháp lý / thỏa thuận với WinSoft** về việc dịch ngược và dùng làm đặc tả | Rủi ro điều khoản sử dụng phần mềm |

⚠️ **Bảo mật cần xử lý ngay:**
- `eClinicDAL/ConnectDB.cs` và `eClinicTool_DAL/ConnectDB.cs` chứa **chuỗi kết nối viết cứng với user `sa` và mật khẩu**. Nếu mật khẩu này đang dùng trên server thật của bất kỳ cơ sở nào thì phải **đổi mật khẩu `sa`** và tắt đăng nhập `sa` từ xa.
- Các module cổng gửi `username/password` của cơ sở lên BHXH trong query string. HIS mới phải lưu thông tin này trong secret phía server (Bot), không để trên trình duyệt.

## 1. Tài liệu đã sinh từ mã nguồn (`docs/parity/`)

| File | Nội dung | Dùng cho lớp parity |
|---|---|---|
| `winsoft-menu.md` / `.csv` | **Cây menu ribbon tiếng Việt**: 14 trang, 319 mục, theo đúng thứ tự. Mỗi mục kèm form mở và tiêu đề tab | 1, 5 (menu giống WinSoft) |
| `winsoft-forms/README.md` + **821 file** `winsoft-forms/<form>.md` | Mỗi form: tên hiển thị, tiêu đề gốc, kích thước, menu mở, form con, **SP gọi qua BLL/DAL**, **cột lưới (tiêu đề → trường)**, **nhãn/nút/tab kèm vị trí và kích thước** | 1, 2, 3, 5 |
| `winsoft-chuc-nang-v2.csv` | **Danh mục chức năng mới theo mã nguồn: 821 form** (bản cũ trích từ exe chỉ có 444 form + 226 menu). Có phân hệ, giai đoạn, số cột lưới, số SP | 1 |
| `winsoft-sp-dung.txt` | 419 SP được form gọi tới, kèm số form dùng | 3, 4 |
| `winsoft-lien-thong-api.md` | **Endpoint thật** của cổng BHXH (token, lịch sử KCB, check-in và gửi hồ sơ QĐ 3176, GKSK lái xe, chứng từ 2025, tra cứu MCCT), Đơn thuốc QG, Dược QG, HSBA cloud; hàm gọi; 24 model dữ liệu | 4 (thay stub `lien-thong`) |
| `winsoft-tham-so-he-thong.md` | **142 tham số `SystemParameter`** (540 chỗ dùng): tham số nào bật hành vi gì, ở form nào | 3 (cấu hình riêng từng cơ sở, P-3) |

**So với danh mục cũ:** mã nguồn có **379 form chưa có** trong `winsoft-chuc-nang.csv` (670 mục), vì bản cũ trích từ exe bỏ sót các tên dạng `frm_…` và nhiều form báo cáo.

| Phân hệ | Số form mới |
|---|---|
| Báo cáo | 165 |
| Dược, kho | 77 |
| Viện phí | 37 |
| PTTT/VLTL/YHCT | 29 |
| BHYT | 26 |
| Xét nghiệm | 14 |
| KSK | 13 |
| Tiêm chủng | 7 |
| CĐHA | 4 |
| Khác | 7 |

Các form mới tiêu biểu: `frm_BM03_YTTN_HDKCB`, `frm_BM04_YTTN_TNTT`, `frm_BM05_YTTN_SKSS`, `frm_BM06_YTTN_BTN` (biểu mẫu y tế tư nhân), `frm_Baocao_DateEnd`, `frm_KB_InGiayNghiHuongBHXH`.

→ **Đề xuất:** dùng `winsoft-chuc-nang-v2.csv` làm checklist chính. Chép cột *Trạng thái* từ bản cũ sang theo tên form.

**Chưa trích:** project `e-Medical Tool` (24 form báo cáo BHYT như BM21/CV285) và 4 module không dịch ngược được (`eClinicTool_Library`, `winsoft_portal_invoice`, `winsoftAppMobile`, `winsoftAppointmentOnline`). Hóa đơn điện tử, app mobile và đặt hẹn online vẫn cần lấy đặc tả bằng cách khác (ảnh màn hình, tài liệu nhà cung cấp).

## 2. Quy tắc nghiệp vụ đã xác nhận từ mã

### 2.1 Tỷ lệ BHYT (`frmHis_TiepDonBHYT_New_130_02Cap.GetCardInfo`): **đã áp dụng vào `@viethuong/bhyt-calc`**

- **Khóa tra:** 2 ký tự mã đối tượng + ký tự mức hưởng (ký tự thứ 3), tra bảng `RateBHYT.RateCard` (ví dụ `DN4`). Bảng có `RateTrue` (đúng tuyến %), `RateFalse` (trái tuyến %), `SYT_TT` (Sở Y tế trả %).
- **Không tìm thấy mã đầu thẻ:** báo lỗi "Mã đầu thẻ chưa được khai báo trong tỉ lệ BHYT chi trả", không cho tiếp đón BHYT.
- **Đúng tuyến:** BHYT = `RateTrue`, SYT = `SYT_TT`. Nhãn hiển thị "Đ.Tuyến" nếu nơi ĐKBĐ = mã KCBBD của cơ sở, ngược lại "Th.Tuyến".
- **Trái tuyến:**
  - Có giấy chuyển viện hoặc cấp cứu: BHYT = `RateTrue`, SYT = 0.
  - Không có: BHYT = `RateFalse` (có thể bằng 0), SYT = 0, nhãn "Tr.Tuyến".
- **Tự động đánh dấu trái tuyến:** khi chọn nơi ĐKBĐ, nếu danh mục KCBBD trả cột thứ 5 = 0 và không phải cấp cứu.
- **Kiểm tra khi lưu:**
  - 0 < BHYT + SYT ≤ 100.
  - Nếu quyền lợi ≠ "3" (miễn cùng chi trả) thì BHYT + SYT phải bằng `RateTrue + SYT_TT`, và BHYT phải bằng `RateTrue`.
  - Quyền lợi "3" bắt buộc nhập ngày bắt đầu miễn cùng chi trả.

**Đã sửa trong code:**
- `winsoftRate()` mới làm đúng các quy tắc trên. `benefitRateFromCard()` được giữ lại để tương thích, nhưng đã bỏ công thức tự đặt `max(40%, RateTrue−20)`. Mã thẻ không có trong bảng nay trả **0** thay vì 80%.
- Bảng danh mục được sinh lại, thêm cột `sytTt`.
- Test: 11/11 qua.
- ⚠️ `bhyt-claim.ts` đang gọi `benefitRateFromCard(maThe, dungTuyen)`. Nên chuyển sang `winsoftRate()` để truyền đủ thông tin giấy chuyển viện / cấp cứu / nơi ĐKBĐ.

### 2.2 Kiểm tra bắt buộc khi tiếp đón BHYT (cùng form, theo thứ tự)

1. Đủ mã đối tượng (2 ký tự) và ký tự mức hưởng.
2. Mã đầu thẻ có trong `RateBHYT`.
3. Mã nơi ĐKBĐ đủ ≥ 5 ký tự và đã chọn nơi ĐKBĐ.
4. Trái tuyến thì phải chọn lý do đúng tuyến (giấy chuyển viện hoặc cấp cứu…).
5. Ngày bắt đầu thẻ: bắt buộc, đúng định dạng, không sau ngày hiện tại. Ngày hết hạn: bắt buộc, đúng định dạng, không trước ngày hiện tại, và không trước ngày bắt đầu.
6. Lý do đúng tuyến = "2" (khu vực) thì phải có mã khu vực.
7. Bắt buộc mã đối tượng KCB, mã loại hình KCB, lý do vào viện.
8. Cân nặng bắt buộc nếu bật tham số `SystemParameter` RowID 89.
9. Kiểm tra tỷ lệ (mục 2.1).
10. Ngày đủ 5 năm liên tục (nếu nhập) phải hợp lệ.

→ Các quy tắc này cần đưa vào validator màn hình `/tiep-don` của HIS, dùng **đúng câu thông báo** của WinSoft (lớp 5).

### 2.3 Cấu hình theo cơ sở

Hành vi của form phụ thuộc `SystemParameter` (ví dụ RowID 84 bắt nhập CCCD, 88 phụ thu BHYT lẻ thành, 89 bắt buộc cân nặng, 95 mã đối tượng mặc định). Xem `winsoft-tham-so-he-thong.md`.

→ HIS mới cần một **bảng tham số theo mã CSKCB**, nạp từ `SystemParameter` của **từng cơ sở** qua `legacy-gateway`.

## 3. Cách tìm quy tắc cho một chức năng

1. Mở `winsoft-forms/<form>.md` để biết SP được gọi, các form con, cột lưới.
2. Đọc code các SP đó trong `schema/s2-sql-modules.sql` (đã có).
3. Đọc mã C# của form (đường dẫn ghi trong file đặc tả) để lấy kiểm tra dữ liệu, câu thông báo và quy tắc trên màn hình. Tìm các hàm `Check*`, `Validate*`, `*_Click`, `*_EditValueChanged`.
4. Ghi vào phiếu `dac-ta/<chức năng>.md` theo mẫu trong `README.md` §5: phần **Quy tắc nghiệp vụ** ghi nguồn (file + hàm, hoặc tên SP).

**Thư mục chính trong `e.Medical/`:**

| Thư mục | Nội dung |
|---|---|
| `winHIS.Entry` | Màn hình nghiệp vụ |
| `winHIS.Master` | Danh mục |
| `winHIS.Statistics` | Thống kê / biểu mẫu |
| `winHIS.Reports*` | Mẫu in |
| `iHealth` | KSK |
| `winHIS.VenABC`, `winHIS.ADR_SST` | Dược lâm sàng |
| `winHIS.Security` | Đăng nhập, menu, phân quyền |

## 4. Đánh giá lại tiến độ parity (`PROGRESS.md`)

`PROGRESS.md` đang ghi **659/670 mục "Lớp1"**. Phần lớn số này đến từ `_gen-remain-stub.mjs`, script sinh màn hình **stub** (`parity-remain-catalog.ts`) cho mọi dòng còn "Chưa làm".

**Đề xuất:**
- Thêm trạng thái **`Stub`** cho các mục chỉ có màn hình giữ chỗ. Chỉ ghi `Lớp1` khi chức năng thực sự chạy được (có dữ liệu, lưu được, đúng luồng).
- Tính lại tiến độ trên **`winsoft-chuc-nang-v2.csv` (821 form)**.

## 5. Việc tiếp theo đề xuất

1. Chuyển `bhyt-claim.ts` sang `winsoftRate()`. Đưa 10 kiểm tra §2.2 vào `/tiep-don`.
2. Thay stub `packages/lien-thong` bằng client theo `winsoft-lien-thong-api.md`, đặt trong **Bot** (credentials ở Project Secrets). Kiểm tra lại với tài liệu chính thức của cổng.
3. Làm bố cục các màn hình chính theo `winsoft-forms/*.md`: tiếp đón, khám, thu ngân, cấp phát. Đối chiếu với ảnh chụp.
4. Nạp `SystemParameter` của 4 cơ sở và làm bảng tham số theo CSKCB.
5. Trích nốt project `e-Medical Tool` (báo cáo BHYT).
6. Xuất lại `schema/dm-RateBHYT.csv` bằng UTF-8 (cột `Content` đang lỗi dấu tiếng Việt).
