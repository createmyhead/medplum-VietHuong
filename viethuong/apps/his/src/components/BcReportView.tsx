/**
 * Khung báo cáo HIS mới kiểu WinSoft (đợt 6): danh sách báo cáo bên trái, thanh tham số (kỳ, kho, lọc),
 * lưới có nhóm + dòng tổng, In (A4 ngang) và Xuất Excel (CSV). Dùng chung cho báo cáo dược / viện phí / kê toa.
 */
import { Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { downloadCsv, openPrintHtml, toCsv } from '@viethuong/print-templates';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { fmtCell, sumCols, type BcKind, type BcResult, type Row } from '../lib/bc-common';
import { WsGrid, WsGroup } from './winsoft-ui';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const IN: React.CSSProperties = { height: 22, fontSize: 12, boxSizing: 'border-box' };
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const iso = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dmy = (s: string): string => s.split('-').reverse().join('/');

export function BcReportView(props: {
  kinds: BcKind[];
  kind: string;
  basePath: string;
  menuTitle: string;
  siteName: string;
  /** Danh sách kho (mã, tên) cho ô chọn kho */
  khos?: { code: string; name: string }[];
  load: (k: BcKind, params: Record<string, string | undefined>) => Promise<BcResult>;
  /** Ô tổng hợp nhỏ bên trên lưới (tùy báo cáo) */
  summary?: (k: BcKind, res: BcResult) => React.ReactNode;
}): React.JSX.Element {
  const nav = useNavigate();
  const meta = props.kinds.find((k) => k.kind === props.kind) || props.kinds[0];
  const now = new Date();
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [to, setTo] = useState(iso(now));
  const [kho, setKho] = useState('');
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState<Record<string, string>>({});
  const [res, setRes] = useState<BcResult | undefined>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRes(undefined);
    setOpts(Object.fromEntries((meta.options || []).map((o) => [o.key, o.values[0][0]])));
  }, [meta]);

  const run = async (): Promise<void> => {
    setBusy(true);
    try {
      const params: Record<string, string | undefined> = { ...opts, kho: kho || undefined, q: q.trim() || undefined };
      if (meta.range) Object.assign(params, { from, to });
      setRes(await props.load(meta, params));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const rows = res?.rows || [];
  const totals = useMemo(() => sumCols(meta.cols, rows), [meta, rows]);
  const sub = [
    meta.range ? `Từ ngày ${dmy(from)} đến ngày ${dmy(to)}` : `Đến thời điểm ${new Date().toLocaleString('vi-VN')}`,
    kho ? `Kho: ${props.khos?.find((k) => k.code === kho)?.name || kho}` : '',
    ...(meta.options || []).map((o) => o.values.find((v) => v[0] === (opts[o.key] ?? o.values[0][0]))?.[1] || ''),
  ]
    .filter(Boolean)
    .join(' · ');
  const totalRow = meta.cols.some((c) => c.sum);

  const print = (): void => {
    const head = `<tr><th>STT</th>${meta.cols.map((c) => `<th>${esc(c.caption)}</th>`).join('')}</tr>`;
    const body = rows
      .map((r, i) => `<tr><td class="c">${i + 1}</td>${meta.cols.map((c) => `<td${c.kind && c.kind !== 'date' && c.kind !== 'datetime' ? ' class="r"' : ''}>${esc(fmtCell(c, r[c.field]))}</td>`).join('')}</tr>`)
      .join('');
    const foot = totalRow
      ? `<tr><td></td>${meta.cols.map((c, i) => `<td class="r"><b>${c.sum ? esc(fmtCell(c, totals[c.field])) : i === 0 ? 'Tổng cộng' : ''}</b></td>`).join('')}</tr>`
      : '';
    openPrintHtml(
      `<html><head><meta charset="utf-8"><title>${esc(meta.title)}</title><style>@page{size:A4 landscape;margin:10mm}body{font:11px 'Times New Roman',serif}table{border-collapse:collapse;width:100%;margin:6px 0}td,th{border:1px solid #444;padding:2px 3px}h3{text-align:center;margin:4px}.c{text-align:center}.r{text-align:right}.sig{display:flex;justify-content:space-around;margin-top:16px;text-align:center}</style></head><body><b>${esc(props.siteName)}</b><h3>${esc(meta.title)}</h3><div class="c"><i>${esc(sub)}</i></div><table>${head}${body}${foot}</table><div class="sig"><div><b>Người lập biểu</b><br/><i>(Ký, ghi rõ họ tên)</i></div><div><i>Ngày ${now.getDate()} tháng ${now.getMonth() + 1} năm ${now.getFullYear()}</i><br/><b>Thủ trưởng đơn vị</b></div></div></body></html>`
    );
  };
  const excel = (): void =>
    downloadCsv(`${meta.kind}_${meta.range ? `${from}_${to}` : iso(now)}.csv`, toCsv(meta.cols.map((c) => c.caption), rows.map((r) => meta.cols.map((c) => fmtCell(c, r[c.field])))));

  return (
    <Box style={{ display: 'flex', gap: 6, alignItems: 'stretch' }}>
      <WsGroup title={props.menuTitle} style={{ width: 230, flex: 'none' }} bodyStyle={{ padding: 0 }}>
        {props.kinds.map((k) => (
          <div
            key={k.kind}
            onClick={() => nav(`${props.basePath}/${k.kind}`)}
            style={{ padding: '4px 8px', fontSize: 12, cursor: 'pointer', background: k.kind === meta.kind ? '#dbe8f8' : undefined, borderBottom: '1px solid #eef2f7' }}
          >
            {k.label}
          </div>
        ))}
      </WsGroup>
      <WsGroup
        style={{ flex: 1, minWidth: 0 }}
        title={`${meta.title}${res ? ` — ${rows.length} dòng` : ''}`}
        right={<Text size="xs" c="dimmed">WinSoft: {meta.winsoft} · dữ liệu HIS mới</Text>}
      >
        <Group gap={8} mb={4} wrap="wrap">
          {meta.range ? (
            <>
              <label style={{ fontSize: 12 }}>Từ ngày <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={{ ...IN, width: 130 }} /></label>
              <label style={{ fontSize: 12 }}>Đến ngày <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={{ ...IN, width: 130 }} /></label>
            </>
          ) : null}
          {meta.kho && props.khos ? (
            <label style={{ fontSize: 12 }}>
              Kho{' '}
              <select value={kho} onChange={(e) => setKho(e.target.value)} style={{ ...IN, width: 170 }}>
                <option value="">— Tất cả kho —</option>
                {props.khos.map((k) => (
                  <option key={k.code} value={k.code}>{k.name}</option>
                ))}
              </select>
            </label>
          ) : null}
          {(meta.options || []).map((o) => (
            <label key={o.key} style={{ fontSize: 12 }}>
              {o.label}{' '}
              <select value={opts[o.key] ?? o.values[0][0]} onChange={(e) => setOpts({ ...opts, [o.key]: e.target.value })} style={{ ...IN, width: 190 }}>
                {o.values.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </label>
          ))}
          {meta.search ? <input placeholder="Tìm mã / tên" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void run()} style={{ ...IN, width: 150 }} /> : null}
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void run()}>{busy ? 'Đang tải…' : 'Xem'}</button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={print}>In</button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={excel}>Xuất Excel</button>
        </Group>
        {meta.note ? <Text size="xs" c="dimmed" mb={4}>{meta.note}</Text> : null}
        {res && props.summary ? props.summary(meta, res) : null}
        <WsGrid
          height={540}
          rows={rows}
          rowKey={(_r, i) => String(i)}
          groupBy={meta.groupBy}
          emptyText={res ? 'Không có số liệu' : 'Chọn điều kiện rồi bấm Xem'}
          columns={meta.cols.map((c) => ({
            field: c.field,
            caption: c.caption,
            width: c.width,
            align: c.kind && c.kind !== 'date' && c.kind !== 'datetime' ? 'right' : undefined,
            render: (r: Row) => {
              const txt = fmtCell(c, r[c.field]);
              return meta.warn === c.field && Number(r[c.field]) < 0 ? <span style={{ color: '#c00', fontWeight: 600 }}>{txt}</span> : txt;
            },
          }))}
        />
        {totalRow && rows.length ? (
          <Box style={{ display: 'flex', gap: 16, fontSize: 12, padding: '4px 2px', borderTop: '1px solid #9db4d6', flexWrap: 'wrap' }}>
            <b>Tổng cộng:</b>
            {meta.cols.filter((c) => c.sum).map((c) => (
              <span key={c.field}>{c.caption}: <b>{fmtCell(c, totals[c.field])}</b></span>
            ))}
          </Box>
        ) : null}
      </WsGroup>
    </Box>
  );
}
