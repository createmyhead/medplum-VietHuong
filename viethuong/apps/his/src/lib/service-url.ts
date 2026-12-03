/**
 * Địa chỉ dịch vụ (Medplum, core, gateway) cấu hình dạng http://localhost:PORT chỉ đúng khi mở HIS trên chính máy chủ.
 * Mở từ máy trạm khác (http://192.168.x.x:3010, IP Tailscale…) → thay "localhost" bằng đúng máy chủ đang phục vụ trang.
 */
export function serviceUrl(configured: string): string {
  if (typeof window === 'undefined') return configured;
  try {
    const u = new URL(configured);
    const page = window.location.hostname;
    const local = (h: string): boolean => h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]';
    if (local(u.hostname) && page && !local(page)) {
      u.hostname = page;
      return u.toString().replace(/\/$/, configured.endsWith('/') ? '/' : '');
    }
  } catch {
    /* giữ nguyên */
  }
  return configured;
}
