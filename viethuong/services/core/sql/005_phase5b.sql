-- GĐ5b: map Dược QG + mở rộng channel sync_queue

ALTER TABLE sync_queue DROP CONSTRAINT IF EXISTS sync_queue_channel_chk;
ALTER TABLE sync_queue ADD CONSTRAINT sync_queue_channel_chk CHECK (
  channel IN ('don-thuoc-qg', 'duoc-qg', 'skbmte', 'nghi-bhxh', 'chuyen-tuyen')
);

CREATE TABLE IF NOT EXISTS duoc_qg_map (
  medication_code TEXT PRIMARY KEY,
  ma_duoc_qg      TEXT NOT NULL,
  ten_thuoc       TEXT,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO duoc_qg_map (medication_code, ma_duoc_qg, ten_thuoc) VALUES
  ('PARACETAMOL-500MG-FAKE', 'DQG-PARA-500', 'Paracetamol 500mg'),
  ('AMOXICILLIN-500MG-FAKE', 'DQG-AMOX-500', 'Amoxicillin 500mg'),
  ('IBUPROFEN', 'DQG-IBU-400', 'Ibuprofen'),
  ('OMEPRAZOLE', 'DQG-OME-20', 'Omeprazole'),
  ('CETIRIZINE', 'DQG-CET-10', 'Cetirizine')
ON CONFLICT (medication_code) DO UPDATE
  SET ma_duoc_qg = EXCLUDED.ma_duoc_qg,
      ten_thuoc = EXCLUDED.ten_thuoc,
      updated_at = now();
