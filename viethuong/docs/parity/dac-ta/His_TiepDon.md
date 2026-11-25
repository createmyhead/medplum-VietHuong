# Tiếp đón KCB — WinSoft: `His_TiepDonBHYT_New_130_02Cap` (+ CapSTT, QR, DoiTuong…)
- Luồng / mục kế hoạch / giai đoạn: A · 5.1 · A1
- Người dùng chính: Tiếp đón (vd `minhtan` — IT. Trần Minh Tân @ Định Quán)
## Màn hình WinSoft
- Ảnh S3 (2026-11-23):
  - `docs/parity/screenshots/His_TiepDon/01-tiep-nhan.jpg` — layout trống + ribbon module
  - `docs/parity/screenshots/His_TiepDon/02-bn-tran-thi-man.jpg` — BN đầy đủ + thống kê phòng
- **Layout 3 cột:**
  1. **TT HÀNH CHÍNH** — Mã BN, họ tên, GT, NS, tuổi, nghề, dân tộc, địa chỉ, SĐT, CCCD, tiền sử, dị ứng, lịch sử ngày khám
  2. **Công khám** — thẻ BHYT, ĐKBĐ, tuyến/QL, lý do vv, phòng khám, sinh hiệu (mạch/HA/SPO2/…), nút Mới · Lưu · Bỏ qua · T.Nhận · C.Định · Sửa · STT
  3. **THÔNG TIN ĐĂNG KÝ** — bảng phòng (Chưa T.Hiện / T.Hiện / Tổng) + danh sách BN (Mã · Họ tên · NS · GT · Đối tượng)
- Ribbon: Tiếp nhận · Khám Bệnh · Viện phí · PT-TT · CLS · XN · Tiêm chủng · YHCT · Dược · Báo cáo · BHYT · Tiện ích · HSBA
## Quy tắc nghiệp vụ
- STT theo phòng/ngày (core atomic)
- BHYT bắt buộc mã thẻ; thông tuyến stub
- In phiếu STT sau lưu
## Dữ liệu
- Patient, Coverage, Encounter, ServiceRequest khám, Task cap-stt, Observation vitals
- L1 đọc: `PatientReceive` + `Patients` + `Department` (thống kê / danh sách hôm nay)
## Đầu ra
- Phiếu STT HTML; LCD `/lcd`
## Tiêu chí đối soát
- Ca DV: lưu → STT tăng, hàng đợi thấy Task
- Ca QR CCCD mẫu: điền đủ họ tên/NS/giới/địa chỉ
- UI: 3 cột giống S3; cột phải hiện thống kê phòng WinSoft hôm nay
## Xác nhận
- Kết quả: Lớp1 + S3 layout (đang nâng `/tiep-don`)
