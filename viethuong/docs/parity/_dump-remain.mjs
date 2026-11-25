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
  const g = `${r[6] || '?'} | ${(r[5] || '').slice(0, 44)}`;
  by[g] = (by[g] || 0) + 1;
}
console.log('Remaining', rows.length);
for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 15)) {
  console.log(String(v).padStart(4), k);
}
const focus = rows.filter((r) =>
  /UuDai|Gift|GopMa|HSBA|HoanTraNCC|Pivot|PhongLuu|TraThe|CongNo|HDDT|ImportFile|TinhThanh|QuanHuyen|CCHN|BTNGD|TT_14|MedicalPattern|FileHoSo/i.test(
    r[1] + (r[5] || '')
  )
);
console.log('\nfocus', focus.length);
for (const r of focus.slice(0, 50)) {
  console.log([r[1], r[6], (r[5] || '').slice(0, 28)].join('\t'));
}
