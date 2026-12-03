import {
  Alert,
  Button,
  Group,
  NumberInput,
  Select,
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
import { readWorkStation } from '../lib/work-station';
import {
  coreHealth,
  issueStockFefo,
  listStock,
  medicationCodeFromMr,
  postCashReceipt,
  returnStock,
  type StockRow,
} from '../lib/core-api';

/** WinSoft Duoc_XuatBanLe — bán lẻ trừ FEFO + phiếu thu. */
export function PharmacyRetailPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { site } = useActiveSite();
  /** Kho nhà thuốc đã chọn (frmChonKho nhóm 4) — mặc định 'le'. */
  const retailKho = (site?.cskcbCode && readWorkStation(site.cskcbCode, 'duoc-nha-thuoc')?.locationId) || 'le';
  const [rows, setRows] = useState<StockRow[]>([]);
  const [coreOk, setCoreOk] = useState(false);
  const [medCode, setMedCode] = useState<string | null>(null);
  const [qty, setQty] = useState<number | string>(10);
  const [customer, setCustomer] = useState('Khách lẻ');
  const [busy, setBusy] = useState(false);
  const [retCode, setRetCode] = useState('');
  const [retLot, setRetLot] = useState('');
  const [retQty, setRetQty] = useState<number | string>(1);

  const reload = useCallback(async () => {
    if (!site?.cskcbCode) return;
    setCoreOk(await coreHealth());
    try {
      setRows(await listStock(site.cskcbCode, retailKho));
    } catch {
      setRows([]);
    }
  }, [site?.cskcbCode]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const options = Array.from(
    new Map(
      rows.map((r) => [
        r.medication_code,
        {
          value: r.medication_code,
          label: `${r.medication_name || r.medication_code} (tồn ${rows
            .filter((x) => x.medication_code === r.medication_code)
            .reduce((s, x) => s + Number(x.qty_on_hand), 0)})`,
          sell: Number(r.sell_price),
        },
      ])
    ).values()
  );

  const sellPrice = options.find((o) => o.value === medCode)?.sell || 0;

  const onSale = async (): Promise<void> => {
    if (!site?.cskcbCode || !medCode) return;
    const q = Number(qty);
    if (!(q > 0)) {
      showNotification({ color: 'red', message: 'SL > 0' });
      return;
    }
    setBusy(true);
    try {
      const issue = await issueStockFefo({
        cskcbCode: site.cskcbCode,
        warehouseCode: retailKho,
        medicationCode: medCode,
        qty: q,
        refFhir: 'RetailSale',
      });
      const amount = sellPrice * q;
      const receipt = await postCashReceipt({
        cskcbCode: site.cskcbCode,
        amount,
        method: 'tien-mat',
        patientDisplay: customer.trim() || 'Khách lẻ',
        bookType: 'thu',
        symbol: 'PT',
      });
      try {
        const { submitDuocQgPhieu } = await import('../lib/lien-thong');
        const sync = await submitDuocQgPhieu(site, {
          loai: 'ban-le',
          soPhieu: issue.docNumber,
          ngay: new Date().toISOString(),
          lines: [
            {
              medicationCode: medCode,
              qty: q,
              donGia: sellPrice,
            },
          ],
        });
        showNotification({
          color: 'teal',
          title: `Bán lẻ ${receipt.receiptNo}`,
          message: `${issue.docNumber} · ${amount.toLocaleString('vi-VN')}đ · Dược QG ${sync.remoteId || 'stub'}`,
        });
      } catch {
        showNotification({
          color: 'teal',
          title: `Bán lẻ ${receipt.receiptNo}`,
          message: `${issue.docNumber} · ${amount.toLocaleString('vi-VN')}đ`,
        });
      }
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const onReturn = async (): Promise<void> => {
    if (!site?.cskcbCode || !retCode.trim() || !retLot.trim()) return;
    const q = Number(retQty);
    if (!(q > 0)) return;
    setBusy(true);
    try {
      const r = await returnStock({
        cskcbCode: site.cskcbCode,
        warehouseCode: retailKho,
        medicationCode: retCode.trim(),
        lotNumber: retLot.trim(),
        qty: q,
        reason: 'BAN_LE_HOAN',
      });
      showNotification({
        color: 'teal',
        title: 'Hoàn trả bán lẻ',
        message: r.docNumber,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (!site?.organizationId) return <Text>Cần đăng nhập theo cơ sở.</Text>;

  return (
    <Stack gap="md" maw={720}>
      <Group justify="space-between">
        <div>
          <Title order={2}>Bán lẻ nhà thuốc</Title>
          <Text c="dimmed" size="sm">
            WinSoft Duoc_XuatBanLe · HoanTraThuoc · FEFO + PT · CSKCB {site.cskcbCode}
          </Text>
        </div>
        <Button variant="default" onClick={() => navigate('/duoc/kho')}>
          Kho
        </Button>
      </Group>

      {!coreOk && <Alert color="orange">viethuong-core offline</Alert>}

      <Select
        label="Thuốc"
        data={options.map(({ value, label }) => ({ value, label }))}
        value={medCode}
        onChange={setMedCode}
        searchable
        nothingFoundMessage="Hết tồn — nhập kho trước"
      />
      <Group grow>
        <NumberInput label="Số lượng" value={qty} onChange={setQty} min={1} />
        <TextInput label="Khách" value={customer} onChange={(e) => setCustomer(e.currentTarget.value)} />
      </Group>
      <Text>
        Thành tiền:{' '}
        <Text span fw={700}>
          {(sellPrice * Number(qty || 0)).toLocaleString('vi-VN')} ₫
        </Text>
      </Text>
      <Button loading={busy} disabled={!coreOk || !medCode} onClick={() => void onSale()}>
        Bán & thu tiền
      </Button>

      <Title order={4}>Hoàn trả thuốc bán lẻ (Duoc_XuatBanLe_HoanTraThuoc)</Title>
      <Group grow align="flex-end">
        <TextInput label="Mã" value={retCode} onChange={(e) => setRetCode(e.currentTarget.value)} />
        <TextInput label="Lô" value={retLot} onChange={(e) => setRetLot(e.currentTarget.value)} />
        <NumberInput label="SL" value={retQty} onChange={setRetQty} min={1} />
        <Button variant="light" color="orange" loading={busy} disabled={!coreOk || !retCode} onClick={() => void onReturn()}>
          Nhận hoàn
        </Button>
      </Group>

      <Text size="xs" c="dimmed">
        Mã nội bộ ví dụ: {medicationCodeFromMr('Paracetamol 500mg (fake)')}
      </Text>

      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Thuốc</Table.Th>
            <Table.Th>Lô</Table.Th>
            <Table.Th>Tồn</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.slice(0, 12).map((r) => (
            <Table.Tr key={`${r.medication_code}-${r.lot_number}`}>
              <Table.Td>{r.medication_name}</Table.Td>
              <Table.Td>{r.lot_number}</Table.Td>
              <Table.Td>{Number(r.qty_on_hand)}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
