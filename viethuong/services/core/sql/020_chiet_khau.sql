-- Đợt 8i: xác nhận chiết khấu bác sĩ / người giới thiệu / người gửi mẫu (frmConfirmDiscountDoctorDone, …Pointed, …Intro, …_NguoiGuiMau)
-- và ghi chương trình ưu đãi trên phiếu thu (frm_KB_KhuyenMai).
-- Tỷ lệ % khai báo ở /dmc/ck-ty-le; dòng dịch vụ lấy từ ChargeItem Medplum; bảng này chỉ lưu dòng đã xác nhận chi (chốt số tiền CK).
CREATE TABLE IF NOT EXISTS ck_xac_nhan (
  id            BIGSERIAL PRIMARY KEY,
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  loai          VARCHAR(12) NOT NULL CHECK (loai IN ('thuc-hien', 'chi-dinh', 'gioi-thieu', 'gui-mau')),
  line_key      VARCHAR(80) NOT NULL,
  nguoi         TEXT NOT NULL,
  encounter_ref VARCHAR(80),
  patient       TEXT,
  ngay          DATE,
  ma_dv         VARCHAR(60),
  ten_dv        TEXT,
  thanh_tien    NUMERIC(14, 2) NOT NULL DEFAULT 0,
  pct           NUMERIC(6, 2) NOT NULL CHECK (pct >= 0 AND pct <= 100),
  tien_ck       NUMERIC(14, 2) NOT NULL CHECK (tien_ck >= 0),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    TEXT,
  UNIQUE (cskcb_code, loai, line_key)
);
CREATE INDEX IF NOT EXISTS ck_xac_nhan_ngay ON ck_xac_nhan (cskcb_code, loai, ngay);

CREATE TABLE IF NOT EXISTS ck_xac_nhan_huy (
  id          BIGSERIAL PRIMARY KEY,
  cskcb_code  VARCHAR(16) NOT NULL,
  loai        VARCHAR(12) NOT NULL,
  line_key    VARCHAR(80) NOT NULL,
  data        JSONB NOT NULL,
  ly_do       TEXT NOT NULL,
  huy_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  huy_by      TEXT
);

ALTER TABLE cash_ledger ADD COLUMN IF NOT EXISTS promotion_code VARCHAR(40);
ALTER TABLE cash_ledger ADD COLUMN IF NOT EXISTS promotion_name TEXT;
