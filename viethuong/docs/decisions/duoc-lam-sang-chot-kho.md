# Dược lâm sàng, chốt số liệu kho, ADR — HIS mới (đợt 4a)

Ngày: 2026-12-05

## Số liệu
- **Phân tích ABC/VEN/ATC/nội-ngoại/T1-T2** dùng số liệu xuất dùng của HIS mới trong `stock_movement`:
  - Được tính: cấp phát toa, bán lẻ, xuất hao phí, xuất nội bộ.
  - Bị trừ ra: hoàn trả thuốc.
  - Không tính: chuyển kho, hoàn NCC, kiểm kê, xuất hủy. Đây không phải "sử dụng".
  - Giá trị = SL × giá mua có VAT trong `dm_thuoc`. Thiếu giá này thì dùng giá vốn lô, rồi đến giá bán.
- **ABC** (TT21 PL4): sắp giảm dần theo giá trị. Thuốc mà % tích lũy *trước nó* < 75% thuộc hạng A, < 95% thuộc hạng B, còn lại là C.
- **Ma trận ABC/VEN**:
  - Nhóm I = AV, AE, AN, BV, CV.
  - Nhóm II = BE, CE, BN.
  - Nhóm III = CN.
- Thuốc **nội**: nước SX trong danh mục là Việt Nam.
- **Chỉ số kê đơn / sử dụng / toàn diện** (PL6) tính trên trình duyệt từ đơn thuốc HIS mới:
  - Đơn thuốc là MedicationRequest, gom theo lượt khám. Lượt khám là Encounter.
  - Kháng sinh nhận theo ATC J01, vitamin theo A11, thuốc tiêm theo đường dùng/dạng bào chế.
  - Generic và TT45 lấy theo cờ trong danh mục (màn "Phân loại VEN / Generic / TT45").

## Chốt số liệu kho
Bảng `kho_chot` / `kho_chot_line` lưu theo kỳ, theo từng kho, chi tiết đến số lô:
- Tồn đầu = tồn cuối của kỳ chốt trước.
- Nhập và xuất là phát sinh trong kỳ.
- Tồn cuối âm thì không cho chốt.

Quy định khi chốt:
- Không chốt được ngày tương lai, và không chốt được ngày ≤ kỳ đã chốt.
- Sau khi chốt, `postVoucher` / `unpostVoucher` không ghi sổ và không hủy ghi sổ phiếu có ngày thuộc kỳ đã chốt (409).
- Chỉ mở lại được kỳ gần nhất, bắt buộc nhập lý do. Hệ thống lưu người mở lại và giờ mở lại.

Các ngày được so sánh dưới dạng text trong SQL, để tránh lệch ngày do múi giờ của Node.

## ADR
`adr_report` theo mẫu báo cáo ADR của BYT:
- Bắt buộc có thuốc nghi ngờ.
- "Tử vong do ADR" chỉ chọn được khi mức độ là "Tử vong".
- Mã báo cáo tự cấp dạng `ADR-yyyy-nnnn`.
- Báo cáo đã gửi thì không sửa và không xóa được.

Tổng kết ADR (rptTongKetADR) thống kê theo tháng, tuổi, giới, đường dùng, nhóm ATC và thuốc nghi ngờ nhiều nhất.

## Kiểm thử
- `services/core/test/duoc-ls.test.mjs` chạy trên PostgreSQL thật qua HTTP: 32/32 đạt.
- Đã chạy thử phần tính chỉ số kê đơn với đơn mẫu.
