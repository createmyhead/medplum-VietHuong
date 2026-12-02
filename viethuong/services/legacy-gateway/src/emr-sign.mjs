/**
 * Ký số hồ sơ bệnh án điện tử bằng chứng thư CÁ NHÂN của người hành nghề (TT 13/2025/TT-BYT).
 *
 * Người ký = tài khoản đang đăng nhập (email lấy từ phiên Medplum, không do trình duyệt khai). Khóa + chứng thư PEM
 * đặt trong thư mục bí mật (KHÔNG commit), mỗi người một cặp:
 *   /secrets/ky-so/nguoi-ky/<email>.key.pem   (khóa riêng; nếu có mật khẩu: <email>.pass chứa mật khẩu)
 *   /secrets/ky-so/nguoi-ky/<email>.cert.pem  (chứng thư X.509 do tổ chức CA cấp)
 * (Ký bằng USB token / ký số từ xa SmartCA, MySign…: thay hàm signWithUser — định dạng chữ ký giữ nguyên.)
 *
 * Định dạng chữ ký: JWS compact (RS256), header có x5c = chứng thư người ký; payload = {sha256 tài liệu,
 * hồ sơ (lượt khám), tiêu đề, thời điểm ký}. Tài liệu (HTML bệnh án) lưu nguyên bản trong DocumentReference;
 * kiểm tra = tính lại sha256 của tài liệu + xác minh JWS bằng chứng thư kèm theo.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const SIGN_DIR = process.env.EMR_SIGN_DIR || '/secrets/ky-so/nguoi-ky';
const safe = (email) => String(email || '').toLowerCase().trim().replace(/[^a-z0-9@._-]/g, '_');
const b64u = (buf) => Buffer.from(buf).toString('base64url');
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : undefined);

function certInfo(cert) {
  return {
    subject: cert.subject,
    issuer: cert.issuer,
    serial: cert.serialNumber,
    validFrom: cert.validFrom,
    validTo: cert.validTo,
    expired: Date.parse(cert.validTo) < Date.now(),
  };
}

/** Chứng thư cá nhân của người dùng (không trả khóa). */
export function userSignerStatus(email) {
  const base = path.join(SIGN_DIR, safe(email));
  const certPem = read(`${base}.cert.pem`);
  if (!email) return { configured: false, error: 'Không xác định được người ký' };
  if (!certPem || !fs.existsSync(`${base}.key.pem`)) {
    return { configured: false, error: `Chưa có chứng thư số cá nhân cho ${email} (đặt ${safe(email)}.key.pem / .cert.pem vào .secrets/ky-so/nguoi-ky)` };
  }
  try {
    return { configured: true, ...certInfo(new crypto.X509Certificate(certPem)) };
  } catch (err) {
    return { configured: false, error: `Chứng thư không đọc được: ${err.message}` };
  }
}

/** Ký tài liệu (đã băm sha256 phía trình duyệt — gateway không cần nhận cả tài liệu). */
export function signWithUser(email, { docSha256, target, title }) {
  if (!/^[0-9a-f]{64}$/.test(String(docSha256 || ''))) return { error: 'Thiếu / sai mã băm tài liệu' };
  const base = path.join(SIGN_DIR, safe(email));
  const st = userSignerStatus(email);
  if (!st.configured) return { error: st.error };
  if (st.expired) return { error: `Chứng thư số đã hết hạn (${st.validTo})` };
  const certPem = read(`${base}.cert.pem`);
  const cert = new crypto.X509Certificate(certPem);
  const key = crypto.createPrivateKey({ key: read(`${base}.key.pem`), passphrase: read(`${base}.pass`)?.trim() || undefined });
  if (!cert.checkPrivateKey(key)) return { error: 'Khóa riêng không khớp chứng thư' };
  const signedAt = new Date().toISOString();
  const header = { alg: 'RS256', typ: 'JOSE', x5c: [cert.raw.toString('base64')] };
  const payload = { sha256: docSha256, target: String(target || ''), title: String(title || ''), signer: email, signedAt };
  const input = `${b64u(JSON.stringify(header))}.${b64u(JSON.stringify(payload))}`;
  const sig = crypto.sign('sha256', Buffer.from(input), key);
  return { jws: `${input}.${b64u(sig)}`, signedAt, cert: certInfo(cert) };
}

/** Kiểm tra chữ ký: JWS hợp lệ với chứng thư kèm theo + mã băm khớp tài liệu hiện có. */
export function verifySignature({ jws, docSha256 }) {
  try {
    const [h, p, sig] = String(jws || '').split('.');
    if (!h || !p || !sig) return { ok: false, error: 'Chữ ký không đúng định dạng' };
    const header = JSON.parse(Buffer.from(h, 'base64url').toString());
    const payload = JSON.parse(Buffer.from(p, 'base64url').toString());
    const cert = new crypto.X509Certificate(Buffer.from(header.x5c?.[0] || '', 'base64'));
    const valid = crypto.verify('sha256', Buffer.from(`${h}.${p}`), cert.publicKey, Buffer.from(sig, 'base64url'));
    if (!valid) return { ok: false, error: 'Chữ ký không khớp chứng thư', payload };
    if (docSha256 && payload.sha256 !== docSha256) return { ok: false, error: 'Nội dung bệnh án đã bị thay đổi sau khi ký', payload };
    const signedAt = Date.parse(payload.signedAt);
    const inValidity = signedAt >= Date.parse(cert.validFrom) && signedAt <= Date.parse(cert.validTo);
    return { ok: true, payload, cert: certInfo(cert), certValidAtSigning: inValidity };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
