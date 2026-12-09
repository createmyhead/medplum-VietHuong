/**
 * RTF (DevExpress RichEditControl của WinSoft) ↔ HTML đơn giản cho màn kết quả CLS của HIS.
 *  rtfToHtml: đoạn (\par), đậm / nghiêng / gạch chân, dòng gạch đầu (\listtext), bảng (\cell → tab, \row → đoạn).
 *  htmlToRtf: <p>/<div>/<br>/<li>, <b>/<strong>, <i>/<em>, <u> → RTF Unicode (\uN?), font Times New Roman 11pt như kết quả thật.
 * Chỉ giữ phần chữ và kiểu chữ cơ bản; bố cục in là của mẫu in WinSoft / HIS.
 */
const SKIP = /^(fonttbl|colortbl|stylesheet|info|pict|header|footer|headerl|headerr|footerl|footerr|listtable|listoverridetable|generator|themedata|latentstyles|rsidtbl|xmlnstbl|datastore|defchp|defpap|object|shppict|nonshppict|bkmkstart|bkmkend|fldinst)$/;

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function rtfToHtml(rtf) {
  const src = String(rtf || '');
  if (!src.startsWith('{\\rtf')) return src ? `<p>${esc(src).replace(/\r?\n/g, '</p><p>')}</p>` : '';
  const paras = [];
  let cur = '';
  let st = { skip: false, b: false, i: false, u: false, list: false };
  const stack = [];
  let ucSkip = 0;
  let open = { b: false, i: false, u: false };
  const sync = () => {
    let o = '';
    for (const k of ['u', 'i', 'b']) if (open[k] && !st[k]) (o += `</${k}>`), (open[k] = false);
    for (const k of ['b', 'i', 'u']) if (!open[k] && st[k]) (o += `<${k}>`), (open[k] = true);
    return o;
  };
  const closeAll = () => {
    let o = '';
    for (const k of ['u', 'i', 'b']) if (open[k]) (o += `</${k}>`), (open[k] = false);
    return o;
  };
  const text = (t) => {
    if (st.skip) return;
    cur += sync() + esc(t);
  };
  const endPara = () => {
    cur += closeAll();
    paras.push(cur);
    cur = '';
  };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '{') {
      stack.push({ ...st });
      continue;
    }
    if (c === '}') {
      st = stack.pop() ?? st;
      continue;
    }
    if (c === '\\') {
      const n = src[i + 1];
      if (n === '\\' || n === '{' || n === '}') {
        if (ucSkip > 0) ucSkip--;
        else text(n);
        i++;
        continue;
      }
      if (n === '*') {
        st.skip = true;
        i++;
        continue;
      }
      if (n === '~') {
        text('\u00a0');
        i++;
        continue;
      }
      if (n === "'") {
        const code = parseInt(src.slice(i + 2, i + 4), 16);
        i += 3;
        if (ucSkip > 0) {
          ucSkip--;
          continue;
        }
        if (st.list) text(code === 0xb7 || code === 0xa7 ? '•' : String.fromCharCode(code));
        else text(String.fromCharCode(code));
        continue;
      }
      const m = /^([a-zA-Z]+)(-?\d+)? ?/.exec(src.slice(i + 1));
      if (!m) {
        i++;
        continue;
      }
      i += m[0].length;
      const w = m[1];
      const arg = m[2] === undefined ? null : Number(m[2]);
      if (SKIP.test(w)) st.skip = true;
      else if (w === 'listtext') st.list = true;
      else if (st.skip) continue;
      else if (w === 'par' || w === 'row') endPara();
      else if (w === 'line') cur += sync() + '<br>';
      else if (w === 'tab' || w === 'cell') text(st.list ? ' ' : '\t');
      else if (w === 'b') st.b = arg !== 0;
      else if (w === 'i') st.i = arg !== 0;
      else if (w === 'ul') st.u = arg !== 0;
      else if (w === 'ulnone') st.u = false;
      else if (w === 'plain') st.b = st.i = st.u = false;
      else if (w === 'u') {
        text(String.fromCharCode(arg < 0 ? arg + 65536 : arg));
        ucSkip = 1;
      } else if (w === 'emdash') text('—');
      else if (w === 'endash') text('–');
      else if (w === 'bullet') text('•');
      continue;
    }
    if (c === '\r' || c === '\n') continue;
    if (ucSkip > 0) {
      ucSkip--;
      continue;
    }
    text(c);
  }
  if (cur.replace(/<[^>]+>/g, '').trim()) endPara();
  while (paras.length && !paras[paras.length - 1].replace(/<[^>]+>/g, '').trim()) paras.pop();
  return paras.map((p) => `<p>${p.replace(/\t+$/, '') || '<br>'}</p>`).join('');
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const decode = (t) => t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENT[e.toLowerCase()] ?? m)));

function rtfText(t) {
  let o = '';
  for (const ch of t) {
    const cp = ch.codePointAt(0);
    if (ch === '\\' || ch === '{' || ch === '}') o += '\\' + ch;
    else if (ch === '\t') o += '\\tab ';
    else if (ch === '\u00a0') o += '\\~';
    else if (cp < 128) o += ch;
    else if (cp < 0x10000) o += `\\u${cp > 32767 ? cp - 65536 : cp}?`;
    else {
      const hi = Math.floor((cp - 0x10000) / 0x400) + 0xd800;
      const lo = ((cp - 0x10000) % 0x400) + 0xdc00;
      o += `\\u${hi - 65536}?\\u${lo - 65536}?`;
    }
  }
  return o;
}

/** HTML đơn giản (từ ô soạn thảo HIS) → RTF. */
export function htmlToRtf(html) {
  const src = String(html || '').replace(/\r?\n/g, '');
  let body = '';
  let bol = true;
  const par = () => {
    body += '\\par\n';
    bol = true;
  };
  const re = /<\/?([a-z0-9]+)[^>]*>|([^<]+)/gi;
  let m;
  let depth = 0;
  while ((m = re.exec(src))) {
    if (m[2] !== undefined) {
      const t = decode(m[2]);
      if (t) {
        body += rtfText(t);
        bol = false;
      }
      continue;
    }
    const close = m[0][1] === '/';
    const tag = m[1].toLowerCase();
    if (tag === 'br') par();
    else if (tag === 'p' || tag === 'div' || tag === 'li' || /^h[1-6]$/.test(tag)) {
      if (close) {
        if (!bol || depth === 0) par();
      } else {
        if (!bol) par();
        if (tag === 'li') body += '\\bullet\\tab ';
      }
      depth += close ? -1 : 1;
    } else if (tag === 'b' || tag === 'strong') body += close ? '\\b0 ' : '\\b ';
    else if (tag === 'i' || tag === 'em') body += close ? '\\i0 ' : '\\i ';
    else if (tag === 'u') body += close ? '\\ulnone ' : '\\ul ';
  }
  body = body.replace(/(\\par\n)+$/, '');
  return `{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl{\\f0\\froman Times New Roman;}}\\pard\\plain\\f0\\fs22 ${body}\\par}`;
}

/** HTML → văn bản thường (để so khớp / in nhanh). */
export function htmlToText(html) {
  return decode(
    String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  ).replace(/\n+$/, '');
}
