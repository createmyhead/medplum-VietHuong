import fs from 'fs';

const path = 'packages/react/src/i18n/vi-ui.ts';
let src = fs.readFileSync(path, 'utf8');
const additions = fs.readFileSync('scripts/vi-additions.txt', 'utf8').trim().split(/\r?\n/).filter(Boolean);

const existing = new Set();
for (const m of src.matchAll(/^\s*(?:'((?:\\'|[^'])+)'|"((?:\\"|[^"])+)"|([A-Za-z]\w*))\s*:/gm)) {
  existing.add((m[1] || m[2] || m[3] || '').replace(/\\'/g, "'"));
}

const unique = [];
for (const line of additions) {
  const m = line.match(/^\s*(?:'((?:\\'|[^'])+)'|"((?:\\"|[^"])+)"|([A-Za-z]\w*))\s*:/);
  if (!m) {
    continue;
  }
  const key = (m[1] || m[2] || m[3] || '').replace(/\\'/g, "'");
  if (existing.has(key)) {
    continue;
  }
  existing.add(key);
  unique.push(line);
}

if (!/\n\};\s*$/.test(src)) {
  throw new Error('unexpected end of vi-ui.ts');
}

src = src.replace(/\n\};\s*$/, `\n${unique.join('\n')}\n};\n`);
fs.writeFileSync(path, src);
console.log(`merged=${unique.length} totalKeys=${existing.size}`);
