-- Đợt 9g: lịch làm việc bác sĩ / điều dưỡng / KTV theo ngày × ca (frmHis_SchedulesForDoctor), dùng cho hẹn khám / app.
CREATE TABLE IF NOT EXISTS llv_lich (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ngay          DATE NOT NULL,
  ca            VARCHAR(8) NOT NULL CHECK (ca IN ('sang', 'chieu', 'toi', 'ca-ngay')),
  nhan_vien_ref TEXT NOT NULL,
  ten           TEXT NOT NULL,
  vai_tro       TEXT,
  phong         TEXT,
  gio_bd        VARCHAR(5),
  gio_kt        VARCHAR(5),
  ghi_chu       TEXT,
  updated_by    TEXT,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (cskcb_code, ngay, ca, nhan_vien_ref)
);
CREATE INDEX IF NOT EXISTS llv_lich_ngay_idx ON llv_lich (cskcb_code, ngay);
