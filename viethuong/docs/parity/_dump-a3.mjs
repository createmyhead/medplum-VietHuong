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
const focus = rows.filter(
  (r) =>
    /A3/.test(r[6] || '') &&
    /(Dược|Viện phí|Kê toa|nhà thuốc|thu ngân)/i.test((r[5] || '') + (r[1] || ''))
);
console.log('count', focus.length);
for (const r of focus) {
  console.log([r[1], (r[5] || '').slice(0, 40)].join('\t'));
}
