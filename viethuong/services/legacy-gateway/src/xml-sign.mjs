/**
 * Ký số XML gửi cổng giám định BHYT (QĐ 130 / 4750 / 3176): chữ ký đơn vị đặt trong thẻ <CHUKYDONVI>.
 *
 * Theo hướng dẫn liên thông QĐ 3176 (BHXH, 01/2026): <CHUKYDONVI/> nằm trong thẻ gốc (GIAMDINHHS: sau
 * </THONGTINHOSO>; check-in: sau </DSACH_TRANG_THAI_KCB>), giải thuật ký SHA256, chứng thư số phải đăng ký
 * trước trên Cổng (Quản trị hệ thống › Danh mục chứng thư số).
 *
 * Cách ký (chuẩn W3C XML-DSig, như SignedXml của .NET mà các HIS thường dùng):
 *   enveloped signature · Reference URI="" · Canonical XML 1.0 (C14N 2001) · RSA-SHA256 · digest SHA256 ·
 *   KeyInfo/X509Data/X509Certificate.
 * Lưu ý: cấu trúc chi tiết <CHUKYDONVI> có tệp XSD trên Cổng (Trợ giúp › Tài liệu) — cần đối chiếu khi có
 * tài khoản cổng; thuật toán / vị trí ở đây cấu hình được.
 *
 * C14N ở đây dành cho XML do HIS sinh (phần tử, thuộc tính, văn bản; bỏ chú thích; CDATA → văn bản).
 */
import crypto from 'node:crypto';

export const DSIG_NS = 'http://www.w3.org/2000/09/xmldsig#';
const ALG = {
  c14n: 'http://www.w3.org/TR/2001/REC-xml-c14n-20010315',
  enveloped: 'http://www.w3.org/2000/09/xmldsig#enveloped-signature',
  rsaSha256: 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256',
  sha256: 'http://www.w3.org/2001/04/xmlenc#sha256',
};

// ---------------------------------------------------------------- C14N (tập con)

const decodeEntities = (s) =>
  s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, e) => {
    if (e === 'amp') return '&';
    if (e === 'lt') return '<';
    if (e === 'gt') return '>';
    if (e === 'quot') return '"';
    if (e === 'apos') return "'";
    return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  });
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '&#xD;');
const escAttr = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/\t/g, '&#x9;').replace(/\n/g, '&#xA;').replace(/\r/g, '&#xD;');

function parseAttrs(src) {
  const out = [];
  const re = /([^\s=]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(src))) out.push([m[1], decodeEntities(m[3] ?? m[4] ?? '')]);
  return out;
}

/**
 * Canonical XML 1.0 (không chú thích) cho tài liệu / đoạn XML.
 * `inheritNs`: khai báo namespace kế thừa từ tổ tiên (vd ký SignedInfo nằm trong Signature).
 */
export function c14n(xml, inheritNs = {}) {
  const src = String(xml).replace(/\r\n?/g, '\n');
  let out = '';
  let depth = 0;
  // namespace đang có hiệu lực theo từng mức (để không lặp xmlns trùng với tổ tiên đã xuất)
  const nsStack = [{ ...inheritNs, __rendered: {} }];
  let i = 0;
  while (i < src.length) {
    if (src.startsWith('<?', i)) {
      i = src.indexOf('?>', i) + 2; // bỏ khai báo XML / PI (HIS không dùng PI)
      continue;
    }
    if (src.startsWith('<!--', i)) {
      i = src.indexOf('-->', i) + 3;
      continue;
    }
    if (src.startsWith('<![CDATA[', i)) {
      const end = src.indexOf(']]>', i);
      if (depth > 0) out += escText(src.slice(i + 9, end));
      i = end + 3;
      continue;
    }
    if (src.startsWith('<!', i)) {
      i = src.indexOf('>', i) + 1; // DOCTYPE
      continue;
    }
    if (src[i] === '<') {
      const end = src.indexOf('>', i);
      const raw = src.slice(i + 1, end);
      i = end + 1;
      if (raw[0] === '/') {
        out += `</${raw.slice(1).trim()}>`;
        nsStack.pop();
        depth--;
        continue;
      }
      const selfClose = raw.endsWith('/');
      const body = selfClose ? raw.slice(0, -1) : raw;
      const name = body.match(/^[^\s/>]+/)[0];
      const attrs = parseAttrs(body.slice(name.length));
      const parent = nsStack[nsStack.length - 1];
      const scope = { ...parent, __rendered: { ...parent.__rendered } };
      const ns = [];
      const plain = [];
      for (const [k, v] of attrs) {
        if (k === 'xmlns' || k.startsWith('xmlns:')) scope[k] = v;
        else plain.push([k, v]);
      }
      // Xuất xmlns khi khác giá trị đã xuất ở tổ tiên (C14N inclusive)
      for (const k of Object.keys(scope)) {
        if (k === '__rendered') continue;
        if (!(k === 'xmlns' || k.startsWith('xmlns:'))) continue;
        if (scope.__rendered[k] === scope[k]) continue;
        if (k === 'xmlns' && scope[k] === '' && !scope.__rendered[k]) continue;
        ns.push([k, scope[k]]);
        scope.__rendered[k] = scope[k];
      }
      ns.sort((a, b) => (a[0] === 'xmlns' ? -1 : b[0] === 'xmlns' ? 1 : a[0] < b[0] ? -1 : 1));
      plain.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      out += `<${name}${[...ns, ...plain].map(([k, v]) => ` ${k}="${escAttr(v)}"`).join('')}>`;
      if (selfClose) out += `</${name}>`;
      else {
        nsStack.push(scope);
        depth++;
      }
      continue;
    }
    const next = src.indexOf('<', i);
    const text = src.slice(i, next === -1 ? src.length : next);
    i = next === -1 ? src.length : next;
    if (depth > 0) out += escText(decodeEntities(text));
  }
  return out;
}

// ---------------------------------------------------------------- ký / kiểm tra

const b64 = (buf) => Buffer.from(buf).toString('base64');
const certBody = (pem) => String(pem).replace(/-----(BEGIN|END) CERTIFICATE-----/g, '').replace(/\s+/g, '');

function signedInfoXml(digest) {
  // Dạng đã chuẩn hóa (thẻ rỗng viết mở/đóng) — chuỗi ký = chuỗi xuất ra, kèm xmlns kế thừa từ Signature
  return (
    `<SignedInfo><CanonicalizationMethod Algorithm="${ALG.c14n}"></CanonicalizationMethod>` +
    `<SignatureMethod Algorithm="${ALG.rsaSha256}"></SignatureMethod>` +
    `<Reference URI=""><Transforms><Transform Algorithm="${ALG.enveloped}"></Transform></Transforms>` +
    `<DigestMethod Algorithm="${ALG.sha256}"></DigestMethod><DigestValue>${digest}</DigestValue></Reference></SignedInfo>`
  );
}

/** Thẻ gốc của tài liệu. */
function rootName(xml) {
  const m = /<([A-Za-z_][\w.\-]*)[\s>/]/.exec(String(xml).replace(/<\?[\s\S]*?\?>/g, '').replace(/<!--[\s\S]*?-->/g, ''));
  return m?.[1] || '';
}

/** Đảm bảo có <CHUKYDONVI></CHUKYDONVI> rỗng (thay thẻ cũ, kể cả đã ký) — đặt trước thẻ đóng gốc. */
export function withEmptyChuKy(xml) {
  let s = String(xml).replace(/<CHUKYDONVI\s*\/>|<CHUKYDONVI>[\s\S]*?<\/CHUKYDONVI>/g, '<CHUKYDONVI></CHUKYDONVI>');
  if (!s.includes('<CHUKYDONVI></CHUKYDONVI>')) {
    const root = rootName(s);
    const close = s.lastIndexOf(`</${root}>`);
    if (close < 0) throw new Error('XML không hợp lệ: không thấy thẻ đóng gốc');
    // Thụt lề như các thẻ con (giữ nguyên mọi khoảng trắng khác)
    s = `${s.slice(0, close)}  <CHUKYDONVI></CHUKYDONVI>\n${s.slice(close)}`;
  }
  return s;
}

/**
 * Ký tài liệu (GIAMDINHHS / check-in). keyPem: khóa riêng PEM (PKCS#8 / PKCS#1, có thể có mật khẩu);
 * certPem: chứng thư X.509 PEM đã đăng ký trên Cổng.
 */
export function signBhytXml(xml, { keyPem, certPem, passphrase }) {
  const doc = withEmptyChuKy(xml);
  const digest = b64(crypto.createHash('sha256').update(c14n(doc), 'utf8').digest());
  const si = signedInfoXml(digest);
  const siCanon = c14n(si, { xmlns: DSIG_NS });
  const key = crypto.createPrivateKey({ key: keyPem, passphrase: passphrase || undefined });
  const sigValue = b64(crypto.sign('sha256', Buffer.from(siCanon, 'utf8'), key));
  const signature =
    `<Signature xmlns="${DSIG_NS}">${si}<SignatureValue>${sigValue}</SignatureValue>` +
    `<KeyInfo><X509Data><X509Certificate>${certBody(certPem)}</X509Certificate></X509Data></KeyInfo></Signature>`;
  return doc.replace('<CHUKYDONVI></CHUKYDONVI>', `<CHUKYDONVI>${signature}</CHUKYDONVI>`);
}

/** Kiểm tra chữ ký trong <CHUKYDONVI> (dùng chứng thư kèm trong KeyInfo). */
export function verifyBhytXml(xml) {
  const s = String(xml);
  const sig = /<Signature[\s>][\s\S]*?<\/Signature>/.exec(s)?.[0];
  if (!sig) return { ok: false, error: 'Không có chữ ký (Signature)' };
  const unsigned = s.replace(sig, '');
  const digestExpected = /<DigestValue>([^<]+)<\/DigestValue>/.exec(sig)?.[1]?.trim();
  const digest = b64(crypto.createHash('sha256').update(c14n(unsigned), 'utf8').digest());
  if (digest !== digestExpected) return { ok: false, error: 'Sai DigestValue — nội dung đã bị sửa sau khi ký' };
  const si = /<SignedInfo[\s>][\s\S]*?<\/SignedInfo>/.exec(sig)?.[0] || '';
  const siCanon = c14n(si, { xmlns: DSIG_NS });
  const certB64 = /<X509Certificate>([^<]+)<\/X509Certificate>/.exec(sig)?.[1]?.replace(/\s+/g, '');
  if (!certB64) return { ok: false, error: 'Thiếu X509Certificate' };
  const cert = new crypto.X509Certificate(Buffer.from(certB64, 'base64'));
  const sigValue = /<SignatureValue>([^<]+)<\/SignatureValue>/.exec(sig)?.[1]?.replace(/\s+/g, '');
  const ok = crypto.verify('sha256', Buffer.from(siCanon, 'utf8'), cert.publicKey, Buffer.from(sigValue || '', 'base64'));
  return ok ? { ok: true, subject: cert.subject, validTo: cert.validTo } : { ok: false, error: 'Chữ ký không khớp chứng thư' };
}

/** Thông tin chứng thư (hiển thị trên giao diện, không lộ khóa). */
export function certInfo(certPem) {
  const c = new crypto.X509Certificate(certPem);
  return {
    subject: c.subject,
    issuer: c.issuer,
    serial: c.serialNumber,
    validFrom: c.validFrom,
    validTo: c.validTo,
    expired: Date.parse(c.validTo) < Date.now(),
  };
}
