-- Đợt 3 — Dược: phiếu kho theo WinSoft (Warehousing / ExportWarehousing / ExportVendor / ExportVTTH_HPKP /
-- ExportNoiBo_SuDung / Inventory_DuTru / hoàn trả / kiểm kê). Lập phiếu (lưu nháp) → ghi sổ (cập nhật tồn) → hủy ghi sổ.
-- Chỉ ghi CSDL core của HIS mới, không ghi WinSoft.

ALTER TABLE inventory_lot
  ADD COLUMN IF NOT EXISTS mfg_date DATE,
  ADD COLUMN IF NOT EXISTS bhyt_price NUMERIC(18, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS unit TEXT,
  ADD COLUMN IF NOT EXISTS reg_no TEXT,
  ADD COLUMN IF NOT EXISTS supplier_code TEXT;

ALTER TABLE stock_movement
  ADD COLUMN IF NOT EXISTS voucher_id UUID;

CREATE TABLE IF NOT EXISTS stock_voucher (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code      VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  voucher_type    VARCHAR(24) NOT NULL CHECK (voucher_type IN
                    ('NHAP_NCC', 'HOAN_TRA_NCC', 'CHUYEN_KHO', 'HOAN_TRA_KHO', 'DU_TRU',
                     'XUAT_HAO_PHI', 'XUAT_NOI_BO', 'XUAT_HUY', 'KIEM_KE')),
  doc_number      TEXT,
  status          VARCHAR(12) NOT NULL DEFAULT 'luu' CHECK (status IN ('luu', 'gui', 'ghi_so', 'huy')),
  warehouse_code  VARCHAR(32) NOT NULL,
  to_warehouse    VARCHAR(32),
  department_code TEXT,
  supplier_code   TEXT,
  supplier_name   TEXT,
  invoice_no      TEXT,
  invoice_symbol  TEXT,
  invoice_form    TEXT,
  invoice_date    DATE,
  doc_date        DATE NOT NULL DEFAULT CURRENT_DATE,
  shipper         TEXT,
  reason          TEXT,
  source          TEXT,
  note            TEXT,
  vat_pct         NUMERIC(6, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(18, 2) NOT NULL DEFAULT 0,
  created_by      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_by         TEXT,
  sent_at         TIMESTAMPTZ,
  posted_by       TEXT,
  posted_at       TIMESTAMPTZ,
  cancel_reason   TEXT
);
CREATE INDEX IF NOT EXISTS stock_voucher_site_type_date ON stock_voucher (cskcb_code, voucher_type, doc_date);

CREATE TABLE IF NOT EXISTS stock_voucher_line (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_id      UUID NOT NULL REFERENCES stock_voucher (id) ON DELETE CASCADE,
  line_no         INT NOT NULL,
  medication_code TEXT NOT NULL,
  medication_name TEXT,
  unit            TEXT,
  lot_number      TEXT,
  expiry_date     DATE,
  mfg_date        DATE,
  reg_no          TEXT,
  qty_request     NUMERIC(18, 4),
  qty             NUMERIC(18, 4) NOT NULL,
  unit_cost       NUMERIC(18, 4) NOT NULL DEFAULT 0,
  vat_pct         NUMERIC(6, 2) NOT NULL DEFAULT 0,
  discount_pct    NUMERIC(6, 2) NOT NULL DEFAULT 0,
  sell_price      NUMERIC(18, 2) NOT NULL DEFAULT 0,
  bhyt_price      NUMERIC(18, 2) NOT NULL DEFAULT 0,
  note            TEXT,
  -- Ghi sổ: các lô thực trừ (FEFO khi phiếu xuất không ghi lô); kiểm kê: tồn sổ sách lúc ghi.
  allocations     JSONB
);
CREATE INDEX IF NOT EXISTS stock_voucher_line_voucher ON stock_voucher_line (voucher_id);
