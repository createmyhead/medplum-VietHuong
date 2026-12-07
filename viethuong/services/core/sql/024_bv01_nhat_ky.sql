-- Đợt 9h: nhật ký chỉnh sửa hồ sơ BHYT trên màn kiểm duyệt BV01 (frmGDBH_DSChinhSuaHSBADaGuiBV01, frmBC_BHYT_BangKeDVThem_BV01,
-- frmGDBH_DanhSachBenhNhanTachToaThuoc, frmConfirmReportBV01_CapNhat_NgayVaoRa, frmGDBH_CapNhat_ThuocDuyetBv01).
-- Ghi khi người duyệt sửa chi phí / thêm DVKT / tách thuốc khỏi BHYT / đổi ngày vào-ra / chốt thuốc duyệt; trang_thai_hs = trạng thái BV01 lúc sửa.
CREATE TABLE IF NOT EXISTS bv01_nhat_ky (
  id             BIGSERIAL PRIMARY KEY,
  cskcb_code     VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  ma_lk          TEXT NOT NULL,
  encounter_ref  TEXT NOT NULL,
  patient        TEXT,
  loai           VARCHAR(16) NOT NULL CHECK (loai IN ('sua-cp', 'them-dv', 'tach-toa', 'ngay-vao-ra', 'thuoc-duyet')),
  trang_thai_hs  VARCHAR(20),
  doi_tuong      TEXT,
  noi_dung       TEXT NOT NULL,
  truoc          JSONB,
  sau            JSONB,
  ly_do          TEXT,
  created_by     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bv01_nhat_ky_ngay_idx ON bv01_nhat_ky (cskcb_code, created_at);
CREATE INDEX IF NOT EXISTS bv01_nhat_ky_malk_idx ON bv01_nhat_ky (cskcb_code, ma_lk);
