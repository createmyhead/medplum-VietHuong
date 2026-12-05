# Viện phí — hủy phiếu thu, hóa đơn, tạm ứng (Luồng 1)

**Quyết định:** mọi nghiệp vụ thu ngân ghi vào CSDL `core` của HIS mới (`services/core/sql/009_vien_phi.sql`,
`services/core/src/vien-phi.mjs`), không ghi WinSoft. Dòng thu (ChargeItem) vẫn ở Medplum.

## Đối chiếu WinSoft
| WinSoft | HIS mới |
|---|---|
| `frmVP_PhieuThuTien` btnHuy → `frmLyDoHuyPhieuThu` → `DelBanksAccount` | `POST /vp/phieu-thu/huy` · nút "Hủy phiếu" ở `/thu-ngan` và `/vien-phi/phieu-thu` |
| Lý do bắt buộc ("Vui lòng nhập lý do hủy phiếu thu.") | 400 nếu lý do rỗng; lưu `cancel_reason`, `cancelled_by`, `cancelled_at` + `cash_audit` |
| Phiếu khác ngày chỉ người được phân quyền / admin | khác ngày → chỉ quản trị (`isSystemWide`) |
| Chỉ người lập (employeeCodeOld) hoặc admin | đúng như vậy (so `created_by`) |
| `isKiemTra_ThucHien_TruocHoan`: DVKT đã thực hiện → không hoàn | màn hình kiểm tra ServiceRequest/MedicationRequest `completed` trước khi hủy |
| `UpdPaidFee_AdvancePayment(isCancel)` trả lại tạm ứng | `advance_used` trên phiếu; phiếu hủy không tính → số dư tạm ứng tự trả lại |
| Hủy xong: dòng DV về chưa thu | ChargeItem `billed → billable`, chỉ định gắn lại tag chờ thanh toán |
| `frmNoInvoice` (Xuất hóa đơn: khách, đơn vị, MST, địa chỉ, mẫu số, ký hiệu, số, VAT, HTTT, In) | `POST /vp/hoa-don/save`, số tự cấp theo mẫu số + ký hiệu; hủy hóa đơn bắt buộc lý do |
| `frmVP_QuyenSo` / `VP_ChonQuyenSo` | `/vien-phi/quyen-so`; quầy thu chọn quyển đang dùng, hết số thì chặn |
| `frmVP_KhaiBaoGhiChuDVKT` | `/vien-phi/ghi-chu-dvkt` (theo cơ sở) |

## Quy tắc thêm
- Phiếu đã xuất hóa đơn: phải hủy hóa đơn trước khi hủy phiếu thu.
- Hủy phiếu tạm ứng không được làm âm số dư (tạm ứng đã trừ/hoàn → hủy phiếu liên quan trước).
- Hoàn ứng không vượt số dư; hoàn tiền dịch vụ (`refund_kind = dich_vu`) không trừ số dư tạm ứng.
- Mọi API theo `cskcb_code` của thành viên (nhân viên cơ sở khác nhận 403).
- Ngày nghiệp vụ tính theo giờ Việt Nam (`CORE_TZ`, mặc định `Asia/Ho_Chi_Minh`).

## Sửa lỗi kèm theo
`auth.mjs` so sánh `site.fhir_org_id` (UUID) với `text[]` → mọi nhân viên gắn cơ sở gọi core đều lỗi 500. Đã ép `::text`.

## Kiểm thử
`node services/core/test/vien-phi.test.mjs` (PostgreSQL thật qua HTTP, `TEST_DATABASE_URL` hoặc `EMBEDDED_PG_DIR`): 32/32 đạt.
