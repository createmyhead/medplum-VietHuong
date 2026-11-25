# Hồ sơ ngoại trú — WinSoft: `HoSoNgoaiTru_KB` / `His_ChanDoan` / `His_KB_ChuyenPhongThucHien`
- Luồng / mục kế hoạch / giai đoạn: A · 5.2 · A1
- Người dùng chính: Bác sĩ khám
## Màn hình WinSoft
- Ảnh: *(thiếu S3)*
- Tab: Khám/sinh hiệu · Chẩn đoán · Chỉ định · Toa · Lịch sử
- Nút: Lưu, CLS/thu ngân, khóa R5, in phiếu/chỉ định/toa, chuyển phòng
## Quy tắc nghiệp vụ
- Condition ICD-10 trên Encounter
- Chuyển phòng = cập nhật Encounter.location
- Khóa hồ sơ qua finishEncounter (R5 blockers)
## Dữ liệu
- Encounter, Condition, ClinicalImpression, Observation, ServiceRequest, MedicationRequest, AllergyIntolerance
## Đầu ra
- Phiếu khám / chỉ định / toa HTML
## Xác nhận
- Kết quả: Lớp1
