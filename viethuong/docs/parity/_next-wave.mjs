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
const by = {};
for (const r of rows) {
  const g = `${r[6] || '?'} | ${(r[5] || '').slice(0, 48)}`;
  by[g] = (by[g] || 0) + 1;
}
console.log('Remaining', rows.length);
for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1])) {
  console.log(String(v).padStart(4), k);
}
console.log('\n--- phase 0 sample ---');
for (const r of rows.filter((x) => x[6] === '0').slice(0, 40)) {
  console.log([r[1], (r[5] || '').slice(0, 40)].join('\t'));
}
console.log('\n--- A1 remaining ---');
for (const r of rows.filter((x) => x[6] === 'A1')) {
  console.log([r[1], (r[5] || '').slice(0, 40)].join('\t'));
}
