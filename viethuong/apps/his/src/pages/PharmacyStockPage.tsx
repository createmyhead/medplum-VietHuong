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
import type { Basic } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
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
  issueStockFefo,
  returnStockNcc,
  transferStock,
  type StockRow,
} from '../lib/core-api';
import {
  chotSoLieuKho,
  createDuTru,
  duyetDuTru,
  listDuTru,
} from '../lib/pharmacy-ops';

const MIN_STOCK = 20;

const KHO_OPTIONS = [
  { value: 'le', label: 'Kho lẻ (nhà thuốc)' },
  { value: 'chan', label: 'Kho chẵn' },
  { value: 'tutruc', label: 'Tủ trực' },
];

/** WinSoft Duoc_NhapKho / TheKho / KiemKe / NXT / ChonKho — GĐ3. */
export function PharmacyStockPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<StockRow[]>([]);
  const [coreOk, setCoreOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [duTruRows, setDuTruRows] = useState<Basic[]>([]);
  const [duTruCode, setDuTruCode] = useState('');
  const [duTruQty, setDuTruQty] = useState<number | string>(50);
  const [kho, setKho] = useState<string | null>('le');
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

  const [xferCode, setXferCode] = useState('');
  const [xferQty, setXferQty] = useState<number | string>(10);
  const [xferFrom, setXferFrom] = useState<string | null>('chan');
  const [xferTo, setXferTo] = useState<string | null>('le');

  const [nccCode, setNccCode] = useState('');
  const [nccLot, setNccLot] = useState('');
  const [nccQty, setNccQty] = useState<number | string>(1);
  const [nccName, setNccName] = useState('NCC Demo');

  const [hpCode, setHpCode] = useState('');
  const [hpQty, setHpQty] = useState<number | string>(1);
  const [hpLoai, setHpLoai] = useState<string | null>('hao-phi');

  const reload = useCallback(async () => {
    if (!site?.cskcbCode) return;
    setLoading(true);
    try {
      setCoreOk(await coreHealth());
      setRows(await listStock(site.cskcbCode, kho || 'le'));
      const nxt = await stockNxt(site.cskcbCode);
      setNxtSummary(nxt.summary);
      if (site.organizationId) {
        setDuTruRows(await listDuTru(medplum, site));
      }
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [site, kho, medplum]);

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
        warehouseCode: kho || 'le',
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
        warehouseCode: kho || 'le',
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

  const onTransfer = async (): Promise<void> => {
    if (!site?.cskcbCode || !xferCode.trim() || !xferFrom || !xferTo) return;
    const q = Number(xferQty);
    if (!(q > 0)) {
      showNotification({ color: 'red', message: 'SL > 0' });
      return;
    }
    try {
      const r = await transferStock({
        cskcbCode: site.cskcbCode,
        fromWarehouse: xferFrom,
        toWarehouse: xferTo,
        medicationCode: xferCode.trim(),
        qty: q,
      });
      const lots = r.allocations.map((a) => `${a.lotNumber}×${a.qty}`).join(', ');
      showNotification({
        color: 'teal',
        title: `Chuyển kho ${r.docNumber}`,
        message: `${xferFrom} → ${xferTo}: ${lots}`,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const onHaoPhi = async (): Promise<void> => {
    if (!site?.cskcbCode || !hpCode.trim()) return;
    const q = Number(hpQty);
    if (!(q > 0)) {
      showNotification({ color: 'red', message: 'SL > 0' });
      return;
    }
    try {
      const r = await issueStockFefo({
        cskcbCode: site.cskcbCode,
        warehouseCode: kho || 'le',
        medicationCode: hpCode.trim(),
        qty: q,
        refFhir: hpLoai === 'noi-bo' ? 'XUAT_NOI_BO' : 'HAO_PHI_KP',
      });
      showNotification({
        color: 'teal',
        title: hpLoai === 'noi-bo' ? 'Xuất nội bộ' : 'Xuất hao phí',
        message: r.docNumber,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const onReturnNcc = async (): Promise<void> => {
    if (!site?.cskcbCode || !nccCode.trim() || !nccLot.trim()) return;
    const q = Number(nccQty);
    if (!(q > 0)) {
      showNotification({ color: 'red', message: 'SL hoàn > 0' });
      return;
    }
    try {
      const r = await returnStockNcc({
        cskcbCode: site.cskcbCode,
        warehouseCode: kho || 'le',
        medicationCode: nccCode.trim(),
        lotNumber: nccLot.trim(),
        qty: q,
        nccName: nccName.trim() || undefined,
      });
      showNotification({
        color: 'teal',
        title: `Hoàn NCC ${r.docNumber}`,
        message: `${r.prev} → ${r.next}`,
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
            WinSoft Duoc_NhapKho · TheKho · KiemKe · NXT · {site.organizationRef.display} · CSKCB{' '}
            {site.cskcbCode}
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

      <Select
        label="Kho làm việc (ChonKho)"
        data={KHO_OPTIONS}
        value={kho}
        onChange={setKho}
        w={280}
      />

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

      <Title order={4}>Tồn kho ({KHO_OPTIONS.find((k) => k.value === kho)?.label || kho})</Title>
      <Text size="xs" c="dimmed">
        Tồn tối thiểu stub = {MIN_STOCK} (BaoCao_TonToiThieu) · dòng đỏ = dưới ngưỡng
      </Text>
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
          {rows.map((r) => {
            const code = r.medication_code || r.ItemCode || '';
            const name = r.medication_name || r.ItemName || code;
            const lot = r.lot_number || r.Shipment || '';
            const hsd = r.expiry_date || r.DateEnd;
            const ton = Number(r.qty_on_hand ?? r.TotalQuantityEnd ?? 0);
            const gia = Number(r.sell_price ?? r.SalesPrice ?? 0);
            return (
            <Table.Tr key={`${code}-${lot}`}>
              <Table.Td>
                <Text size="xs" ff="monospace">
                  {code}
                </Text>
              </Table.Td>
              <Table.Td>{name}</Table.Td>
              <Table.Td>{lot}</Table.Td>
              <Table.Td>{hsd ? String(hsd).slice(0, 10) : '—'}</Table.Td>
              <Table.Td>
                <Text c={ton < MIN_STOCK ? 'red' : undefined} fw={ton < MIN_STOCK ? 700 : undefined}>
                  {ton}
                </Text>
              </Table.Td>
              <Table.Td>{gia.toLocaleString('vi-VN')}</Table.Td>
              <Table.Td>
                <Group gap={4}>
                  <Button
                    size="xs"
                    variant="subtle"
                    onClick={() => {
                      setAdjCode(code);
                      setAdjLot(lot);
                      setAdjQty(ton);
                    }}
                  >
                    Kiểm kê
                  </Button>
                  <Button
                    size="xs"
                    variant="subtle"
                    onClick={() => {
                      setXferCode(code);
                      setXferFrom(kho || 'le');
                      setXferQty(Math.min(ton, 10) || 1);
                    }}
                  >
                    Chuyển
                  </Button>
                  <Button
                    size="xs"
                    variant="subtle"
                    color="orange"
                    onClick={() => {
                      setNccCode(code);
                      setNccLot(lot);
                      setNccQty(Math.min(ton, 1) || 1);
                    }}
                  >
                    Hoàn NCC
                  </Button>
                </Group>
              </Table.Td>
            </Table.Tr>
            );
          })}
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

      <Title order={4}>Xuất hao phí / nội bộ (Duoc_XuatHaoPhiKhoaPhong · XuatDuocNoiBo)</Title>
      <Group grow align="flex-end">
        <TextInput label="Mã thuốc" value={hpCode} onChange={(e) => setHpCode(e.currentTarget.value)} />
        <NumberInput label="SL" value={hpQty} onChange={setHpQty} min={1} />
        <Select
          label="Loại"
          data={[
            { value: 'hao-phi', label: 'Hao phí KP' },
            { value: 'noi-bo', label: 'Xuất nội bộ' },
          ]}
          value={hpLoai}
          onChange={setHpLoai}
        />
        <Button disabled={!coreOk || !hpCode} onClick={() => void onHaoPhi()}>
          Xuất
        </Button>
      </Group>

      <Title order={4}>Hoàn trả NCC (Duoc_HoanTraNCC)</Title>
      <Group grow align="flex-end">
        <TextInput label="Mã thuốc" value={nccCode} onChange={(e) => setNccCode(e.currentTarget.value)} />
        <TextInput label="Lô" value={nccLot} onChange={(e) => setNccLot(e.currentTarget.value)} />
        <NumberInput label="SL hoàn" value={nccQty} onChange={setNccQty} min={1} />
        <TextInput label="NCC" value={nccName} onChange={(e) => setNccName(e.currentTarget.value)} />
        <Button color="orange" disabled={!coreOk || !nccCode} onClick={() => void onReturnNcc()}>
          Hoàn NCC
        </Button>
      </Group>

      <Title order={4}>Chuyển kho / tủ trực (Duoc_XuatChuyenKho)</Title>
      <Text size="sm" c="dimmed">
        FEFO từ kho nguồn → đích (chan / le / tutruc). Hoàn trả = đảo chiều.
      </Text>
      <Group grow align="flex-end">
        <TextInput
          label="Mã thuốc"
          value={xferCode}
          onChange={(e) => setXferCode(e.currentTarget.value)}
        />
        <NumberInput label="SL" value={xferQty} onChange={setXferQty} min={1} />
        <Select label="Từ kho" data={KHO_OPTIONS} value={xferFrom} onChange={setXferFrom} />
        <Select label="Đến kho" data={KHO_OPTIONS} value={xferTo} onChange={setXferTo} />
        <Button disabled={!coreOk || !xferCode} onClick={() => void onTransfer()}>
          Chuyển
        </Button>
      </Group>

      <Title order={4}>Chốt sổ liệu kho (Duoc_ChotSoLieuKho)</Title>
      <Button
        variant="light"
        disabled={!site}
        onClick={async () => {
          if (!site) return;
          try {
            const b = await chotSoLieuKho(medplum, site, {
              warehouse: kho || 'le',
              note: `Tồn ${rows.length} lô`,
            });
            showNotification({ color: 'teal', message: b.code?.text || 'Đã chốt' });
          } catch (err) {
            showNotification({ color: 'red', message: (err as Error).message });
          }
        }}
      >
        Chốt kỳ hôm nay — kho {kho}
      </Button>

      <Title order={4}>Dự trù kho cấp (Duoc_DuTruKhoCap / Duyet)</Title>
      <Group grow align="flex-end">
        <TextInput
          label="Mã thuốc"
          value={duTruCode}
          onChange={(e) => setDuTruCode(e.currentTarget.value)}
        />
        <NumberInput label="SL dự trù" value={duTruQty} onChange={setDuTruQty} min={1} />
        <Button
          onClick={async () => {
            if (!site) return;
            try {
              await createDuTru(medplum, site, {
                warehouse: kho || 'le',
                medicationCode: duTruCode,
                qty: Number(duTruQty) || 0,
              });
              showNotification({ color: 'teal', message: 'Đã lập dự trù' });
              setDuTruCode('');
              void reload();
            } catch (err) {
              showNotification({ color: 'red', message: (err as Error).message });
            }
          }}
        >
          Lập dự trù
        </Button>
      </Group>
      <Table withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Nội dung</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {duTruRows.slice(0, 10).map((b) => {
            const tag = b.meta?.tag?.find((t) => t.system?.includes('basic-type'))?.code || '';
            return (
              <Table.Tr key={b.id}>
                <Table.Td>{b.code?.text}</Table.Td>
                <Table.Td>{tag}</Table.Td>
                <Table.Td>
                  {tag === 'du-tru-cho-duyet' && (
                    <Group gap={4}>
                      <Button
                        size="xs"
                        onClick={async () => {
                          if (!site) return;
                          await duyetDuTru(medplum, site, b, true);
                          void reload();
                        }}
                      >
                        Duyệt
                      </Button>
                      <Button
                        size="xs"
                        variant="default"
                        onClick={async () => {
                          if (!site) return;
                          await duyetDuTru(medplum, site, b, false);
                          void reload();
                        }}
                      >
                        Từ chối
                      </Button>
                    </Group>
                  )}
                </Table.Td>
              </Table.Tr>
            );
          })}
          {!duTruRows.length && (
            <Table.Tr>
              <Table.Td colSpan={3}>
                <Text c="dimmed" size="sm">
                  Chưa có phiếu dự trù
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>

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
