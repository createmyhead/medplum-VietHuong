import fs from 'fs';

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === 'dist' || e.name === 'i18n') {
        continue;
      }
      walk(p, out);
    } else if (/\.(tsx|ts)$/.test(e.name) && !e.name.includes('.test.') && !e.name.includes('.stories.')) {
      out.push(p);
    }
  }
  return out;
}

const files = [...walk('packages/app/src'), ...walk('packages/react/src')];
const strings = new Set();

for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/(['"])((?:(?!\1)[\s\S]){2,140})\1/g)) {
    const s = m[2].replace(/\s+/g, ' ').trim();
    if (
      /^[A-Z][A-Za-z0-9 ,./()'’&+:\-?]{1,138}$/.test(s) &&
      /[a-z]/.test(s) &&
      !s.includes('http') &&
      !s.includes('@') &&
      !s.includes('SPDX') &&
      !s.includes('Copyright') &&
      !s.includes('Apache') &&
      !s.includes('.tsx') &&
      !s.includes('.ts') &&
      !s.includes('.css')
    ) {
      strings.add(s);
    }
  }
}

const dictSource =
  fs.readFileSync('packages/react/src/i18n/vi-ui.ts', 'utf8') + fs.readFileSync('packages/react/src/i18n/vi.ts', 'utf8');
const dict = new Set();
for (const m of dictSource.matchAll(/^\s*(?:'((?:\\'|[^'])+)'|"((?:\\"|[^"])+)"|([A-Za-z][\w ]*))\s*:/gm)) {
  const key = (m[1] || m[2] || m[3] || '').replace(/\\'/g, "'");
  if (key) {
    dict.add(key);
  }
}

const missing = [...strings].filter((s) => !dict.has(s)).sort((a, b) => a.localeCompare(b));
fs.writeFileSync('scripts/missing-i18n.txt', missing.join('\n'));
console.log(`candidates=${strings.size} missing=${missing.length}`);
console.log(missing.join('\n'));
