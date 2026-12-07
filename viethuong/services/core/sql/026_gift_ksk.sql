-- Đợt 9j — Ưu đãi: danh sách khách hàng nhận GiftCode (Card) (frmHis_DSUuDai_NhanGiftCode) và xác nhận cấp phát
-- (frmHis_ViewXacNhan_NhanGiftCode). Chỉ ghi CSDL core HIS mới.

CREATE TABLE IF NOT EXISTS uu_dai_gift (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  dot         TEXT NOT NULL DEFAULT '',
  ma_bn       TEXT,
  patient_ref TEXT,
  ho_ten      TEXT NOT NULL,
  ngay_sinh   DATE,
  cmnd        TEXT,
  the_bhyt    TEXT,
  dia_chi     TEXT,
  sdt         TEXT,
  so_luong    INT NOT NULL DEFAULT 1 CHECK (so_luong BETWEEN 1 AND 100),
  da_phat     BOOLEAN NOT NULL DEFAULT FALSE,
  ngay_phat   TIMESTAMPTZ,
  user_phat   TEXT,
  ma_code     TEXT,
  ghi_chu     TEXT,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS uu_dai_gift_site ON uu_dai_gift (cskcb_code, dot);
CREATE UNIQUE INDEX IF NOT EXISTS uu_dai_gift_bn ON uu_dai_gift (cskcb_code, dot, ma_bn) WHERE ma_bn IS NOT NULL AND ma_bn <> '';
CREATE UNIQUE INDEX IF NOT EXISTS uu_dai_gift_cmnd ON uu_dai_gift (cskcb_code, dot, cmnd) WHERE cmnd IS NOT NULL AND cmnd <> '';
