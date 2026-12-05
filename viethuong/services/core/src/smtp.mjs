/**
 * Gửi mail SMTP tối giản (không thêm thư viện): SMTP_URL = smtp://user:pass@host:25 | smtps://user:pass@host:465,
 * SMTP_FROM = địa chỉ gửi. Hỗ trợ AUTH PLAIN, STARTTLS khi máy chủ báo có, 1 file đính kèm (base64).
 */
import net from 'node:net';
import tls from 'node:tls';

export function smtpConfigured() {
  return !!process.env.SMTP_URL;
}

const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
const encWord = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`);
const wrap = (s) => s.replace(/.{1,76}/g, '$&\r\n');

function buildMessage({ from, to, cc, subject, body, fileName, fileB64 }) {
  const boundary = `vh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
  const head = [
    `From: ${from}`,
    `To: ${to.join(', ')}`,
    ...(cc.length ? [`Cc: ${cc.join(', ')}`] : []),
    `Subject: ${encWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    'MIME-Version: 1.0',
  ];
  const text = `Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap(b64(body || ''))}`;
  if (!fileB64) return `${head.join('\r\n')}\r\n${text}`;
  return (
    `${head.join('\r\n')}\r\nContent-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n` +
    `--${boundary}\r\n${text}\r\n` +
    `--${boundary}\r\nContent-Type: application/octet-stream; name="${encWord(fileName || 'file.pdf')}"\r\n` +
    `Content-Disposition: attachment; filename="${encWord(fileName || 'file.pdf')}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${wrap(fileB64.replace(/\s+/g, ''))}\r\n--${boundary}--\r\n`
  );
}

/** Gửi 1 thư; ném lỗi kèm phản hồi máy chủ khi thất bại. */
export async function sendMail(msg, timeoutMs = 20000) {
  const u = new URL(process.env.SMTP_URL);
  const secure = u.protocol === 'smtps:';
  const host = u.hostname;
  const port = Number(u.port || (secure ? 465 : 25));
  const from = process.env.SMTP_FROM || decodeURIComponent(u.username) || `his@${host}`;
  let sock = secure ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });
  sock.setTimeout(timeoutMs);
  let buf = '';
  let waiter;
  const onData = (d) => {
    buf += d.toString('utf8');
    // phản hồi hoàn chỉnh: dòng cuối dạng "250 ..." (không có '-')
    const lines = buf.split('\r\n');
    const done = lines.findIndex((l) => /^\d{3} /.test(l));
    if (done >= 0 && waiter) {
      const resp = lines.slice(0, done + 1).join('\n');
      buf = lines.slice(done + 1).join('\r\n');
      const w = waiter;
      waiter = undefined;
      w.resolve(resp);
    }
  };
  const attach = (s) => {
    s.on('data', onData);
    s.on('error', (e) => waiter?.reject(e));
    s.on('timeout', () => waiter?.reject(new Error('SMTP quá thời gian chờ')));
  };
  attach(sock);
  const read = () => new Promise((resolve, reject) => (waiter = { resolve, reject }));
  const cmd = async (line, expect) => {
    const p = read();
    if (line != null) sock.write(`${line}\r\n`);
    const r = await p;
    if (!r.startsWith(String(expect))) throw new Error(`SMTP: ${line ? line.split(' ')[0] : 'kết nối'} → ${r}`);
    return r;
  };
  try {
    await cmd(null, 220);
    let ehlo = await cmd('EHLO viethuong-his', 250);
    if (!secure && /STARTTLS/i.test(ehlo)) {
      await cmd('STARTTLS', 220);
      sock.removeListener('data', onData);
      sock = tls.connect({ socket: sock, servername: host });
      attach(sock);
      await new Promise((resolve, reject) => (sock.once('secureConnect', resolve), sock.once('error', reject)));
      ehlo = await cmd('EHLO viethuong-his', 250);
    }
    if (u.username) await cmd(`AUTH PLAIN ${Buffer.from(`\0${decodeURIComponent(u.username)}\0${decodeURIComponent(u.password)}`).toString('base64')}`, 235);
    await cmd(`MAIL FROM:<${from.replace(/^.*<|>.*$/g, '')}>`, 250);
    for (const r of [...msg.to, ...msg.cc]) await cmd(`RCPT TO:<${r}>`, 25);
    await cmd('DATA', 354);
    const data = buildMessage({ ...msg, from }).replace(/\r\n\./g, '\r\n..');
    await cmd(`${data}\r\n.`, 250);
    await cmd('QUIT', 221).catch(() => undefined);
  } finally {
    sock.destroy();
  }
}
