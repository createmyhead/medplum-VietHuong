-- Đợt 9i — Dược: cập nhật lô / hạn dùng (frmDuoc_ShipmentDateEnd), cập nhật phiếu nhập đã ghi sổ (frmUpdateInventory),
-- kê toa bán lẻ tân dược / đông y + cập nhật thông tin toa (frmDuoc_XuatBanLe_KeToa*, frmDuoc_CapNhatToaThuocBanLe),
-- báo cáo sai sót thuốc (frmPhanTichSST, rptTongKetSST). Chỉ ghi CSDL core HIS mới.

CREATE TABLE IF NOT EXISTS duoc_lo_han_log (
  id              BIGSERIAL PRIMARY KEY,
  cskcb_code      VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  medication_code TEXT NOT NULL,
  medication_name TEXT,
  lot_old         TEXT NOT NULL,
  lot_new         TEXT NOT NULL,
  exp_old         DATE,
  exp_new         DATE,
  mfg_new         DATE,
  so_kho          INT NOT NULL DEFAULT 0,
  ly_do           TEXT,
  created_by      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS duoc_lo_han_log_site ON duoc_lo_han_log (cskcb_code, created_at);

CREATE TABLE IF NOT EXISTS stock_voucher_edit_log (
  id          BIGSERIAL PRIMARY KEY,
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  voucher_id  UUID NOT NULL REFERENCES stock_voucher (id) ON DELETE CASCADE,
  truoc       JSONB,
  sau         JSONB,
  ly_do       TEXT,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS stock_voucher_edit_log_v ON stock_voucher_edit_log (voucher_id);

CREATE TABLE IF NOT EXISTS ban_le_toa (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code     VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  so_phieu       TEXT NOT NULL,
  loai           VARCHAR(10) NOT NULL DEFAULT 'tan-duoc' CHECK (loai IN ('tan-duoc', 'dong-y')),
  so_thang       INT NOT NULL DEFAULT 1 CHECK (so_thang BETWEEN 1 AND 200),
  cach_sac       TEXT,
  warehouse_code VARCHAR(32) NOT NULL,
  ho_ten         TEXT NOT NULL,
  nam_sinh       INT,
  gioi           VARCHAR(4),
  dia_chi        TEXT,
  sdt            TEXT,
  bac_si         TEXT,
  chan_doan      TEXT,
  ghi_chu        TEXT,
  so_hd          TEXT,
  so_hieu        TEXT,
  tong_tien      NUMERIC(18, 2) NOT NULL DEFAULT 0,
  receipt_no     TEXT,
  status         VARCHAR(8) NOT NULL DEFAULT 'da-ban' CHECK (status IN ('da-ban', 'huy')),
  ly_do_huy      TEXT,
  created_by     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by     TEXT,
  updated_at     TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS ban_le_toa_so ON ban_le_toa (cskcb_code, so_phieu);
CREATE INDEX IF NOT EXISTS ban_le_toa_date ON ban_le_toa (cskcb_code, created_at);

CREATE TABLE IF NOT EXISTS ban_le_toa_line (
  id              BIGSERIAL PRIMARY KEY,
  toa_id          UUID NOT NULL REFERENCES ban_le_toa (id) ON DELETE CASCADE,
  line_no         INT NOT NULL,
  medication_code TEXT NOT NULL,
  medication_name TEXT,
  unit            TEXT,
  luong_thang     NUMERIC(18, 4),
  qty             NUMERIC(18, 4) NOT NULL CHECK (qty > 0),
  don_gia         NUMERIC(18, 2) NOT NULL DEFAULT 0,
  thanh_tien      NUMERIC(18, 2) NOT NULL DEFAULT 0,
  cach_dung       TEXT,
  allocations     JSONB NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS sst_report (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code      VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ma_so           TEXT NOT NULL,
  ngay_bao_cao    DATE NOT NULL,
  thoi_gian       TIMESTAMP,
  khoa            TEXT NOT NULL,
  dia_diem        TEXT,
  benh_nhan       TEXT,
  thuoc           TEXT,
  mo_ta           TEXT NOT NULL,
  hinh_thuc       VARCHAR(12) NOT NULL CHECK (hinh_thuc IN ('ke-don', 'sao-chep', 'cap-phat', 'pha-che', 'su-dung', 'theo-doi', 'khac')),
  muc_do          CHAR(1) NOT NULL CHECK (muc_do IN ('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I')),
  hau_qua         TEXT,
  cach_xu_tri     TEXT,
  giai_phap       TEXT,
  trach_nhiem     TEXT,
  danh_gia_lai    TEXT,
  nguoi_bao_cao   TEXT,
  cap_bao_cao     VARCHAR(10) NOT NULL DEFAULT 'tu-nguyen' CHECK (cap_bao_cao IN ('tu-nguyen', 'bat-buoc')),
  ghi_chu         TEXT,
  created_by      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS sst_report_ma ON sst_report (cskcb_code, ma_so);
CREATE INDEX IF NOT EXISTS sst_report_date ON sst_report (cskcb_code, ngay_bao_cao);
