# Chọn phòng & bác sĩ thực hiện — WinSoft: `Chonphongkham`
- Luồng: vào khoa/phòng (XN, CLS, Khám, Tiếp nhận, Dược…)
## Màn hình WinSoft
- Ảnh S3: `docs/parity/screenshots/Chonphongkham/01-chon-phong-bac-sy.png`
- Modal: **CHỌN PHÒNG & BÁC SỸ THỰC HIỆN**
  - Phòng
  - Bác sĩ / Người TH
  - Y tá (ĐD) / KTV
  - Đồng ý · Thoát
## HIS
- `ChooseRoomDoctorModal` + `RequireWorkStation`
- Session theo CSKCB + module (`vh.workstation.v1.*`)
- Bắt buộc trước: `/tiep-don`, `/hang-doi`, `/kham/*`, `/cls/*`, `/duoc/*`
- Nút **Đổi phòng / BS** trên màn đã chọn
- Phòng: L1 `POST /legacy/departments` (Department WinSoft), fallback FHIR Location
- BS / KTV: L1 `POST /legacy/employees` (Employee), fallback PractitionerRole
## Xác nhận
- Lớp1 UI parity với S3; phòng XN = `PHÒNG XÉT NGHIỆM` (KP0009)
