-- GĐ7: hỗ trợ báo cáo kho / thu (view nhẹ trên core)

CREATE OR REPLACE VIEW vw_cash_daily AS
SELECT
  cskcb_code,
  posted_at::date AS day,
  book_type,
  direction,
  COUNT(*)::int AS n,
  COALESCE(SUM(amount), 0)::numeric AS total
FROM cash_ledger
WHERE status = 'posted'
GROUP BY cskcb_code, posted_at::date, book_type, direction;

CREATE OR REPLACE VIEW vw_stock_expiry AS
SELECT
  cskcb_code,
  warehouse_code,
  medication_code,
  medication_name,
  lot_number,
  expiry_date,
  qty_on_hand,
  (expiry_date - CURRENT_DATE) AS days_to_expiry
FROM inventory_lot
WHERE qty_on_hand > 0
  AND expiry_date IS NOT NULL;
