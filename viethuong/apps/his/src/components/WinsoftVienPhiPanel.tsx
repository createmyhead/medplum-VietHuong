/**
 * Viện phí trên DB WinSoft — bố cục như e.Medical frmVP_PhieuThuTien:
 * trái = DS chờ thu (proWaitingForPayMent), giữa = khoản DV / thuốc chưa thu (chọn/bỏ chọn như cột Check),
 * phải = các ô tổng như form + quyển sổ + Thu tiền (F5); dưới = phiếu đã thu của lượt + Hoàn trả.
 * Số tiền do gateway tính lại theo đúng công thức form (không lấy từ trình duyệt).
 */
import { Alert, Badge, Button, Checkbox, Group, Loader, Modal, Paper, Select, SimpleGrid, Stack, Table, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  wsVpHuy,
  wsVpNoteBooks,
  wsVpPreview,
  wsVpQueue,
  wsVpReceipts,
  wsVpThu,
  type WsVpPreview,
  type WsVpQueueRow,
  type WsVpReceipt,
} from '../lib/legacy-api';

const NB_KEY = 'his.ws.vp.notebook';
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const fmt = (n: number | undefined): string => (n ?? 0).toLocaleString('vi-VN', { maximumFractionDigits: 2 });

export function WinsoftVienPhiPanel(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [day, setDay] = useState(today());
  const [queue, setQueue] = useState<WsVpQueueRow[]>([]);
  const [qMs, setQMs] = useState<number>();
  const [books, setBooks] = useState<{ rowId: number; symbol: string; name: string; next: number; full: boolean }[]>([]);
  const [book, setBook] = useState<string | null>(() => localStorage.getItem(NB_KEY));
  const [sel, setSel] = useState<WsVpQueueRow>();
  const [pv, setPv] = useState<WsVpPreview>();
  const [uncheckS, setUncheckS] = useState<Set<number>>(new Set());
  const [uncheckD, setUncheckD] = useState<Set<number>>(new Set());
  const [receipts, setReceipts] = useState<WsVpReceipt[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [note, setNote] = useState('');
  const [huy, setHuy] = useState<WsVpReceipt>();
  const [reason, setReason] = useState('');

  const loadQueue = useCallback(() => {
    if (!code) return;
    const t = Date.now();
    wsVpQueue(code, day, day)
      .then((r) => {
        setQueue(r);
        setQMs(Date.now() - t);
      })
      .catch((e: Error) => setError(e.message));
  }, [code, day]);
  useEffect(loadQueue, [loadQueue]);
  useEffect(() => {
    const t = setInterval(loadQueue, 20000);
    return () => clearInterval(t);
  }, [loadQueue]);
  useEffect(() => {
    if (!code) return;
    wsVpNoteBooks(code)
      .then((b) => {
        setBooks(b);
        setBook((cur) => (cur && b.some((x) => String(x.rowId) === cur) ? cur : b[0] ? String(b[0].rowId) : null));
      })
      .catch(() => setBooks([]));
  }, [code]);
  useEffect(() => {
    if (book) localStorage.setItem(NB_KEY, book);
  }, [book]);

  const loadPatient = useCallback(
    async (row: WsVpQueueRow, s = new Set<number>(), d = new Set<number>()) => {
      if (!code) return;
      setLoading(true);
      setError(undefined);
      try {
        const first = await wsVpPreview(code, row.patientReceiveId);
        const pick = s.size || d.size ? await wsVpPreview(code, row.patientReceiveId, first.services.map((x) => x.receiptId).filter((x) => !s.has(x)), first.drugs.map((x) => x.rowIdDetail).filter((x) => !d.has(x))) : first;
        setPv(pick);
        setReceipts(await wsVpReceipts(code, row.patientReceiveId));
      } catch (e) {
        setError((e as Error).message);
        setPv(undefined);
      } finally {
        setLoading(false);
      }
    },
    [code]
  );
  const pick = (row: WsVpQueueRow): void => {
    setSel(row);
    setUncheckS(new Set());
    setUncheckD(new Set());
    setNote('');
    loadPatient(row).catch(() => undefined);
  };
  const toggle = (kind: 's' | 'd', id: number): void => {
    if (!sel) return;
    const s = new Set(uncheckS);
    const d = new Set(uncheckD);
    const set = kind === 's' ? s : d;
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setUncheckS(s);
    setUncheckD(d);
    loadPatient(sel, s, d).catch(() => undefined);
  };

  const thu = useCallback(async (): Promise<void> => {
    if (!code || !sel || !pv || !book) return;
    setSaving(true);
    try {
      const r = await wsVpThu(code, {
        patientReceiveId: sel.patientReceiveId,
        noteBookId: Number(book),
        expectedTotalReal: pv.totals.totalReal,
        services: pv.services.filter((x) => x.check !== false).map((x) => x.receiptId),
        items: pv.drugs.filter((x) => x.check !== false).map((x) => x.rowIdDetail),
        description: note,
      });
      showNotification({ color: 'green', title: 'Thu tiền', message: `Đã thu ${fmt(r.totals.totalReal)} đ — số biên lai ${r.invoice}` });
      setBooks(await wsVpNoteBooks(code));
      await loadPatient(sel);
      loadQueue();
    } catch (e) {
      showNotification({ color: 'red', title: 'Thu tiền', message: (e as Error).message });
    } finally {
      setSaving(false);
    }
  }, [code, sel, pv, book, note, loadPatient, loadQueue]);

  useEffect(() => {
    const h = (e: KeyboardEvent): void => {
      if (e.key === 'F5') {
        e.preventDefault();
        thu().catch(() => undefined);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [thu]);

  const hoanTra = async (): Promise<void> => {
    if (!code || !huy || !sel) return;
    try {
      await wsVpHuy(code, huy.banksAccountCode, reason);
      showNotification({ color: 'green', title: 'Hoàn trả', message: 'Hoàn trả phiếu thu thành công!' });
      setHuy(undefined);
      setReason('');
      await loadPatient(sel);
      loadQueue();
    } catch (e) {
      showNotification({ color: 'red', title: 'Hoàn trả', message: (e as Error).message });
    }
  };

  if (!code) return <Alert color="yellow">Chọn cơ sở làm việc trước.</Alert>;
  const t = pv?.totals;
  const nothing = pv && !pv.services.some((x) => x.check !== false) && !pv.drugs.some((x) => x.check !== false);
  return (
    <Stack gap="xs" p="xs">
      <Group justify="space-between">
        <Title order={4}>VP | Phiếu thu tiền</Title>
        <Group gap="xs">
          <Select size="xs" w={260} label="Quyển sổ" data={books.map((b) => ({ value: String(b.rowId), label: `${b.symbol} · ${b.name} · số ${b.next}`, disabled: b.full }))} value={book} onChange={setBook} />
        </Group>
      </Group>
      {error && (
        <Alert color="red" withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      <Group align="flex-start" wrap="nowrap" gap="xs">
        <Paper withBorder p="xs" w={330}>
          <Group gap="xs" mb={4}>
            <TextInput size="xs" type="date" value={day} onChange={(e) => setDay(e.currentTarget.value)} />
            <Button size="xs" variant="light" onClick={loadQueue}>
              Tải lại
            </Button>
            <Text size="xs" c="dimmed">
              {queue.length} BN{qMs !== undefined ? ` · ${qMs} ms` : ''}
            </Text>
          </Group>
          <Table fz="xs" highlightOnHover verticalSpacing={2}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Mã BN</Table.Th>
                <Table.Th>Họ tên</Table.Th>
                <Table.Th>ĐT</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {queue.map((r) => (
                <Table.Tr key={r.patientReceiveId} onClick={() => pick(r)} style={{ cursor: 'pointer' }} bg={sel?.patientReceiveId === r.patientReceiveId ? 'var(--mantine-color-blue-light)' : undefined}>
                  <Table.Td>{r.patientCode}</Table.Td>
                  <Table.Td>{r.patientName}</Table.Td>
                  <Table.Td>{r.objectName}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>

        <Stack gap="xs" style={{ flex: 1 }}>
          {!sel && <Text c="dimmed">Chọn bệnh nhân trong danh sách chờ thu.</Text>}
          {sel && (
            <Paper withBorder p="xs">
              <Group gap="xs">
                <Text fw={600}>
                  {sel.patientCode} · {sel.patientName}
                </Text>
                <Badge>{sel.objectName}</Badge>
                {pv?.objectCode === 1 && <Badge color="teal">BHYT {pv.tileBHYT}%</Badge>}
                {pv?.duoiMuc && <Badge color="grape">Dưới mức 15% LCS — BHYT trả 100%</Badge>}
                {loading && <Loader size="xs" />}
              </Group>
              {pv?.unsupported && (
                <Alert color="orange" mt={4}>
                  {pv.unsupported}
                </Alert>
              )}
            </Paper>
          )}
          {pv && (
            <Paper withBorder p="xs">
              <Text size="sm" fw={600}>
                Dịch vụ kỹ thuật
              </Text>
              <Table fz="xs" verticalSpacing={2}>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th />
                    <Table.Th>Dịch vụ</Table.Th>
                    <Table.Th>SL</Table.Th>
                    <Table.Th>Đơn giá</Table.Th>
                    <Table.Th>Phụ thu</Table.Th>
                    <Table.Th>BHYT trả</Table.Th>
                    <Table.Th>BN trả</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {pv.services.map((x) => (
                    <Table.Tr key={x.receiptId} opacity={x.check === false ? 0.5 : 1}>
                      <Table.Td>
                        <Checkbox size="xs" checked={x.check !== false} onChange={() => toggle('s', x.receiptId)} />
                      </Table.Td>
                      <Table.Td>
                        {x.serviceName} <Text span size="xs" c="dimmed">{x.serviceGroupName}</Text>
                        {x.objectCode === 1 && <Badge size="xs" ml={4}>BH</Badge>}
                      </Table.Td>
                      <Table.Td>{x.quantity}</Table.Td>
                      <Table.Td>{fmt(x.servicePrice)}</Table.Td>
                      <Table.Td>{fmt(x.disparityPrice * x.quantity)}</Table.Td>
                      <Table.Td>{fmt(x.bhytPay)}</Table.Td>
                      <Table.Td>{fmt(x.patientPay)}</Table.Td>
                    </Table.Tr>
                  ))}
                  {!pv.services.length && (
                    <Table.Tr>
                      <Table.Td colSpan={7}>
                        <Text size="xs" c="dimmed">Không có</Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
              <Text size="sm" fw={600} mt="xs">
                Thuốc / VTYT
              </Text>
              <Table fz="xs" verticalSpacing={2}>
                <Table.Tbody>
                  {pv.drugs.map((x) => (
                    <Table.Tr key={x.rowIdDetail} opacity={x.check === false ? 0.5 : 1}>
                      <Table.Td w={28}>
                        <Checkbox size="xs" checked={x.check !== false} onChange={() => toggle('d', x.rowIdDetail)} />
                      </Table.Td>
                      <Table.Td>
                        {x.itemName} {x.objectCode === 1 && <Badge size="xs">BH</Badge>}
                      </Table.Td>
                      <Table.Td>
                        {fmt(x.quantity)} {x.unitName}
                      </Table.Td>
                      <Table.Td>{fmt(x.unitPrice)}</Table.Td>
                      <Table.Td>{fmt(x.bhytPay)}</Table.Td>
                      <Table.Td>{fmt(x.patientPay)}</Table.Td>
                    </Table.Tr>
                  ))}
                  {!pv.drugs.length && (
                    <Table.Tr>
                      <Table.Td>
                        <Text size="xs" c="dimmed">Không có (thuốc chỉ hiện sau khi dược duyệt toa)</Text>
                      </Table.Td>
                    </Table.Tr>
                  )}
                </Table.Tbody>
              </Table>
            </Paper>
          )}
          {sel && receipts.length > 0 && (
            <Paper withBorder p="xs">
              <Text size="sm" fw={600}>
                Phiếu đã thu của lượt
              </Text>
              <Table fz="xs" verticalSpacing={2}>
                <Table.Tbody>
                  {receipts.map((r) => (
                    <Table.Tr key={r.banksAccountCode}>
                      <Table.Td>{new Date(r.postingDate).toISOString().slice(0, 16).replace('T', ' ')}</Table.Td>
                      <Table.Td>BL {r.invoice}</Table.Td>
                      <Table.Td>Tổng {fmt(r.totalAmount)}</Table.Td>
                      <Table.Td>Thực thu {fmt(r.totalReal)}</Table.Td>
                      <Table.Td>{r.cancel ? <Badge color="red">Đã hoàn trả</Badge> : <Badge color="green">Đã thu</Badge>}</Table.Td>
                      <Table.Td>
                        {!r.cancel && (
                          <Button size="compact-xs" color="red" variant="subtle" onClick={() => setHuy(r)}>
                            Hoàn trả
                          </Button>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Paper>
          )}
        </Stack>

        <Paper withBorder p="xs" w={280}>
          <SimpleGrid cols={2} spacing={4} verticalSpacing={2}>
            <Text size="xs">Tổng chi phí</Text>
            <Text size="xs" ta="right">{fmt(t?.totalAmount)}</Text>
            <Text size="xs">Chi phí BHYT</Text>
            <Text size="xs" ta="right">{fmt(t?.totalBHYT)}</Text>
            <Text size="xs">BHYT trả</Text>
            <Text size="xs" ta="right">{fmt(t?.bhytPay)}</Text>
            <Text size="xs">Nguồn khác (SYT)</Text>
            <Text size="xs" ta="right">{fmt(t?.sytPay)}</Text>
            <Text size="xs">BN cùng chi trả</Text>
            <Text size="xs" ta="right">{fmt(t?.bhytPatientPay)}</Text>
            <Text size="xs">Thu phí</Text>
            <Text size="xs" ta="right">{fmt(t?.thuPhi)}</Text>
            <Text size="xs">Phụ thu</Text>
            <Text size="xs" ta="right">{fmt(t?.surcharge)}</Text>
            <Text size="xs">Miễn giảm</Text>
            <Text size="xs" ta="right">{fmt(t?.exemptions)}</Text>
            <Text size="xs">Ưu đãi</Text>
            <Text size="xs" ta="right">{fmt(t?.promotions)}</Text>
            <Text size="sm" fw={700}>{(t?.totalReal ?? 0) < 0 ? 'Hoàn trả:' : 'Thực thu:'}</Text>
            <Text size="sm" fw={700} ta="right">{fmt(t?.totalReal)}</Text>
          </SimpleGrid>
          <TextInput size="xs" mt="xs" label="Ghi chú" maxLength={300} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
          <Button fullWidth mt="xs" loading={saving} disabled={!pv || !book || !!pv?.unsupported || !!nothing} onClick={() => thu().catch(() => undefined)}>
            Thu tiền (F5)
          </Button>
        </Paper>
      </Group>

      <Modal opened={!!huy} onClose={() => setHuy(undefined)} title="Hoàn trả phiếu thu">
        <Stack gap="xs">
          <Text size="sm">
            Phiếu BL {huy?.invoice} · thực thu {fmt(huy?.totalReal)} đ
          </Text>
          <TextInput label="Lý do hoàn trả" required maxLength={250} value={reason} onChange={(e) => setReason(e.currentTarget.value)} />
          <Group justify="flex-end">
            <Button color="red" disabled={!reason.trim()} onClick={() => hoanTra().catch(() => undefined)}>
              Hoàn trả
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
