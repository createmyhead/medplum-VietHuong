-- GĐ3a: kho + quyển sổ thu (WinSoft §5.7–5.8)

CREATE TABLE IF NOT EXISTS warehouse (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  code         VARCHAR(32) NOT NULL,
  name         TEXT NOT NULL,
  wh_type      VARCHAR(16) NOT NULL CHECK (wh_type IN ('chan', 'le', 'nha_thuoc', 'tu_truc')),
  UNIQUE (cskcb_code, code)
);

ALTER TABLE inventory_lot
  ADD COLUMN IF NOT EXISTS warehouse_code VARCHAR(32) NOT NULL DEFAULT 'le',
  ADD COLUMN IF NOT EXISTS unit_cost NUMERIC(18, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sell_price NUMERIC(18, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS medication_name TEXT;

-- Drop old unique if exists and recreate with warehouse
DO $$
BEGIN
  ALTER TABLE inventory_lot DROP CONSTRAINT IF EXISTS inventory_lot_cskcb_code_medication_code_lot_number_key;
EXCEPTION WHEN undefined_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE inventory_lot
    ADD CONSTRAINT inventory_lot_site_wh_med_lot_key
    UNIQUE (cskcb_code, warehouse_code, medication_code, lot_number);
EXCEPTION WHEN duplicate_table OR duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS stock_movement (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code      VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  warehouse_code  VARCHAR(32) NOT NULL,
  medication_code TEXT NOT NULL,
  lot_number      TEXT NOT NULL,
  qty_in          NUMERIC(18, 4) NOT NULL DEFAULT 0,
  qty_out         NUMERIC(18, 4) NOT NULL DEFAULT 0,
  doc_type        VARCHAR(32) NOT NULL,
  doc_number      TEXT,
  ref_fhir        TEXT,
  at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS receipt_book (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  symbol       VARCHAR(32) NOT NULL,
  from_no      BIGINT NOT NULL DEFAULT 1,
  to_no        BIGINT NOT NULL DEFAULT 999999,
  current_no   BIGINT NOT NULL DEFAULT 0,
  book_type    VARCHAR(16) NOT NULL DEFAULT 'thu' CHECK (book_type IN ('thu', 'tam_ung', 'hoan')),
  active       BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (cskcb_code, symbol, book_type)
);

ALTER TABLE cash_ledger
  ADD COLUMN IF NOT EXISTS receipt_symbol TEXT,
  ADD COLUMN IF NOT EXISTS method VARCHAR(16) NOT NULL DEFAULT 'tien-mat',
  ADD COLUMN IF NOT EXISTS status VARCHAR(16) NOT NULL DEFAULT 'posted',
  ADD COLUMN IF NOT EXISTS patient_display TEXT;

-- Seed kho lẻ + quyển sổ mặc định
INSERT INTO warehouse (cskcb_code, code, name, wh_type)
SELECT cskcb_code, 'le', 'Kho lẻ (cấp phát)', 'le' FROM site
ON CONFLICT (cskcb_code, code) DO NOTHING;

INSERT INTO warehouse (cskcb_code, code, name, wh_type)
SELECT cskcb_code, 'chan', 'Kho chẵn', 'chan' FROM site
ON CONFLICT (cskcb_code, code) DO NOTHING;

INSERT INTO warehouse (cskcb_code, code, name, wh_type)
SELECT cskcb_code, 'nha_thuoc', 'Nhà thuốc', 'nha_thuoc' FROM site
ON CONFLICT (cskcb_code, code) DO NOTHING;

INSERT INTO receipt_book (cskcb_code, symbol, from_no, to_no, current_no, book_type, active)
SELECT cskcb_code, 'PT', 1, 999999, 0, 'thu', TRUE FROM site
ON CONFLICT (cskcb_code, symbol, book_type) DO NOTHING;
