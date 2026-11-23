import {
  Alert,
  Badge,
  Button,
  Group,
  NumberInput,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ChargeItem, Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { advanceBalance, listCashToday, postCashReceipt } from '../lib/core-api';
import {
  ensureEncounterCharges,
  listBillableEncounterIds,
  markChargesPaidAndUnlock,
  sumChargesVnd,
} from '../lib/workflow';

export function CashierPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [encounterId, setEncounterId] = useState('');
  const [encounter, setEncounter] = useState<Encounter>();
  const [charges, setCharges] = useState<ChargeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [advanceAmt, setAdvanceAmt] = useState<number | string>(100000);
  const [advBal, setAdvBal] = useState<{
    advances: number;
    refunds: number;
    paid: number;
    balance: number;
  }>();
  const [receipts, setReceipts] = useState<
    {
      doc_number: string;
      amount: string | number;
      method: string;
      patient_display: string | null;
      book_type?: string;
      direction?: string;
    }[]
  >([]);
  const [queue, setQueue] = useState<
    { encounterId: string; subject?: string; billableCount: number; totalVnd: number }[]
  >([]);

  const reloadQueue = useCallback(async () => {
    if (!site?.organizationId) {
      setQueue([]);
      return;
    }
    try {
      setQueue(await listBillableEncounterIds(medplum, site));
      if (site.cskcbCode) {
        try {
          setReceipts(await listCashToday(site.cskcbCode));
        } catch {
          setReceipts([]);
        }
      }
    } catch {
      setQueue([]);
    }
  }, [medplum, site]);

  useEffect(() => {
    void reloadQueue();
    const t = window.setInterval(() => void reloadQueue(), 12000);
    return () => window.clearInterval(t);
  }, [reloadQueue]);

  const refreshAdvance = async (eid: string): Promise<void> => {
    if (!site?.cskcbCode) return;
    try {
      setAdvBal(await advanceBalance(site.cskcbCode, eid));
    } catch {
      setAdvBal(undefined);
    }
  };

  const load = async (id?: string): Promise<void> => {
    const eid = (id || encounterId).trim();
    if (!site?.organizationId || !eid) {
      showNotification({ color: 'red', message: 'Nhập Encounter id' });
      return;
    }
    setLoading(true);
    try {
      setEncounterId(eid);
      const enc = await medplum.readResource('Encounter', eid);
      setEncounter(enc);
      const items = await ensureEncounterCharges(medplum, enc, site);
      setCharges(items);
      await refreshAdvance(eid);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const markPaid = async (): Promise<void> => {
    if (!site?.cskcbCode) {
      showNotification({ color: 'red', message: 'Thiếu mã CSKCB' });
      return;
    }
    try {
      const toPay = charges.filter((c) => c.status === 'billable');
      let amount = sumChargesVnd(toPay);
      const credit = advBal?.balance || 0;
      if (credit > 0 && amount > 0) {
        const use = Math.min(credit, amount);
        amount -= use;
      }
      let receiptNo: string | undefined;
      if (amount > 0) {
        const receipt = await postCashReceipt({
          cskcbCode: site.cskcbCode,
          amount,
          encounterId: encounter?.id,
          method: 'tien-mat',
          patientDisplay: encounter?.subject?.display,
          bookType: 'thu',
          symbol: 'PT',
        });
        receiptNo = receipt.receiptNo;
      }
      const refreshed = await markChargesPaidAndUnlock(medplum, charges);
      setCharges(refreshed);
      if (encounter?.id) await refreshAdvance(encounter.id);
      showNotification({
        color: 'teal',
        title: receiptNo ? `Phiếu ${receiptNo}` : 'Đã thu (trừ tạm ứng)',
        message: 'Mở khóa CLS/toa (R1/R3)',
      });
      void reloadQueue();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const postAdvance = async (bookType: 'tam_ung' | 'hoan'): Promise<void> => {
    if (!site?.cskcbCode || !encounter?.id) {
      showNotification({ color: 'red', message: 'Mở Encounter trước' });
      return;
    }
    const amount = Number(advanceAmt);
    if (!(amount > 0)) {
      showNotification({ color: 'red', message: 'Số tiền > 0' });
      return;
    }
    try {
      const r = await postCashReceipt({
        cskcbCode: site.cskcbCode,
        amount,
        encounterId: encounter.id,
        method: 'tien-mat',
        patientDisplay: encounter.subject?.display,
        bookType,
        symbol: bookType === 'tam_ung' ? 'TU' : 'HT',
      });
      showNotification({
        color: 'teal',
        title: r.receiptNo,
        message: bookType === 'tam_ung' ? 'Đã tạm ứng' : 'Đã hoàn ứng',
      });
      await refreshAdvance(encounter.id);
      void reloadQueue();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  const total = sumChargesVnd(charges);
  const unpaid = charges.filter((c) => c.status === 'billable');

  return (
    <Stack gap="md" maw={960}>
      <div>
        <Title order={2}>Thu ngân</Title>
        <Text c="dimmed" size="sm">
          {site.organizationRef.display} · CSKCB {site.cskcbCode || '—'} · PT / TU / HT (GĐ3)
        </Text>
      </div>

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Encounter</Table.Th>
            <Table.Th>Dòng chờ thu</Table.Th>
            <Table.Th>Tổng</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {queue.map((row) => (
            <Table.Tr key={row.encounterId}>
              <Table.Td>{row.subject || '—'}</Table.Td>
              <Table.Td>
                <Text size="xs" ff="monospace">
                  {row.encounterId.slice(0, 8)}…
                </Text>
              </Table.Td>
              <Table.Td>{row.billableCount}</Table.Td>
              <Table.Td>{row.totalVnd.toLocaleString('vi-VN')} ₫</Table.Td>
              <Table.Td>
                <Button size="xs" loading={loading} onClick={() => void load(row.encounterId)}>
                  Mở bảng kê
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {queue.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={5}>
                <Text c="dimmed" size="sm">
                  Không có ChargeItem billable tại cơ sở này.
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Group align="flex-end">
        <TextInput
          label="Encounter id (thủ công)"
          placeholder="uuid Encounter"
          value={encounterId}
          onChange={(e) => setEncounterId(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
        <Button loading={loading} onClick={() => void load()}>
          Tải / tạo bảng kê
        </Button>
        <Button variant="light" onClick={() => void reloadQueue()}>
          Làm mới hàng đợi
        </Button>
      </Group>

      {encounter && (
        <Alert color="blue">
          {encounter.subject?.display || encounter.subject?.reference} · Encounter/{encounter.id} ·{' '}
          {encounter.status}
          {advBal && (
            <>
              {' · '}
              Tạm ứng còn: <b>{advBal.balance.toLocaleString('vi-VN')} ₫</b> (đã thu PT{' '}
              {advBal.paid.toLocaleString('vi-VN')})
            </>
          )}
        </Alert>
      )}

      {encounter && (
        <Group align="flex-end">
          <NumberInput
            label="Số tiền tạm ứng / hoàn"
            value={advanceAmt}
            onChange={setAdvanceAmt}
            min={1000}
            thousandSeparator="."
            decimalSeparator=","
            w={220}
          />
          <Button variant="light" onClick={() => void postAdvance('tam_ung')}>
            Tạm ứng (TU)
          </Button>
          <Button variant="default" onClick={() => void postAdvance('hoan')}>
            Hoàn ứng (HT)
          </Button>
        </Group>
      )}

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Hạng mục</Table.Th>
            <Table.Th>SL</Table.Th>
            <Table.Th>Số tiền</Table.Th>
            <Table.Th>TT</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {charges.map((c) => {
            const amount = c.priceOverride?.value || 0;
            const qty = c.quantity?.value || 1;
            return (
              <Table.Tr key={c.id}>
                <Table.Td>{c.code?.text}</Table.Td>
                <Table.Td>{qty}</Table.Td>
                <Table.Td>{amount.toLocaleString('vi-VN')} ₫</Table.Td>
                <Table.Td>
                  <Badge color={c.status === 'billed' ? 'teal' : 'yellow'}>{c.status}</Badge>
                </Table.Td>
              </Table.Tr>
            );
          })}
          {charges.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed">Chọn Encounter ở hàng đợi hoặc nhập id.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      {charges.length > 0 && (
        <Group justify="space-between">
          <Text fw={700} size="lg">
            Tổng: {total.toLocaleString('vi-VN')} ₫
            {unpaid.length ? ` · còn ${unpaid.length} dòng chưa thu` : ' · đã thu đủ'}
            {advBal && advBal.balance > 0
              ? ` · trừ tạm ứng còn thu ${Math.max(0, sumChargesVnd(unpaid) - advBal.balance).toLocaleString('vi-VN')}₫`
              : ''}
          </Text>
          <Button color="teal" disabled={!unpaid.length} onClick={() => void markPaid()}>
            Thu tiền / ghi sổ PT
          </Button>
        </Group>
      )}

      {receipts.length > 0 && (
        <>
          <Text fw={600} mt="md">
            Sổ thu hôm nay
          </Text>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Số phiếu</Table.Th>
                <Table.Th>Loại</Table.Th>
                <Table.Th>BN</Table.Th>
                <Table.Th>Số tiền</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {receipts.map((r) => (
                <Table.Tr key={r.doc_number}>
                  <Table.Td>{r.doc_number}</Table.Td>
                  <Table.Td>
                    <Badge size="sm" variant="light">
                      {r.book_type || 'thu'}
                      {r.direction === 'O' ? ' ↓' : ''}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{r.patient_display || '—'}</Table.Td>
                  <Table.Td>{Number(r.amount).toLocaleString('vi-VN')} ₫</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </>
      )}
    </Stack>
  );
}
