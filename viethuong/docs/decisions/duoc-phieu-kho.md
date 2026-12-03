# Dược — phiếu kho trên HIS mới (Đợt 3)

**Quyết định:** các nghiệp vụ kho Dược (nhập NCC, chuyển kho, hoàn trả kho, hoàn trả NCC, dự trù/duyệt cấp,
xuất hao phí khoa phòng, xuất nội bộ, xuất hủy, kiểm kê) ghi vào CSDL `core` của HIS mới, **không ghi WinSoft**.

## Mô hình
- `stock_voucher` (tiêu đề phiếu) + `stock_voucher_line` (dòng thuốc) — `services/core/sql/008_duoc_phieu.sql`.
- Trạng thái: `luu` (đang lập) → `gui` (chờ duyệt — chỉ dự trù, hoàn trả kho) → `ghi_so` → (hủy ghi sổ về `luu`/`gui`) ; `huy`.
- Ghi sổ trong 1 transaction: khóa lô (`FOR UPDATE`), cập nhật `inventory_lot`, ghi `stock_movement` kèm `voucher_id`.
  - Phiếu xuất không ghi lô → trừ theo hạn dùng gần nhất trước (FEFO); các lô thực trừ lưu ở `allocations`.
  - Chuyển/hoàn trả/dự trù: trừ kho xuất, cộng kho nhận đúng lô, giữ hạn dùng và giá.
  - Kiểm kê: đặt tồn lô = số thực tế, ghi chênh lệch; hủy ghi sổ đảo đúng chênh lệch.
- Hủy ghi sổ chỉ được khi tồn đủ để đảo (lô đã xuất dùng → từ chối), như WinSoft.
- Giá vốn lô nhập = giá mua × (1 − %CK) × (1 + %VAT).

## Danh mục
- Thuốc/VTTH chọn từ danh mục WinSoft `Items` (đọc qua `/legacy/duoc/items`).
- NCC, hãng/nước SX, ĐVT, đường dùng, cách dùng, nhóm, loại, đơn vị thầu: danh mục dùng chung HIS (FHIR Basic),
  nút "Nhập từ WinSoft" đọc `/legacy/duoc/dm` (SELECT, READ UNCOMMITTED) rồi thêm/cập nhật theo mã.
- Kho: danh sách `RepositoryCatalog` WinSoft + mã kho đã có trong core. Cấp thuốc / Bán lẻ dùng kho chọn ở hộp "Chọn Kho BHYT.".

## Kiểm thử
Chạy trên PostgreSQL thật (embedded) qua HTTP core: nhập 2 lô, chuyển FEFO, chặn xuất quá tồn, chặn hủy ghi sổ khi đã xuất,
dự trù phải gửi duyệt, kiểm kê và hủy kiểm kê, thẻ kho, chặn sửa phiếu đã ghi sổ — đều đúng.
Chưa chạy trên server thật.
