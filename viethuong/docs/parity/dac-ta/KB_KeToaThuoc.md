# Kê toa — WinSoft: `KB_KeToaThuoc` / `His_LoiDan` / `DiUngThuoc`
- Luồng / mục kế hoạch / giai đoạn: A · 5.6 · A3
- Người dùng chính: Bác sĩ khám
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- Tab Toa trên `/kham/:id`: chọn thuốc kho · cách dùng · SL · lời dặn
- Dị ứng: AllergyIntolerance trên cùng hồ sơ
## Quy tắc nghiệp vụ
- createMedicationOrder → MedicationRequest + ChargeItem (DV) + reserveStock
- Cảnh báo tương tác/dị ứng (checkMedicationAlerts)
## Dữ liệu
- MedicationRequest, AllergyIntolerance, ChargeItem
## Đầu ra
- In toa HTML; stub Đơn thuốc QG
## Xác nhận
- Lớp1
