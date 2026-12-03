/**
 * Mẫu in WinSoft (rpt_*, DevExpress XtraReport) chuyển sang bố cục JSON — trích tự động từ InitializeComponent
 * của mã nguồn đã dịch ngược (giải mã băng, nhãn, bảng, ràng buộc trường, tổng). HIS dựng HTML từ bố cục này.
 * Chỉ là dữ liệu bố cục, không chứa dữ liệu bệnh nhân.
 */
import fs from 'node:fs';

const LAYOUTS = JSON.parse(fs.readFileSync(new URL('./winsoft-print-layouts.json', import.meta.url), 'utf8'));

function fieldsOf(node, out = new Set()) {
  if (node.bind?.field) out.add(node.bind.field);
  for (const k of ['bands', 'controls', 'rows', 'cells']) for (const c of node[k] || []) fieldsOf(c, out);
  return out;
}

export function printLayoutList(form) {
  return Object.values(LAYOUTS)
    .filter((l) => !form || l.forms.includes(form))
    .map((l) => ({ name: l.name, forms: l.forms, paper: l.paper, landscape: !!l.landscape, fields: [...fieldsOf(l)].sort() }));
}

export function printLayout(name) {
  return LAYOUTS[name] || null;
}
