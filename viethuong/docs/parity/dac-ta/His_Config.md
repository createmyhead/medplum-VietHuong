# Cấu hình hệ thống — WinSoft: `His_Config` / `His_CauHinhHeThong` / `ThongSoHeThong`
- Luồng / mục kế hoạch / giai đoạn: Chung · 9 · 0
- Người dùng chính: Quản trị cơ sở / hệ thống
## Màn hình WinSoft
- Ảnh: *(thiếu S3)* — thường là các tùy chọn xml/config theo cơ sở
- Trường (parity lớp 1 tối thiểu): STT theo phòng, bắt buộc thu trước CLS/toa, số bản in STT, SMS bật/tắt
## Quy tắc nghiệp vụ
- Mỗi CSKCB một bộ cấu hình (P-3), không hard-code
## Dữ liệu
- Basic `code=site-config` + identifier ma-cskcb; extension/value json
## Đầu ra
- HIS đọc config khi tiếp đón / payment gate
## Xác nhận
- Kết quả: Lớp1 khi có màn `/cau-hinh/he-thong`
