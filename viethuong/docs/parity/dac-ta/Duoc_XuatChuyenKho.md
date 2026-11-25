# Chuyển kho / tủ trực — WinSoft: `Duoc_XuatChuyenKho` / `ChuyenKho` / `HoanTraKho`
- Luồng / mục kế hoạch / giai đoạn: A · 5.7 · A3
- Người dùng chính: Dược
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- `/duoc/kho` — ChonKho · chuyển FEFO chan↔le↔tutruc
## Quy tắc nghiệp vụ
- POST `/stock/transfer` trên viethuong-core (một transaction)
- Hoàn trả = đảo chiều from/to
## Dữ liệu
- inventory_lot, stock_movement (CHUYEN_KHO_OUT/IN)
## Đầu ra
- Số phiếu CHUYEN_KHO + phân bổ lô
## Xác nhận
- Lớp1
