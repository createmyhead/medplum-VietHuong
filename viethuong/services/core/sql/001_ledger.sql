-- viethuong-core minimal ledger (Phase 0 skeleton)
-- Inventory lots, cash documents, and sequence numbers live here — not in FHIR.

CREATE TABLE IF NOT EXISTS site (
  cskcb_code   VARCHAR(16) PRIMARY KEY,
  name         TEXT NOT NULL,
  fhir_org_id  UUID
);

CREATE TABLE IF NOT EXISTS doc_sequence (
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  doc_type     VARCHAR(64) NOT NULL,  -- e.g. PHIEU_NHAP, HOA_DON, STT
  year_num     INT NOT NULL,
  last_value   BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (cskcb_code, doc_type, year_num)
);

CREATE TABLE IF NOT EXISTS inventory_lot (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  medication_code TEXT NOT NULL,
  lot_number   TEXT NOT NULL,
  expiry_date  DATE,
  qty_on_hand  NUMERIC(18, 4) NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, medication_code, lot_number)
);

CREATE TABLE IF NOT EXISTS cash_ledger (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  doc_number   TEXT NOT NULL,
  direction    CHAR(1) NOT NULL CHECK (direction IN ('I', 'O')), -- In / Out
  amount       NUMERIC(18, 2) NOT NULL,
  currency     CHAR(3) NOT NULL DEFAULT 'VND',
  encounter_id UUID,
  invoice_id   UUID,
  posted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, doc_number)
);

INSERT INTO site (cskcb_code, name) VALUES
  ('75440', 'PKĐK Việt Hương CN Tân Phú'),
  ('75298', 'PKĐK Việt Hương – Định Quán'),
  ('75461', 'PKĐK Việt Hương Phú Túc'),
  ('75466', 'PKĐK Việt Hương Vĩnh Cửu')
ON CONFLICT (cskcb_code) DO NOTHING;
