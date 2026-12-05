-- Luồng 2 — Khám sức khỏe theo WinSoft (iHealth: frmKSK_HopDong, frmKSK_DanhSachHopDong, frmKSK_DMGoiKSK, frmKSK_PayContract,
-- frmKSK_DuyetChiTietGoiDVNhanVien, frmKSK_DanhSachKSK_TienSuBenh, frmKSK_BC_*). Chỉ ghi CSDL core HIS mới.

CREATE TABLE IF NOT EXISTS ksk_package (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  hidden      BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, code)
);

CREATE TABLE IF NOT EXISTS ksk_package_item (
  package_id    UUID NOT NULL REFERENCES ksk_package (id) ON DELETE CASCADE,
  line_no       INT NOT NULL,
  service_code  TEXT NOT NULL,
  service_name  TEXT NOT NULL,
  group_name    TEXT,
  price         NUMERIC(18, 2) NOT NULL DEFAULT 0,
  PRIMARY KEY (package_id, service_code)
);

-- Danh mục chức vụ / phòng ban công ty (frmKSK_ChucVu, frmKSK_DMPhongNhanVienCongTy)
CREATE TABLE IF NOT EXISTS ksk_dm (
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  kind        VARCHAR(16) NOT NULL CHECK (kind IN ('chuc_vu', 'phong_ban')),
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  PRIMARY KEY (cskcb_code, kind, code)
);

CREATE TABLE IF NOT EXISTS ksk_contract (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code       VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  contract_code    TEXT NOT NULL,
  company_code     TEXT,
  company_name     TEXT NOT NULL,
  tax_code         TEXT,
  company_address  TEXT,
  contract_number  TEXT,
  title            TEXT,
  content          TEXT,
  sign_date        DATE,
  start_date       DATE,
  end_date         DATE,
  signer           TEXT,
  manager          TEXT,
  contract_value   NUMERIC(18, 2) NOT NULL DEFAULT 0,
  pay_installments INT NOT NULL DEFAULT 1,
  company_pays_all BOOLEAN NOT NULL DEFAULT FALSE,
  locked           BOOLEAN NOT NULL DEFAULT FALSE,
  created_by       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, contract_code)
);

CREATE TABLE IF NOT EXISTS ksk_contract_payment (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id  UUID NOT NULL REFERENCES ksk_contract (id) ON DELETE CASCADE,
  serial       INT NOT NULL,
  pay_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  amount       NUMERIC(18, 2) NOT NULL CHECK (amount > 0),
  method       TEXT,
  payer        TEXT,
  receiver     TEXT,
  invoice_no   TEXT,
  note         TEXT,
  created_by   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ksk_member (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id   UUID NOT NULL REFERENCES ksk_contract (id) ON DELETE CASCADE,
  staff_code    TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  gender        VARCHAR(8) NOT NULL CHECK (gender IN ('nam', 'nu', 'khac')),
  birth_date    DATE NOT NULL,
  id_number     TEXT,
  id_issue_date DATE,
  id_issue_place TEXT,
  phone         TEXT,
  address       TEXT,
  department    TEXT,
  position      TEXT,
  occupation    TEXT,
  start_work    DATE,
  package_code  TEXT,
  patient_ref   TEXT,
  encounter_ref TEXT,
  status        VARCHAR(12) NOT NULL DEFAULT 'cho_kham' CHECK (status IN ('cho_kham', 'dang_kham', 'da_kham', 'da_duyet')),
  checkin_at    TIMESTAMPTZ,
  services_approved_at TIMESTAMPTZ,
  services_approved_by TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (contract_id, staff_code)
);

CREATE TABLE IF NOT EXISTS ksk_member_service (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id     UUID NOT NULL REFERENCES ksk_member (id) ON DELETE CASCADE,
  service_code  TEXT NOT NULL,
  service_name  TEXT NOT NULL,
  group_name    TEXT,
  price         NUMERIC(18, 2) NOT NULL DEFAULT 0,
  qty           NUMERIC(10, 2) NOT NULL DEFAULT 1,
  source        VARCHAR(8) NOT NULL DEFAULT 'goi' CHECK (source IN ('goi', 'them')),
  payer         VARCHAR(8) NOT NULL DEFAULT 'cty' CHECK (payer IN ('cty', 'bn')),
  performed     BOOLEAN NOT NULL DEFAULT FALSE,
  performed_at  TIMESTAMPTZ,
  performed_by  TEXT,
  result_text   TEXT,
  ordered_by    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (member_id, service_code)
);

-- Kết quả khám KSK theo mẫu TT 25/2026 (tiền sử, DHST, khám chuyên khoa, CLS, kết luận, phân loại sức khỏe)
CREATE TABLE IF NOT EXISTS ksk_result (
  member_id     UUID PRIMARY KEY REFERENCES ksk_member (id) ON DELETE CASCADE,
  history       TEXT,
  family_history TEXT,
  vitals        JSONB,
  specialties   JSONB,
  cls_summary   TEXT,
  conclusion    TEXT,
  health_class  VARCHAR(4) CHECK (health_class IN ('I', 'II', 'III', 'IV', 'V')),
  diseases      TEXT,
  advice        TEXT,
  doctor        TEXT,
  updated_by    TEXT,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  approved_by   TEXT,
  approved_at   TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS ksk_contract_site ON ksk_contract (cskcb_code, sign_date);
CREATE INDEX IF NOT EXISTS ksk_member_contract ON ksk_member (contract_id);
