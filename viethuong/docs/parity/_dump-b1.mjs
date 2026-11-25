import fs from 'node:fs';
const t = fs.readFileSync(new URL('./winsoft-chuc-nang.csv', import.meta.url), 'utf8');
function parse(line) {
  const p = [];
  let c = '',
    q = false;
  for (const ch of line) {
    if (ch === '"') {
      q = !q;
      continue;
    }
    if (ch === ',' && !q) {
      p.push(c);
      c = '';
      continue;
    }
    c += ch;
  }
  p.push(c);
  return p;
}
const rows = t
  .split(/\r?\n/)
  .filter(Boolean)
  .slice(1)
  .map(parse)
  .filter((r) => String(r[6] || '').includes('B1') || String(r[6] || '').includes('B2') || /KSK|ksk/i.test(r[1] + (r[5] || '')));
const by = {};
for (const r of rows) {
  const k = `${r[6]} | ${(r[5] || '').slice(0, 40)}`;
  by[k] = (by[k] || 0) + 1;
}
console.log('KSK-related', rows.length, by);
for (const r of rows) {
  console.log([r[1], r[6], (r[5] || '').slice(0, 36), r[9]].join('\t'));
}
