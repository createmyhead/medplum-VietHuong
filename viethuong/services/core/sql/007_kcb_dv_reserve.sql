-- Soft reserve on prescribe (KCB DV) — release on cancel/dispense.
CREATE TABLE IF NOT EXISTS stock_reserve (
  id BIGSERIAL PRIMARY KEY,
  cskcb_code TEXT NOT NULL,
  warehouse_code TEXT NOT NULL DEFAULT 'le',
  medication_code TEXT NOT NULL,
  qty NUMERIC(14,3) NOT NULL CHECK (qty > 0),
  ref_fhir TEXT,
  status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'released', 'consumed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stock_reserve_held_idx
  ON stock_reserve (cskcb_code, warehouse_code, medication_code)
  WHERE status = 'held';
