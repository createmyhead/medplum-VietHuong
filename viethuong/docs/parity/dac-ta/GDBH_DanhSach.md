# Giám định BHYT — WinSoft: `GDBH_DanhSach` / `BHYT_UploadHSGDBHYT_130` / check-in QĐ 130
- Luồng / mục kế hoạch / giai đoạn: A · 5.9 · A4
- Người dùng chính: Nhân viên giám định BHYT
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- `/giam-dinh`: hàng đợi BN BHYT · lọc check-in · bảng kê · sinh XML · gửi lô
- `/giam-dinh/bao-cao`: mẫu 19/20/21/79a/80a/BV01
## Quy tắc nghiệp vụ
- stubCheckIn130 cấp MA_LK + tag
- buildAndStoreXml130 + validator; gửi stub cổng (không API thật)
## Dữ liệu
- Encounter, Claim, Coverage, ChargeItem, DocumentReference/Binary
## Đầu ra
- File XML HSGD + báo cáo stub
## Xác nhận
- Lớp1
