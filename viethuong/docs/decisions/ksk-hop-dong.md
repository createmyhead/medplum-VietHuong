# KSK hợp đồng — thiết kế HIS mới (đợt 2)

Ngày: 2026-12-05

## Bối cảnh
WinSoft có nhóm form frmKSK_* (hợp đồng công ty, gói KSK, nhân viên, duyệt hồ sơ, báo cáo). HIS mới cần chức năng tương đương. Nguyên tắc: chỉ ghi vào DB core, không ghi WinSoft. Mọi truy vấn đều giới hạn theo cơ sở (cskcb).

## Quyết định
- Dữ liệu nằm trong các bảng core (migration `010_ksk.sql`, tự chạy khi core khởi động):
  - ksk_package / ksk_package_item
  - ksk_dm (chức vụ, phòng ban)
  - ksk_contract / ksk_contract_payment
  - ksk_member / ksk_member_service
  - ksk_result
- API `/ksk/*` (`services/core/src/ksk.mjs`) chạy qua `makeRouter`. Các thao tác ghi chạy trong transaction.
- Quy tắc nghiệp vụ, giữ thông báo giống WinSoft:
  - Mã HĐ tự sinh theo dạng `HD{yy}{seq5}`. HĐ đã khóa thì không sửa được.
  - Tổng thanh toán không được vượt giá trị HĐ.
  - Mã nhân viên trùng trong HĐ báo "Mã nhân viên đã tồn tại vui lòng xem lại!".
  - Nhân viên được gán gói thì dịch vụ của gói được chép sang (người trả = cty).
  - Dịch vụ thêm do BN trả, trừ khi HĐ có cờ cty trả toàn bộ.
  - Dịch vụ đã thực hiện thì không xóa được.
  - Duyệt hồ sơ cần đủ kết luận và phân loại SK (I–V), và mọi dịch vụ đã thực hiện. Có tùy chọn force.
  - Chỉ người duyệt hoặc admin được hủy duyệt.
  - BMI tự tính.
  - Kết quả cũ được tìm theo CCCD, hoặc theo họ tên + ngày sinh.
- Nhập Excel đọc .xlsx/.csv ngay trên trình duyệt (`lib/xlsx-read.ts`), không thêm thư viện. Dòng tiêu đề được dò theo cột "họ tên".
- Giao diện có tab ribbon "Khám sức khỏe" với các trang:
  - /ksk/hop-dong
  - /ksk/goi
  - /ksk/danh-muc
  - /ksk/ket-qua
  - /ksk/bao-cao/{bang-ke,chua-duyet,chi-dinh-them,tong-quat,cong-no}

## Kiểm thử
`services/core/test/ksk.test.mjs` chạy trên PostgreSQL thật qua HTTP, kết quả 29/29 đạt.
