-- Đợt 8f: khai báo gói dịch vụ viện phí (frmVP_DMGoi — ServicePackage / ServicePackageDetail).
-- Mỗi cơ sở một bộ gói; chi tiết = danh sách DVKT (mã theo danh mục giá của cơ sở) và đơn giá trong gói.
-- gia_goi NULL → giá gói = tổng chi tiết; có giá → khi chỉ định, giá gói phân bổ theo tỷ lệ cho từng dịch vụ.
CREATE TABLE IF NOT EXISTS vp_goi (
  id          BIGSERIAL PRIMARY KEY,
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ma          VARCHAR(40) NOT NULL,
  ten         TEXT NOT NULL,
  gia_goi     NUMERIC(14, 2) CHECK (gia_goi IS NULL OR gia_goi >= 0),
  la_ksk      BOOLEAN NOT NULL DEFAULT false,
  an          BOOLEAN NOT NULL DEFAULT false,
  ghi_chu     TEXT,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT,
  UNIQUE (cskcb_code, ma)
);

CREATE TABLE IF NOT EXISTS vp_goi_ct (
  goi_id    BIGINT NOT NULL REFERENCES vp_goi (id) ON DELETE CASCADE,
  stt       INT NOT NULL,
  ma_dv     VARCHAR(60) NOT NULL,
  ten_dv    TEXT NOT NULL,
  nhom      VARCHAR(12) NOT NULL DEFAULT 'khac' CHECK (nhom IN ('kham', 'xn', 'cdha', 'thu-thuat', 'khac')),
  so_luong  NUMERIC(10, 2) NOT NULL DEFAULT 1 CHECK (so_luong > 0),
  don_gia   NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (don_gia >= 0),
  PRIMARY KEY (goi_id, ma_dv)
);

-- Lượt áp dụng gói cho lượt khám (thống kê doanh thu gói, chặn xóa gói đã dùng)
CREATE TABLE IF NOT EXISTS vp_goi_ap_dung (
  id            BIGSERIAL PRIMARY KEY,
  goi_id        BIGINT NOT NULL REFERENCES vp_goi (id),
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  encounter_ref TEXT NOT NULL CHECK (encounter_ref ~ '^Encounter/[A-Za-z0-9.-]{1,64}$'),
  so_dv         INT NOT NULL,
  tong          NUMERIC(14, 2) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by    TEXT
);
CREATE INDEX IF NOT EXISTS vp_goi_ap_dung_site ON vp_goi_ap_dung (cskcb_code, created_at);
