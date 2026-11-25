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

const interest = rows.filter((r) =>
  /MAT|RHM|TMH|DieuChinh|ChuyenKhoa|GopMa|TraThe|PhongLuu|Pivot|TruyenDich|DongY|MuaNgoai|TuTruc|UuDai|Gift|HDDT|ChuyenKho|HoanTra|DMThuoc|VP_DM|DMATC|TNTT|BTNGD|TT_14|MAT_|RHM_|TMH_/i.test(
    r[1] + (r[5] || '')
  )
);
console.log('interest', interest.length);
for (const r of interest.slice(0, 60)) {
  console.log([r[1], r[6], (r[5] || '').slice(0, 32), r[9]].join('\t'));
}
console.log('\n--- A1 all remaining ---');
for (const r of rows.filter((x) => x[6] === 'A1')) {
  console.log(r[1]);
}
