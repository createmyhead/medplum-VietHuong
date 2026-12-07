-- Đợt 9f: danh sách liên thông Đơn thuốc QG / Dược QG (frmDonThuocQG_LTDonThuocPK[_KeDon], frmDuocQG_LTDuocQG_DonThuocPK,
-- _PhieuNhap, _PhieuXuat, _ToaThuocBanLe). Trạng thái gửi đọc từ sync_queue (bản ghi mới nhất theo kênh + mã chứng từ).
CREATE INDEX IF NOT EXISTS sync_queue_ref_idx ON sync_queue (cskcb_code, channel, ref_id, created_at DESC);
