-- Đợt 7: tiếp đón — giữ / trả thẻ BHYT, CCCD (frmHis_TraTheBHYT_CMND) và nhật ký tra cứu thông tuyến BHYT
-- (frmHis_KiemTraThongTuyenBHYT). Chỉ lượt khám HIS mới (Encounter Medplum).
CREATE TABLE IF NOT EXISTS the_giu (
  id            BIGSERIAL PRIMARY KEY,
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  encounter_ref TEXT NOT NULL CHECK (encounter_ref ~ '^Encounter/[A-Za-z0-9.-]{1,64}$'),
  patient_ref   TEXT,
  patient_name  TEXT,
  loai          VARCHAR(8) NOT NULL CHECK (loai IN ('bhyt', 'cccd', 'khac')),
  so_the        TEXT,
  note          TEXT,
  nhan_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  nhan_by       TEXT,
  tra_at        TIMESTAMPTZ,
  tra_by        TEXT,
  UNIQUE (cskcb_code, encounter_ref, loai)
);
CREATE INDEX IF NOT EXISTS the_giu_site_nhan ON the_giu (cskcb_code, nhan_at);

CREATE TABLE IF NOT EXISTS bhyt_tra_cuu (
  id           BIGSERIAL PRIMARY KEY,
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ma_the       VARCHAR(20) NOT NULL,
  ho_ten       TEXT,
  ngay_sinh    TEXT,
  patient_ref  TEXT,
  ma_ket_qua   VARCHAR(10),
  thong_diep   TEXT,
  dry_run      BOOLEAN NOT NULL DEFAULT false,
  ket_qua      JSONB,
  created_by   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bhyt_tra_cuu_site_at ON bhyt_tra_cuu (cskcb_code, created_at);
CREATE INDEX IF NOT EXISTS bhyt_tra_cuu_the ON bhyt_tra_cuu (cskcb_code, ma_the);
