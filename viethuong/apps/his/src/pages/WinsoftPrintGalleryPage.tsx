import { Box, Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useEffect, useMemo, useState } from 'react';
import { WsGroup } from '../components/winsoft-ui';
import { wsPrintLayout, wsPrintLayoutList, type WsPrintLayoutInfo } from '../lib/legacy-api';
import { renderWinsoftPrint, type PrintLayout } from '../lib/winsoft-print';

/**
 * Danh mục 353 mẫu in WinSoft (rpt_*) đã chuyển sang bố cục HIS — xem trước bố cục để đối chiếu với WinSoft.
 * Xem trước dùng dữ liệu mẫu: mỗi trường hiện tên trường trong ngoặc vuông; in với số liệu thật từ màn báo cáo.
 */
export function WinsoftPrintGalleryPage(): React.JSX.Element {
  const [list, setList] = useState<WsPrintLayoutInfo[]>([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState('');
  const [layout, setLayout] = useState<PrintLayout>();
  useEffect(() => {
    wsPrintLayoutList()
      .then((r) => setList(r.layouts || []))
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, []);
  useEffect(() => {
    setLayout(undefined);
    if (!sel) return;
    wsPrintLayout(sel)
      .then((r) => setLayout(r.layout))
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [sel]);
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return list.filter((l) => !k || l.name.toLowerCase().includes(k) || l.forms.some((f) => f.toLowerCase().includes(k)));
  }, [list, q]);
  const info = list.find((l) => l.name === sel);
  const html = useMemo(() => {
    if (!layout || !info) return '';
    const row: Record<string, unknown> = {};
    for (const f of info.fields) row[f.slice(f.lastIndexOf('.') + 1)] = `[${f.slice(f.lastIndexOf('.') + 1)}]`;
    const tables: Record<string, Record<string, unknown>[]> = {};
    for (const f of info.fields) if (f.includes('.')) tables[f.slice(0, f.indexOf('.'))] = [row];
    return renderWinsoftPrint(layout, Object.keys(tables).length ? tables : [row], {});
  }, [layout, info]);

  return (
    <Box style={{ display: 'flex', gap: 8, height: 'calc(100vh - 120px)' }}>
      <WsGroup title={`Mẫu in WinSoft (${list.length})`} style={{ width: 320 }} bodyStyle={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm mẫu / form..." style={{ height: 24, marginBottom: 4 }} />
        <Box style={{ overflow: 'auto', flex: 1, fontSize: 12 }}>
          {shown.map((l) => (
            <div
              key={l.name}
              onClick={() => setSel(l.name)}
              style={{ padding: '2px 4px', cursor: 'pointer', background: l.name === sel ? '#cde' : undefined }}
              title={l.forms.join(', ')}
            >
              {l.name}
              <span style={{ color: '#888' }}> · {l.paper}{l.landscape ? ' ngang' : ''}</span>
            </div>
          ))}
        </Box>
      </WsGroup>
      <WsGroup title={sel || 'Xem trước'} style={{ flex: 1 }} bodyStyle={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        {info ? (
          <Group gap={8} mb={4}>
            <Text size="xs">Form gọi: {info.forms.join(', ') || '(gọi động)'}</Text>
            <Text size="xs" c="dimmed">
              {info.fields.length} trường dữ liệu — in số liệu thật từ màn "Báo cáo WinSoft" của form đó (nút "In theo mẫu WinSoft").
            </Text>
          </Group>
        ) : null}
        {html ? <iframe title="preview" srcDoc={html} style={{ flex: 1, border: '1px solid #ccc', background: '#eee' }} /> : <Text c="dimmed" size="sm">Chọn một mẫu bên trái.</Text>}
      </WsGroup>
    </Box>
  );
}
