-- Đợt 9k — giấy chuyển cơ sở KCB (frmHis_ChuyenVien, frmKB_InGiayChuyenTuyen) và giấy chứng nhận nghỉ việc hưởng BHXH
-- (frm_KB_InGiayNghiHuongBHXH, _ChiTiet, frmKB_ToaGhiThongTinNghiBHXH): số / serial theo cơ sở, lần in, hủy có lý do.
-- Chỉ ghi CSDL core HIS mới; gửi cổng BHXH / giám định vẫn chạy thử trừ khi bật BHXH_CONG_ENABLED.

CREATE TABLE IF NOT EXISTS giay_cn (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cskcb_code    VARCHAR(16) NOT NULL REFERENCES site (cskcb_code),
  loai          VARCHAR(16) NOT NULL CHECK (loai IN ('chuyen-tuyen', 'nghi-bhxh')),
  so            TEXT NOT NULL,
  encounter_ref TEXT NOT NULL,
  patient_ref   TEXT,
  ho_ten        TEXT NOT NULL,
  ngay          DATE NOT NULL,
  tu_ngay       DATE,
  den_ngay      DATE,
  so_ngay       INT,
  data          JSONB NOT NULL DEFAULT '{}',
  status        VARCHAR(8) NOT NULL DEFAULT 'hieu-luc' CHECK (status IN ('hieu-luc', 'huy')),
  ly_do_huy     TEXT,
  lan_in        INT NOT NULL DEFAULT 0,
  in_luc        TIMESTAMPTZ,
  in_boi        TEXT,
  gui_cong      TEXT,
  created_by    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by    TEXT,
  updated_at    TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS giay_cn_so ON giay_cn (cskcb_code, loai, so);
CREATE UNIQUE INDEX IF NOT EXISTS giay_cn_enc ON giay_cn (cskcb_code, loai, encounter_ref) WHERE status = 'hieu-luc';
CREATE INDEX IF NOT EXISTS giay_cn_ngay ON giay_cn (cskcb_code, loai, ngay);
