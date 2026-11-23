-- GĐ5: hàng đợi liên thông quốc gia (Đơn thuốc QG / Dược QG / SKBMTE / nghỉ BHXH)

CREATE TABLE IF NOT EXISTS sync_queue (
  id              BIGSERIAL PRIMARY KEY,
  cskcb_code      TEXT NOT NULL REFERENCES site (cskcb_code),
  channel         TEXT NOT NULL,
  ref_type        TEXT,
  ref_id          TEXT,
  payload_json    JSONB NOT NULL DEFAULT '{}',
  status          TEXT NOT NULL DEFAULT 'pending',
  remote_id       TEXT,
  message         TEXT,
  attempts        INT NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT sync_queue_channel_chk CHECK (
    channel IN ('don-thuoc-qg', 'duoc-qg', 'skbmte', 'nghi-bhxh')
  ),
  CONSTRAINT sync_queue_status_chk CHECK (
    status IN ('pending', 'sent', 'acked', 'error')
  )
);

CREATE INDEX IF NOT EXISTS sync_queue_cskcb_status_idx
  ON sync_queue (cskcb_code, status, created_at DESC);

CREATE INDEX IF NOT EXISTS sync_queue_channel_idx
  ON sync_queue (channel, status);
