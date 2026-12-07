-- Đợt 5 — Danh mục / khai báo dùng chung của HIS mới theo các form khai báo WinSoft
-- (VP_DMLoai, VP_DMNhom, His_DSUuTien, His_DoiTuong, His_NguoiGioiThieu, Pacs_DanhMucMay, Lab_MauKQXN, YHCT huyệt,
--  VLTL vùng điều trị, PTTT ekip / mẫu tường trình, ưu đãi, map DVKT…). Cấu trúc từng loại khai báo trong
-- services/core/src/dm-chung-registry.mjs; mỗi cơ sở một bộ. Chỉ ghi CSDL core — WinSoft chỉ đọc để nhập.

CREATE TABLE IF NOT EXISTS dm_chung (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  loai        VARCHAR(48) NOT NULL,
  ma          TEXT NOT NULL,
  ten         TEXT NOT NULL DEFAULT '',
  data        JSONB NOT NULL DEFAULT '{}',
  stt         INT NOT NULL DEFAULT 0,
  an          BOOLEAN NOT NULL DEFAULT false,
  nguon       VARCHAR(12) NOT NULL DEFAULT 'his' CHECK (nguon IN ('his', 'winsoft')),
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by  TEXT,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, loai, ma)
);
CREATE INDEX IF NOT EXISTS dm_chung_loai ON dm_chung (cskcb_code, loai, stt, ma);

CREATE TABLE IF NOT EXISTS dm_chung_log (
  id          BIGSERIAL PRIMARY KEY,
  cskcb_code  VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  loai        VARCHAR(48) NOT NULL,
  ma          TEXT NOT NULL,
  action      VARCHAR(12) NOT NULL CHECK (action IN ('them', 'sua', 'xoa', 'an', 'hien', 'nhap')),
  before      JSONB,
  after       JSONB,
  created_by  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dm_chung_log_ma ON dm_chung_log (cskcb_code, loai, ma, created_at DESC);
