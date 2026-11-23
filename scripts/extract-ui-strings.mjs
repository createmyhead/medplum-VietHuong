import fs from 'fs';
import path from 'path';

const roots = ['packages/app/src', 'packages/react/src'];
const skip = /(\.test\.|\.stories\.|node_modules|[/\\]i18n[/\\])/;
const strings = new Set();

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walk(p);
    } else if (ent.name.endsWith('.tsx') && !skip.test(p)) {
      const text = fs.readFileSync(p, 'utf8');
      collect(text);
    }
  }
}

function collect(text) {
  const patterns = [
    />([^<>{}\n][^<>{}\n]{0,180})</g,
    /(?:placeholder|title|label|aria-label|message|description|heading)="([^"]{2,180})"/g,
    /(?:placeholder|title|label|aria-label|message|description|heading)='([^']{2,180})'/g,
  ];
  for (const re of patterns) {
    let match;
    while ((match = re.exec(text))) {
      const value = match[1].replace(/\s+/g, ' ').trim();
      if (!value || !/[A-Za-z]/.test(value)) {
        continue;
      }
      if (value.includes('${') || value.includes('{') || value.startsWith('http')) {
        continue;
      }
      if (/^[a-z][A-Za-z0-9]*$/.test(value)) {
        continue;
      }
      if (value.length < 2 || value.length > 160) {
        continue;
      }
      strings.add(value);
    }
  }
}

for (const root of roots) {
  walk(root);
}

const list = [...strings].sort((a, b) => a.localeCompare(b));
fs.writeFileSync('ui-strings.json', JSON.stringify(list, null, 2));
console.log('count', list.length);
