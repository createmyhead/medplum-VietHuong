-- Đợt 9b: tủ trực (frmCoSoTuTruc, frmKB_XuatThuocTuTruc_BN, frmHIS_KeToaThuocTuTruc_PK / _VTTH_CLS, frmLab_XuatVTTH_HoaChat,
-- frmDuoc_BangKeThuocTuTruc). Kho tủ trực là kho core có mã riêng (mặc định 'tutruc'); bù tủ dùng phiếu chuyển kho sẵn có.
CREATE TABLE IF NOT EXISTS tt_co_so (
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  kho          VARCHAR(32) NOT NULL,
  ma           TEXT NOT NULL,
  ten          TEXT,
  dvt          TEXT,
  co_so        NUMERIC(14, 2) NOT NULL CHECK (co_so >= 0),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by   TEXT,
  PRIMARY KEY (cskcb_code, kho, ma)
);

CREATE TABLE IF NOT EXISTS tt_xuat (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code      VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  so_phieu        TEXT NOT NULL,
  kho             VARCHAR(32) NOT NULL,
  nguon           VARCHAR(12) NOT NULL CHECK (nguon IN ('kham', 'cls', 'xn')),
  encounter_ref   VARCHAR(80),
  patient_ref     VARCHAR(80),
  patient_display TEXT,
  lines           JSONB NOT NULL,
  tong            NUMERIC(14, 2) NOT NULL DEFAULT 0,
  ghi_chu         TEXT,
  status          VARCHAR(8) NOT NULL DEFAULT 'xuat' CHECK (status IN ('xuat', 'huy')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by      TEXT,
  huy_at          TIMESTAMPTZ,
  huy_by          TEXT,
  ly_do_huy       TEXT,
  UNIQUE (cskcb_code, so_phieu)
);
CREATE INDEX IF NOT EXISTS tt_xuat_ngay ON tt_xuat (cskcb_code, created_at);
CREATE INDEX IF NOT EXISTS tt_xuat_enc ON tt_xuat (cskcb_code, encounter_ref);
