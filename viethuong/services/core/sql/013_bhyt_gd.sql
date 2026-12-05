-- Đợt 4b — BHYT giám định QĐ 130 / QĐ 4750 → QĐ 3176, theo WinSoft:
--   frmGDBH_UploadALL(_QD130), frmBHYT_UploadHSGDBHYT (gửi file hồ sơ GĐ + "Kết quả upload File"),
--   frmBHYT_UploadHSGDBHYT_130_HSSK_VNeID (xuất file từng hồ sơ), frmBHYT_QD130_DanhSach_CheckIn (đồng bộ check-in),
--   frmHis_ImportFileXML (nhập file XML để xem / đối chiếu).
-- Tương đương p_ReportBHYT_Upd_SendFile_MA_LK / p_130_checkin_update_Receive nhưng ghi CSDL core.
-- Chỉ hồ sơ của lượt khám trên HIS mới (encounter_ref = Encounter/<id> của Medplum); hồ sơ WinSoft vẫn gửi bằng WinSoft.

-- Trạng thái gửi giám định theo MA_LK
CREATE TABLE IF NOT EXISTS bhyt_hs_gui (
  cskcb_code     VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ma_lk          VARCHAR(100) NOT NULL,
  encounter_ref  TEXT NOT NULL CHECK (encounter_ref ~ '^Encounter/[A-Za-z0-9.-]{1,64}$'),
  status         VARCHAR(12) NOT NULL DEFAULT 'chua_gui' CHECK (status IN ('chua_gui', 'da_gui', 'mo_lai')),
  so_lan_gui     INT NOT NULL DEFAULT 0,
  file_name      TEXT,
  ma_giao_dich   TEXT,
  t_tongchi      NUMERIC(18, 2),
  t_bhtt         NUMERIC(18, 2),
  sent_by        TEXT,
  sent_at        TIMESTAMPTZ,
  reopened_by    TEXT,
  reopened_at    TIMESTAMPTZ,
  reopen_reason  TEXT,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (cskcb_code, ma_lk)
);

-- Nhật ký xuất / ký số / gửi cổng / đánh dấu (lưới "Kết quả upload File" — cột CONTENT)
CREATE TABLE IF NOT EXISTS bhyt_gd_log (
  id            BIGSERIAL PRIMARY KEY,
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  action        VARCHAR(16) NOT NULL CHECK (action IN ('xuat', 'ky-so', 'xuat-hssk', 'gui-thu', 'gui-cong', 'danh-dau', 'mo-lai', 'checkin-xuat', 'checkin-thu', 'checkin')),
  file_name     TEXT,
  ma_lk         TEXT[] NOT NULL DEFAULT '{}',
  so_hs         INT NOT NULL DEFAULT 0,
  ok            BOOLEAN NOT NULL DEFAULT true,
  ma_giao_dich  TEXT,
  content       TEXT,
  created_by    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bhyt_gd_log_site_time ON bhyt_gd_log (cskcb_code, created_at DESC);

-- Bảng check-in QĐ 4750/3176 (CHI_TIEU_TRANG_THAI_KCB / TRANG_THAI_KCB) theo MA_LK
CREATE TABLE IF NOT EXISTS bhyt_checkin (
  cskcb_code     VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ma_lk          VARCHAR(100) NOT NULL,
  encounter_ref  TEXT NOT NULL CHECK (encounter_ref ~ '^Encounter/[A-Za-z0-9.-]{1,64}$'),
  ngay_vao       DATE,
  data           JSONB NOT NULL,
  status         VARCHAR(10) NOT NULL DEFAULT 'chua_gui' CHECK (status IN ('chua_gui', 'da_gui', 'loi')),
  result         TEXT,
  ma_giao_dich   TEXT,
  sent_by        TEXT,
  sent_at        TIMESTAMPTZ,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (cskcb_code, ma_lk)
);

-- Nhập file XML (GIAMDINHHS / XMLn / check-in) để xem & đối chiếu
CREATE TABLE IF NOT EXISTS bhyt_xml_import (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  file_name   TEXT NOT NULL,
  file_hash   VARCHAR(64) NOT NULL,
  loai        VARCHAR(12) NOT NULL CHECK (loai IN ('GIAMDINHHS', 'XML', 'CHECKIN')),
  ma_cskcb    VARCHAR(16),
  ngay_lap    VARCHAR(16),
  so_hs       INT NOT NULL DEFAULT 0,
  t_tongchi   NUMERIC(18, 2) NOT NULL DEFAULT 0,
  t_bhtt      NUMERIC(18, 2) NOT NULL DEFAULT 0,
  note        TEXT,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, file_hash)
);
CREATE TABLE IF NOT EXISTS bhyt_xml_import_hs (
  import_id  UUID NOT NULL REFERENCES bhyt_xml_import (id) ON DELETE CASCADE,
  stt        INT NOT NULL,
  ma_lk      VARCHAR(100),
  ma_bn      TEXT,
  ho_ten     TEXT,
  ma_the     TEXT,
  ngay_vao   VARCHAR(16),
  ngay_ra    VARCHAR(16),
  t_tongchi  NUMERIC(18, 2) NOT NULL DEFAULT 0,
  t_bhtt     NUMERIC(18, 2) NOT NULL DEFAULT 0,
  t_bntt     NUMERIC(18, 2) NOT NULL DEFAULT 0,
  tables     JSONB NOT NULL DEFAULT '{}',
  PRIMARY KEY (import_id, stt)
);
CREATE INDEX IF NOT EXISTS bhyt_xml_import_hs_malk ON bhyt_xml_import_hs (ma_lk);
