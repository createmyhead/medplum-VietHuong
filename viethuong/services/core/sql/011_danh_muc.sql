-- Đợt 3 — Danh mục Dược của HIS mới (mỗi cơ sở một bộ), theo WinSoft:
--   frmDuoc_DMThuoc_VTTH (Items), frmDuoc_DanhMucKho (RepositoryCatalog), frmDuoc_ToaMau (SamplePrescription),
--   frmConfig_DauHieuSinhTon (DHST mặc định theo người dùng).
-- Chỉ ghi CSDL core; dữ liệu WinSoft chỉ được đọc (SELECT) qua legacy-gateway để nhập.

CREATE TABLE IF NOT EXISTS dm_thuoc (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code        VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  code              TEXT NOT NULL,
  name              TEXT NOT NULL,
  kind              VARCHAR(12) NOT NULL DEFAULT 'thuoc' CHECK (kind IN ('thuoc', 'vtyt', 'hoa_chat', 'dong_y')),
  active_ingredient TEXT,
  atc_code          TEXT,
  content           TEXT,
  dosage_form       TEXT,
  unit              TEXT,
  rx_unit           TEXT,
  rx_qty_convert    NUMERIC(18, 4) NOT NULL DEFAULT 1,
  pack_unit         TEXT,
  pack_qty_convert  NUMERIC(18, 4) NOT NULL DEFAULT 1,
  packing           TEXT,
  reg_no            TEXT,
  route_code        TEXT,
  group_code        TEXT,
  category_code     TEXT,
  producer          TEXT,
  country           TEXT,
  vendor_code       TEXT,
  bid_code          TEXT,
  unit_cost         NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  wholesale_price   NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (wholesale_price >= 0),
  sell_price        NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (sell_price >= 0),
  bhyt_price        NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (bhyt_price >= 0),
  bhyt_surcharge    NUMERIC(18, 2) NOT NULL DEFAULT 0,
  vat_pct           NUMERIC(6, 2) NOT NULL DEFAULT 0 CHECK (vat_pct >= 0 AND vat_pct <= 100),
  min_qty           NUMERIC(18, 4) NOT NULL DEFAULT 0,
  is_bhyt           BOOLEAN NOT NULL DEFAULT false,
  is_service        BOOLEAN NOT NULL DEFAULT true,
  doctor_rx         BOOLEAN NOT NULL DEFAULT true,
  print_group       TEXT,
  note              TEXT,
  hidden            BOOLEAN NOT NULL DEFAULT false,
  source            VARCHAR(10) NOT NULL DEFAULT 'his' CHECK (source IN ('his', 'winsoft', 'excel')),
  created_by        TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by        TEXT,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, code)
);
CREATE INDEX IF NOT EXISTS dm_thuoc_site_name ON dm_thuoc (cskcb_code, lower(name));

CREATE TABLE IF NOT EXISTS dm_kho (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  code        VARCHAR(32) NOT NULL,
  name        TEXT NOT NULL,
  group_code  TEXT,
  is_du_tru   BOOLEAN NOT NULL DEFAULT false,
  is_dong_y   BOOLEAN NOT NULL DEFAULT false,
  duyet_bv01  BOOLEAN NOT NULL DEFAULT false,
  locked      BOOLEAN NOT NULL DEFAULT false,
  report_from DATE,
  stt         INT NOT NULL DEFAULT 0,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, code)
);

CREATE TABLE IF NOT EXISTS dm_toa_mau (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  kind        VARCHAR(8) NOT NULL DEFAULT 'tay-y' CHECK (kind IN ('tay-y', 'dong-y')),
  owner       TEXT,
  note        TEXT,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, code)
);

CREATE TABLE IF NOT EXISTS dm_toa_mau_line (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  toa_id      UUID NOT NULL REFERENCES dm_toa_mau (id) ON DELETE CASCADE,
  line_no     INT NOT NULL,
  med_code    TEXT NOT NULL,
  med_name    TEXT,
  active_ingredient TEXT,
  content     TEXT,
  unit        TEXT,
  sang        NUMERIC(10, 2) NOT NULL DEFAULT 0,
  trua        NUMERIC(10, 2) NOT NULL DEFAULT 0,
  chieu       NUMERIC(10, 2) NOT NULL DEFAULT 0,
  toi         NUMERIC(10, 2) NOT NULL DEFAULT 0,
  days        INT NOT NULL DEFAULT 1,
  qty         NUMERIC(18, 2) NOT NULL DEFAULT 0 CHECK (qty >= 0),
  usage       TEXT,
  note        TEXT,
  UNIQUE (toa_id, med_code)
);

-- Thiết lập theo người dùng (vd DHST mặc định của frmConfig_DauHieuSinhTon).
CREATE TABLE IF NOT EXISTS user_pref (
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  user_ref    TEXT NOT NULL,
  key         TEXT NOT NULL,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (cskcb_code, user_ref, key)
);
