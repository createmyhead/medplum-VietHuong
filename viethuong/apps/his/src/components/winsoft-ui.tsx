/**
 * Khối giao diện kiểu WinSoft (DevExpress): GroupControl, lưới dày đặc có nhóm (group by) và double-click.
 * Dùng cho các màn parity — giữ bố cục / thứ tự cột / độ rộng cột như form gốc.
 */
import { Box, ScrollArea, Text } from '@mantine/core';
import React, { useMemo, useState } from 'react';

const BORDER = '1px solid #9db4d6';
const HEADER_BG = 'linear-gradient(#f3f7fd, #dbe6f5)';

export function WsGroup(props: {
  title: string;
  children: React.ReactNode;
  right?: React.ReactNode;
  style?: React.CSSProperties;
  bodyStyle?: React.CSSProperties;
}): React.JSX.Element {
  return (
    <Box style={{ border: BORDER, background: '#fff', display: 'flex', flexDirection: 'column', ...props.style }}>
      <Box
        style={{
          background: HEADER_BG,
          borderBottom: BORDER,
          padding: '2px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 22,
        }}
      >
        <Text size="xs" fw={700} c="#15428b">
          {props.title}
        </Text>
        {props.right}
      </Box>
      <Box style={{ padding: 6, flex: 1, minHeight: 0, ...props.bodyStyle }}>{props.children}</Box>
    </Box>
  );
}

export type WsColumn<T> = {
  /** Trường dữ liệu (FieldName WinSoft) */
  field: string;
  caption: string;
  width?: number;
  align?: 'left' | 'right' | 'center';
  render?: (row: T) => React.ReactNode;
};

type Props<T> = {
  columns: WsColumn<T>[];
  rows: T[];
  /** Nhóm theo các trường (như gridView.Columns[x].Group()) — theo thứ tự */
  groupBy?: string[];
  /** Hướng sắp xếp nhóm theo từng trường (mặc định asc) */
  groupDesc?: Record<string, boolean>;
  groupLabel?: Record<string, string>;
  onRowDoubleClick?: (row: T) => void;
  onRowClick?: (row: T) => void;
  rowKey?: (row: T, i: number) => string;
  height?: number | string;
  emptyText?: string;
  selectedKey?: string;
};

function cellText(v: unknown): string {
  if (v == null) return '';
  if (v instanceof Date) return formatWsDate(v);
  if (typeof v === 'boolean') return v ? '✓' : '';
  if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return formatWsDate(new Date(v));
  return String(v);
}

/** dd/MM/yyyy HH:mm như lưới WinSoft (bỏ giờ nếu 00:00). */
export function formatWsDate(d: Date): string {
  if (Number.isNaN(d.getTime())) return '';
  // Giờ SQL Server (không múi giờ) được mssql trả về dạng UTC → đọc theo UTC để giữ nguyên giờ gốc
  const p = (n: number): string => String(n).padStart(2, '0');
  const date = `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  const hh = d.getUTCHours();
  const mm = d.getUTCMinutes();
  return hh || mm ? `${date} ${p(hh)}:${p(mm)}` : date;
}

type Node<T> = { kind: 'group'; level: number; label: string; count: number; key: string } | { kind: 'row'; row: T; i: number };

export function groupRows<T extends Record<string, unknown>>(
  rows: T[],
  groupBy: string[] = [],
  groupDesc: Record<string, boolean> = {}
): Node<T>[] {
  const out: Node<T>[] = [];
  const walk = (list: { row: T; i: number }[], level: number, prefix: string): void => {
    if (level >= groupBy.length) {
      for (const x of list) out.push({ kind: 'row', row: x.row, i: x.i });
      return;
    }
    const f = groupBy[level];
    const buckets = new Map<string, { sort: unknown; items: { row: T; i: number }[] }>();
    for (const x of list) {
      const raw = x.row[f];
      const k = cellText(raw);
      if (!buckets.has(k)) buckets.set(k, { sort: raw instanceof Date ? raw.getTime() : typeof raw === 'string' && /^\d{4}-/.test(raw) ? Date.parse(raw) : raw, items: [] });
      buckets.get(k)!.items.push(x);
    }
    const keys = [...buckets.entries()].sort((a, b) => {
      const av = a[1].sort as never;
      const bv = b[1].sort as never;
      const c = av < bv ? -1 : av > bv ? 1 : 0;
      return groupDesc[f] ? -c : c;
    });
    for (const [label, b] of keys) {
      const key = `${prefix}/${label}`;
      out.push({ kind: 'group', level, label, count: b.items.length, key });
      walk(b.items, level + 1, key);
    }
  };
  walk(
    rows.map((row, i) => ({ row, i })),
    0,
    ''
  );
  return out;
}

export function WsGrid<T extends Record<string, unknown>>(props: Props<T>): React.JSX.Element {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const nodes = useMemo(
    () => groupRows(props.rows, props.groupBy, props.groupDesc),
    [props.rows, props.groupBy, props.groupDesc]
  );
  const totalWidth = props.columns.reduce((s, c) => s + (c.width ?? 100), 0);
  const indent = (props.groupBy?.length ?? 0) * 14;

  // Ẩn dòng thuộc nhóm đang thu gọn
  const finalNodes: Node<T>[] = [];
  let skipLevel: number | null = null;
  for (const n of nodes) {
    if (n.kind === 'group') {
      if (skipLevel != null && n.level > skipLevel) continue;
      skipLevel = null;
      finalNodes.push(n);
      if (collapsed.has(n.key)) skipLevel = n.level;
    } else if (skipLevel == null) {
      finalNodes.push(n);
    }
  }

  const th: React.CSSProperties = {
    background: HEADER_BG,
    borderRight: BORDER,
    borderBottom: BORDER,
    padding: '2px 4px',
    fontSize: 12,
    fontWeight: 600,
    color: '#15428b',
    textAlign: 'center',
    whiteSpace: 'nowrap',
    position: 'sticky',
    top: 0,
    zIndex: 1,
  };
  const td: React.CSSProperties = {
    borderRight: '1px solid #e3e9f2',
    borderBottom: '1px solid #e3e9f2',
    padding: '1px 4px',
    fontSize: 12,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  };

  return (
    <ScrollArea h={props.height ?? 400} type="auto" style={{ border: BORDER }}>
      <table style={{ borderCollapse: 'collapse', tableLayout: 'fixed', width: totalWidth + indent, minWidth: '100%' }}>
        <colgroup>
          {indent ? <col style={{ width: indent }} /> : null}
          {props.columns.map((c) => (
            <col key={c.field + c.caption} style={{ width: c.width ?? 100 }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {indent ? <th style={th} /> : null}
            {props.columns.map((c) => (
              <th key={c.field + c.caption} style={th}>
                {c.caption}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {finalNodes.length === 0 ? (
            <tr>
              <td colSpan={props.columns.length + (indent ? 1 : 0)} style={{ ...td, color: '#888', textAlign: 'center', padding: 8 }}>
                {props.emptyText ?? 'Không có dữ liệu'}
              </td>
            </tr>
          ) : (
            finalNodes.map((n, idx) => {
              if (n.kind === 'group') {
                const isCol = collapsed.has(n.key);
                const f = props.groupBy![n.level];
                return (
                  <tr
                    key={'g' + n.key}
                    onClick={() =>
                      setCollapsed((s) => {
                        const x = new Set(s);
                        if (x.has(n.key)) x.delete(n.key);
                        else x.add(n.key);
                        return x;
                      })
                    }
                    style={{ cursor: 'pointer', background: '#eef3fa' }}
                  >
                    <td colSpan={props.columns.length + 1} style={{ ...td, paddingLeft: 4 + n.level * 14, fontWeight: 600 }}>
                      {isCol ? '⊞' : '⊟'} {props.groupLabel?.[f] ?? f}: {n.label || '(trống)'} ({n.count})
                    </td>
                  </tr>
                );
              }
              const key = props.rowKey ? props.rowKey(n.row, n.i) : String(n.i);
              const sel = props.selectedKey != null && key === props.selectedKey;
              return (
                <tr
                  key={'r' + key + idx}
                  onClick={() => props.onRowClick?.(n.row)}
                  onDoubleClick={() => props.onRowDoubleClick?.(n.row)}
                  style={{
                    cursor: props.onRowDoubleClick || props.onRowClick ? 'pointer' : undefined,
                    background: sel ? '#c3d9f7' : idx % 2 ? '#f9fbfe' : '#fff',
                  }}
                >
                  {indent ? <td style={td} /> : null}
                  {props.columns.map((c) => (
                    <td key={c.field + c.caption} style={{ ...td, textAlign: c.align ?? 'left' }} title={cellText(n.row[c.field])}>
                      {c.render ? c.render(n.row) : cellText(n.row[c.field])}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </ScrollArea>
  );
}

/** Enter → chuyển ô kế tiếp (như KeyDown Enter/Tab của form WinSoft). */
export function focusNextOnEnter(e: React.KeyboardEvent<HTMLElement>): void {
  if (e.key !== 'Enter') return;
  const target = e.target as HTMLElement;
  if (target.tagName === 'BUTTON' || target.tagName === 'TEXTAREA') return;
  e.preventDefault();
  const form = e.currentTarget;
  const list = [...form.querySelectorAll<HTMLElement>('input:not([type=hidden]):not([disabled]), button[data-ws-default]')];
  const i = list.indexOf(target);
  if (i >= 0 && i < list.length - 1) list[i + 1].focus();
  else list[list.length - 1]?.click();
}
