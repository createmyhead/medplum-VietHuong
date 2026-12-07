/** Kiểu + định dạng dùng chung cho các báo cáo HIS mới dạng lưới (đợt 6). */
export type Row = Record<string, unknown>;
export type BcResult = { rows: Row[]; tong?: Record<string, number | null>; [k: string]: unknown };

export type BcCol = { field: string; caption: string; width: number; kind?: 'money' | 'num' | 'date' | 'datetime' | 'pct'; sum?: boolean };
export type BcKind = {
  kind: string;
  label: string;
  title: string;
  winsoft: string;
  /** Có chọn kỳ (từ – đến ngày) */
  range: boolean;
  /** Tham số lọc thêm (giá trị đầu tiên là mặc định). */
  options?: { key: string; label: string; values: [string, string][] }[];
  cols: BcCol[];
  groupBy?: string[];
  /** Cột tô đỏ khi giá trị âm */
  warn?: string;
  /** Có lọc theo kho (mặc định có với báo cáo dược) */
  kho?: boolean;
  /** Có ô tìm (tên / mã) */
  search?: boolean;
  /** Dòng ghi chú dưới tiêu đề */
  note?: string;
  /** Đường dẫn API khác `kind` (nhiều form WinSoft dùng chung 1 API) */
  api?: string;
  /** Tham số cố định gửi kèm */
  fixed?: Record<string, string>;
};

/** Định dạng 1 ô theo kiểu cột. */
export function fmtCell(c: BcCol, v: unknown): string {
  if (v == null || v === '') return '';
  if (c.kind === 'money') return Math.round(Number(v) || 0).toLocaleString('vi-VN');
  if (c.kind === 'num') return (Math.round(Number(v) * 1000) / 1000).toLocaleString('vi-VN');
  if (c.kind === 'pct') return `${Number(v).toLocaleString('vi-VN')}%`;
  if (c.kind === 'date') return String(v).slice(0, 10).split('-').reverse().join('/');
  if (c.kind === 'datetime') {
    const d = new Date(String(v));
    return Number.isNaN(d.getTime()) ? String(v) : `${d.toLocaleDateString('vi-VN')} ${d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return String(v);
}

/** Tổng các cột có sum (tính trên dòng đang hiển thị). */
export function sumCols(cols: BcCol[], rows: Row[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of cols) if (c.sum) out[c.field] = Math.round(rows.reduce((a, r) => a + (Number(r[c.field]) || 0), 0) * 100) / 100;
  return out;
}
