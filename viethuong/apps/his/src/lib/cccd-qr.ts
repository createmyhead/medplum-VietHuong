/**
 * His_KiemTra_QRCCCD / His_QuetBHYT_CCCD — parse chuỗi QR đầu đọc HID.
 * CCCD gắn chip (VN): các trường cách nhau bởi `|`.
 */

export type ParsedCccdQr = {
  cccd: string;
  cmndCu?: string;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  gender: 'male' | 'female' | 'other' | 'unknown';
  address?: string;
  issueDate?: string;
};

export type ParsedBhytQr = {
  maThe: string;
  fullName?: string;
  birthDate?: string;
  gender?: 'male' | 'female' | 'other' | 'unknown';
  maDkbd?: string;
  validFrom?: string;
  validTo?: string;
  raw?: string;
};

function ddmmyyyyToIso(s: string): string {
  const t = s.replace(/\D/g, '');
  if (t.length === 8) {
    return `${t.slice(4, 8)}-${t.slice(2, 4)}-${t.slice(0, 2)}`;
  }
  if (t.length === 6) {
    // DDMMYY
    const yy = Number(t.slice(4, 6));
    const century = yy > 50 ? 1900 : 2000;
    return `${century + yy}-${t.slice(2, 4)}-${t.slice(0, 2)}`;
  }
  return '';
}

function mapGender(g: string): 'male' | 'female' | 'other' | 'unknown' {
  const x = g.trim().toLowerCase();
  if (x === 'nam' || x === 'male' || x === '1') return 'male';
  if (x === 'nữ' || x === 'nu' || x === 'female' || x === '2') return 'female';
  return 'unknown';
}

/** Parse QR CCCD (pipe). Trả null nếu không khớp. */
export function parseCccdQr(raw: string): ParsedCccdQr | null {
  const s = raw.trim();
  if (!s.includes('|')) return null;
  const parts = s.split('|').map((p) => p.trim());
  // Format phổ biến: CCCD|CMND|Họ tên|Ngày sinh|Giới|Địa chỉ|Ngày cấp
  if (parts.length < 4) return null;
  const cccd = parts[0].replace(/\D/g, '');
  if (cccd.length < 9 || cccd.length > 12) return null;
  const birthDate = ddmmyyyyToIso(parts[3] || '') || '';
  return {
    cccd,
    cmndCu: parts[1] || undefined,
    fullName: parts[2] || '',
    birthDate,
    gender: mapGender(parts[4] || ''),
    address: parts[5] || undefined,
    issueDate: parts[6] ? ddmmyyyyToIso(parts[6]) : undefined,
  };
}

/**
 * Thẻ BHYT QR — nhiều phiên bản; nhận diện mã thẻ 15 ký tự alphanumeric.
 * Nếu chuỗi có `|` và phần đầu giống CCCD thì không dùng hàm này.
 */
export function parseBhytQr(raw: string): ParsedBhytQr | null {
  const s = raw.trim();
  if (!s) return null;

  // Một số máy: MA_THE|HO_TEN|NGAY_SINH|GIOI|MA_DKBD|TU|DEN
  if (s.includes('|')) {
    const parts = s.split('|').map((p) => p.trim());
    const maThe = parts[0];
    if (/^[A-Z0-9]{10,15}$/i.test(maThe) && !/^\d{9,12}$/.test(maThe)) {
      return {
        maThe: maThe.toUpperCase(),
        fullName: parts[1] || undefined,
        birthDate: parts[2] ? ddmmyyyyToIso(parts[2]) : undefined,
        gender: parts[3] ? mapGender(parts[3]) : undefined,
        maDkbd: parts[4] || undefined,
        validFrom: parts[5] ? ddmmyyyyToIso(parts[5]) : undefined,
        validTo: parts[6] ? ddmmyyyyToIso(parts[6]) : undefined,
        raw: s,
      };
    }
  }

  // Chỉ mã thẻ
  if (/^[A-Z0-9]{10,15}$/i.test(s) && !/^\d{9,12}$/.test(s)) {
    return { maThe: s.toUpperCase(), raw: s };
  }
  return null;
}

/** Ưu tiên tiếp đón — His_DSUuTien */
export const UU_TIEN_OPTIONS = [
  { value: '0', label: 'Thường' },
  { value: '1', label: 'Ưu tiên (trẻ em / người cao tuổi)' },
  { value: '2', label: 'Cấp cứu' },
  { value: '3', label: 'Người khuyết tật / thương binh' },
] as const;

/** Lý do vào viện — His_DSLyDoVaoVien (mã rút gọn) */
export const LY_DO_VAO_VIEN = [
  { value: 'kham', label: 'Khám bệnh' },
  { value: 'tai-kham', label: 'Tái khám' },
  { value: 'cap-cuu', label: 'Cấp cứu' },
  { value: 'chuyen-tuyen', label: 'Chuyển tuyến đến' },
  { value: 'khac', label: 'Khác' },
] as const;
