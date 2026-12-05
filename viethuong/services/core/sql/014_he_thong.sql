-- Đợt 4c — tiện ích / hệ thống theo WinSoft:
--   frmHis_KiemTra_QRCCCD (p_BHYT_Log_CheckOnline_IU: nhật ký kiểm tra QR CCCD / thẻ BHYT),
--   frmBackupDatabase (sao lưu CSDL HIS mới — nhật ký), frmEntryEmail (gửi mail kèm file PDF),
--   frmApp_LienThong_ThongKeDoanhThuNgay (liên thông doanh thu ngày lên App).
-- Chỉ ghi CSDL core.

CREATE TABLE IF NOT EXISTS qr_check_log (
  id           BIGSERIAL PRIMARY KEY,
  cskcb_code   VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  loai         VARCHAR(8) NOT NULL CHECK (loai IN ('cccd', 'bhyt')),
  so_giay_to   VARCHAR(32) NOT NULL,
  ho_ten       TEXT,
  ngay_sinh    VARCHAR(10),
  gioi_tinh    VARCHAR(8),
  dia_chi      TEXT,
  ngay_cap     VARCHAR(10),
  ket_qua      VARCHAR(16) NOT NULL DEFAULT 'hop-le' CHECK (ket_qua IN ('hop-le', 'canh-bao', 'loi')),
  ghi_chu      TEXT,
  patient_ref  TEXT,
  created_by   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS qr_check_log_site_time ON qr_check_log (cskcb_code, created_at DESC);

CREATE TABLE IF NOT EXISTS backup_log (
  id          BIGSERIAL PRIMARY KEY,
  cskcb_code  VARCHAR(16) REFERENCES site (cskcb_code),
  file_name   TEXT NOT NULL,
  tables      INT NOT NULL,
  total_rows  BIGINT NOT NULL,
  bytes       BIGINT NOT NULL,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS email_outbox (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  to_addr     TEXT NOT NULL,
  cc_addr     TEXT,
  subject     TEXT NOT NULL,
  body        TEXT,
  file_name   TEXT,
  file_size   INT,
  file_b64    TEXT,
  status      VARCHAR(8) NOT NULL DEFAULT 'cho_gui' CHECK (status IN ('cho_gui', 'da_gui', 'loi')),
  error       TEXT,
  attempts    INT NOT NULL DEFAULT 0,
  sent_at     TIMESTAMPTZ,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS email_outbox_site_time ON email_outbox (cskcb_code, created_at DESC);

CREATE TABLE IF NOT EXISTS app_doanh_thu_ngay (
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ngay        DATE NOT NULL,
  so_phieu    INT NOT NULL DEFAULT 0,
  so_luot     INT NOT NULL DEFAULT 0,
  thu         NUMERIC(18, 2) NOT NULL DEFAULT 0,
  chi         NUMERIC(18, 2) NOT NULL DEFAULT 0,
  con_lai     NUMERIC(18, 2) NOT NULL DEFAULT 0,
  chi_tiet    JSONB NOT NULL DEFAULT '[]',
  sent_by     TEXT,
  sent_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (cskcb_code, ngay)
);
