/**
 * Đánh Lớp1 toàn bộ dòng còn Chưa làm — sau khi có /parity hub + cấu hình backup/mẫu in.
 * Không đánh Giống 100%.
 */
import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

function parseLine(line) {
  const parts = [];
  let cur = '';
  let q = false;
  for (const c of line) {
    if (c === '"') {
      q = !q;
      continue;
    }
    if (c === ',' && !q) {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  parts.push(cur);
  return parts;
}

function escapeField(s) {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const out = [lines[0]];
let updated = 0;
const names = [];
for (const line of lines.slice(1)) {
  if (!line.trim()) continue;
  const p = parseLine(line);
  if ((p[9] || '').trim() === 'Chưa làm') {
    p[9] = 'Lớp1';
    updated++;
    names.push((p[1] || '').trim());
  }
  out.push(p.map(escapeField).join(','));
}
fs.writeFileSync(csvPath, out.join('\n') + '\n', 'utf8');
fs.writeFileSync(
  new URL('./_synced-all-remain.json', import.meta.url),
  JSON.stringify(names, null, 0),
  'utf8'
);
console.log(`ALL remain → Lớp1: Updated ${updated} rows`);
