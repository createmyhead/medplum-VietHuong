/**
 * Dược | Nhập kho trên DB WinSoft — như e.Medical frmDuoc_NhapKho:
 * đầu phiếu (ngày nhập, số HĐ, seri, ngày HĐ, kho, nguồn, NCC, lý do, người giao, ghi chú) + lưới thuốc
 * (SL, đơn giá chưa VAT hoặc thành tiền, VAT %, CK %, số lô, hạn dùng, NSX, SĐK);
 * nút Lưu phiếu → Cập nhật kho (tạo lô, phiếu khóa) → Hủy phiếu (chỉ khi chưa cập nhật kho); tab Danh sách phiếu.
 * Số tiền ở đây chỉ để xem trước; gateway tính lại đúng công thức lưới WinSoft khi lưu.
 */
import { Alert, Badge, Button, Checkbox, Group, NumberInput, Paper, Select, SimpleGrid, Stack, Table, Tabs, Text, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { wsNkCapNhat, wsNkDm, wsNkGet, wsNkHuy, wsNkItems, wsNkList, wsNkSave, type WsNkDm, type WsNkItem, type WsNkLine, type WsNkListRow } from '../lib/legacy-api';

const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const fmt = (n: number | undefined): string => (n ?? 0).toLocaleString('vi-VN', { maximumFractionDigits: 3 });
const fmtDate = (d: string): string => (d ? `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}` : '');
const roundEven = (x: number, d = 0): number => {
  const f = 10 ** d;
  const v = x * f;
  const fl = Math.floor(v);
  return (Math.abs(v - fl - 0.5) < 1e-9 ? (fl % 2 === 0 ? fl : fl + 1) : Math.round(v)) / f;
};
const khung = (p: number): number => (p <= 1000 ? 15 : p <= 5000 ? 10 : p <= 100000 ? 7 : p <= 1000000 ? 5 : 2);

type Line = WsNkLine & { key: number; byAmount: boolean };

/** Xem trước tiền một dòng (cùng công thức gateway). */
function preview(l: Line): { unit: number; sales: number; per: number; amount: number; total: number } {
  const q = Number(l.quantity) || 0;
  const t = Number(l.tax) || 0;
  const u = l.byAmount ? (q ? roundEven((Number(l.amount) || 0) / q, 3) : 0) : Number(l.unitPriceNoVat) || 0;
  const unit = u + (u * t) / 100;
  const per = khung(unit);
  const amount = l.byAmount ? Number(l.amount) || 0 : roundEven(u * q, 0);
  let total = l.byAmount ? roundEven(amount + roundEven((amount * t) / 100, 0), 0) : roundEven(unit * q, 0);
  const ck = Number(l.chietKhau) || 0;
  if (ck > 0) {
    const tt = roundEven((amount * ck) / 100, 3);
    total = amount - tt + roundEven(((amount - tt) * t) / 100, 3);
  }
  return { unit, sales: unit + (per * unit) / 100, per, amount, total };
}

type Head = { code?: string; importDate: string; invoice: string; seri: string; invoiceDate: string; reportNumber: string; repositoryCode: string | null; supplies: string | null; vendorCode: string | null; reason: string | null; shipper: string; note: string; inventoryStaff: string; formNo: string; hdDauVao: boolean; status: number; numberOrder?: string };
const emptyHead = (dm?: WsNkDm): Head => ({
  importDate: today(),
  invoice: '',
  seri: '',
  invoiceDate: today(),
  reportNumber: '',
  repositoryCode: dm?.kho[0]?.code ?? null,
  supplies: dm?.supplies[0] ? String(dm.supplies[0].id) : null,
  vendorCode: null,
  reason: dm?.reasons[0] ? String(dm.reasons[0].id) : null,
  shipper: '',
  note: '',
  inventoryStaff: '',
  formNo: '',
  hdDauVao: false,
  status: 0,
});

let keySeq = 1;

export function WinsoftNhapKhoPanel(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const [tab, setTab] = useState<string | null>('lap');
  const [dm, setDm] = useState<WsNkDm>();
  const [head, setHead] = useState<Head>(emptyHead());
  const [lines, setLines] = useState<Line[]>([]);
  const [itemQ, setItemQ] = useState('');
  const [items, setItems] = useState<WsNkItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [dFrom, setDFrom] = useState(today());
  const [dTo, setDTo] = useState(today());
  const [list, setList] = useState<WsNkListRow[]>([]);

  useEffect(() => {
    if (!code) return;
    wsNkDm(code)
      .then((d) => {
        setDm(d);
        setHead((h) => (h.code ? h : emptyHead(d)));
      })
      .catch((e: Error) => setError(e.message));
  }, [code]);
  useEffect(() => {
    if (!code || !head.repositoryCode) return;
    const t = setTimeout(() => {
      wsNkItems(code, head.repositoryCode as string, itemQ)
        .then(setItems)
        .catch(() => setItems([]));
    }, 250);
    return () => clearTimeout(t);
  }, [code, head.repositoryCode, itemQ]);
  const loadList = useCallback(() => {
    if (!code) return;
    wsNkList(code, dFrom, dTo)
      .then(setList)
      .catch((e: Error) => setError(e.message));
  }, [code, dFrom, dTo]);
  useEffect(() => {
    if (tab === 'ds') loadList();
  }, [tab, loadList]);

  const locked = head.status !== 0;
  const set = (k: keyof Head, v: unknown): void => setHead((h) => ({ ...h, [k]: v }));
  const setLine = (key: number, patch: Partial<Line>): void => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const addItem = (it: WsNkItem): void =>
    setLines((ls) => [...ls, { key: keySeq++, byAmount: false, itemCode: it.itemCode, name: it.name, unit: it.unit, quantity: 0, unitPriceNoVat: it.unitPrice, tax: 0, chietKhau: 0, shipment: '', dateEnd: '', sodkgp: it.sodkgp }]);

  const open = async (c: string): Promise<void> => {
    if (!code) return;
    try {
      const p = await wsNkGet(code, c);
      if (!p) return;
      setHead({ ...p, repositoryCode: p.repositoryCode, supplies: String(p.supplies), vendorCode: p.vendorCode, reason: String(p.reason), invoiceDate: /^\d{2}\/\d{2}\/\d{4}$/.test(p.invoiceDate) ? `${p.invoiceDate.slice(6)}-${p.invoiceDate.slice(3, 5)}-${p.invoiceDate.slice(0, 2)}` : '' });
      setLines(p.lines.map((l) => ({ ...l, key: keySeq++, byAmount: false })));
      setTab('lap');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const save = async (): Promise<void> => {
    if (!code || locked) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsNkSave(code, {
        code: head.code,
        importDate: head.importDate,
        invoice: head.invoice,
        seri: head.seri,
        invoiceDate: head.invoiceDate,
        reportNumber: head.reportNumber,
        repositoryCode: head.repositoryCode || '',
        supplies: Number(head.supplies),
        vendorCode: head.vendorCode || '',
        reason: Number(head.reason),
        shipper: head.shipper,
        note: head.note,
        inventoryStaff: head.inventoryStaff,
        formNo: head.formNo,
        hdDauVao: head.hdDauVao,
        lines: lines.map((l) => ({
          rowId: l.rowId,
          itemCode: l.itemCode,
          quantity: Number(l.quantity),
          ...(l.byAmount ? { amount: Number(l.amount) || 0 } : { unitPriceNoVat: Number(l.unitPriceNoVat) || 0 }),
          tax: Number(l.tax) || 0,
          chietKhau: Number(l.chietKhau) || 0,
          shipment: l.shipment,
          dateEnd: l.dateEnd,
          dateBegin: l.dateBegin,
          sodkgp: l.sodkgp,
        })),
      });
      showNotification({ color: 'green', message: ` Lưu thành công đơn nhập hàng! Số phiếu ${r.number}` });
      await open(r.code);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const capNhat = async (): Promise<void> => {
    if (!code || !head.code || locked) return;
    if (!window.confirm(' Bạn có muốn chuyển số lượng thuốc từ phiếu nhập vào kho? ')) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsNkCapNhat(code, head.code);
      showNotification({ color: 'green', message: r.message || 'Đã cập nhật vào kho' });
      await open(head.code);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const huy = async (): Promise<void> => {
    if (!code || !head.code || locked) return;
    if (!window.confirm(' Bạn chắc chắn muốn hủy đơn hàng này!')) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsNkHuy(code, head.code);
      showNotification({ color: 'green', message: r.message || 'Đã hủy' });
      setHead(emptyHead(dm));
      setLines([]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const totals = lines.reduce((a, l) => a + preview(l).total, 0);

  return (
    <Stack gap="xs" p="xs">
      <Title order={4}>Dược | Nhập kho</Title>
      {error && (
        <Alert color="red" withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Tab value="lap">Phiếu nhập</Tabs.Tab>
          <Tabs.Tab value="ds">Danh sách phiếu</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="lap" pt="xs">
          <Stack gap="xs">
            <Group justify="space-between">
              <Group gap="xs">
                {head.code ? <Badge>{`Số phiếu ${head.importDate.slice(0, 4)}${head.importDate.slice(5, 7)}${head.numberOrder || ''}`}</Badge> : <Badge color="gray">Phiếu mới</Badge>}
                {head.code && <Badge color={locked ? 'green' : 'yellow'}>{locked ? 'Đã cập nhật kho' : 'Chưa cập nhật kho'}</Badge>}
              </Group>
              <Group gap="xs">
                <Button size="xs" variant="default" onClick={() => (setHead(emptyHead(dm)), setLines([]))}>
                  Mới
                </Button>
                <Button size="xs" color="green" loading={busy} disabled={locked || !lines.length} onClick={() => void save()}>
                  Lưu phiếu
                </Button>
                <Button size="xs" color="blue" loading={busy} disabled={locked || !head.code} onClick={() => void capNhat()}>
                  Cập nhật kho
                </Button>
                <Button size="xs" color="red" variant="light" loading={busy} disabled={locked || !head.code} onClick={() => void huy()}>
                  Hủy phiếu
                </Button>
              </Group>
            </Group>
            <Paper withBorder p="xs">
              <SimpleGrid cols={{ base: 2, md: 6 }} spacing="xs">
                <TextInput size="xs" label="Ngày nhập" type="date" value={head.importDate} disabled={locked} onChange={(e) => set('importDate', e.currentTarget.value)} />
                <TextInput size="xs" label="Số hóa đơn" value={head.invoice} disabled={locked} onChange={(e) => set('invoice', e.currentTarget.value)} maxLength={50} />
                <TextInput size="xs" label="Seri" value={head.seri} disabled={locked} onChange={(e) => set('seri', e.currentTarget.value)} maxLength={50} />
                <TextInput size="xs" label="Ngày hóa đơn" type="date" value={head.invoiceDate} disabled={locked} onChange={(e) => set('invoiceDate', e.currentTarget.value)} />
                <Select size="xs" label="Kho nhập" data={(dm?.kho || []).map((k) => ({ value: k.code, label: k.name }))} value={head.repositoryCode} disabled={locked || !!head.code} onChange={(v) => set('repositoryCode', v)} />
                <Select size="xs" label="Nguồn" data={(dm?.supplies || []).map((k) => ({ value: String(k.id), label: k.name }))} value={head.supplies} disabled={locked} onChange={(v) => set('supplies', v)} />
                <Select size="xs" label="Nhà cung cấp" searchable data={(dm?.vendors || []).map((k) => ({ value: k.code, label: k.name }))} value={head.vendorCode} disabled={locked} onChange={(v) => set('vendorCode', v)} />
                <Select size="xs" label="Lý do" data={(dm?.reasons || []).map((k) => ({ value: String(k.id), label: k.name }))} value={head.reason} disabled={locked} onChange={(v) => set('reason', v)} />
                <TextInput size="xs" label="Người giao" value={head.shipper} disabled={locked} onChange={(e) => set('shipper', e.currentTarget.value)} maxLength={250} />
                <TextInput size="xs" label="Biên bản KK số" value={head.reportNumber} disabled={locked} onChange={(e) => set('reportNumber', e.currentTarget.value)} maxLength={50} />
                <TextInput size="xs" label="Ghi chú" value={head.note} disabled={locked} onChange={(e) => set('note', e.currentTarget.value)} maxLength={250} />
                <Checkbox size="xs" mt={22} label="Hóa đơn đầu vào" checked={head.hdDauVao} disabled={locked} onChange={(e) => set('hdDauVao', e.currentTarget.checked)} />
              </SimpleGrid>
            </Paper>
            {!locked && (
              <Group gap="xs">
                <Select
                  size="xs"
                  w={460}
                  searchable
                  placeholder="Thêm thuốc: gõ mã / tên / hoạt chất"
                  searchValue={itemQ}
                  onSearchChange={setItemQ}
                  data={items.map((i) => ({ value: i.itemCode, label: `${i.name} · ${i.active} · ${i.unit}` }))}
                  value={null}
                  onChange={(v) => {
                    const it = items.find((i) => i.itemCode === v);
                    if (it) addItem(it);
                    setItemQ('');
                  }}
                  filter={({ options }) => options}
                />
              </Group>
            )}
            <div style={{ maxHeight: 'calc(100vh - 420px)', overflow: 'auto' }}>
              <Table striped withTableBorder fz="xs">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Thuốc</Table.Th>
                    <Table.Th>ĐVT</Table.Th>
                    <Table.Th w={80}>SL</Table.Th>
                    <Table.Th w={70}>Theo</Table.Th>
                    <Table.Th w={110}>Giá chưa VAT / Thành tiền</Table.Th>
                    <Table.Th w={60}>VAT%</Table.Th>
                    <Table.Th w={60}>CK%</Table.Th>
                    <Table.Th w={100}>Số lô</Table.Th>
                    <Table.Th w={130}>Hạn dùng</Table.Th>
                    <Table.Th w={100}>SĐK</Table.Th>
                    <Table.Th ta="right">Giá nhập</Table.Th>
                    <Table.Th ta="right">Giá bán (lãi)</Table.Th>
                    <Table.Th ta="right">Tổng</Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {lines.map((l) => {
                    const p = preview(l);
                    return (
                      <Table.Tr key={l.key}>
                        <Table.Td>{l.name || l.itemCode}</Table.Td>
                        <Table.Td>{l.unit}</Table.Td>
                        <Table.Td>
                          <NumberInput size="xs" hideControls min={0} disabled={locked} value={l.quantity || ''} onChange={(v) => setLine(l.key, { quantity: Number(v) || 0 })} />
                        </Table.Td>
                        <Table.Td>
                          <Select size="xs" disabled={locked} data={[{ value: 'u', label: 'Đ.giá' }, { value: 'a', label: 'T.tiền' }]} value={l.byAmount ? 'a' : 'u'} onChange={(v) => setLine(l.key, { byAmount: v === 'a' })} />
                        </Table.Td>
                        <Table.Td>
                          <NumberInput
                            size="xs"
                            hideControls
                            min={0}
                            thousandSeparator="."
                            decimalSeparator=","
                            disabled={locked}
                            value={(l.byAmount ? l.amount : l.unitPriceNoVat) ?? ''}
                            onChange={(v) => setLine(l.key, l.byAmount ? { amount: Number(v) || 0 } : { unitPriceNoVat: Number(v) || 0 })}
                          />
                        </Table.Td>
                        <Table.Td>
                          <NumberInput size="xs" hideControls min={0} max={100} disabled={locked} value={l.tax ?? 0} onChange={(v) => setLine(l.key, { tax: Number(v) || 0 })} />
                        </Table.Td>
                        <Table.Td>
                          <NumberInput size="xs" hideControls min={0} max={99} disabled={locked} value={l.chietKhau ?? 0} onChange={(v) => setLine(l.key, { chietKhau: Number(v) || 0 })} />
                        </Table.Td>
                        <Table.Td>
                          <TextInput size="xs" disabled={locked} value={l.shipment} onChange={(e) => setLine(l.key, { shipment: e.currentTarget.value })} />
                        </Table.Td>
                        <Table.Td>
                          <TextInput size="xs" type="date" disabled={locked} value={l.dateEnd} onChange={(e) => setLine(l.key, { dateEnd: e.currentTarget.value })} />
                        </Table.Td>
                        <Table.Td>
                          <TextInput size="xs" disabled={locked} value={l.sodkgp || ''} onChange={(e) => setLine(l.key, { sodkgp: e.currentTarget.value })} />
                        </Table.Td>
                        <Table.Td ta="right">{fmt(p.unit)}</Table.Td>
                        <Table.Td ta="right">
                          {fmt(p.sales)} ({p.per}%)
                        </Table.Td>
                        <Table.Td ta="right">{fmt(p.total)}</Table.Td>
                        <Table.Td>
                          {!locked && (
                            <Button size="compact-xs" variant="subtle" color="red" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}>
                              ✕
                            </Button>
                          )}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </div>
            <Text ta="right" size="sm">
              {lines.length} dòng · Tổng tiền (sau CK, VAT): <b>{fmt(totals)}</b> đ
            </Text>
          </Stack>
        </Tabs.Panel>
        <Tabs.Panel value="ds" pt="xs">
          <Group gap="xs" mb={4}>
            <TextInput size="xs" type="date" value={dFrom} onChange={(e) => setDFrom(e.currentTarget.value)} />
            <TextInput size="xs" type="date" value={dTo} onChange={(e) => setDTo(e.currentTarget.value)} />
            <Button size="xs" variant="light" onClick={loadList}>
              Tìm
            </Button>
          </Group>
          <Table striped highlightOnHover fz="xs" withTableBorder>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Số phiếu</Table.Th>
                <Table.Th>Ngày</Table.Th>
                <Table.Th>Số HĐ</Table.Th>
                <Table.Th>Nhà cung cấp</Table.Th>
                <Table.Th>Kho</Table.Th>
                <Table.Th ta="right">Dòng</Table.Th>
                <Table.Th ta="right">Tổng tiền</Table.Th>
                <Table.Th>Người lập</Table.Th>
                <Table.Th>Trạng thái</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {list.map((r) => (
                <Table.Tr key={r.code} style={{ cursor: 'pointer' }} onClick={() => void open(r.code)}>
                  <Table.Td>{r.number}</Table.Td>
                  <Table.Td>{fmtDate(r.date)}</Table.Td>
                  <Table.Td>{r.invoice}</Table.Td>
                  <Table.Td>{r.vendor}</Table.Td>
                  <Table.Td>{r.repository}</Table.Td>
                  <Table.Td ta="right">{r.lines}</Table.Td>
                  <Table.Td ta="right">{fmt(r.total)}</Table.Td>
                  <Table.Td>{r.employeeName}</Table.Td>
                  <Table.Td>{r.status === 1 ? <Badge size="xs" color="green">Đã vào kho</Badge> : <Badge size="xs" color="yellow">Chưa vào kho</Badge>}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}

/** Tài khoản WinSoft → màn nhập kho ghi DB WinSoft; còn lại → màn HIS cũ. */
export function NhapKhoSwitch({ fallback }: { fallback: React.ReactNode }): React.JSX.Element {
  const ws = useWinsoftMenu();
  return ws.allowed ? <WinsoftNhapKhoPanel /> : <>{fallback}</>;
}
