-- Đợt 4a — Dược lâm sàng (TT 21/2013/TT-BYT) và chốt số liệu kho, theo WinSoft:
--   frmPhanTich* / frmPTABC* (ABC, VEN, ma trận ABC/VEN, ATC, nhóm N, thuốc nội/ngoại, so sánh T1/T2),
--   frmPatientsADR + rptTongKetADR (báo cáo phản ứng có hại), frmDuoc_ChotSoLieuKhoChiTiet (chốt số liệu kho).
-- Chỉ ghi CSDL core.

ALTER TABLE dm_thuoc
  ADD COLUMN IF NOT EXISTS ven CHAR(1) CHECK (ven IN ('V', 'E', 'N')),
  ADD COLUMN IF NOT EXISTS is_generic BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS in_essential_list BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS kho_chot (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code     VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  warehouse_code VARCHAR(32) NOT NULL,
  period_start   DATE,
  period_end     DATE NOT NULL,
  status         VARCHAR(8) NOT NULL DEFAULT 'chot' CHECK (status IN ('chot', 'mo')),
  total_value    NUMERIC(18, 2) NOT NULL DEFAULT 0,
  note           TEXT,
  closed_by      TEXT,
  closed_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  reopened_by    TEXT,
  reopened_at    TIMESTAMPTZ,
  reopen_reason  TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS kho_chot_active ON kho_chot (cskcb_code, warehouse_code, period_end) WHERE status = 'chot';

CREATE TABLE IF NOT EXISTS kho_chot_line (
  chot_id         UUID NOT NULL REFERENCES kho_chot (id) ON DELETE CASCADE,
  medication_code TEXT NOT NULL,
  medication_name TEXT,
  unit            TEXT,
  lot_number      TEXT NOT NULL,
  expiry_date     DATE,
  qty_open        NUMERIC(18, 4) NOT NULL DEFAULT 0,
  qty_in          NUMERIC(18, 4) NOT NULL DEFAULT 0,
  qty_out         NUMERIC(18, 4) NOT NULL DEFAULT 0,
  qty_close       NUMERIC(18, 4) NOT NULL DEFAULT 0,
  unit_cost       NUMERIC(18, 4) NOT NULL DEFAULT 0,
  value_close     NUMERIC(18, 2) NOT NULL DEFAULT 0,
  PRIMARY KEY (chot_id, medication_code, lot_number)
);

CREATE TABLE IF NOT EXISTS adr_report (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code       VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  report_code      TEXT NOT NULL,
  report_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  report_kind      VARCHAR(12) NOT NULL DEFAULT 'lan_dau' CHECK (report_kind IN ('lan_dau', 'bo_sung')),
  status           VARCHAR(8) NOT NULL DEFAULT 'nhap' CHECK (status IN ('nhap', 'da_gui')),
  patient_ref      TEXT,
  patient_name     TEXT NOT NULL,
  birth_date       DATE,
  age              INT,
  gender           VARCHAR(4) CHECK (gender IN ('nam', 'nu', 'khac')),
  weight_kg        NUMERIC(6, 2),
  occupation       TEXT,
  onset_date       DATE NOT NULL,
  onset_after      TEXT,
  description      TEXT NOT NULL,
  related_tests    TEXT,
  history          TEXT,
  handling         TEXT,
  severity         VARCHAR(16) NOT NULL DEFAULT 'khong_nt' CHECK (severity IN ('tu_vong', 'de_doa', 'nhap_vien', 'tan_tat', 'di_tat', 'khong_nt')),
  outcome          VARCHAR(20) NOT NULL DEFAULT 'khong_ro' CHECK (outcome IN ('tu_vong_adr', 'tu_vong_khac', 'chua_hoi_phuc', 'dang_hoi_phuc', 'hoi_phuc_di_chung', 'hoi_phuc', 'khong_ro')),
  causality        VARCHAR(16) CHECK (causality IN ('chac_chan', 'co_kha_nang', 'co_the', 'khong_chac_chan', 'chua_phan_loai', 'khong_the')),
  drugs            JSONB NOT NULL DEFAULT '[]',
  reporter         TEXT,
  reporter_title   TEXT,
  reporter_phone   TEXT,
  created_by       TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_by          TEXT,
  sent_at          TIMESTAMPTZ,
  UNIQUE (cskcb_code, report_code)
);
CREATE INDEX IF NOT EXISTS adr_report_site_date ON adr_report (cskcb_code, onset_date);
