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
  .filter((r) => (r[9] || '').trim() === 'Chưa làm');
const byGiai = {};
for (const r of rows) {
  const g = r[6] || '?';
  byGiai[g] = (byGiai[g] || 0) + 1;
}
console.log('total', rows.length);
console.log(JSON.stringify(byGiai, null, 0));
const names = rows.map((r) => r[1]);
fs.writeFileSync(new URL('./_remain-names.json', import.meta.url), JSON.stringify(names, null, 0), 'utf8');
console.log('wrote _remain-names.json', names.length);
for (const r of rows) {
  console.log([r[1], r[2], r[6], (r[5] || '').slice(0, 32)].join('\t'));
}
