/**
 * Địa chỉ dịch vụ (Medplum, core, gateway) cấu hình dạng http://localhost:PORT chỉ đúng khi mở HIS trên chính máy chủ.
 * Mở từ máy trạm khác (http://192.168.x.x:3010, IP Tailscale…) → gọi qua đường dẫn cùng cổng web do nginx chuyển tiếp
 * (/api-medplum/, /api-legacy/, /api-core/) — máy trạm chỉ cần truy cập cổng web, không gọi chéo cổng.
 */
const PROXY_BY_PORT: Record<string, string> = { '8103': '/api-medplum', '4110': '/api-legacy', '4100': '/api-core' };
const isLocal = (h: string): boolean => h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]';

export function serviceUrl(configured: string): string {
  if (typeof window === 'undefined') return configured;
  try {
    const u = new URL(configured);
    const page = window.location.hostname;
    if (!isLocal(u.hostname) || !page || isLocal(page)) return configured;
    const prefix = PROXY_BY_PORT[u.port];
    if (prefix) return `${window.location.origin}${prefix}${configured.endsWith('/') ? '/' : ''}`;
    u.hostname = page;
    return u.toString().replace(/\/$/, configured.endsWith('/') ? '/' : '');
  } catch {
    return configured;
  }
}
