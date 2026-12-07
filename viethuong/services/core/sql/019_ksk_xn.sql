-- Đợt 8g: xét nghiệm KSK (frmKSK_Lab_LayMau, frmKSK_Lab_KetQuaNew_Result) — lấy mẫu và kết quả theo chỉ số
-- trên dịch vụ KSK của nhân viên (ksk_member_service). Sổ XN KSK và tổng hợp KQ CLS bệnh lý đọc từ đây.
ALTER TABLE ksk_member_service ADD COLUMN IF NOT EXISTS sample_at  TIMESTAMPTZ;
ALTER TABLE ksk_member_service ADD COLUMN IF NOT EXISTS sample_by  TEXT;
ALTER TABLE ksk_member_service ADD COLUMN IF NOT EXISTS sample_no  INT;
ALTER TABLE ksk_member_service ADD COLUMN IF NOT EXISTS lab_values JSONB;
ALTER TABLE ksk_member_service ADD COLUMN IF NOT EXISTS result_at  TIMESTAMPTZ;
ALTER TABLE ksk_member_service ADD COLUMN IF NOT EXISTS result_by  TEXT;
CREATE INDEX IF NOT EXISTS ksk_member_service_sample ON ksk_member_service (sample_at) WHERE sample_at IS NOT NULL;
