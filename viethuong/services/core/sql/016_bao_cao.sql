-- Đợt 6: báo cáo dược trên dữ liệu HIS mới (tồn khả dụng, tồn tối thiểu, lãi suất, NXT tổng hợp, toa không cấp phát).
-- Giữ kho theo toa: ghi rõ lúc nào được cấp phát (consumed) và lúc nào bị hủy không cấp phát (released + lý do).
ALTER TABLE stock_reserve
  ADD COLUMN IF NOT EXISTS release_reason TEXT,
  ADD COLUMN IF NOT EXISTS released_by    TEXT;

ALTER TABLE stock_reserve DROP CONSTRAINT IF EXISTS stock_reserve_status_check;
ALTER TABLE stock_reserve ADD CONSTRAINT stock_reserve_status_check CHECK (status IN ('held', 'released', 'consumed'));

CREATE INDEX IF NOT EXISTS stock_reserve_site_ref ON stock_reserve (cskcb_code, ref_fhir);
CREATE INDEX IF NOT EXISTS stock_reserve_site_status ON stock_reserve (cskcb_code, status, created_at);
CREATE INDEX IF NOT EXISTS stock_movement_site_at ON stock_movement (cskcb_code, at);
