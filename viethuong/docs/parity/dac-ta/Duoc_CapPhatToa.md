# Cấp phát / kho / bán lẻ — WinSoft: `Duoc_CapPhatToa` / `Duoc_NhapKho` / `Duoc_XuatBanLe_*`
- Luồng / mục kế hoạch / giai đoạn: A · 5.6–5.7 · A3
- Người dùng chính: Dược sĩ / nhà thuốc
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- Cấp toa: `/duoc` — lọc chờ cấp / chờ thu / đã cấp · ChonKho · His_LoiDan
- Kho: `/duoc/kho` — nhập · kiểm kê · tồn theo kho · NXT tóm tắt
- Bán lẻ: `/duoc/ban-le` — FEFO + phiếu thu PT
## Quy tắc nghiệp vụ
- Payment gate trước cấp phát (R1/R3)
- FEFO qua viethuong-core (`issueStockFefo` + warehouseCode)
- Lời dặn ghi MedicationDispense.note / MedicationRequest.note
## Dữ liệu
- MedicationRequest, MedicationDispense, ChargeItem; stock/cash trên core
## Đầu ra
- Phiếu cấp / bán lẻ (receipt PT)
## Xác nhận
- Lớp1
