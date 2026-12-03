/**
 * Dựng HTML từ bố cục mẫu in WinSoft (rpt_* DevExpress) đã trích sang JSON (xem legacy-gateway/src/winsoft-print.mjs).
 * Đơn vị bố cục: 1/100 inch (Dpi 100). Hỗ trợ: băng tiêu đề/nhóm/chi tiết/chân, báo cáo con (DetailReport + DataMember),
 * nhãn, bảng, ô đánh dấu, đường kẻ, ràng buộc trường + chuỗi định dạng .NET, tổng (sum/count/avg/min/max/STT).
 * Không hỗ trợ: mã lệnh BeforePrint của WinSoft, ảnh nhúng (logo), RTF phức tạp, biểu đồ.
 */

export type PrintNode = {
  t?: string;
  band?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  height?: number;
  weight?: number;
  text?: string;
  font?: { name: string; size: number; b?: boolean; i?: boolean; u?: boolean };
  align?: number;
  borders?: number;
  bind?: { prop: string; field: string | null; fmt?: string | null };
  summary?: { func: string; running: string; fmt?: string | null };
  fmt?: string;
  visible?: boolean;
  /** Nhãn được mã WinSoft gán Text lúc chạy (tên control) — lấy từ params, không in chữ thiết kế. */
  dyn?: string;
  checked?: boolean;
  dataMember?: string;
  groupFields?: (string | null)[];
  controls?: PrintNode[];
  bands?: PrintNode[];
  rows?: PrintNode[];
  cells?: PrintNode[];
};
export type PrintLayout = {
  name: string;
  paper: string;
  landscape: boolean;
  margins: number[];
  dataMember?: string | null;
  bands: PrintNode[];
  forms?: string[];
};
export type Row = Record<string, unknown>;
/** Dữ liệu: mảng dòng (dùng cho mọi bảng) hoặc theo tên bảng (DataMember). */
export type PrintData = Row[] | Record<string, Row[]>;

const PAPER: Record<string, [number, number]> = { A4: [827, 1169], A5: [583, 827], A3: [1169, 1654], Letter: [850, 1100] };
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const inch = (v = 0): string => `${(v / 100).toFixed(4)}in`;

function lookup(row: Row | undefined, field: string | null | undefined, params: Row): unknown {
  if (!field) return undefined;
  const name = field.includes('.') ? field.slice(field.lastIndexOf('.') + 1) : field;
  for (const src of [row, params]) {
    if (!src) continue;
    if (name in src) return src[name];
    const k = Object.keys(src).find((x) => x.toLowerCase() === name.toLowerCase());
    if (k) return src[k];
  }
  return undefined;
}

function toDate(v: unknown): Date | undefined {
  if (v instanceof Date) return v;
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v)) {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  return undefined;
}

function fmtNumber(n: number, spec: string): string {
  const std = /^([NnFf])(\d*)$/.exec(spec);
  if (std) {
    const d = Number(std[2] || 2);
    return n.toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: /n/i.test(std[1]) });
  }
  if (/^[Pp]\d*$/.test(spec)) return `${(n * 100).toLocaleString('vi-VN', { maximumFractionDigits: Number(spec.slice(1) || 2) })} %`;
  const [ip, dp = ''] = spec.split('.');
  const minD = (dp.match(/0/g) || []).length;
  const maxD = dp.replace(/[^0#]/g, '').length;
  const group = ip.includes(',');
  if (n === 0 && !/0/.test(ip) && minD === 0) return '';
  const s = Math.abs(n).toLocaleString('vi-VN', { minimumFractionDigits: minD, maximumFractionDigits: maxD, useGrouping: group });
  return (n < 0 ? '-' : '') + s;
}

function fmtDate(d: Date, spec: string): string {
  const p = (x: number, l = 2): string => String(x).padStart(l, '0');
  return spec.replace(/yyyy|yy|MM|M|dd|d|HH|H|hh|mm|ss|tt/g, (t) => {
    switch (t) {
      case 'yyyy':
        return String(d.getFullYear());
      case 'yy':
        return p(d.getFullYear() % 100);
      case 'MM':
        return p(d.getMonth() + 1);
      case 'M':
        return String(d.getMonth() + 1);
      case 'dd':
        return p(d.getDate());
      case 'd':
        return String(d.getDate());
      case 'HH':
        return p(d.getHours());
      case 'H':
        return String(d.getHours());
      case 'hh':
        return p(d.getHours() % 12 || 12);
      case 'mm':
        return p(d.getMinutes());
      case 'ss':
        return p(d.getSeconds());
      default:
        return d.getHours() < 12 ? 'AM' : 'PM';
    }
  });
}

/** Định dạng kiểu .NET String.Format("{0:...}") dùng trong WinSoft. */
export function netFormat(v: unknown, fmt?: string | null): string {
  if (v == null || v === '') return '';
  const one = (val: unknown, spec: string): string => {
    const d = toDate(val);
    if (d) return fmtDate(d, spec || 'dd/MM/yyyy');
    const n = typeof val === 'number' ? val : typeof val === 'string' && spec && /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : NaN;
    if (!Number.isNaN(n) && spec) return fmtNumber(n, spec);
    if (typeof val === 'number') return val.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
    if (typeof val === 'boolean') return val ? 'X' : '';
    return String(val);
  };
  if (!fmt) return one(v, '');
  if (!fmt.includes('{0')) return one(v, fmt);
  return fmt.replace(/\{0(?::([^}]*))?\}/g, (_, spec: string | undefined) => one(v, spec || ''));
}

function aggregate(func: string, field: string | null | undefined, rows: Row[], params: Row, index: number): unknown {
  if (func === 'recordNumber') return index + 1;
  const vals = rows.map((r) => lookup(r, field, params));
  const nums = vals.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
  switch (func) {
    case 'count':
    case 'dcount':
      return func === 'dcount' ? new Set(vals.map(String)).size : vals.filter((v) => v != null && v !== '').length;
    case 'avg':
    case 'davg':
      return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
    case 'max':
      return nums.length ? Math.max(...nums) : '';
    case 'min':
      return nums.length ? Math.min(...nums) : '';
    default:
      return nums.reduce((a, b) => a + b, 0);
  }
}

type Ctx = { row?: Row; group: Row[]; all: Row[]; index: number; groupIndex: number; params: Row; data: PrintData };
type Style = { font?: PrintNode['font']; align?: number; borders?: number };

function css(n: PrintNode, inh: Style): { style: string; st: Style } {
  const st: Style = { font: n.font || inh.font, align: n.align ?? inh.align, borders: n.borders ?? inh.borders };
  const f = st.font || { name: 'Times New Roman', size: 9.75 };
  const a = st.align ?? 1;
  const v = a & (1 | 2 | 4) ? 'flex-start' : a & (256 | 512 | 1024) ? 'flex-end' : 'center';
  const h = a & (1 | 16 | 256) ? 'left' : a & (2 | 32 | 512) ? 'center' : a & (4 | 64 | 1024) ? 'right' : 'justify';
  const b = st.borders || 0;
  const bd = (bit: number, side: string): string => (b & bit ? `border-${side}:1px solid #000;` : '');
  const style = `font-family:'${f.name}',serif;font-size:${f.size}pt;${f.b ? 'font-weight:bold;' : ''}${f.i ? 'font-style:italic;' : ''}${f.u ? 'text-decoration:underline;' : ''}display:flex;flex-direction:column;justify-content:${v};text-align:${h};${bd(1, 'left')}${bd(2, 'top')}${bd(4, 'right')}${bd(8, 'bottom')}`;
  return { style, st };
}

function textOf(n: PrintNode, c: Ctx): string {
  if (n.summary) {
    const scope = n.summary.running === 'group' ? c.group : n.summary.running === 'report' || n.summary.running === 'page' ? c.all : c.row ? [c.row] : [];
    const idx = n.summary.running === 'group' ? c.groupIndex : c.index;
    return netFormat(aggregate(n.summary.func, n.bind?.field, scope, c.params, idx), n.summary.fmt || n.bind?.fmt || n.fmt);
  }
  if (n.bind?.field) return netFormat(lookup(c.row, n.bind.field, c.params), n.bind.fmt || n.fmt);
  if (n.dyn) {
    const v = lookup(undefined, n.dyn, c.params);
    if (v != null) return netFormat(v, n.fmt);
    const df = c.params.DateFrom;
    const dt = c.params.DateTo;
    if (/date|ngay|thoigian|tungay/i.test(n.dyn) && df && dt) return `Từ ngày ${netFormat(df, '{0:dd/MM/yyyy}')} đến ngày ${netFormat(dt, '{0:dd/MM/yyyy}')}`;
    if (/company|benhvien|tenbv|donvi|cskcb|hospital|coso/i.test(n.dyn) && c.params.CompanyName) return String(c.params.CompanyName);
    return '';
  }
  let t = n.text || '';
  if (t.startsWith('{\\rtf')) t = t.replace(/\{\\\*[^{}]*\}|\\[a-z]+-?\d* ?|[{}]/g, '').trim();
  return t;
}

function control(n: PrintNode, c: Ctx, inh: Style): string {
  if (n.visible === false) return '';
  const pos = `position:absolute;left:${inch(n.x)};top:${inch(n.y)};width:${inch(n.w)};height:${inch(n.h)};box-sizing:border-box;overflow:hidden;`;
  const { style, st } = css(n, inh);
  switch (n.t) {
    case 'table': {
      const rows = n.rows || [];
      const tw = rows.reduce((a, r) => a + (r.weight || 1), 0) || 1;
      return `<div style="${pos}">${rows
        .map((r) => {
          const rs = css(r, st).st;
          const cells = r.cells || [];
          const cw = cells.reduce((a, x) => a + (x.weight || 1), 0) || 1;
          return `<div style="display:flex;height:${(((r.weight || 1) / tw) * 100).toFixed(3)}%">${cells
            .map((x) => {
              const cs = css(x, rs);
              const inner = x.controls?.length ? `<div style="position:relative;width:100%;height:100%">${x.controls.map((k) => control(k, c, cs.st)).join('')}</div>` : esc(textOf(x, c)).replace(/\n/g, '<br>');
              return `<div style="${cs.style}width:${(((x.weight || 1) / cw) * 100).toFixed(3)}%;box-sizing:border-box;padding:0 2px;overflow:hidden">${inner}</div>`;
            })
            .join('')}</div>`;
        })
        .join('')}</div>`;
    }
    case 'panel':
      return `<div style="${pos}${style}">${(n.controls || []).map((k) => control(k, c, st)).join('')}</div>`;
    case 'line':
      return `<div style="${pos}"><div style="position:absolute;${(n.w || 0) >= (n.h || 0) ? 'left:0;right:0;top:50%;border-top' : 'top:0;bottom:0;left:50%;border-left'}:1px solid #000"></div></div>`;
    case 'checkbox': {
      const v = n.bind?.field ? lookup(c.row, n.bind.field, c.params) : n.checked;
      const on = v === true || v === 1 || v === '1' || v === 'True';
      return `<div style="${pos}${style}flex-direction:row;align-items:center;gap:3px"><span>${on ? '☑' : '☐'}</span><span>${esc(n.text || '')}</span></div>`;
    }
    case 'picture':
    case 'chart':
      return '';
    case 'pageinfo':
      return `<div style="${pos}${style}">${esc(n.text?.includes('{0') ? netFormat(new Date(), n.text) : '1')}</div>`;
    case 'barcode':
      return `<div style="${pos}${style}font-family:monospace">${esc(textOf(n, c))}</div>`;
    default:
      return `<div style="${pos}${style}padding:0 2px">${esc(textOf(n, c)).replace(/\n/g, '<br>')}</div>`;
  }
}

function bandHtml(b: PrintNode, c: Ctx): string {
  const ctl = b.controls || [];
  if (!ctl.length || (b.height || 0) <= 1) return '';
  return `<div class="band ${b.band}" style="position:relative;height:${inch(b.height)}">${ctl.map((n) => control(n, c, {})).join('')}</div>`;
}

function rowsFor(data: PrintData, member?: string | null): Row[] {
  if (Array.isArray(data)) return data;
  if (member) {
    const k = Object.keys(data).find((x) => x.toLowerCase() === member.toLowerCase());
    if (k) return data[k];
  }
  return data[Object.keys(data)[0]] || [];
}

function renderBands(bands: PrintNode[], rows: Row[], c0: Omit<Ctx, 'row' | 'group' | 'all' | 'index' | 'groupIndex'>): string {
  const by = (t: string): PrintNode[] => bands.filter((b) => b.band === t);
  const first: Ctx = { ...c0, row: rows[0], group: rows, all: rows, index: 0, groupIndex: 0 };
  const out: string[] = [];
  for (const t of ['topMargin', 'reportHeader', 'pageHeader']) for (const b of by(t)) out.push(bandHtml(b, first));
  const gh = by('groupHeader');
  const gf = by('groupFooter');
  const detail = by('detail');
  const subs = by('detailReport');
  const key = (r: Row): string => gh.flatMap((g) => (g.groupFields || []).filter(Boolean).map((f) => String(lookup(r, f, c0.params) ?? ''))).join('\u0001');
  const groups: Row[][] = [];
  if (gh.some((g) => g.groupFields?.some(Boolean))) {
    const m = new Map<string, Row[]>();
    for (const r of rows) {
      const k = key(r);
      if (!m.has(k)) {
        m.set(k, []);
        groups.push(m.get(k) as Row[]);
      }
      (m.get(k) as Row[]).push(r);
    }
  } else groups.push(rows);
  let idx = 0;
  for (const g of groups) {
    const gc: Ctx = { ...c0, row: g[0], group: g, all: rows, index: idx, groupIndex: 0 };
    for (const b of gh) out.push(bandHtml(b, gc));
    g.forEach((r, gi) => {
      const rc: Ctx = { ...c0, row: r, group: g, all: rows, index: idx++, groupIndex: gi };
      for (const b of detail) out.push(bandHtml(b, rc));
    });
    for (const b of [...gf].reverse()) out.push(bandHtml(b, { ...gc, row: g[g.length - 1] }));
  }
  for (const s of subs) out.push(renderBands(s.bands || [], rowsFor(c0.data, s.dataMember), c0));
  const last: Ctx = { ...c0, row: rows[rows.length - 1], group: rows, all: rows, index: rows.length - 1, groupIndex: 0 };
  for (const t of ['reportFooter', 'pageFooter', 'bottomMargin']) for (const b of by(t)) out.push(bandHtml(b, last));
  return out.join('');
}

/** HTML hoàn chỉnh (có tự in) cho mẫu WinSoft. */
export function renderWinsoftPrint(layout: PrintLayout, data: PrintData, params: Row = {}, opts: { autoPrint?: boolean } = {}): string {
  let [w, h] = PAPER[layout.paper] || PAPER.A4;
  if (layout.landscape) [w, h] = [h, w];
  const [ml, mr] = layout.margins;
  const body = renderBands(layout.bands, rowsFor(data, layout.dataMember), { params, data });
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(layout.name)}</title><style>
@page{size:${layout.paper} ${layout.landscape ? 'landscape' : 'portrait'};margin:0.3in ${inch(mr)} 0.3in ${inch(ml)}}
body{margin:0} .page{width:${inch(w - ml - mr)};margin:0 auto} .band{page-break-inside:avoid}
@media screen{body{background:#eee}.page{background:#fff;padding:0.3in ${inch(mr)} 0.3in ${inch(ml)};box-shadow:0 0 4px #999;margin:8px auto}}
</style></head><body><div class="page">${body}</div>${opts.autoPrint ? '<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>' : ''}</body></html>`;
}
