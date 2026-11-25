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
  .filter((r) => r[6] === 'A3');
const byPh = {};
for (const r of rows) {
  const ph = (r[5] || '').slice(0, 40);
  byPh[ph] = (byPh[ph] || 0) + 1;
}
console.log('A3 count', rows.length, byPh);
const sample = rows.filter((r) => /dược|viện phí|thu|kho|toa|cap/i.test(r[5] + r[1])).slice(0, 80);
for (const r of sample) {
  console.log([r[0], r[1], (r[5] || '').slice(0, 36), r[9]].join('\t'));
}
