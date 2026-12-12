// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0

import { Alert, Badge, Button, Checkbox, Group, Paper, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, TextInput, Textarea, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { wsBv01Huy, wsBv01Luu, wsBv01Queue, wsBv01Xem } from '../lib/legacy-api';
import type { WsBv01Edit, WsBv01HoSo, WsBv01Phase, WsBv01Row } from '../lib/legacy-api';

const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');
const dmy = (v: string): string => (v ? v.slice(0, 10).split('-').reverse().join('/') + (v.length > 10 ? ` ${v.slice(11, 16)}` : '') : '');
const PHASE: { value: WsBv01Phase; label: string }[] = [
  { value: 'cho', label: 'Chờ duyệt' },
  { value: 'duyet', label: 'Đã duyệt' },
  { value: 'gui', label: 'Đã gửi cổng' },
];
// QĐ 130: KET_QUA_DTRI / MA_LOAI_RV
const KQDT = [
  { value: '1', label: '1 - Khỏi' },
  { value: '2', label: '2 - Đỡ' },
  { value: '3', label: '3 - Không thay đổi' },
  { value: '4', label: '4 - Nặng hơn' },
  { value: '5', label: '5 - Tử vong' },
];
const TTRV = [
  { value: '1', label: '1 - Ra viện' },
  { value: '2', label: '2 - Chuyển tuyến' },
  { value: '3', label: '3 - Trốn viện' },
  { value: '4', label: '4 - Xin ra viện' },
];
type Gio = Record<string, { yl?: string; kq?: string; th?: string }>;

/**
 * Kiểm, duyệt mẫu BV01 trên DB WinSoft — như frmConfirmReportBV01_GDBH_130 (dựng hồ sơ, kiểm tra, lưu / hủy qua SP WinSoft).
 * @returns Màn hình kiểm duyệt BV01.
 */
export function WinsoftBv01Panel(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [phase, setPhase] = useState<WsBv01Phase>('cho');
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<WsBv01Row[]>([]);
  const [filter, setFilter] = useState('');
  const [cur, setCur] = useState<WsBv01Row | null>(null);
  const [hs, setHs] = useState<WsBv01HoSo | null>(null);
  const [dateOut, setDateOut] = useState('');
  const [edit, setEdit] = useState<WsBv01Edit>({});
  const [boDv, setBoDv] = useState<string[]>([]);
  const [boThuoc, setBoThuoc] = useState<string[]>([]);
  const [gio, setGio] = useState<Gio>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [loi, setLoi] = useState<string[]>([]);

  const load = useCallback(() => {
    if (!code) {return;}
    wsBv01Queue(code, { from, to, phase })
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, [code, from, to, phase]);
  useEffect(() => {
    load();
  }, [load]);

  const xem = useCallback(
    async (r: WsBv01Row, p: { dateOut?: string; boDv?: string[]; boThuoc?: string[] } = {}): Promise<void> => {
      if (!code) {return;}
      setError(undefined);
      setBusy(true);
      try {
        const h = await wsBv01Xem(code, { patientReceiveId: r.patientReceiveId, ...p });
        setHs(h);
        if (h && !p.dateOut) {setDateOut(h.hdr.dateOut);}
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [code]
  );
  const open = (r: WsBv01Row): void => {
    setCur(r);
    setHs(null);
    setEdit({});
    setBoDv([]);
    setBoThuoc([]);
    setGio({});
    setLoi([]);
    setDateOut('');
    if (phase === 'cho') {xem(r).catch(() => undefined);}
  };
  const toggle = (kind: 'dv' | 'thuoc', key: string): void => {
    if (!cur) {return;}
    const list = kind === 'dv' ? boDv : boThuoc;
    const next = list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
    if (kind === 'dv') {setBoDv(next);}
    else {setBoThuoc(next);}
    xem(cur, { dateOut, boDv: kind === 'dv' ? next : boDv, boThuoc: kind === 'thuoc' ? next : boThuoc }).catch(() => undefined);
  };
  const setG = (key: string, k: 'yl' | 'kq', v: string): void => setGio((g) => ({ ...g, [key]: { ...g[key], [k]: v } }));

  const luu = async (confirm = false): Promise<void> => {
    if (!code || !cur || !hs) {return;}
    setBusy(true);
    setLoi([]);
    try {
      const r = await wsBv01Luu(code, { patientReceiveId: cur.patientReceiveId, dateOut, shiftWork: hs.hdr.shiftWork, edit, boDv, boThuoc, gio, confirm });
      if (r.saved) {
        showNotification({ color: 'green', message: `Đã lưu BV01 ${r.reportId} (${r.dv ?? 0} DV, ${r.thuoc ?? 0} thuốc, ${r.kqCls ?? 0} KQ CLS)` });
        setCur(null);
        setHs(null);
        load();
      } else if (r.needConfirm?.length) {
        if (window.confirm(r.needConfirm.join('\n\n'))) {await luu(true);}
      } else {setLoi(r.loi || ['Lưu không thành công']);}
    } catch (e) {
      setLoi([(e as Error).message]);
    } finally {
      setBusy(false);
    }
  };
  const huy = async (r: WsBv01Row): Promise<void> => {
    if (!code || !r.reportId) {return;}
    if (!window.confirm(`Hủy duyệt BV01 ${r.reportId} của ${r.patientName}?`)) {return;}
    setBusy(true);
    try {
      const o = await wsBv01Huy(code, r.reportId);
      if (o.saved) {
        showNotification({ color: 'green', message: `Đã hủy BV01 ${r.reportId}` });
        setCur(null);
        load();
      } else {setLoi(o.loi || ['Hủy không thành công']);}
    } catch (e) {
      setLoi([(e as Error).message]);
    } finally {
      setBusy(false);
    }
  };

  const shown = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return f ? rows.filter((r) => `${r.patientCode} ${r.patientName} ${r.maLk}`.toLowerCase().includes(f)) : rows;
  }, [rows, filter]);
  const h = hs?.hdr;
  const val = <K extends keyof WsBv01Edit>(k: K): WsBv01Edit[K] => (k in edit ? edit[k] : h?.[k]);
  const setE = <K extends keyof WsBv01Edit>(k: K, v: WsBv01Edit[K]): void => setEdit((e) => ({ ...e, [k]: v }));

  return (
    <Stack gap="xs" p="xs">
      <Group justify="space-between">
        <Title order={4}>Kiểm, duyệt mẫu BV01 (WinSoft)</Title>
        <Text size="xs" c="dimmed">
          Ghi vào DB WinSoft qua stored procedure · <Link to="/giam-dinh/winsoft">Xem BV01 đã lưu</Link>
        </Text>
      </Group>
      {error && <Alert color="red">{error}</Alert>}
      <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="xs">
        <Paper withBorder p="xs">
          <Stack gap={6}>
            <SegmentedControl size="xs" value={phase} onChange={(v) => { setPhase(v as WsBv01Phase); setCur(null); setHs(null); }} data={PHASE} />
            <Group gap={4} grow>
              <TextInput size="xs" type="date" label="Từ ngày" value={from} onChange={(e) => setFrom(e.currentTarget.value)} />
              <TextInput size="xs" type="date" label="Đến ngày" value={to} onChange={(e) => setTo(e.currentTarget.value)} />
            </Group>
            <Group gap={4}>
              <TextInput size="xs" style={{ flex: 1 }} placeholder="Mã BN / tên / MA_LK" value={filter} onChange={(e) => setFilter(e.currentTarget.value)} />
              <Button size="xs" variant="default" onClick={load}>Tải lại</Button>
            </Group>
            <Text size="xs" c="dimmed">{shown.length} hồ sơ</Text>
            <ScrollArea h={560}>
              <Table striped highlightOnHover fz="xs" verticalSpacing={2}>
                <Table.Thead>
                  <Table.Tr><Table.Th>Mã BN</Table.Th><Table.Th>Họ tên</Table.Th><Table.Th>Năm</Table.Th><Table.Th>Ngày</Table.Th>{phase !== 'cho' && <Table.Th />}</Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {shown.map((r) => (
                    <Table.Tr key={`${r.patientReceiveId}-${r.reportId}`} onClick={() => open(r)} style={{ cursor: 'pointer', background: cur === r ? 'var(--mantine-color-blue-1)' : undefined }}>
                      <Table.Td>{r.patientCode}</Table.Td>
                      <Table.Td>{r.patientName}{r.checkIn && <Badge size="xs" ml={4}>TT</Badge>}</Table.Td>
                      <Table.Td>{r.birthYear || ''}</Table.Td>
                      <Table.Td>{dmy(r.date)}</Table.Td>
                      {phase !== 'cho' && (
                        <Table.Td>
                          <Button size="compact-xs" color="red" variant="light" disabled={busy} onClick={(e) => { e.stopPropagation(); huy(r).catch(() => undefined); }}>Hủy duyệt</Button>
                        </Table.Td>
                      )}
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
          </Stack>
        </Paper>
        <Paper withBorder p="xs" style={{ gridColumn: 'span 2' }}>
          {!cur && <Text size="sm" c="dimmed">Chọn hồ sơ bên trái{phase !== 'cho' ? ' — hồ sơ đã duyệt chỉ hủy duyệt được; xem chi tiết ở "Xem BV01 đã lưu"' : ''}.</Text>}
          {cur && phase !== 'cho' && <Text size="sm">BV01 {cur.reportId} · {cur.patientName} — đã {cur.sendFile === 2 ? 'gửi cổng giám định' : 'duyệt'}.</Text>}
          {cur && phase === 'cho' && busy && !hs && <Text size="sm">Đang dựng hồ sơ…</Text>}
          {cur && h && hs && phase === 'cho' && (
            <Stack gap={6}>
              <Group gap="md">
                <Text fw={600}>{h.patientName}</Text>
                <Text size="sm">{h.gender} · {h.birthYear}</Text>
                <Text size="sm">Thẻ {h.serial} ({dmy(h.cardFrom)} – {dmy(h.cardTo)}) · KCBBĐ {h.kcbbd} {h.kcbbdName}</Text>
                <Badge color={h.checkIn ? 'green' : 'orange'}>{h.checkIn ? 'Đã check thông tuyến' : 'Chưa check thông tuyến'}</Badge>
                <Badge variant="light">BHYT {h.rateBhyt}%</Badge>
              </Group>
              <Group gap="xs" grow>
                <TextInput size="xs" label="Vào viện" value={dmy(h.dateInto)} readOnly />
                <TextInput size="xs" label="Khám bệnh" value={dmy(h.ngayKb)} readOnly />
                <TextInput size="xs" type="datetime-local" label="Ra viện" value={dateOut} onChange={(e) => setDateOut(e.currentTarget.value)} onBlur={() => xem(cur, { dateOut, boDv, boThuoc }).catch(() => undefined)} />
                <TextInput size="xs" label="Lý do vào viện" value={val('lyDoVv') ?? ''} onChange={(e) => setE('lyDoVv', e.currentTarget.value)} />
              </Group>
              <Group gap="xs" grow>
                <TextInput size="xs" label="ICD10" value={val('icd10') ?? ''} onChange={(e) => setE('icd10', e.currentTarget.value.toUpperCase())} />
                <TextInput size="xs" label="Tên bệnh chính" style={{ flex: 3 }} value={val('icd10Name') ?? ''} onChange={(e) => setE('icd10Name', e.currentTarget.value)} />
                <Select size="xs" label="Kết quả điều trị" data={KQDT} value={String(val('kqdt') ?? '')} onChange={(v) => setE('kqdt', Number(v))} />
                <Select size="xs" label="Tình trạng ra viện" data={TTRV} value={String(val('ttrv') ?? '')} onChange={(v) => setE('ttrv', Number(v))} />
              </Group>
              {h.kem.length > 0 && <Text size="xs">Bệnh kèm: {h.kem.map((k) => `${k.icd} ${k.name}`).join('; ')}</Text>}
              <Group gap="xs" grow>
                <Textarea size="xs" label="Triệu chứng" autosize maxRows={3} value={val('symptoms') ?? ''} onChange={(e) => setE('symptoms', e.currentTarget.value)} />
                <Textarea size="xs" label="Chẩn đoán" autosize maxRows={3} value={val('diagnosis') ?? ''} onChange={(e) => setE('diagnosis', e.currentTarget.value)} />
                <Textarea size="xs" label="Điều trị" autosize maxRows={3} value={val('treatments') ?? ''} onChange={(e) => setE('treatments', e.currentTarget.value)} />
                <Textarea size="xs" label="Lời dặn" autosize maxRows={3} value={val('advices') ?? ''} onChange={(e) => setE('advices', e.currentTarget.value)} />
              </Group>
              <Text size="xs" fw={600}>Dịch vụ kỹ thuật ({hs.dv.length})</Text>
              <ScrollArea h={180}>
                <Table fz="xs" verticalSpacing={1} striped>
                  <Table.Thead>
                    <Table.Tr><Table.Th /><Table.Th>Mã BHYT</Table.Th><Table.Th>Tên DV</Table.Th><Table.Th>SL</Table.Th><Table.Th>Đơn giá</Table.Th><Table.Th>TL%</Table.Th><Table.Th>Thành tiền</Table.Th><Table.Th>BHYT trả</Table.Th><Table.Th>Y lệnh</Table.Th><Table.Th>Kết quả</Table.Th><Table.Th>BS / CCHN</Table.Th></Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {hs.dv.map((x) => (
                      <Table.Tr key={x.key} style={{ opacity: x.chon ? 1 : 0.45 }}>
                        <Table.Td><Checkbox size="xs" checked={x.chon} onChange={() => toggle('dv', x.key)} /></Table.Td>
                        <Table.Td>{x.codePk}</Table.Td>
                        <Table.Td>{x.name}</Table.Td>
                        <Table.Td>{x.qty}</Table.Td>
                        <Table.Td>{money(x.price)}</Table.Td>
                        <Table.Td>{x.rate}</Table.Td>
                        <Table.Td>{money(x.amount)}</Table.Td>
                        <Table.Td>{money(x.bhytPay)}</Table.Td>
                        <Table.Td><input type="datetime-local" style={{ fontSize: 11 }} value={gio[x.key]?.yl ?? x.ngayYl} onChange={(e) => setG(x.key, 'yl', e.currentTarget.value)} /></Table.Td>
                        <Table.Td><input type="datetime-local" style={{ fontSize: 11 }} value={gio[x.key]?.kq ?? x.ngayKq} onChange={(e) => setG(x.key, 'kq', e.currentTarget.value)} /></Table.Td>
                        <Table.Td style={{ color: x.maCchn ? undefined : 'red' }}>{x.doctor} {x.maCchn || '(thiếu CCHN)'}</Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
              <Text size="xs" fw={600}>Thuốc, vật tư ({hs.thuoc.length})</Text>
              <ScrollArea h={160}>
                <Table fz="xs" verticalSpacing={1} striped>
                  <Table.Thead>
                    <Table.Tr><Table.Th /><Table.Th>Mã BHYT</Table.Th><Table.Th>Tên thuốc</Table.Th><Table.Th>ĐVT</Table.Th><Table.Th>SL</Table.Th><Table.Th>Đơn giá</Table.Th><Table.Th>Thành tiền</Table.Th><Table.Th>BHYT trả</Table.Th><Table.Th>Liều dùng</Table.Th><Table.Th>Y lệnh</Table.Th></Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {hs.thuoc.map((x) => (
                      <Table.Tr key={x.key} style={{ opacity: x.chon ? 1 : 0.45 }}>
                        <Table.Td><Checkbox size="xs" checked={x.chon} onChange={() => toggle('thuoc', x.key)} /></Table.Td>
                        <Table.Td>{x.codePk}</Table.Td>
                        <Table.Td>{x.name}{x.anBv01 && <Badge size="xs" color="orange" ml={4}>ẩn BV01</Badge>}</Table.Td>
                        <Table.Td>{x.unit}</Table.Td>
                        <Table.Td>{x.qty}</Table.Td>
                        <Table.Td>{money(x.price)}</Table.Td>
                        <Table.Td>{money(x.amount)}</Table.Td>
                        <Table.Td>{money(x.bhytPay)}</Table.Td>
                        <Table.Td>{x.lieuDung}</Table.Td>
                        <Table.Td><input type="datetime-local" style={{ fontSize: 11 }} value={gio[x.key]?.yl ?? x.ngayYl} onChange={(e) => setG(x.key, 'yl', e.currentTarget.value)} /></Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
              <Group gap="lg">
                <Text size="sm">Tổng chi phí: <b>{money(hs.tong.tongChiPhi)}</b></Text>
                <Text size="sm">Trong phạm vi BH: <b>{money(hs.tong.tongBh)}</b></Text>
                <Text size="sm">BHYT trả: <b>{money(hs.tong.bhytTra)}</b></Text>
                <Text size="sm">BN cùng chi trả: <b>{money(hs.tong.bnTra)}</b></Text>
                {hs.tong.phuThu > 0 && <Text size="sm">Phụ thu: <b>{money(hs.tong.phuThu)}</b></Text>}
              </Group>
              {hs.kiemTra.loi.length > 0 && <Alert color="red" p={6}>{hs.kiemTra.loi.map((m) => <div key={m}>{m}</div>)}</Alert>}
              {hs.kiemTra.hoi.length > 0 && <Alert color="yellow" p={6}>{hs.kiemTra.hoi.map((m) => <div key={m}>{m}</div>)}</Alert>}
              {loi.length > 0 && <Alert color="red" p={6} title="Không lưu được">{loi.map((m) => <div key={m}>{m}</div>)}</Alert>}
              <Group>
                <Button size="xs" loading={busy} onClick={() => { luu().catch(() => undefined); }}>Lưu BV01</Button>
                <Button size="xs" variant="default" disabled={busy} onClick={() => { xem(cur, { dateOut, boDv, boThuoc }).catch(() => undefined); }}>Tính lại</Button>
              </Group>
            </Stack>
          )}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}

export function Bv01Switch({ fallback }: { fallback: React.ReactNode }): React.JSX.Element {
  const ws = useWinsoftMenu();
  return ws.allowed ? <WinsoftBv01Panel /> : <>{fallback}</>;
}
