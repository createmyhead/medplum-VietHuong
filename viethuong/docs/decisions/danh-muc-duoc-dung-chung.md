# Danh mục Dược và danh mục dùng chung — HIS mới (đợt 3)

Ngày: 2026-12-05

## Quyết định
- **Danh mục Dược** nằm trong CSDL core (migration `011_danh_muc.sql`, tự chạy khi core khởi động). Mỗi cơ sở có một bộ riêng:
  - `dm_thuoc` theo frmDuoc_DMThuoc_VTTH. Mã là duy nhất trong cơ sở và không đổi được.
    - Có hai danh sách: "DM đang dùng" và "DM không dùng" (cờ Ẩn).
    - Thuốc đã có phiếu nhập/xuất, lô tồn hoặc nằm trong toa mẫu thì không xóa được. Hệ thống gợi ý chuyển sang Ẩn.
  - `dm_kho` theo frmDuoc_DanhMucKho. Kho đã có phiếu thì không xóa được, báo "Kho đã sử dụng không cho phép xóa !".
  - `dm_toa_mau` / `dm_toa_mau_line` theo frmDuoc_ToaMau.
    - Mã tự cấp dạng TM0001.
    - Báo lỗi giống WinSoft: "Nhập tên toa thuốc mẫu!", "Nhập chi tiết thuốc cho toa mẫu!", "Thuốc đã được kê trong toa thuốc!".
    - SL = liều sáng+trưa+chiều+tối × số ngày.
  - `user_pref` lưu DHST mặc định theo từng người dùng (frmConfig_DauHieuSinhTon), có kiểm tra khoảng giá trị hợp lý.
- **Nhập Excel** (frmHis_ImportFileExcel):
  - Đọc .xlsx/.csv ngay trên trình duyệt.
  - Dò dòng tiêu đề theo tên cột. Khớp đúng tên cột trước, rồi mới khớp chứa, để "Mã" không ăn nhầm "Mã ATC".
  - Có bước xem trước. Lỗi được báo theo số dòng; các dòng đúng vẫn được nhập.
  - Khi cập nhật mã đã có, chỉ ghi các cột có trong file, không xóa trắng cột thiếu.
- **Nhập từ WinSoft**: legacy-gateway `/legacy/duoc/dm` có thêm 18 danh mục, gồm toàn bộ Items và các bảng His_*. Tất cả là **SELECT** (READ UNCOMMITTED); không ghi vào WinSoft.
- **Danh mục dùng chung** (FHIR Basic theo cơ sở, `lib/catalogs.ts`):
  - Danh mục mới: lời dặn, lý do khám, vị trí nhân viên, TNTT, đơn vị cấp giấy BHXH, ống mẫu, vùng răng.
  - Màn `/danh-muc?kind=…` có thêm, sửa, xóa, tìm kiếm, nhập Excel, nhập từ WinSoft và xuất CSV.
- Khám bệnh: ô "Toa mẫu" đọc toa mẫu của cơ sở từ core. Seed chỉ dùng khi cơ sở chưa khai báo toa mẫu nào.

## Kiểm thử
- `services/core/test/danh-muc.test.mjs` chạy trên PostgreSQL thật qua HTTP: 29/29 đạt.
- Đã chạy thử phần dò tiêu đề Excel với một bảng mẫu.
