-- Luồng 1 — Viện phí theo WinSoft (frmVP_PhieuThuTien, frmVP_PhieuThuTienTamUng, frmLyDoHuyPhieuThu,
-- frmNoInvoice, frmVP_QuyenSo, frmVP_KhaiBaoGhiChuDVKT). Chỉ ghi CSDL core của HIS mới.

-- Phiếu thu: chi tiết dòng thu, người lập, trừ tạm ứng, hủy phiếu (bắt buộc lý do, lưu người/giờ hủy)
ALTER TABLE cash_ledger
  ADD COLUMN IF NOT EXISTS created_by     TEXT,
  ADD COLUMN IF NOT EXISTS lines          JSONB,
  ADD COLUMN IF NOT EXISTS advance_used   NUMERIC(18, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(18, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS refund_kind    VARCHAR(16),
  ADD COLUMN IF NOT EXISTS patient_ref    TEXT,
  ADD COLUMN IF NOT EXISTS note           TEXT,
  ADD COLUMN IF NOT EXISTS cancelled_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancelled_by   TEXT,
  ADD COLUMN IF NOT EXISTS cancel_reason  TEXT;

CREATE INDEX IF NOT EXISTS cash_ledger_site_day ON cash_ledger (cskcb_code, posted_at);
CREATE INDEX IF NOT EXISTS cash_ledger_encounter ON cash_ledger (encounter_id);

-- Nhật ký thao tác thu ngân (lập / hủy phiếu thu, xuất / hủy hóa đơn) — không xóa
CREATE TABLE IF NOT EXISTS cash_audit (
  id          BIGSERIAL PRIMARY KEY,
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ref_table   VARCHAR(24) NOT NULL,
  ref_id      UUID NOT NULL,
  doc_number  TEXT,
  action      VARCHAR(24) NOT NULL,
  reason      TEXT,
  by_user     TEXT,
  at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  data        JSONB
);
CREATE INDEX IF NOT EXISTS cash_audit_ref ON cash_audit (ref_id);

-- Hóa đơn (frmNoInvoice "Xuất hóa đơn"): gom một hoặc nhiều phiếu thu
CREATE TABLE IF NOT EXISTS vp_invoice (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code      VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  invoice_form    TEXT NOT NULL DEFAULT '1',
  invoice_symbol  TEXT NOT NULL,
  invoice_no      TEXT NOT NULL,
  invoice_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  customer_name   TEXT,
  company_name    TEXT,
  tax_code        TEXT,
  address         TEXT,
  phone           TEXT,
  email           TEXT,
  method          VARCHAR(24) NOT NULL DEFAULT 'TM/CK',
  vat_pct         NUMERIC(6, 2) NOT NULL DEFAULT 0,
  amount          NUMERIC(18, 2) NOT NULL,
  vat_amount      NUMERIC(18, 2) NOT NULL DEFAULT 0,
  total           NUMERIC(18, 2) NOT NULL,
  encounter_id    UUID,
  patient_display TEXT,
  status          VARCHAR(12) NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'cancelled')),
  created_by      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  cancelled_by    TEXT,
  cancelled_at    TIMESTAMPTZ,
  cancel_reason   TEXT,
  UNIQUE (cskcb_code, invoice_form, invoice_symbol, invoice_no)
);

CREATE TABLE IF NOT EXISTS vp_invoice_receipt (
  invoice_id  UUID NOT NULL REFERENCES vp_invoice (id) ON DELETE CASCADE,
  ledger_id   UUID NOT NULL REFERENCES cash_ledger (id),
  PRIMARY KEY (invoice_id, ledger_id)
);

-- Khai báo cảnh báo ghi chú chỉ định DVKT (frmVP_KhaiBaoGhiChuDVKT)
CREATE TABLE IF NOT EXISTS vp_dvkt_note (
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  service_code  TEXT NOT NULL,
  service_name  TEXT,
  category_name TEXT,
  note          TEXT NOT NULL DEFAULT '',
  warning       BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by    TEXT,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (cskcb_code, service_code)
);

-- Quyển sổ: thêm tên + người dùng được phép (VP_QuyenSo)
ALTER TABLE receipt_book
  ADD COLUMN IF NOT EXISTS name      TEXT,
  ADD COLUMN IF NOT EXISTS users     TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
