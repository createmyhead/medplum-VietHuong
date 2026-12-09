/**
 * Dược | Xuất chuyển kho trên DB WinSoft — như e.Medical frmDuoc_XuatChuyenKho:
 * tab "Lập phiếu" (kho xuất / kho nhận / luân chuyển kho / người nhận / ghi chú + lưới lô còn tồn, nhập SL xuất)
 * và tab "Danh sách phiếu" (theo ngày, xem chi tiết, hủy phiếu — chỉ người lập hoặc admin).
 * Ghi qua SP WinSoft ở gateway; tồn kiểm tra lại bằng proView_CheckQuantityRealTime trước khi lưu.
 */
import { Alert, Badge, Button, Checkbox, Group, NumberInput, Paper, Select, Stack, Table, Tabs, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { wsCkDetail, wsCkHuy, wsCkKho, wsCkList, wsCkLots, wsCkSave, type WsCkKho, type WsCkLine, type WsCkLot, type WsCkPhieu } from '../lib/legacy-api';

const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const fmt = (n: number | undefined): string => (n ?? 0).toLocaleString('vi-VN', { maximumFractionDigits: 3 });
const fmtDate = (d: string): string => (d ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : '');

export function WinsoftChuyenKhoPanel(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [tab, setTab] = useState<string | null>('lap');
  const [luan, setLuan] = useState(false);
  const [kho, setKho] = useState<{ xuat: WsCkKho[]; nhan: WsCkKho[] }>({ xuat: [], nhan: [] });
  const [from, setFrom] = useState<string | null>(null);
  const [to, setTo] = useState<string | null>(null);
  const [receiver, setReceiver] = useState('');
  const [note, setNote] = useState('');
  const [lots, setLots] = useState<WsCkLot[]>([]);
  const [q, setQ] = useState('');
  const [qty, setQty] = useState<Record<string, number>>({});
  const [onlyPicked, setOnlyPicked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [dFrom, setDFrom] = useState(today());
  const [dTo, setDTo] = useState(today());
  const [list, setList] = useState<WsCkPhieu[]>([]);
  const [sel, setSel] = useState<WsCkPhieu>();
  const [lines, setLines] = useState<WsCkLine[]>([]);

  useEffect(() => {
    if (!code) return;
    wsCkKho(code, luan)
      .then((k) => {
        setKho(k);
        setFrom((cur) => (cur && k.xuat.some((x) => x.code === cur) ? cur : null));
        setTo(null);
      })
      .catch((e: Error) => setError(e.message));
  }, [code, luan]);

  const loadLots = useCallback(() => {
    if (!code || !from) {
      setLots([]);
      return;
    }
    wsCkLots(code, from)
      .then(setLots)
      .catch((e: Error) => setError(e.message));
  }, [code, from]);
  useEffect(() => {
    setQty({});
    loadLots();
  }, [loadLots]);

  const loadList = useCallback(() => {
    if (!code) return;
    wsCkList(code, dFrom, dTo)
      .then(setList)
      .catch((e: Error) => setError(e.message));
  }, [code, dFrom, dTo]);
  useEffect(() => {
    if (tab === 'ds') loadList();
  }, [tab, loadList]);

  const norm = (x: string): string => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const picked = Object.entries(qty).filter(([, v]) => v > 0);
  const shown = useMemo(() => {
    const t = norm(q.trim());
    return lots.filter((l) => (!onlyPicked || qty[l.rowId] > 0) && (!t || norm(l.name).includes(t) || norm(l.itemCode).includes(t) || norm(l.active).includes(t))).slice(0, 400);
  }, [lots, q, onlyPicked, qty]);
  const nhanList = kho.nhan.filter((k) => k.code !== from);
  const total = picked.reduce((a, [id, v]) => a + v * (lots.find((l) => l.rowId === id)?.unitPrice || 0), 0);

  const save = async (): Promise<void> => {
    if (!code || !from || !to || !picked.length) return;
    const over = picked.filter(([id, v]) => v > (lots.find((l) => l.rowId === id)?.exist || 0));
    if (over.length) {
      setError('Số lượng xuất lớn hơn tồn của lô — vui lòng kiểm tra lại.');
      return;
    }
    if (!window.confirm(' Bạn muốn xuất chuyển kho tất cả các thuốc đang chọn!')) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsCkSave(code, { fromRepository: from, toRepository: to, luanChuyen: luan, note, receiver, lines: picked.map(([rowId, quantity]) => ({ rowId, quantity })) });
      showNotification({ color: 'green', message: `Chuyển kho thành công! Số phiếu ${r.number} (${r.lines} dòng)` });
      setQty({});
      setNote('');
      loadLots();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const openPhieu = async (p: WsCkPhieu): Promise<void> => {
    if (!code) return;
    setSel(p);
    try {
      setLines(await wsCkDetail(code, p.code));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const huy = async (): Promise<void> => {
    if (!code || !sel) return;
    if (!window.confirm(' Bạn chắc chắn muốn hủy bỏ phiếu chuyển kho\nSố lượng thuốc trong kho sẽ thay đổi sau khi hủy phiếu!')) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsCkHuy(code, sel.code);
      showNotification({ color: 'green', message: r.message || 'Hủy thành công phiếu chuyển kho!' });
      setSel(undefined);
      setLines([]);
      loadList();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap="xs" p="xs">
      <Title order={4}>Dược | Xuất chuyển kho</Title>
      {error && (
        <Alert color="red" withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Tab value="lap">Lập phiếu</Tabs.Tab>
          <Tabs.Tab value="ds">Danh sách phiếu</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="lap" pt="xs">
          <Stack gap="xs">
            <Group align="flex-end" gap="xs">
              <Select size="xs" label="Kho xuất" w={240} data={kho.xuat.map((k) => ({ value: k.code, label: k.name }))} value={from} onChange={setFrom} searchable />
              <Select size="xs" label="Kho nhận" w={240} data={nhanList.map((k) => ({ value: k.code, label: k.name }))} value={to} onChange={setTo} searchable />
              <Checkbox size="xs" label="Luân chuyển kho" checked={luan} onChange={(e) => setLuan(e.currentTarget.checked)} mb={6} />
              <TextInput size="xs" label="Người nhận" w={180} value={receiver} onChange={(e) => setReceiver(e.currentTarget.value)} maxLength={250} />
              <TextInput size="xs" label="Ghi chú" w={260} value={note} onChange={(e) => setNote(e.currentTarget.value)} maxLength={250} />
              <Text size="xs" c="dimmed" mb={6}>
                Ngày xuất: {fmtDate(today())}
              </Text>
            </Group>
            <Paper withBorder p={4}>
              <Group justify="space-between" mb={4}>
                <Group gap="xs">
                  <TextInput size="xs" placeholder="Tìm thuốc / hoạt chất" value={q} onChange={(e) => setQ(e.currentTarget.value)} w={260} />
                  <Checkbox size="xs" label="Chỉ dòng đã nhập SL" checked={onlyPicked} onChange={(e) => setOnlyPicked(e.currentTarget.checked)} />
                  <Text size="xs" c="dimmed">
                    {lots.length} lô còn tồn
                  </Text>
                </Group>
                <Group gap="xs">
                  <Text size="sm">
                    {picked.length} dòng · {fmt(total)} đ (giá nhập)
                  </Text>
                  <Button size="xs" color="green" loading={busy} disabled={!from || !to || !picked.length} onClick={() => void save()}>
                    Lưu phiếu
                  </Button>
                </Group>
              </Group>
              <div style={{ maxHeight: 'calc(100vh - 330px)', overflowY: 'auto' }}>
                <Table striped highlightOnHover fz="xs" withTableBorder>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Mã</Table.Th>
                      <Table.Th>Tên thuốc</Table.Th>
                      <Table.Th>Hoạt chất</Table.Th>
                      <Table.Th>ĐVT</Table.Th>
                      <Table.Th>Số lô</Table.Th>
                      <Table.Th>Hạn dùng</Table.Th>
                      <Table.Th ta="right">Giá nhập</Table.Th>
                      <Table.Th ta="right">Tồn</Table.Th>
                      <Table.Th w={110}>SL xuất</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {shown.map((l) => {
                      const het = !!l.dateEnd && l.dateEnd < today();
                      return (
                        <Table.Tr key={l.rowId}>
                          <Table.Td>{l.itemCode}</Table.Td>
                          <Table.Td>{l.name}</Table.Td>
                          <Table.Td>{l.active}</Table.Td>
                          <Table.Td>{l.unit}</Table.Td>
                          <Table.Td>{l.shipment}</Table.Td>
                          <Table.Td>
                            {fmtDate(l.dateEnd)}{' '}
                            {het && (
                              <Badge size="xs" color="red">
                                hết hạn
                              </Badge>
                            )}
                          </Table.Td>
                          <Table.Td ta="right">{fmt(l.unitPrice)}</Table.Td>
                          <Table.Td ta="right">{fmt(l.exist)}</Table.Td>
                          <Table.Td>
                            <NumberInput
                              size="xs"
                              min={0}
                              max={l.exist}
                              hideControls
                              value={qty[l.rowId] || ''}
                              error={(qty[l.rowId] || 0) > l.exist}
                              onChange={(v) => setQty((cur) => ({ ...cur, [l.rowId]: Number(v) || 0 }))}
                            />
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </div>
            </Paper>
          </Stack>
        </Tabs.Panel>
        <Tabs.Panel value="ds" pt="xs">
          <Group align="flex-start" wrap="nowrap" gap="xs">
            <Paper withBorder p={4} w={620} style={{ flexShrink: 0 }}>
              <Group gap="xs" mb={4}>
                <TextInput size="xs" type="date" value={dFrom} onChange={(e) => setDFrom(e.currentTarget.value)} />
                <TextInput size="xs" type="date" value={dTo} onChange={(e) => setDTo(e.currentTarget.value)} />
                <Button size="xs" variant="light" onClick={loadList}>
                  Tìm
                </Button>
              </Group>
              <Table striped highlightOnHover fz="xs">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Số phiếu</Table.Th>
                    <Table.Th>Ngày</Table.Th>
                    <Table.Th>Kho xuất</Table.Th>
                    <Table.Th>Kho nhận</Table.Th>
                    <Table.Th>Người lập</Table.Th>
                    <Table.Th ta="right">Dòng</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {list.map((p) => (
                    <Table.Tr key={p.code} onClick={() => void openPhieu(p)} style={{ cursor: 'pointer', background: sel?.code === p.code ? 'var(--mantine-color-blue-1)' : undefined }}>
                      <Table.Td>{p.number}</Table.Td>
                      <Table.Td>{fmtDate(p.date)}</Table.Td>
                      <Table.Td>{p.from}</Table.Td>
                      <Table.Td>{p.to}</Table.Td>
                      <Table.Td>{p.employeeName}</Table.Td>
                      <Table.Td ta="right">{p.lines}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
            <Paper withBorder p="xs" style={{ flex: 1, minWidth: 0 }}>
              {!sel ? (
                <Text c="dimmed" size="sm">
                  Chọn phiếu để xem chi tiết.
                </Text>
              ) : (
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text fw={600}>
                      Phiếu {sel.number} · {sel.from} → {sel.to}
                    </Text>
                    <Button size="xs" color="red" variant="light" loading={busy} onClick={() => void huy()}>
                      Hủy phiếu
                    </Button>
                  </Group>
                  {(sel.receiver || sel.note) && (
                    <Text size="xs" c="dimmed">
                      Người nhận: {sel.receiver || '—'} · Ghi chú: {sel.note || '—'}
                    </Text>
                  )}
                  <Table striped withTableBorder fz="xs">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Tên thuốc</Table.Th>
                        <Table.Th>ĐVT</Table.Th>
                        <Table.Th>Số lô</Table.Th>
                        <Table.Th>Hạn dùng</Table.Th>
                        <Table.Th ta="right">SL</Table.Th>
                        <Table.Th ta="right">Đơn giá</Table.Th>
                        <Table.Th ta="right">Thành tiền</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {lines.map((l, i) => (
                        <Table.Tr key={i}>
                          <Table.Td>{l.name}</Table.Td>
                          <Table.Td>{l.unit}</Table.Td>
                          <Table.Td>{l.shipment}</Table.Td>
                          <Table.Td>{fmtDate(l.dateEnd)}</Table.Td>
                          <Table.Td ta="right">{fmt(l.quantity)}</Table.Td>
                          <Table.Td ta="right">{fmt(l.unitPrice)}</Table.Td>
                          <Table.Td ta="right">{fmt(l.amount)}</Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </Stack>
              )}
            </Paper>
          </Group>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}

/** Tài khoản WinSoft → màn chuyển kho ghi DB WinSoft; còn lại → màn HIS cũ (fallback). */
export function ChuyenKhoSwitch({ fallback }: { fallback: React.ReactNode }): React.JSX.Element {
  const ws = useWinsoftMenu();
  return ws.allowed ? <WinsoftChuyenKhoPanel /> : <>{fallback}</>;
}
