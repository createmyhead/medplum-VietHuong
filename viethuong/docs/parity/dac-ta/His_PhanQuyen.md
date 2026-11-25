# Phân quyền — WinSoft: `His_PhanQuyen` / `His_GioiHanPhong_Module` / `His_MenuHIS`
- Luồng / mục kế hoạch / giai đoạn: Chung · 3 · 0
- Người dùng chính: Quản trị cơ sở, Quản trị hệ thống
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- Trường nhập: | Nhãn | Bắt buộc | Kiểu | Mặc định | Nguồn |
  | Email | Có | text | | |
  | Họ tên | Có | text | | |
  | Vai trò | Có | select | tiep-don | AccessPolicy VH |
  | Phòng | Không | multi | | Location org |
  | Module | Không | checkbox | theo role | His_MenuHIS |
- Nút / phím tắt: Lưu user, Lưu quyền, Bật/tắt, Đặt lại MK
## Quy tắc nghiệp vụ
- QT cơ sở chỉ user `%organization` của mình
- QT hệ thống chọn CSKCB rồi quản user cơ sở đó
- Không gán `quan-tri-he-thong` / `admin` qua UI
- Module lưu extension PractitionerRole; phòng = location[]
## Dữ liệu
- WinSoft Employee/PermissionModule → ProjectMembership + PractitionerRole + extension module-permissions
## Đầu ra
- Menu HIS theo module (His_MenuHIS)
## Tiêu chí đối soát
- Ca: QT Tân Phú không thấy user Định Quán; bỏ tick Thu ngân → mất menu `/thu-ngan`
## Xác nhận
- Người dùng: … Ngày: … Kết quả: Lớp1 (chờ S3 lớp 5)
