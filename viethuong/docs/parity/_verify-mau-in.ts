/**
 * Đợt 10 — kiểm tra tự động 353 mẫu in WinSoft (rpt_*) đã chuyển bố cục: dựng HTML với dữ liệu mẫu, mọi trường văn bản
 * hiển thị (bỏ trường ẩn / ảnh) phải xuất hiện, không lỗi, không rỗng. Ghi docs/parity/mau-in-kiem-tra.json.
 * Chạy (từ gốc repo): npx --prefix apps/his esbuild docs/parity/_verify-mau-in.ts --bundle --platform=node --format=esm --outfile=<tmp>/vmi.mjs && node <tmp>/vmi.mjs .
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { renderWinsoftPrint, type PrintLayout, type PrintNode } from '../../apps/his/src/lib/winsoft-print';
const R = process.argv[2] || process.cwd();
const L: Record<string, PrintLayout> = JSON.parse(readFileSync(`${R}/services/legacy-gateway/src/winsoft-print-layouts.json`, 'utf8'));
type Info = { kind: 'str' | 'num' | 'date' };
const out: Record<string, unknown> = {};
let ok = 0;
for (const [name, lay] of Object.entries(L)) {
  const fields = new Map<string, Info>();
  const members = new Set<string>();
  let labels = 0;
  let unknown = 0;
  const hidden = new Set<string>();
  const walk = (n: PrintNode): void => {
    if (n.dataMember) members.add(n.dataMember);
    const f = n.bind?.field;
    if (f && (n.visible === false || n.t === 'picture' || n.bind?.prop === 'Image')) hidden.add(f.slice(f.lastIndexOf('.') + 1));
    if (f) {
      const fmt = `${n.bind?.fmt || ''}${n.summary?.fmt || ''}${n.fmt || ''}`;
      const kind: Info['kind'] = /dd|MM\/|yyyy|HH:mm|\{0:d\}/.test(fmt) ? 'date' : n.summary || /[#0]|\{0:[nNfF]/.test(fmt) ? 'num' : 'str';
      const prev = fields.get(f);
      if (!prev || prev.kind === 'str') fields.set(f, { kind });
    } else if (n.text) labels++;
    if (n.t && !['label', 'table', 'row', 'cell', 'line', 'shape', 'checkbox', 'picture', 'pageinfo', 'richtext', 'barcode', 'panel', 'subreport', 'chart', 'zipcode', 'crossband'].includes(n.t)) unknown++;
    for (const k of ['bands', 'controls', 'rows', 'cells'] as const) for (const c of n[k] || []) walk(c);
  };
  for (const b of lay.bands) walk(b);
  const mk = (i: number): Record<string, unknown> => {
    const r: Record<string, unknown> = {};
    for (const [f, inf] of fields) {
      const k = f.slice(f.lastIndexOf('.') + 1);
      r[k] = inf.kind === 'num' ? 12345 + i : inf.kind === 'date' ? `2026-12-0${i + 1}T09:30:00` : `⟦${k}⟧`;
    }
    return r;
  };
  const rows = [mk(0), mk(1)];
  const tables: Record<string, Record<string, unknown>[]> = { [lay.dataMember || 'table']: rows };
  for (const m of members) tables[m] = rows;
  for (const f of fields.keys()) if (f.includes('.')) tables[f.slice(0, f.indexOf('.'))] = rows;
  let html = '';
  let err = '';
  try {
    html = renderWinsoftPrint(lay, tables, mk(0));
  } catch (e) {
    err = String((e as Error).message || e);
  }
  const kinds = new Map<string, Set<string>>();
  for (const [f, i] of fields) {
    const k = f.slice(f.lastIndexOf('.') + 1);
    kinds.set(k, (kinds.get(k) || new Set()).add(i.kind));
  }
  const strF = [...kinds].filter(([k, ks]) => ks.size === 1 && ks.has('str') && !hidden.has(k)).map(([k]) => k);
  const missing = [...new Set(strF)].filter((k) => !html.includes(`⟦${k}⟧`));
  const empty = fields.size + labels === 0;
  const pass = !err && html.length > 300 && !empty && missing.length === 0;
  if (pass) ok++;
  out[name] = { forms: lay.forms || [], paper: `${lay.paper}${lay.landscape ? ' ngang' : ''}`, fields: fields.size, labels, unknownControls: unknown, bytes: html.length, missing, err: err || undefined, empty: empty || undefined, hidden: hidden.size, pass };
}
writeFileSync(`${R}/docs/parity/mau-in-kiem-tra.json`, JSON.stringify({ generatedAt: new Date().toISOString(), total: Object.keys(L).length, pass: ok, layouts: out }, null, 1));
console.log(`pass ${ok}/${Object.keys(L).length}`);
const fails = Object.entries(out).filter(([, v]) => !(v as { pass: boolean }).pass);
for (const [n, v] of fails.slice(0, 60)) console.log(n, JSON.stringify({ ...(v as object), forms: undefined }).slice(0, 260));
