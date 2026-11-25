import { SITES } from '../sites';

export const LOGIN_CSKCB_KEY = 'viethuong.loginCskcbCode';

/** Đọc cơ sở đã chọn lần đăng nhập trước (localStorage). */
export function readLoginCskcb(): string {
  try {
    const code = localStorage.getItem(LOGIN_CSKCB_KEY) || '';
    if (SITES.some((s) => s.code === code)) return code;
  } catch {
    /* ignore */
  }
  return SITES[0]?.code || '75440';
}

export function storeLoginCskcb(cskcbCode: string): void {
  try {
    localStorage.setItem(LOGIN_CSKCB_KEY, cskcbCode);
  } catch {
    /* ignore */
  }
}

/**
 * WinSoft dùng tên đăng nhập theo cơ sở; Medplum cần email.
 * - Có `@` → dùng nguyên.
 * - Không → `{ten}@viethuong.local` (seed demo / QT tạo user theo quy ước này).
 */
export function resolveStaffLoginEmail(account: string): string {
  const a = account.trim();
  if (!a) return '';
  if (a.includes('@')) return a;
  return `${a.toLowerCase()}@viethuong.local`;
}

/** Medplum `MIN_PASSWORD_LENGTH` — WinSoft hay dùng MK ngắn (vd `1111`). */
export const MEDPLUM_MIN_PASSWORD_LENGTH = 8;

/** Đổi lỗi API Medplum → tiếng Việt (gần WinSoft). */
export function localizeLoginError(raw: string): string {
  const s = raw || '';
  if (/Password must be at least \d+ characters/i.test(s)) {
    return (
      `Mật khẩu HIS tối thiểu ${MEDPLUM_MIN_PASSWORD_LENGTH} ký tự ` +
      `(Medplum). WinSoft thường dùng MK ngắn như 1111 — không dùng trực tiếp được. ` +
      `Thử demo: VietHuong123!`
    );
  }
  if (/Invalid email or password|Email or password is invalid|Incorrect/i.test(s)) {
    return 'Sai tài khoản hoặc mật khẩu. Kiểm tra cơ sở đã chọn và dùng MK ≥ 8 ký tự (demo: VietHuong123!).';
  }
  if (/User not found|not found/i.test(s)) {
    return 'Chưa có tài khoản trên HIS. Chạy npm run seed:users hoặc dùng quantri.hethong@viethuong.local';
  }
  return s;
}
