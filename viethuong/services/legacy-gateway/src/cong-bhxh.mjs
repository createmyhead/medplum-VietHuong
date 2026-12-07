/**
 * Ký số + gửi cổng tiếp nhận dữ liệu giám định BHYT (egw.baohiemxahoi.gov.vn) — QĐ 130/4750/3176.
 *
 * API theo hướng dẫn liên thông QĐ 3176 (BHXH, 01/2026), POST application/x-www-form-urlencoded:
 *   1. /api/token/take                 username, password (MD5 IN HOA) → APIKey { access_token, id_token }
 *   2. /api/qd130/checkInKcbQd3176     header accessToken, tokenId, passwordHash · body username, loaiHoSo=0,
 *                                      maTinh, maCSKCB, fileHSBase64 (XML check-in đã ký)
 *   3. /api/qd130/guiHoSoXmlQD3176     như (2), loaiHoSo=130, fileHSBase64 = gói GIAMDINHHS đã ký
 *
 * AN TOÀN (máy dev / chưa quyết định gửi thật):
 *   - Mặc định KHÔNG gọi mạng: trả bản xem trước (dry-run) gồm URL, tên tham số, kích thước file.
 *   - Chỉ gọi cổng khi BHXH_CONG_ENABLED=1 (biến môi trường của gateway) VÀ người dùng xác nhận (confirm=true).
 *
 * Cấu hình mỗi cơ sở (services/legacy-gateway/.env, KHÔNG commit):
 *   LEGACY_<mã>_BHXH_USER / LEGACY_<mã>_BHXH_PASS / LEGACY_<mã>_BHXH_MATINH (mặc định 2 số đầu mã CSKCB)
 *   LEGACY_<mã>_SIGN_KEY  (đường dẫn khóa riêng PEM trong container, vd /secrets/ky-so/75298-key.pem)
 *   LEGACY_<mã>_SIGN_CERT (chứng thư PEM đã đăng ký trên Cổng) · LEGACY_<mã>_SIGN_KEY_PASS (nếu khóa có mật khẩu)
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import { certInfo, signBhytXml, verifyBhytXml } from './xml-sign.mjs';

export const CONG_BASE = (process.env.BHXH_CONG_BASE_URL || 'https://egw.baohiemxahoi.gov.vn').replace(/\/$/, '');
export const congEnabled = () => process.env.BHXH_CONG_ENABLED === '1';

function siteEnv(code, key) {
  const prefixes = code === '75298' ? ['LEGACY_75298_', 'LEGACY_DQ_'] : [`LEGACY_${code}_`];
  for (const p of prefixes) {
    const v = process.env[`${p}${key}`];
    if (v != null && v !== '') return v;
  }
  return undefined;
}

/** Khóa + chứng thư ký số của cơ sở (đọc file mỗi lần — đổi chứng thư không cần khởi động lại). */
export function signerForSite(code) {
  const keyPath = siteEnv(code, 'SIGN_KEY');
  const certPath = siteEnv(code, 'SIGN_CERT');
  if (!keyPath || !certPath) {
    return { error: `Chưa cấu hình chứng thư số cho cơ sở ${code} (LEGACY_${code}_SIGN_KEY / _SIGN_CERT trong services/legacy-gateway/.env)` };
  }
  try {
    const keyPem = fs.readFileSync(keyPath, 'utf8');
    const certPem = fs.readFileSync(certPath, 'utf8');
    return { keyPem, certPem, passphrase: siteEnv(code, 'SIGN_KEY_PASS'), info: certInfo(certPem) };
  } catch (err) {
    return { error: `Không đọc được khóa / chứng thư số: ${err.message}` };
  }
}

export function signerStatus(code) {
  const s = signerForSite(code);
  const account = siteEnv(code, 'BHXH_USER');
  return {
    signer: s.error ? { configured: false, error: s.error } : { configured: true, ...s.info },
    cong: { enabled: congEnabled(), account: account ? account.replace(/.(?=.{3})/g, '*') : null, base: CONG_BASE },
  };
}

export function signForSite(code, xml) {
  const s = signerForSite(code);
  if (s.error) return { error: s.error };
  if (s.info.expired) return { error: `Chứng thư số đã hết hạn (${s.info.validTo})` };
  const signed = signBhytXml(xml, s);
  const v = verifyBhytXml(signed);
  if (!v.ok) return { error: `Tự kiểm tra chữ ký lỗi: ${v.error}` };
  return { xml: signed, cert: s.info };
}

const md5Upper = (s) => crypto.createHash('md5').update(String(s), 'utf8').digest('hex').toUpperCase();

function credentials(code) {
  const username = siteEnv(code, 'BHXH_USER');
  const password = siteEnv(code, 'BHXH_PASS');
  if (!username || !password) return { error: `Chưa cấu hình tài khoản cổng giám định cho cơ sở ${code} (LEGACY_${code}_BHXH_USER / _BHXH_PASS)` };
  return { username, passwordHash: md5Upper(password), maTinh: siteEnv(code, 'BHXH_MATINH') || code.slice(0, 2) };
}

async function postForm(path, fields, headers = {}) {
  const res = await fetch(`${CONG_BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(fields).toString(),
    signal: AbortSignal.timeout(60000),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 500) };
  }
  if (!res.ok) throw new Error(`Cổng BHXH HTTP ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
  return json;
}

async function takeToken(cred) {
  const r = await postForm('/api/token/take', { username: cred.username, password: cred.passwordHash });
  const key = r.APIKey || r.apiKey;
  if (!key?.access_token) throw new Error(`Đăng nhập cổng thất bại: ${r.thongDiep || r.maKetQua || JSON.stringify(r).slice(0, 200)}`);
  return key;
}

const OPS = {
  'gui-ho-so': { path: '/api/qd130/guiHoSoXmlQD3176', loaiHoSo: '130', label: 'Gửi hồ sơ XML (GIAMDINHHS)' },
  'check-in': { path: '/api/qd130/checkInKcbQd3176', loaiHoSo: '0', label: 'Check-in trạng thái KCB' },
};

/** Đường dẫn API tra cứu thông tuyến (lịch sử KCB) — đổi bằng BHXH_TRA_CUU_PATH nếu BHXH đổi phiên bản. */
export const TRA_CUU_PATH = process.env.BHXH_TRA_CUU_PATH || '/api/egw/KQNhanLichSuKCB2024';

/** Mã kết quả tra cứu thẻ (theo tài liệu cổng BHXH) → diễn giải. */
export const MA_KET_QUA_THE = {
  '000': 'Thông tin thẻ chính xác',
  '001': 'Thẻ do BHXH Bộ Quốc phòng quản lý — kiểm tra thẻ và CCCD',
  '002': 'Thẻ do BHXH Bộ Công an quản lý — kiểm tra thẻ và CCCD',
  '003': 'Thẻ cũ hết giá trị sử dụng, đã được cấp thẻ mới',
  '004': 'Thẻ cũ còn giá trị sử dụng, đã được cấp thẻ mới',
  '010': 'Thẻ hết giá trị sử dụng',
  '050': 'Không thấy thông tin thẻ BHYT',
  '051': 'Mã thẻ không đúng',
  '052': 'Mã tỉnh cấp thẻ không đúng',
  '053': 'Mã quyền lợi thẻ không đúng',
  '060': 'Thẻ sai họ tên',
  '061': 'Thẻ sai họ tên (đúng ký tự đầu)',
  '070': 'Thẻ sai ngày sinh',
  '100': 'Lỗi khi lấy dữ liệu sổ thẻ',
  '101': 'Lỗi máy chủ cổng BHXH',
  '110': 'Thẻ đã thu hồi',
  '120': 'Thẻ đã báo giảm',
  '130': 'Trẻ em không xuất trình thẻ',
  '205': 'Sai định dạng tham số',
  '401': 'Lỗi xác thực tài khoản',
};

/**
 * Tra cứu thông tuyến thẻ BHYT (frmHis_KiemTraThongTuyenBHYT). body: { maThe, hoTen, ngaySinh (dd/MM/yyyy hoặc yyyy),
 * hoTenCb, cccdCb (cán bộ tra cứu), confirm }. Mặc định chỉ xem trước (không gọi mạng) như gửi hồ sơ.
 */
async function traCuuThe(code, cred, body) {
  const maThe = String(body.maThe || '').trim().toUpperCase();
  const hoTen = String(body.hoTen || '').trim();
  const ngaySinh = String(body.ngaySinh || '').trim();
  if (!/^[A-Z]{2}\d{13}$|^\d{10}$/.test(maThe)) return { error: 'Mã thẻ BHYT phải 15 ký tự hoặc mã BHXH 10 số' };
  if (!hoTen) return { error: 'Nhập họ tên theo thẻ' };
  if (!/^\d{2}\/\d{2}\/\d{4}$|^\d{4}$/.test(ngaySinh)) return { error: 'Ngày sinh dạng dd/MM/yyyy hoặc năm sinh yyyy' };
  const hoTenCb = String(body.hoTenCb || '').trim();
  const cccdCb = String(body.cccdCb || '').trim();
  if (!hoTenCb || !/^\d{12}$/.test(cccdCb)) return { error: 'Cần họ tên và CCCD (12 số) của cán bộ tra cứu' };
  const payload = { maThe, hoTen, ngaySinh, hoTenCb, cccdCb };
  const preview = { url: `${CONG_BASE}${TRA_CUU_PATH}`, query: ['token', 'id_token', 'username', 'password(MD5)'], body: payload };
  if (!congEnabled() || body.confirm !== true || cred.error) {
    return {
      dryRun: true,
      label: 'Tra cứu thông tuyến',
      message: !congEnabled() ? 'Chế độ thử: chưa bật kết nối cổng (BHXH_CONG_ENABLED=1) — KHÔNG gọi mạng' : cred.error || 'Chưa xác nhận tra cứu — KHÔNG gọi mạng',
      request: preview,
    };
  }
  const key = await takeToken(cred);
  const qs = new URLSearchParams({ token: key.access_token, id_token: key.id_token, username: cred.username, password: cred.passwordHash });
  const res = await fetch(`${CONG_BASE}${TRA_CUU_PATH}?${qs}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60000),
  });
  const text = await res.text();
  let r;
  try {
    r = JSON.parse(text);
  } catch {
    throw new Error(`Cổng BHXH trả dữ liệu không đọc được: ${text.slice(0, 200)}`);
  }
  if (!res.ok) throw new Error(`Cổng BHXH HTTP ${res.status}: ${JSON.stringify(r).slice(0, 300)}`);
  const ma = String(r.maKetQua ?? '');
  return { ok: ma === '000' || ma === '004', label: 'Tra cứu thông tuyến', maKetQua: ma, thongDiep: MA_KET_QUA_THE[ma] || r.ghiChu || r.thongDiep || '', ketQua: r };
}

/**
 * op: 'token' (kiểm tra đăng nhập) | 'gui-ho-so' | 'check-in' | 'tra-cuu-the'.
 * body: { xml (chưa ký hoặc đã ký), confirm } — tra-cuu-the: xem traCuuThe.
 */
export async function congCall(code, op, body = {}) {
  const cred = credentials(code);
  if (op === 'tra-cuu-the') return traCuuThe(code, cred, body);
  if (op === 'token') {
    if (cred.error) return { error: cred.error };
    if (!congEnabled()) return { dryRun: true, message: 'Chưa bật kết nối cổng (BHXH_CONG_ENABLED=1) — không gọi mạng', request: { url: `${CONG_BASE}/api/token/take`, fields: ['username', 'password(MD5)'] } };
    const key = await takeToken(cred);
    return { ok: true, message: 'Đăng nhập cổng thành công', expiresIn: key.expires_in };
  }
  const def = OPS[op];
  if (!def) return { error: `Thao tác không hỗ trợ: ${op}` };
  const xml = String(body.xml || '');
  if (!xml.trim()) return { error: 'Thiếu nội dung XML' };
  // Luôn ký (hoặc kiểm tra chữ ký có sẵn) trước khi gửi
  let signedXml = xml;
  let cert;
  if (/<Signature[\s>]/.test(xml)) {
    const v = verifyBhytXml(xml);
    if (!v.ok) return { error: `File đã ký nhưng chữ ký không hợp lệ: ${v.error}` };
  } else {
    const s = signForSite(code, xml);
    if (s.error) return { error: s.error };
    signedXml = s.xml;
    cert = s.cert;
  }
  const fileHSBase64 = Buffer.from(signedXml, 'utf8').toString('base64');
  const preview = {
    url: `${CONG_BASE}${def.path}`,
    headers: ['accessToken', 'tokenId', 'passwordHash'],
    fields: { username: cred.username || '(chưa cấu hình)', loaiHoSo: def.loaiHoSo, maTinh: cred.maTinh, maCSKCB: code, fileHSBase64: `${fileHSBase64.length.toLocaleString('vi-VN')} ký tự base64` },
  };
  if (!congEnabled() || body.confirm !== true || cred.error) {
    return {
      dryRun: true,
      label: def.label,
      message: !congEnabled()
        ? 'Chế độ thử: chưa bật gửi cổng (BHXH_CONG_ENABLED=1) — đã ký số, KHÔNG gửi'
        : cred.error || 'Chưa xác nhận gửi — đã ký số, KHÔNG gửi',
      request: preview,
      cert,
      signedXml,
    };
  }
  const key = await takeToken(cred);
  const r = await postForm(
    def.path,
    { username: cred.username, loaiHoSo: def.loaiHoSo, maTinh: cred.maTinh, maCSKCB: code, fileHSBase64 },
    { accessToken: key.access_token, tokenId: key.id_token, passwordHash: cred.passwordHash }
  );
  const ok = String(r.maKetQua ?? '') === '200' || String(r.maKetQua ?? '') === '0';
  return {
    ok,
    label: def.label,
    maKetQua: r.maKetQua,
    maGiaoDich: r.maGiaoDich,
    thoiGianTiepNhan: r.thoiGianTiepNhan,
    thongDiep: r.thongDiep,
    signedXml,
  };
}
