/**
 * Cập nhật cột "Trạng thái" của winsoft-chuc-nang-v2.csv theo form.
 * Dùng: node docs/parity/_set-status.mjs <file.json>   — JSON: { "frmForm": "Đã làm — HIS mới: /duong-dan", ... }
 * In ra thống kê trạng thái sau khi cập nhật.
 */
import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang-v2.csv', import.meta.url);
const raw = fs.readFileSync(csvPath, 'utf8');
const bom = raw.startsWith('﻿');
const text = raw.replace(/^﻿/, '');
const eol = text.includes('\r\n') ? '\r\n' : '\n';

function parse(s) {
  const rows = [];
  let r = [];
  let f = '';
  let q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      r.push(f);
      f = '';
    } else if (c === '\n') {
      r.push(f.replace(/\r$/, ''));
      rows.push(r);
      r = [];
      f = '';
    } else f += c;
  }
  if (f || r.length) {
    r.push(f);
    rows.push(r);
  }
  return rows;
}
const cell = (v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

const rows = parse(text).filter((r) => r.length > 1);
const header = rows.shift();
const col = header.indexOf('Trạng thái');
const map = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
const missing = new Set(Object.keys(map));
let changed = 0;
for (const r of rows) {
  if (map[r[0]] !== undefined) {
    missing.delete(r[0]);
    if (r[col] !== map[r[0]]) {
      r[col] = map[r[0]];
      changed++;
    }
  }
}
fs.writeFileSync(csvPath, (bom ? '﻿' : '') + [header, ...rows].map((r) => r.map(cell).join(',')).join(eol) + eol);
const st = {};
for (const r of rows) {
  const k = r[col].startsWith('Đã làm') ? 'Đã làm' : r[col].split(' (')[0];
  st[k] = (st[k] || 0) + 1;
}
console.log(`Đã đổi ${changed} dòng. Tổng ${rows.length}:`, st);
if (missing.size) console.log('Không thấy form:', [...missing].join(', '));
