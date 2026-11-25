# Ribbon WinSoft e-Medical
- Ảnh: `docs/parity/screenshots/WinSoft_Ribbon/`
## Tab chính (trái → phải)
Tiếp nhận · Khám Bệnh · Viện phí · PT - TT · Cận lâm sàng · Xét nghiệm · Tiêm Chủng · YHCT - VLTL · Dược · Báo cáo · BHYT · Tiện ích · HSBA
## Submenu (S3)
- **Cận lâm sàng:** Siêu âm · Nội soi · X-Quang · Điện Tim - TDCN · Đo mật độ xương · Danh mục
- **Xét nghiệm:** Lấy mẫu - Trả KQ · DS lấy mẫu · Xuất VTTH · Danh mục · Báo cáo XN
- **PT - TT:** T.Thuật - P.Thuật · Danh mục (+ modal có **Máy thực hiện**)
## HIS
- `WinSoftRibbon` + `winsoft-ribbon.ts`
- Route `/xn` = shell Lấy mẫu-Trả KQ; `/pt-tt`, `/tiem-chung`, `/yhct-vltl`, `/tien-ich` = hub Lớp1
- Modal chọn phòng khi vào khoa (RequireWorkStation)
