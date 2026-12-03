import { Alert, Badge, Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { reconcileHoSo, summarize, type HoSoReconcile } from '@viethuong/bhyt-calc';
import React, { useMemo, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { doiSoatXml130 } from '../lib/legacy-api';

/**
 * BHYT › Đối soát tiền BHYT (HIS ↔ WinSoft) — tiêu chí nghiệm thu A4: tính lại theo quy tắc HIS mới
 * (mức hưởng, ngưỡng 15% lương cơ sở theo ngày, quỹ trả / cùng chi trả / tự trả từng dòng, tổng XML1)
 * rồi so với số WinSoft đã xuất XML 130. Chỉ đọc WinSoft.
 */
const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const vnd = (n: number): string => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const d12 = (v: string): string => (v.length >= 8 ? `${v.slice(6, 8)}/${v.slice(4, 6)}/${v.slice(0, 4)}` : v);
const ST: Record<HoSoReconcile['status'], { text: string; color: string }> = {
  khop: { text: 'Khớp', color: '#047857' },
  'lam-tron': { text: 'Lệch làm tròn ≤1đ', color: '#a16207' },
  lech: { text: 'LỆCH', color: '#b91c1c' },
};

type Row = { id: string; maLk: string; ngay: string; tongBh: string; muc: string; tt: React.ReactNode; ly: string };

export function DoiSoatBhytPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [from, setFrom] = useState(iso(new Date(Date.now() - 6 * 86400000)));
  const [to, setTo] = useState(iso(new Date()));
  const [list, setList] = useState<HoSoReconcile[]>();
  const [filter, setFilter] = useState<'all' | 'lech' | 'lam-tron' | 'khop'>('lech');
  const [sel, setSel] = useState<string>();
  const [busy, setBusy] = useState<string>();

  const run = async (): Promise<void> => {
    if (!code) return;
    setBusy('Đang đọc XML 130 WinSoft...');
    setList(undefined);
    try {
      const r = await doiSoatXml130(code, from, to);
      if (!r.ok) throw new Error(r.error);
      setBusy('Đang tính lại...');
      setList((r.hoSo || []).map((h) => reconcileHoSo(h.maLk, h)));
      setSel(undefined);
    } catch (e) {
      showNotification({ color: 'red', title: 'Đối soát', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const sum = useMemo(() => (list ? summarize(list) : undefined), [list]);
  const shown = (list || []).filter((r) => filter === 'all' || r.status === filter);
  const cur = list?.find((r) => r.maLk === sel);
  const rows: Row[] = shown.map((r) => ({
    id: r.maLk,
    maLk: r.maLk,
    ngay: d12(r.ngay),
    tongBh: vnd(r.tongBh),
    muc: `${r.mucHuong.winsoft.join('/') || '?'} | ${r.mucHuong.his}`,
    tt: <span style={{ color: ST[r.status].color, fontWeight: 600 }}>{ST[r.status].text}</span>,
    ly: r.reasons[0] || (r.lines.length ? `${r.lines.length} dòng lệch` : r.totals.length ? 'Lệch tổng XML1' : ''),
  }));
  const cols: WsColumn<Row>[] = [
    { field: 'maLk', caption: 'MA_LK', width: 150 },
    { field: 'ngay', caption: 'Ngày ra', width: 80 },
    { field: 'tongBh', caption: 'Tổng BH', width: 100, align: 'right' },
    { field: 'muc', caption: 'Mức hưởng WS | HIS', width: 110, align: 'center' },
    { field: 'tt', caption: 'Kết quả', width: 120 },
    { field: 'ly', caption: 'Ghi chú', width: 360 },
  ];
  const exportCsv = (): void => {
    if (!list) return;
    const lines = ['MA_LK;Ngày ra;Kết quả;Mức hưởng WinSoft;Mức hưởng HIS;Bảng;STT;Mã;Trường;WinSoft;HIS;Chênh;Ghi chú'];
    for (const r of list) {
      const base = [r.maLk, d12(r.ngay), ST[r.status].text, r.mucHuong.winsoft.join('/'), r.mucHuong.his];
      if (!r.lines.length && !r.totals.length) lines.push([...base, '', '', '', '', '', '', '', r.reasons.join(' | ')].join(';'));
      for (const d of r.lines) lines.push([...base, d.table, d.stt, d.ma, d.field, d.winsoft, d.his, d.delta, r.reasons.join(' | ')].join(';'));
      for (const d of r.totals) lines.push([...base, 'XML1', '', '', d.field, d.winsoft, d.his, d.delta, r.reasons.join(' | ')].join(';'));
    }
    const blob = new Blob([`﻿${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `doi-soat-bhyt_${code}_${from}_${to}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const pct = (n: number): string => (sum?.tong ? `${((n * 100) / sum.tong).toFixed(1)}%` : '');

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 1100, height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 40px)', minHeight: 540 }}>
      <WsGroup title="Đối soát tiền BHYT — HIS mới tính lại so với XML 130 WinSoft" bodyStyle={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Group gap={8}>
          <Text size="xs">Từ</Text>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Text size="xs">đến</Text>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void run()} disabled={!!busy}>
            Đối soát
          </button>
          <button type="button" style={BTN} onClick={exportCsv} disabled={!list?.length}>
            Xuất chi tiết (CSV)
          </button>
          {busy ? (
            <Text size="xs" c="dimmed">
              {busy}
            </Text>
          ) : null}
        </Group>
        {sum ? (
          <Group gap={6}>
            <Badge variant="light" color="gray">
              {sum.tong} hồ sơ
            </Badge>
            <Badge variant="light" color="teal">
              Khớp {sum.khop} ({pct(sum.khop)})
            </Badge>
            <Badge variant="light" color="yellow">
              Làm tròn {sum.lamTron} ({pct(sum.lamTron)})
            </Badge>
            <Badge variant="light" color="red">
              Lệch {sum.lech} ({pct(sum.lech)})
            </Badge>
            <Text size="xs" c={sum.tong >= 500 ? 'teal.8' : 'dimmed'}>
              {sum.tong >= 500 ? 'Đủ mẫu ≥ 500 MA_LK (tiêu chí A4)' : `Cần ≥ 500 MA_LK cho tiêu chí A4 (còn ${500 - sum.tong})`}
            </Text>
          </Group>
        ) : null}
        {sum && (Object.keys(sum.nguyenNhan).length || Object.keys(sum.truongLech).length) ? (
          <Alert p={6} color="orange">
            <Text size="xs">
              <b>Nguyên nhân:</b>{' '}
              {Object.entries(sum.nguyenNhan)
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => `${k} (${v})`)
                .join(' · ') || '—'}
              <br />
              <b>Trường lệch &gt; 1đ:</b>{' '}
              {Object.entries(sum.truongLech)
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => `${k}: ${v}`)
                .join(' · ') || '—'}
            </Text>
          </Alert>
        ) : null}
        <Group gap={10}>
          {(['lech', 'lam-tron', 'khop', 'all'] as const).map((k) => (
            <label key={k} style={{ fontSize: 12 }}>
              <input type="radio" checked={filter === k} onChange={() => setFilter(k)} /> {{ lech: 'Lệch', 'lam-tron': 'Làm tròn', khop: 'Khớp', all: 'Tất cả' }[k]}
            </label>
          ))}
        </Group>
      </WsGroup>
      <Box style={{ display: 'flex', gap: 4, flex: 1, minHeight: 0 }}>
        <Box style={{ flex: 1, minWidth: 0 }}>
          <WsGrid columns={cols} rows={rows} height="100%" rowKey={(r) => r.id} selectedKey={sel} onRowClick={(r) => setSel(r.id)} emptyText={busy || (list ? 'Không có hồ sơ' : 'Chọn khoảng ngày rồi bấm Đối soát')} />
        </Box>
        <WsGroup title={cur ? `Chi tiết ${cur.maLk}` : 'Chi tiết'} style={{ width: 520, flex: 'none' }} bodyStyle={{ padding: 6, overflow: 'auto', fontSize: 12 }}>
          {cur ? (
            <>
              <div>
                Mức hưởng thẻ: <b>{cur.mucHuong.the}%</b>
                {cur.mucHuong.theFound ? '' : ' (mã đầu thẻ chưa có trong RateBHYT)'} · Tổng BH {vnd(cur.tongBh)} · Ngưỡng 15% LCS {vnd(cur.mucHuong.nguong)} → HIS áp{' '}
                <b>{cur.mucHuong.his}%</b>, WinSoft {cur.mucHuong.winsoft.join('/')}%
              </div>
              {cur.reasons.map((x) => (
                <div key={x} style={{ color: '#b91c1c' }}>
                  • {x}
                </div>
              ))}
              {cur.totals.length ? (
                <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 6 }}>
                  <tbody>
                    <tr style={{ background: '#eef3fa' }}>
                      <th style={{ textAlign: 'left' }}>XML1</th>
                      <th>WinSoft</th>
                      <th>HIS</th>
                      <th>Chênh</th>
                    </tr>
                    {cur.totals.map((d) => (
                      <tr key={d.field}>
                        <td>{d.field}</td>
                        <td style={{ textAlign: 'right' }}>{vnd(d.winsoft)}</td>
                        <td style={{ textAlign: 'right' }}>{vnd(d.his)}</td>
                        <td style={{ textAlign: 'right', color: d.rounding ? '#a16207' : '#b91c1c' }}>{vnd(d.delta)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              {cur.lines.length ? (
                <table style={{ borderCollapse: 'collapse', width: '100%', marginTop: 6 }}>
                  <tbody>
                    <tr style={{ background: '#eef3fa' }}>
                      <th style={{ textAlign: 'left' }}>Dòng</th>
                      <th>Trường</th>
                      <th>WinSoft</th>
                      <th>HIS</th>
                      <th>Chênh</th>
                    </tr>
                    {cur.lines.map((d, i) => (
                      <tr key={i} title={d.ten}>
                        <td>
                          {d.table}#{d.stt} {d.ma}
                        </td>
                        <td>{d.field}</td>
                        <td style={{ textAlign: 'right' }}>{vnd(d.winsoft)}</td>
                        <td style={{ textAlign: 'right' }}>{vnd(d.his)}</td>
                        <td style={{ textAlign: 'right', color: d.rounding ? '#a16207' : '#b91c1c' }}>{vnd(d.delta)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : !cur.totals.length && !cur.reasons.length ? (
                <div style={{ color: '#047857', marginTop: 6 }}>Mọi dòng và tổng đều khớp.</div>
              ) : null}
            </>
          ) : (
            <Text c="dimmed">Chọn một hồ sơ.</Text>
          )}
        </WsGroup>
      </Box>
    </Box>
  );
}
