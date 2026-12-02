# Báo cáo WinSoft: chạy SP nhưng không ghi CSDL WinSoft (2026-12-02)

## Bối cảnh
- Quy tắc dự án: chỉ đọc CSDL WinSoft (SELECT / SP đã kiểm chỉ đọc).
- Phân tích lược đồ Định Quán (`docs/parity/schema/s2-sql-modules.sql`, 1011 SP): 480 SP chỉ đọc, 531 SP có ghi hoặc không kiểm được.
- Nhiều SP "báo cáo" của WinSoft vẫn ghi dữ liệu:
  - `proView_TK_DoanhThu_KhoaPhong` UPDATE `BanksAccountDetail` (dữ liệu thu tiền thật).
  - `pro_ViewInventory` sửa sổ kho.
  - Nhập xuất tồn và thẻ kho đổ số liệu vào bảng `report_*` dùng chung.

## Quyết định
1. **`sp-guard.mjs`**: trước mỗi lần gọi SP, gateway đọc định nghĩa SP thật trên server đang kết nối, bỏ chú thích và chuỗi, rồi **từ chối** nếu SP có một trong các thao tác sau trên bảng thật (bảng `#tạm` và `@biến` thì được phép):
   - INSERT / UPDATE / DELETE / MERGE / TRUNCATE / SELECT INTO;
   - DDL;
   - SQL động;
   - gọi SP hệ thống.

   SP con được kiểm đệ quy. Báo cáo BHYT 19/20/21/79a/80a cũng đi qua bộ kiểm tra này.
2. **Danh mục `winsoft-report-catalog.json`** được sinh từ mã nguồn e.Medical theo chuỗi form → BLL → DAL → SP, cộng với tiêu đề cột lưới.
3. **Bảng kết quả báo cáo** (`report_*`, `Report_TagRepository*`, `*_BC` của thu tiền) được xử lý thế này:
   - chạy **mã của chính SP** trên một kết nối riêng;
   - bảng kết quả được thay bằng `#bảng` tạm, tạo rỗng bằng `SELECT TOP 0 * INTO #…`;
   - bản đã thay phải qua sp-guard lần nữa;
   - transaction luôn ROLLBACK.

   Nhờ vậy số liệu giống WinSoft mà không ghi bảng thật. Hai SP "xử lý → xem" (như nhập xuất tồn) chạy nối tiếp trên cùng bảng tạm.
4. **Không chạy được**: SP ghi bảng nghiệp vụ, như doanh số khoa phòng (UPDATE `BanksAccountDetail`). Nếu cần, viết lại thành truy vấn SELECT riêng.
5. **Tồn kho hiện tại** được tính bằng SELECT trên `InventoryGumshoe` (nhập − xuất + chênh lệch, đúng công thức WinSoft), không dùng `pro_ViewInventory`.

## Chưa kiểm chứng
- Chưa chạy trên SQL Server thật.
- Server của 3 cơ sở còn lại có thể dùng bản SP khác; bộ kiểm tra chạy lại trên từng server.
