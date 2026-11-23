-- GĐ3b: quyển sổ tạm ứng / hoàn ứng

INSERT INTO receipt_book (cskcb_code, symbol, from_no, to_no, current_no, book_type, active)
SELECT cskcb_code, 'TU', 1, 999999, 0, 'tam_ung', TRUE FROM site
ON CONFLICT (cskcb_code, symbol, book_type) DO NOTHING;

INSERT INTO receipt_book (cskcb_code, symbol, from_no, to_no, current_no, book_type, active)
SELECT cskcb_code, 'HT', 1, 999999, 0, 'hoan', TRUE FROM site
ON CONFLICT (cskcb_code, symbol, book_type) DO NOTHING;

ALTER TABLE cash_ledger
  ADD COLUMN IF NOT EXISTS book_type VARCHAR(16) NOT NULL DEFAULT 'thu';
