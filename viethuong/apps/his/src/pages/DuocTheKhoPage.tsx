import { Alert, Box, Group, Text } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { coreKhoList, listLots, theKho, type LotRow } from '../lib/duoc-phieu';
import { duocDmWinsoft } from '../lib/legacy-api';

/** Thẻ kho chi tiết (frmDuoc_TheKhoChiTiet) trên sổ kho HIS mới: tồn đầu, từng chứng từ nhập/xuất, tồn lũy kế. */
const DOC: Record<string, string> = {
  NHAP_NCC: 'Nhập NCC',
  HOAN_TRA_NCC: 'Trả NCC',
  CHUYEN_KHO: 'Chuyển kho',
  HOAN_TRA_KHO: 'Hoàn trả kho',
  DU_TRU: 'Cấp dự trù',
  XUAT_HAO_PHI: 'Hao phí KP',
  XUAT_NOI_BO: 'Nội bộ',
  XUAT_HUY: 'Xuất hủy',
  KIEM_KE: 'Kiểm kê',
};
const iso = (d: Date): string => d.toISOString().slice(0, 10);

export function DuocTheKhoPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [kho, setKho] = useState<{ code: string; name: string }[]>([]);
  const [wh, setWh] = useState('');
  const [q, setQ] = useState('');
  const [items, setItems] = useState<LotRow[]>([]);
  const [med, setMed] = useState<LotRow>();
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 864e5)));
  const [to, setTo] = useState(iso(new Date()));
  const [data, setData] = useState<Awaited<ReturnType<typeof theKho>>>();
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!code) return;
    Promise.all([duocDmWinsoft(code, 'kho').catch(() => ({ rows: [] })), coreKhoList(code).catch(() => [])]).then(([w, c]) => {
      const m = new Map<string, { code: string; name: string }>();
      for (const r of w.rows || []) m.set(String(r.code), { code: String(r.code), name: String(r.name) });
      for (const r of c) if (!m.has(r.code)) m.set(r.code, { code: r.code, name: r.code });
      setKho([...m.values()]);
      setWh((x) => x || [...m.keys()][0] || '');
    });
  }, [code]);
  useEffect(() => {
    if (!code || !wh) return;
    listLots(code, wh, q.trim(), true)
      .then((rs) => {
        const m = new Map<string, LotRow>();
        for (const r of rs) if (!m.has(r.medication_code)) m.set(r.medication_code, r);
        setItems([...m.values()]);
      })
      .catch((e: Error) => setErr(e.message));
  }, [code, wh, q]);
  useEffect(() => {
    if (!med || !wh) return;
    theKho(code, { warehouse: wh, medicationCode: med.medication_code, from, to })
      .then(setData)
      .catch((e: Error) => setErr(e.message));
  }, [code, wh, med, from, to]);

  return (
    <Box style={{ display: 'flex', gap: 6, height: 'calc(100vh - 120px)', fontSize: 12 }}>
      <WsGroup title="Thuốc trong kho" style={{ width: 340 }} bodyStyle={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <select value={wh} onChange={(e) => setWh(e.target.value)} style={{ height: 24, marginBottom: 4 }}>
          {kho.map((k) => (
            <option key={k.code} value={k.code}>
              {k.name}
            </option>
          ))}
        </select>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm thuốc..." style={{ height: 22, marginBottom: 4 }} />
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid
            height="100%"
            rows={items as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.medication_code)}
            selectedKey={med?.medication_code}
            onRowClick={(r) => setMed(r as unknown as LotRow)}
            columns={[
              { field: 'medication_code', caption: 'Mã', width: 80 },
              { field: 'medication_name', caption: 'Tên thuốc', width: 220 },
            ]}
          />
        </Box>
      </WsGroup>
      <WsGroup title={`THẺ KHO${med ? ` — ${med.medication_name || med.medication_code}` : ''}`} style={{ flex: 1 }} bodyStyle={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <Group gap={8} mb={4}>
          <Text size="xs">Từ ngày</Text>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Text size="xs">Đến ngày</Text>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          {data ? (
            <Text size="xs" fw={600}>
              Tồn đầu: {data.opening.toLocaleString('vi-VN')} · Tồn cuối: {data.closing.toLocaleString('vi-VN')}
            </Text>
          ) : null}
        </Group>
        {err ? (
          <Alert color="red" p={6}>
            <Text size="xs">{err}</Text>
          </Alert>
        ) : null}
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid
            height="100%"
            rows={(data?.rows || []) as unknown as Record<string, unknown>[]}
            emptyText={med ? 'Không có phát sinh' : 'Chọn thuốc bên trái'}
            columns={[
              { field: 'at', caption: 'Ngày giờ', width: 120 },
              { field: 'doc_type', caption: 'Loại', width: 110, render: (r) => DOC[String(r.doc_type)] || String(r.doc_type) },
              { field: 'doc_number', caption: 'Số chứng từ', width: 220 },
              { field: 'lot_number', caption: 'Số lô', width: 90 },
              { field: 'qty_in', caption: 'Nhập', width: 80, align: 'right', render: (r) => (Number(r.qty_in) ? Number(r.qty_in).toLocaleString('vi-VN') : '') },
              { field: 'qty_out', caption: 'Xuất', width: 80, align: 'right', render: (r) => (Number(r.qty_out) ? Number(r.qty_out).toLocaleString('vi-VN') : '') },
              { field: 'balance', caption: 'Tồn', width: 80, align: 'right', render: (r) => Number(r.balance).toLocaleString('vi-VN') },
            ]}
          />
        </Box>
      </WsGroup>
    </Box>
  );
}
