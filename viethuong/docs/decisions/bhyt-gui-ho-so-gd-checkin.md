# BHYT giám định: gửi hồ sơ, check-in, nhập XML (đợt 4b)

Ngày: 2026-12-05

## Phạm vi
- Chỉ gửi hồ sơ của **lượt khám trên HIS mới**.
  - Lượt khám đó phải là Encounter Medplum của cơ sở đang làm việc.
  - Hồ sơ WinSoft vẫn gửi bằng WinSoft.
- Core kiểm tra `encounter_ref = Encounter/<id>`.
- Màn Upload còn kiểm tra MA_LK có thuộc một Encounter của cơ sở hay không.
- WinSoft chỉ được đọc. Mọi trạng thái được ghi vào core (`services/core/sql/013_bhyt_gd.sql`).

## Trạng thái gửi theo MA_LK
Thay cho `p_ReportBHYT_Upd_SendFile_MA_LK`. Dùng hai bảng:
- `bhyt_hs_gui`, mỗi MA_LK một dòng, trạng thái `chua_gui` / `da_gui` / `mo_lai`. Bảng còn lưu số lần gửi, file, mã giao dịch và tổng chi.
- `bhyt_gd_log`: nhật ký các thao tác xuất, ký số, xuất từng hồ sơ, gửi thử, gửi cổng, đánh dấu và mở lại. Đây là lưới "Kết quả upload File" của WinSoft.

Hồ sơ đã gửi giám định thì không gửi lại được:
- Trước khi gửi, màn hình gọi `/bhyt/gd/kiem-tra`.
- "Đánh dấu đã gửi" với hồ sơ đã gửi bị từ chối (409).
- Muốn gửi lại phải "Mở lại", và phải nhập lý do.

Một MA_LK chỉ được gắn với một lượt khám (409).

Khi cổng trả kết quả thành công, hệ thống làm hai việc:
- Đổi trạng thái hồ sơ sang `da_gui`.
- Đổi trạng thái Claim Medplum sang "Đã GĐ".

Gửi thử (khi cổng chưa bật) và gửi bị lỗi chỉ ghi nhật ký, không đổi trạng thái.

## Check-in QĐ 4750 / 3176
- File có cấu trúc giống WinSoft: `CHI_TIEU_TRANG_THAI_KCB/DSACH_TRANG_THAI_KCB/TRANG_THAI_KCB`, gồm 26 trường và `<CHUKYDONVI />`.
- Tên file: `checkin_{MA_LK}_{MA_BN}_{ddMMyyyy}.xml`.
- Dữ liệu lấy từ XML1 của hồ sơ, cộng thêm dịch vụ, thuốc và vật tư đầu tiên, giống `p_130_checkin`.
- Mỗi lượt được lưu vào `bhyt_checkin`. Dòng đã gửi không bị ghi đè. Dòng bị lỗi quay về trạng thái "chưa gửi" khi lập lại danh sách.
- Khi Sync, hệ thống dừng ở hồ sơ lỗi đầu tiên, giống WinSoft.

## Nhập file XML
- Trình đọc XML không dùng DOMParser và chạy được cả trên Node.
- Đọc được ba loại: gói GIAMDINHHS (nội dung base64), file một bảng XMLn, và file check-in. Phần chữ ký số được bỏ qua.
- Chỉ lưu file của đúng cơ sở. Không nhập trùng một file (so theo hash).
- Đối chiếu từng MA_LK với `bhyt_hs_gui`. Kết quả là một trong: Khớp, Lệch tổng chi/BHTT, Không có trên HIS mới.

## Bệnh nhân trùng mã thẻ (frmHis_ViewHistorySerialBHYT)
Ở màn Tiếp đón, khi rời ô số thẻ BHYT, hệ thống tìm Coverage có số thẻ này trong cơ sở. Nếu số thẻ đã có trên hồ sơ khác, màn hình mở danh sách để chọn đúng mã bệnh nhân.

## Kiểm thử
- `services/core/test/bhyt-gd.test.mjs` chạy trên PostgreSQL thật qua HTTP: 33/33 đạt.
- Đã chạy thử trình đọc XML và file check-in bằng esbuild (gói GIAMDINHHS hai hồ sơ, XML2, check-in đã ký, XML sai cấu trúc).
