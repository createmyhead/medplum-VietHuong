/**
 * Đọc file Excel (.xlsx) / CSV / TSV trên trình duyệt, không cần thư viện ngoài
 * (WinSoft frmHis_ImportFileExcel, frmKSK_ThemMoiNhanVien_FileExcel).
 * .xlsx = zip: đọc central directory, giải nén deflate bằng DecompressionStream, lấy sheet đầu + sharedStrings.
 */

export type SheetRows = string[][];

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('deflate-raw');
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Giải nén các mục trong zip theo tên. */
export async function unzip(buf: ArrayBuffer, wanted: (name: string) => boolean): Promise<Map<string, string>> {
  const u8 = new Uint8Array(buf);
  const dv = new DataView(buf);
  let eocd = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('File không phải .xlsx hợp lệ');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const out = new Map<string, string>();
  const dec = new TextDecoder('utf-8');
  for (let k = 0; k < count; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true);
    const elen = dv.getUint16(p + 30, true);
    const clen = dv.getUint16(p + 32, true);
    const lho = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + elen + clen;
    if (!wanted(name)) continue;
    const lnlen = dv.getUint16(lho + 26, true);
    const lelen = dv.getUint16(lho + 28, true);
    const start = lho + 30 + lnlen + lelen;
    const raw = u8.subarray(start, start + csize);
    const data = method === 0 ? raw : await inflateRaw(raw);
    out.set(name, dec.decode(data));
  }
  return out;
}

function colIndex(ref: string): number {
  const m = /^([A-Z]+)/.exec(ref);
  if (!m) return 0;
  let n = 0;
  for (const ch of m[1]) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

export async function readXlsx(buf: ArrayBuffer): Promise<SheetRows> {
  const files = await unzip(buf, (n) => n === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d+\.xml$/.test(n) || n === 'xl/workbook.xml');
  const sheetName = [...files.keys()].filter((n) => n.startsWith('xl/worksheets/')).sort()[0];
  if (!sheetName) throw new Error('Không thấy sheet trong file Excel');
  const parser = new DOMParser();
  const shared: string[] = [];
  const ss = files.get('xl/sharedStrings.xml');
  if (ss) {
    const doc = parser.parseFromString(ss, 'application/xml');
    for (const si of Array.from(doc.getElementsByTagName('si'))) {
      shared.push(Array.from(si.getElementsByTagName('t')).map((t) => t.textContent || '').join(''));
    }
  }
  const doc = parser.parseFromString(files.get(sheetName) as string, 'application/xml');
  const rows: SheetRows = [];
  for (const row of Array.from(doc.getElementsByTagName('row'))) {
    const r: string[] = [];
    for (const c of Array.from(row.getElementsByTagName('c'))) {
      const idx = colIndex(c.getAttribute('r') || 'A');
      const type = c.getAttribute('t');
      let v = '';
      if (type === 's') v = shared[Number(c.getElementsByTagName('v')[0]?.textContent || 0)] ?? '';
      else if (type === 'inlineStr') v = Array.from(c.getElementsByTagName('t')).map((t) => t.textContent || '').join('');
      else v = c.getElementsByTagName('v')[0]?.textContent ?? '';
      r[idx] = v;
    }
    rows.push(Array.from(r, (x) => (x ?? '').trim()));
  }
  return rows.filter((r) => r.some((x) => x));
}

/** CSV (dấu phẩy / chấm phẩy) hoặc dán từ Excel (tab). */
export function readDelimited(text: string): SheetRows {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const sep = lines[0].includes('\t') ? '\t' : lines[0].split(';').length > lines[0].split(',').length ? ';' : ',';
  return lines.map((line) => {
    const out: string[] = [];
    let f = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === '"') {
          if (line[i + 1] === '"') {
            f += '"';
            i++;
          } else q = false;
        } else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === sep) {
        out.push(f.trim());
        f = '';
      } else f += ch;
    }
    out.push(f.trim());
    return out;
  });
}

export async function readSheetFile(file: File): Promise<SheetRows> {
  if (/\.xlsx$/i.test(file.name)) return readXlsx(await file.arrayBuffer());
  if (/\.xls$/i.test(file.name)) throw new Error('File .xls (Excel 97-2003) — vui lòng lưu lại dạng .xlsx hoặc .csv');
  return readDelimited(await file.text());
}

/** Ngày từ Excel: số serial (45292), dd/mm/yyyy, yyyy-mm-dd, hoặc chỉ năm sinh. */
export function excelDate(v: string | undefined): string | undefined {
  const s = String(v ?? '').trim();
  if (!s) return undefined;
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(s)) * 864e5);
    return d.toISOString().slice(0, 10);
  }
  let m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  if (/^\d{4}$/.test(s)) return `${s}-01-01`;
  return undefined;
}

/** Bỏ dấu tiếng Việt, chữ thường — để dò tiêu đề cột. */
export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Ánh xạ cột theo tiêu đề: { field: ['ho ten', 'ten nv'] } → { field: index } */
export function mapHeader<K extends string>(header: string[], aliases: Record<K, string[]>): Partial<Record<K, number>> {
  const h = header.map(fold);
  const out: Partial<Record<K, number>> = {};
  for (const [k, al] of Object.entries(aliases) as [K, string[]][]) {
    const i = h.findIndex((x) => al.some((a) => x === a || x.includes(a)));
    if (i >= 0) out[k] = i;
  }
  return out;
}
