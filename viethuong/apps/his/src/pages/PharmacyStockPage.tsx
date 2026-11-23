import {
  Alert,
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
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  adjustStock,
  coreHealth,
  listStock,
  medicationCodeFromMr,
  receiveStock,
  stockNxt,
  type StockRow,
} from '../lib/core-api';

/** WinSoft Duoc_NhapKho / TheKho / KiemKe / NXT — GĐ3. */
export function PharmacyStockPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<StockRow[]>([]);
  const [coreOk, setCoreOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nxtSummary, setNxtSummary] = useState<
    { medicationCode: string; qtyIn: number; qtyOut: number }[]
  >([]);

  const [medName, setMedName] = useState('Paracetamol 500mg (fake)');
  const [lot, setLot] = useState('LOT-DEMO-01');
  const [expiry, setExpiry] = useState('2027-12-31');
  const [qty, setQty] = useState<number | string>(100);
  const [cost, setCost] = useState<number | string>(800);
  const [price, setPrice] = useState<number | string>(1500);

  const [adjLot, setAdjLot] = useState('');
  const [adjCode, setAdjCode] = useState('');
  const [adjQty, setAdjQty] = useState<number | string>(0);

  const reload = useCallback(async () => {
    if (!site?.cskcbCode) return;
    setLoading(true);
    try {
      setCoreOk(await coreHealth());
      setRows(await listStock(site.cskcbCode, 'le'));
      const nxt = await stockNxt(site.cskcbCode);
      setNxtSummary(nxt.summary);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [site?.cskcbCode]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const onReceive = async (): Promise<void> => {
    if (!site?.cskcbCode) return;
    const q = Number(qty);
    if (!medName.trim() || !lot.trim() || !(q > 0)) {
      showNotification({ color: 'red', message: 'Nhập tên thuốc, lô, SL' });
      return;
    }
    try {
      const code = medicationCodeFromMr(medName);
      const r = await receiveStock({
        cskcbCode: site.cskcbCode,
        warehouseCode: 'le',
        medicationCode: code,
        medicationName: medName.trim(),
        lotNumber: lot.trim(),
        expiryDate: expiry || undefined,
        qty: q,
        unitCost: Number(cost) || 0,
        sellPrice: Number(price) || 0,
      });
      try {
        const { submitDuocQgPhieu } = await import('../lib/lien-thong');
        const sync = await submitDuocQgPhieu(site, {
          loai: 'nhap',
          soPhieu: r.docNumber,
          ngay: new Date().toISOString(),
          lines: [
            {
              medicationCode: code,
              medicationName: medName.trim(),
              lotNumber: lot.trim(),
              expiryDate: expiry || undefined,
              qty: q,
              donGia: Number(cost) || 0,
            },
          ],
        });
        showNotification({
          color: 'teal',
          title: 'Đã nhập kho',
          message: `${r.docNumber} · Dược QG stub ${sync.remoteId || sync.message}`,
        });
      } catch {
        showNotification({ color: 'teal', title: 'Đã nhập kho', message: r.docNumber });
      }
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const onAdjust = async (): Promise<void> => {
    if (!site?.cskcbCode || !adjCode || !adjLot) return;
    try {
      const r = await adjustStock({
        cskcbCode: site.cskcbCode,
        medicationCode: adjCode,
        lotNumber: adjLot,
        qtyOnHand: Number(adjQty),
        reason: 'KIEM_KE',
      });
      showNotification({
        color: 'teal',
        title: 'Đã kiểm kê',
        message: `${r.docNumber}: ${r.prev} → ${r.next}`,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md" maw={960}>
      <Group justify="space-between">
        <div>
          <Title order={2}>Kho dược</Title>
          <Text c="dimmed" size="sm">
            {site.organizationRef.display} · CSKCB {site.cskcbCode} · nhập / kiểm kê / NXT
          </Text>
        </div>
        <Group>
          <Button variant="light" onClick={() => navigate('/duoc/ban-le')}>
            Bán lẻ
          </Button>
          <Button variant="default" onClick={() => navigate('/duoc')}>
            Cấp toa
          </Button>
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      {!coreOk && (
        <Alert color="orange" title="viethuong-core offline">
          Chạy migrate + `npm run dev:core` (:4100).
        </Alert>
      )}

      <Title order={4}>Nhập kho NCC</Title>
      <Group grow align="flex-end">
        <TextInput label="Tên thuốc" value={medName} onChange={(e) => setMedName(e.currentTarget.value)} />
        <TextInput label="Số lô" value={lot} onChange={(e) => setLot(e.currentTarget.value)} />
        <TextInput
          label="Hạn dùng"
          type="date"
          value={expiry}
          onChange={(e) => setExpiry(e.currentTarget.value)}
        />
      </Group>
      <Group grow align="flex-end">
        <NumberInput label="Số lượng" value={qty} onChange={setQty} min={1} />
        <NumberInput label="Giá nhập" value={cost} onChange={setCost} min={0} />
        <NumberInput label="Giá bán" value={price} onChange={setPrice} min={0} />
        <Button onClick={() => void onReceive()} disabled={!coreOk}>
          Nhập kho
        </Button>
      </Group>

      <Title order={4}>Tồn kho lẻ</Title>
      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Mã</Table.Th>
            <Table.Th>Tên</Table.Th>
            <Table.Th>Lô</Table.Th>
            <Table.Th>HSD</Table.Th>
            <Table.Th>Tồn</Table.Th>
            <Table.Th>Giá bán</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((r) => (
            <Table.Tr key={`${r.medication_code}-${r.lot_number}`}>
              <Table.Td>
                <Text size="xs" ff="monospace">
                  {r.medication_code}
                </Text>
              </Table.Td>
              <Table.Td>{r.medication_name || r.medication_code}</Table.Td>
              <Table.Td>{r.lot_number}</Table.Td>
              <Table.Td>{r.expiry_date ? String(r.expiry_date).slice(0, 10) : '—'}</Table.Td>
              <Table.Td>{Number(r.qty_on_hand)}</Table.Td>
              <Table.Td>{Number(r.sell_price).toLocaleString('vi-VN')}</Table.Td>
              <Table.Td>
                <Button
                  size="xs"
                  variant="subtle"
                  onClick={() => {
                    setAdjCode(r.medication_code);
                    setAdjLot(r.lot_number);
                    setAdjQty(Number(r.qty_on_hand));
                  }}
                >
                  Kiểm kê
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={7}>
                <Text c="dimmed">Chưa có tồn — nhập kho hoặc `npm run seed:pharmacy`</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

      <Title order={4}>Điều chỉnh kiểm kê</Title>
      <Group grow align="flex-end">
        <TextInput label="Mã thuốc" value={adjCode} onChange={(e) => setAdjCode(e.currentTarget.value)} />
        <TextInput label="Lô" value={adjLot} onChange={(e) => setAdjLot(e.currentTarget.value)} />
        <NumberInput label="Tồn sau kiểm" value={adjQty} onChange={setAdjQty} min={0} />
        <Button disabled={!coreOk || !adjCode} onClick={() => void onAdjust()}>
          Lưu kiểm kê
        </Button>
      </Group>

      <Title order={4}>NXT hôm nay (tóm tắt)</Title>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Mã</Table.Th>
            <Table.Th>Nhập</Table.Th>
            <Table.Th>Xuất</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {nxtSummary.map((s) => (
            <Table.Tr key={s.medicationCode}>
              <Table.Td>{s.medicationCode}</Table.Td>
              <Table.Td>{s.qtyIn}</Table.Td>
              <Table.Td>{s.qtyOut}</Table.Td>
            </Table.Tr>
          ))}
          {nxtSummary.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={3}>
                <Text c="dimmed">Chưa có phát sinh hôm nay.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
