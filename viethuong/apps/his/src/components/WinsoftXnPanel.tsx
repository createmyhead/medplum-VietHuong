// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0

import { Alert, Badge, Button, Checkbox, Group, Paper, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { wsXnDm, wsXnGet, wsXnHuy, wsXnLayMau, wsXnMay, wsXnQueue, wsXnTraKq     } from '../lib/legacy-api';
import type {WsXnChiSo, WsXnDm, WsXnPhieu, WsXnRow} from '../lib/legacy-api';

const vnNow = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
const today = (): string => vnNow().slice(0, 10);
const esc = (t: unknown): string => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STATUS_LABEL: Record<string, string> = { '0': 'Chờ lấy mẫu', '2': 'Đã lấy mẫu', '1': 'Có kết quả' };

/**
 * CheckNormalResult của WinSoft (giống gateway) — để tô đỏ ngay khi nhập.
 * @param value
 * @param gender
 * @param r
 */
export function batThuong(value: string, gender: number, r: Pick<WsXnChiSo, 'minMale' | 'maxMale' | 'minFemale' | 'maxFemale'>): boolean {
  const t = value.trim();
  if (!t || !/^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(t)) {return false;}
  const x = Number(t.replace(',', '.'));
  const [lo, hi] = gender === 1 ? [r.minMale, r.maxMale] : [r.minFemale, r.maxFemale];
  if (hi === 0 && x > lo) {return true;}
  if (lo === 0 && x < hi) {return false;}
  return x < lo || x > hi;
}

type Hdr = { stt: string; sampleAt: string; resultAt: string; doctorOrder: string | null; doctorResult: string | null; diagnosis: string; conclusion: string };

export function WinsoftXnPanel(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [dm, setDm] = useState<WsXnDm | null>(null);
  const [status, setStatus] = useState<'0' | '2' | '1'>('0');
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<WsXnRow[]>([]);
  const [filter, setFilter] = useState('');
  const [cur, setCur] = useState<WsXnRow | null>(null);
  const [phieu, setPhieu] = useState<WsXnPhieu | null>(null);
  const [hdr, setHdr] = useState<Hdr | null>(null);
  const [chon, setChon] = useState<Record<string, boolean>>({});
  const [may, setMay] = useState<Record<string, string | null>>({});
  const [vals, setVals] = useState<Record<string, string>>({});
  const [nhom, setNhom] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!code) {return;}
    wsXnDm(code).then(setDm).catch((e: Error) => setError(e.message));
  }, [code]);
  const load = useCallback(() => {
    if (!code) {return;}
    wsXnQueue(code, { from, to, status: Number(status) as 0 | 1 | 2 })
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, [code, from, to, status]);
  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  const open = async (r: WsXnRow): Promise<void> => {
    if (!code) {return;}
    setError(undefined);
    setCur(r);
    try {
      const p = await wsXnGet(code, { patientReceiveId: r.patientReceiveId, status: r.status, stt: r.stt, diagnosis: r.diagnosis, from, to });
      setPhieu(p);
      if (!p) {return;}
      const c0 = p.categories[0];
      setHdr({
        stt: p.stt || c0?.stt || r.stt || '',
        sampleAt: c0?.sampleAt && r.status ? c0.sampleAt : vnNow(),
        resultAt: c0?.resultAt || vnNow(),
        doctorOrder: c0?.doctorOrder || r.doctorOrder || null,
        doctorResult: c0?.doctorResult || (dm?.doctors.some((d) => d.code === dm.me?.code) || dm?.ktv.some((d) => d.code === dm.me?.code) ? dm?.me?.code || null : null),
        diagnosis: r.diagnosis,
        conclusion: c0?.conclusion || '',
      });
      setChon(Object.fromEntries(p.categories.map((c) => [c.code, true])));
      setMay(Object.fromEntries(p.categories.map((c) => [c.code, c.machineId ? String(c.machineId) : null])));
      setVals(Object.fromEntries(p.categories.flatMap((c) => c.rows.map((x) => [x.key, x.value]))));
      setNhom(p.categories[0]?.code || null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const shown = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return f ? rows.filter((r) => `${r.patientName} ${r.patientCode} ${r.stt}`.toLowerCase().includes(f)) : rows;
  }, [rows, filter]);
  const cat = phieu?.categories.find((c) => c.code === nhom) || null;
  const gender = phieu?.patient.gender ?? 0;

  const layKqMay = async (silent = false): Promise<void> => {
    if (!code || !phieu || !hdr) {return;}
    let n = 0;
    const next = { ...vals };
    for (const c of phieu.categories) {
      const m = Number(may[c.code]) || 0;
      if (!chon[c.code] || !m) {continue;}
      const r = await wsXnMay(code, { date: hdr.resultAt.slice(0, 10), stt: c.stt || hdr.stt, machineId: m });
      if (!r.ok) {
        if (!silent) {setError(r.error);}
        continue;
      }
      const map = new Map((r.values || []).map((v) => [v.testCode, v.value]));
      for (const x of c.rows) {if (x.machineParam && map.has(x.machineParam)) {(next[x.key] = map.get(x.machineParam) || ''), n++;}}
    }
    setVals(next);
    if (!silent) {showNotification({ color: n ? 'green' : 'yellow', message: n ? `Đã lấy ${n} chỉ số từ máy` : 'Máy chưa có kết quả cho barcode này' });}
  };

  const save = async (): Promise<void> => {
    if (!code || !phieu || !hdr || !cur) {return;}
    const cats = phieu.categories.filter((c) => chon[c.code]);
    if (!cats.length) {return setError('Chọn xét nghiệm trả kết quả!');}
    setBusy(true);
    setError(undefined);
    try {
      if (phieu.status === 0) {
        const r = await wsXnLayMau(code, {
          patientReceiveId: phieu.patient.patientReceiveId,
          stt: hdr.stt.trim(),
          sampleAt: hdr.sampleAt,
          orderDate: cur.orderDate,
          doctorOrder: hdr.doctorOrder || '',
          diagnosis: hdr.diagnosis,
          categories: cats.map((c) => ({ code: c.code, machineId: Number(may[c.code]) || 0 })),
        });
        showNotification({ color: 'green', message: `Đã lấy mẫu — ID mẫu ${r.stt} (${r.entries.length} nhóm)` });
        setStatus('2');
        setPhieu(null);
      } else {
        let abn = 0;
        for (const c of cats) {
          const r = await wsXnTraKq(code, {
            entryId: c.entryId,
            resultAt: hdr.resultAt,
            doctorResult: hdr.doctorResult || '',
            conclusion: hdr.conclusion,
            diagnosis: hdr.diagnosis,
            machineId: Number(may[c.code]) || 0,
            values: Object.fromEntries(c.rows.map((x) => [x.key, vals[x.key] ?? ''])),
          });
          abn += r.abnormal;
        }
        showNotification({ color: 'green', message: `Đã lưu kết quả ${cats.length} nhóm${abn ? ` — ${abn} chỉ số bất thường` : ''}` });
        if (phieu.status === 2) {
          setStatus('1');
          setPhieu(null);
        } else {await open(cur);}
      }
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const huy = async (): Promise<void> => {
    if (!code || !phieu || phieu.status === 0 || !cur) {return;}
    const cats = phieu.categories.filter((c) => chon[c.code] && c.entryId !== '0');
    if (!cats.length) {return setError('Chọn xét nghiệm cần hủy kết quả.');}
    const what = phieu.status === 1 ? 'hủy kết quả' : 'hủy mẫu';
    if (!window.confirm(`Bạn có chắc muốn ${what}:\n${cats.map((c) => `+ ID mẫu: ${c.stt} - ${c.name}`).join('\n')}`)) {return;}
    setBusy(true);
    setError(undefined);
    try {
      for (const c of cats) {await wsXnHuy(code, c.entryId);}
      showNotification({ color: 'green', message: `Đã ${what} ${cats.length} nhóm` });
      setPhieu(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const print = (): void => {
    if (!phieu || !hdr) {return;}
    const w = window.open('', '_blank', 'width=820,height=1000');
    if (!w) {return;}
    const p = phieu.patient;
    const body = phieu.categories
      .filter((c) => chon[c.code])
      .map(
        (c) =>
          `<tr><td colspan="4" class="g">${esc(c.name)}</td></tr>` +
          c.rows
            .map((x) => {
              const v = vals[x.key] ?? x.value;
              const red = batThuong(v, p.gender, x);
              return `<tr><td>${esc(x.name)}</td><td class="v"${red ? ' style="color:#c00;font-weight:bold"' : ''}>${esc(v)}</td><td>${esc(x.unit)}</td><td>${esc(p.gender === 1 ? x.rangeMale : x.rangeFemale)}</td></tr>`;
            })
            .join('')
      )
      .join('');
    const bs = [...(dm?.doctors || []), ...(dm?.ktv || [])].find((d) => d.code === hdr.doctorResult)?.name || '';
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Phiếu kết quả xét nghiệm</title><style>body{font-family:'Times New Roman',serif;font-size:14px;margin:24px 36px}h2{text-align:center;margin:8px 0 12px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:3px 6px}.g{font-weight:bold;background:#eee}.v{text-align:center}.sig{margin-top:28px;text-align:right}</style></head><body>
      <div>${esc(site?.organizationRef?.display || '')}</div><h2>PHIẾU KẾT QUẢ XÉT NGHIỆM</h2>
      <div>Họ tên: <b>${esc(p.name)}</b> &nbsp; Năm sinh: ${esc(p.birthYear)} &nbsp; Giới: ${p.gender === 1 ? 'Nam' : 'Nữ'} &nbsp; ID mẫu: <b>${esc(hdr.stt)}</b></div>
      <div>Địa chỉ: ${esc(p.address)} &nbsp; Đối tượng: ${esc(p.objectName)}</div><div>Chẩn đoán: ${esc(hdr.diagnosis)}</div><br>
      <table><tr><th>Tên xét nghiệm</th><th>Kết quả</th><th>Đơn vị</th><th>Trị số bình thường</th></tr>${body}</table>
      ${hdr.conclusion ? `<p><b>Kết luận:</b> ${esc(hdr.conclusion)}</p>` : ''}
      <div class="sig">Ngày ${esc(hdr.resultAt.slice(8, 10))} tháng ${esc(hdr.resultAt.slice(5, 7))} năm ${esc(hdr.resultAt.slice(0, 4))}<br><b>Người thực hiện</b><br><br><br>${esc(bs)}</div>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  useEffect(() => {
    const k = (e: KeyboardEvent): void => {
      if (e.key === 'F2') {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const empOpts = (list: { code: string; name: string }[] = []): { value: string; label: string }[] => list.map((d) => ({ value: d.code, label: d.name }));
  const machineOpts = (dm?.machines || []).map((m) => ({ value: String(m.id), label: `${m.code} — ${m.name}` }));
  const grouped = useMemo(() => {
    const g: { service: string; rows: WsXnChiSo[] }[] = [];
    for (const x of cat?.rows || []) {
      const last = g[g.length - 1];
      if (last && last.service === x.serviceName) {last.rows.push(x);}
      else {g.push({ service: x.serviceName, rows: [x] });}
    }
    return g;
  }, [cat]);
  const readOnly = phieu?.status === 0;

  return (
    <Stack gap="xs" p="xs">
      <Group justify="space-between">
        <Title order={4}>Xét nghiệm — Lấy mẫu / Trả kết quả</Title>
        <Badge variant="light">WinSoft</Badge>
      </Group>
      {error && (
        <Alert color="red" withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="xs">
        <Paper withBorder p="xs">
          <Stack gap={6}>
            <SegmentedControl size="xs" value={status} onChange={(v) => (setStatus(v as '0' | '2' | '1'), setPhieu(null))} data={['0', '2', '1'].map((v) => ({ value: v, label: STATUS_LABEL[v] }))} />
            <Group gap={6} grow>
              <TextInput size="xs" type="date" label="Từ ngày" value={from} onChange={(e) => setFrom(e.currentTarget.value)} />
              <TextInput size="xs" type="date" label="Đến ngày" value={to} onChange={(e) => setTo(e.currentTarget.value)} />
            </Group>
            <TextInput size="xs" placeholder="Tìm tên / mã BN / ID mẫu" value={filter} onChange={(e) => setFilter(e.currentTarget.value)} />
            <Text size="xs" c="dimmed">
              {shown.length} bệnh nhân
            </Text>
            <ScrollArea h={560}>
              <Table highlightOnHover striped fz="xs" verticalSpacing={2}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ID mẫu</Table.Th>
                    <Table.Th>Họ tên</Table.Th>
                    <Table.Th>NS</Table.Th>
                    <Table.Th>Đối tượng</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {shown.map((r) => (
                    <Table.Tr
                      key={`${r.patientReceiveId}-${r.stt}-${r.diagnosis}`}
                      onClick={() => void open(r)}
                      style={{ cursor: 'pointer', background: cur === r ? 'var(--mantine-color-blue-1)' : undefined }}
                    >
                      <Table.Td>{r.stt}</Table.Td>
                      <Table.Td>
                        {r.patientName}
                        {r.printed && (
                          <Badge size="xs" ml={4} variant="light" color="gray">
                            đã in
                          </Badge>
                        )}
                      </Table.Td>
                      <Table.Td>{r.birthYear || ''}</Table.Td>
                      <Table.Td>{r.objectName}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
          </Stack>
        </Paper>

        <Paper withBorder p="xs" style={{ gridColumn: 'span 2' }}>
          {!phieu || !hdr ? (
            <Text c="dimmed" size="sm">
              Chọn bệnh nhân bên trái.
            </Text>
          ) : (
            <Stack gap={6}>
              <Group gap="md">
                <Text fw={700}>{phieu.patient.name}</Text>
                <Text size="sm">
                  {phieu.patient.patientCode} · {phieu.patient.birthYear} · {phieu.patient.gender === 1 ? 'Nam' : 'Nữ'} · {phieu.patient.objectName}
                </Text>
                <Badge>{STATUS_LABEL[String(phieu.status)]}</Badge>
              </Group>
              <SimpleGrid cols={4} spacing={6}>
                <TextInput size="xs" label="ID mẫu (barcode)" value={hdr.stt} disabled={phieu.status !== 0} onChange={(e) => setHdr({ ...hdr, stt: e.currentTarget.value })} />
                <TextInput size="xs" type="datetime-local" label="Ngày lấy mẫu" value={hdr.sampleAt} disabled={phieu.status !== 0} onChange={(e) => setHdr({ ...hdr, sampleAt: e.currentTarget.value })} />
                <TextInput size="xs" type="datetime-local" label="Ngày kết quả" value={hdr.resultAt} disabled={phieu.status === 0} onChange={(e) => setHdr({ ...hdr, resultAt: e.currentTarget.value })} />
                <Select size="xs" searchable clearable label="BS chỉ định" data={empOpts(dm?.doctors)} value={hdr.doctorOrder} onChange={(v) => setHdr({ ...hdr, doctorOrder: v })} />
                <Select
                  size="xs"
                  searchable
                  clearable
                  label="BS/KTV trả KQ"
                  data={empOpts([...(dm?.doctors || []), ...(dm?.ktv || []).filter((k) => !dm?.doctors.some((d) => d.code === k.code))])}
                  value={hdr.doctorResult}
                  disabled={phieu.status === 0}
                  onChange={(v) => setHdr({ ...hdr, doctorResult: v })}
                />
                <TextInput size="xs" label="Chẩn đoán" style={{ gridColumn: 'span 3' }} value={hdr.diagnosis} onChange={(e) => setHdr({ ...hdr, diagnosis: e.currentTarget.value })} />
              </SimpleGrid>

              <Table fz="xs" verticalSpacing={2} withTableBorder>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th w={30} />
                    <Table.Th>Nhóm xét nghiệm</Table.Th>
                    <Table.Th>Trạng thái</Table.Th>
                    <Table.Th>Máy</Table.Th>
                    <Table.Th>Số chỉ số</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {phieu.categories.map((c) => (
                    <Table.Tr key={c.code} onClick={() => setNhom(c.code)} style={{ cursor: 'pointer', background: nhom === c.code ? 'var(--mantine-color-blue-0)' : undefined }}>
                      <Table.Td onClick={(e) => e.stopPropagation()}>
                        <Checkbox size="xs" checked={!!chon[c.code]} onChange={(e) => setChon({ ...chon, [c.code]: e.currentTarget.checked })} />
                      </Table.Td>
                      <Table.Td>{c.name}</Table.Td>
                      <Table.Td>{STATUS_LABEL[String(c.status)] || ''}</Table.Td>
                      <Table.Td onClick={(e) => e.stopPropagation()} w={220}>
                        <Select size="xs" clearable placeholder="—" data={machineOpts} value={may[c.code] ?? null} onChange={(v) => setMay({ ...may, [c.code]: v })} />
                      </Table.Td>
                      <Table.Td>{c.rows.length}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>

              <ScrollArea h={330}>
                <Table fz="xs" verticalSpacing={1} withTableBorder striped>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Tên xét nghiệm</Table.Th>
                      <Table.Th w={150}>Kết quả</Table.Th>
                      <Table.Th>Đơn vị</Table.Th>
                      <Table.Th>Trị số bình thường</Table.Th>
                      <Table.Th>Mã máy</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {grouped.map((g) => (
                      <React.Fragment key={g.service}>
                        <Table.Tr>
                          <Table.Td colSpan={5} fw={700} bg="var(--mantine-color-gray-1)">
                            {g.service}
                          </Table.Td>
                        </Table.Tr>
                        {g.rows.map((x) => {
                          const v = vals[x.key] ?? '';
                          const red = batThuong(v, gender, x);
                          return (
                            <Table.Tr key={x.key}>
                              <Table.Td c={red ? 'red' : undefined}>{x.name}</Table.Td>
                              <Table.Td>
                                <TextInput
                                  size="xs"
                                  value={v}
                                  disabled={readOnly}
                                  styles={{ input: { color: red ? 'red' : undefined, fontWeight: red ? 700 : undefined, height: 22, minHeight: 22 } }}
                                  onChange={(e) => setVals({ ...vals, [x.key]: e.currentTarget.value })}
                                />
                              </Table.Td>
                              <Table.Td>{x.unit}</Table.Td>
                              <Table.Td>{gender === 1 ? x.rangeMale : x.rangeFemale}</Table.Td>
                              <Table.Td c="dimmed">{x.machineParam}</Table.Td>
                            </Table.Tr>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
              <TextInput size="xs" label="Kết luận" value={hdr.conclusion} disabled={readOnly} onChange={(e) => setHdr({ ...hdr, conclusion: e.currentTarget.value })} />
              <Group gap="xs">
                <Button size="xs" loading={busy} onClick={() => void save()}>
                  {phieu.status === 0 ? 'Lấy mẫu (F2)' : 'Lưu kết quả (F2)'}
                </Button>
                <Button size="xs" variant="light" disabled={readOnly || busy} onClick={() => void layKqMay()}>
                  Lấy KQ máy
                </Button>
                <Button size="xs" variant="light" color="red" disabled={phieu.status === 0 || busy} onClick={() => void huy()}>
                  {phieu.status === 1 ? 'Hủy KQ' : 'Hủy mẫu'}
                </Button>
                <Button size="xs" variant="default" disabled={readOnly} onClick={print}>
                  In
                </Button>
              </Group>
            </Stack>
          )}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}

/**
 * /xn: site có WinSoft → màn WinSoft; không thì màn HIS cũ.
 * @param root0
 * @param root0.fallback
 */
export function XnSwitch({ fallback }: { fallback: React.ReactNode }): React.JSX.Element {
  const ws = useWinsoftMenu();
  return ws.allowed ? <WinsoftXnPanel /> : <>{fallback}</>;
}
