# Thu ngân / viện phí — WinSoft: `VP_TinhTien` / `VP_PhieuThu*` / bảng kê
- Luồng / mục kế hoạch / giai đoạn: A · 5.8 · A3
- Người dùng chính: Thu ngân
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- `/thu-ngan`: hàng đợi ChargeItem · bảng kê · hình thức TT · PT / TU / HT · hoàn
## Quy tắc nghiệp vụ
- markChargesPaidAndUnlock mở khóa CLS/toa
- postCashReceipt (core) + in phiếu thu HTML
- VietQR/PayOS sau parity (feature flag tắt)
## Dữ liệu
- ChargeItem, Encounter; sổ thu core
## Đầu ra
- Phiếu thu PT / tạm ứng TU / hoàn HT
## Xác nhận
- Lớp1
