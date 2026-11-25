import {
  Alert,
  Badge,
  Button,
  Group,
  NumberInput,
  Select,
  Stack,
  Table,
  Tabs,
  Text,
  TextInput,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Composition } from '@medplum/fhirtypes';
import { listDuocQgMaps, mapMaDuocQg } from '@viethuong/lien-thong';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  coreHealth,
  listDuocQgMapDb,
  listStock,
  listSyncQueue,
  medicationCodeFromMr,
  syncStats,
  type DuocQgMapRow,
  type StockRow,
  type SyncQueueRow,
} from '../lib/core-api';
import {
  issueChuyenTuyen,
  issueNghiBhxh,
  listNghiBhxhCompositions,
  loadDuocQgMapsFromCore,
  retryFailedSync,
  retrySyncItem,
  saveDuocQgMap,
  submitDonThuocQgForEncounter,
  submitDuocQgPhieu,
  submitSkbmteStub,
} from '../lib/lien-thong';

export function LienThongPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [coreOk, setCoreOk] = useState(false);
  const [queue, setQueue] = useState<SyncQueueRow[]>([]);
  const [stock, setStock] = useState<StockRow[]>([]);
  const [stats, setStats] = useState<{ channel: string; status: string; n: number }[]>([]);
  const [mapRows, setMapRows] = useState<DuocQgMapRow[]>([]);
  const [nghiList, setNghiList] = useState<Composition[]>([]);
  const [loading, setLoading] = useState(false);

  const [encounterId, setEncounterId] = useState('');
  const [skHoTen, setSkHoTen] = useState('');
  const [skLoai, setSkLoai] = useState<string | null>('skss');

  const [nghiEncounter, setNghiEncounter] = useState('');
  const [soNgay, setSoNgay] = useState<number | string>(3);
  const [tuNgay, setTuNgay] = useState(new Date().toISOString().slice(0, 10));
  const [denNgay, setDenNgay] = useState('');
  const [lyDo, setLyDo] = useState('Nghỉ ốm');

  const [ctEncounter, setCtEncounter] = useState('');
  const [ctNoiDen, setCtNoiDen] = useState('79001');
  const [ctLyDo, setCtLyDo] = useState('Chuyên khoa');

  const [mapCode, setMapCode] = useState('');
  const [mapDq, setMapDq] = useState('');
  const [mapTen, setMapTen] = useState('');

  const reload = useCallback(async () => {
    if (!site?.cskcbCode) return;
    try {
      setCoreOk(await coreHealth());
      await loadDuocQgMapsFromCore();
      const [q, st, ss, maps, nghi] = await Promise.all([
        listSyncQueue(site.cskcbCode),
        listStock(site.cskcbCode, 'le').catch(() => [] as StockRow[]),
        syncStats(site.cskcbCode).catch(() => ({ rows: [] })),
        listDuocQgMapDb().catch(() => [] as DuocQgMapRow[]),
        listNghiBhxhCompositions(medplum, site).catch(() => [] as Composition[]),
      ]);
      setQueue(q);
      setStock(st);
      setStats(ss.rows || []);
      setMapRows(maps);
      setNghiList(nghi);
    } catch {
      setQueue([]);
      setStock([]);
    }
  }, [medplum, site]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 20000);
    return () => window.clearInterval(t);
  }, [reload]);

  useEffect(() => {
    const n = Number(soNgay) || 0;
    if (tuNgay && n > 0) {
      const d = new Date(tuNgay);
      d.setDate(d.getDate() + n - 1);
      setDenNgay(d.toISOString().slice(0, 10));
    }
  }, [tuNgay, soNgay]);

  const onDonThuoc = async (): Promise<void> => {
    if (!site || !encounterId.trim()) {
      showNotification({ color: 'red', message: 'Nhập Encounter id' });
      return;
    }
    setLoading(true);
    try {
      const r = await submitDonThuocQgForEncounter(medplum, site, encounterId.trim());
      showNotification({
        color: r.ok ? 'teal' : 'red',
        title: r.ok ? r.remoteId : 'Lỗi',
        message: r.message,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onDuocNhapTon = async (): Promise<void> => {
    if (!site?.cskcbCode || !stock.length) {
      showNotification({ color: 'yellow', message: 'Không có tồn kho để đồng bộ' });
      return;
    }
    setLoading(true);
    try {
      const r = await submitDuocQgPhieu(site, {
        loai: 'nhap',
        soPhieu: `SYNC-TON-${Date.now()}`,
        ngay: new Date().toISOString(),
        lines: stock.slice(0, 40).map((s) => ({
          medicationCode: s.medication_code,
          medicationName: s.medication_name || undefined,
          lotNumber: s.lot_number,
          expiryDate: s.expiry_date || undefined,
          qty: Number(s.qty_on_hand),
          donGia: Number(s.unit_cost),
        })),
      });
      showNotification({
        color: r.ok ? 'teal' : 'red',
        title: r.remoteId || 'Lỗi',
        message: r.message,
      });
      void reload();
    } finally {
      setLoading(false);
    }
  };

  const onSkbmte = async (): Promise<void> => {
    if (!site || !skHoTen.trim()) {
      showNotification({ color: 'red', message: 'Nhập họ tên' });
      return;
    }
    setLoading(true);
    try {
      const r = await submitSkbmteStub(site, {
        hoTen: skHoTen.trim(),
        loai: (skLoai as 'skbmte' | 'skss') || 'skss',
        ngay: new Date().toISOString(),
      });
      showNotification({ color: r.ok ? 'teal' : 'red', message: r.message, title: r.remoteId });
      void reload();
    } finally {
      setLoading(false);
    }
  };

  const onNghi = async (): Promise<void> => {
    if (!site || !nghiEncounter.trim()) {
      showNotification({ color: 'red', message: 'Nhập Encounter' });
      return;
    }
    setLoading(true);
    try {
      const enc = await medplum.readResource('Encounter', nghiEncounter.trim());
      const pid = enc.subject?.reference?.split('/')[1];
      const patient = pid ? await medplum.readResource('Patient', pid) : undefined;
      const r = await issueNghiBhxh(medplum, site, {
        encounter: enc,
        patient,
        soNgay: Number(soNgay) || 1,
        tuNgay,
        denNgay: denNgay || tuNgay,
        lyDo: lyDo.trim() || undefined,
        chanDoan: enc.reasonCode?.[0]?.text,
      });
      showNotification({
        color: r.ok ? 'teal' : 'red',
        title: r.remoteId || 'Lỗi',
        message: r.message + (r.composition ? ` · Composition/${r.composition.id}` : ''),
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onChuyenTuyen = async (): Promise<void> => {
    if (!site || !ctEncounter.trim() || !ctNoiDen.trim()) {
      showNotification({ color: 'red', message: 'Nhập Encounter + mã nơi đến' });
      return;
    }
    setLoading(true);
    try {
      const enc = await medplum.readResource('Encounter', ctEncounter.trim());
      const pid = enc.subject?.reference?.split('/')[1];
      const patient = pid ? await medplum.readResource('Patient', pid) : undefined;
      const r = await issueChuyenTuyen(medplum, site, {
        encounter: enc,
        patient,
        maNoiDen: ctNoiDen.trim(),
        lyDo: ctLyDo.trim() || 'Chuyên khoa',
      });
      showNotification({
        color: r.ok ? 'teal' : 'red',
        title: r.remoteId || 'Lỗi',
        message: r.message,
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onRetryOne = async (id: number): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const r = await retrySyncItem(site, id);
      showNotification({ color: r.ok ? 'teal' : 'red', message: r.message });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const onRetryAll = async (): Promise<void> => {
    if (!site) return;
    setLoading(true);
    try {
      const r = await retryFailedSync(site, queue);
      showNotification({ color: 'teal', message: `Retry: ${r.ok} OK · ${r.fail} lỗi` });
      void reload();
    } finally {
      setLoading(false);
    }
  };

  const onSaveMap = async (): Promise<void> => {
    if (!mapCode.trim() || !mapDq.trim()) {
      showNotification({ color: 'red', message: 'Nhập mã NB + mã Dược QG' });
      return;
    }
    setLoading(true);
    try {
      await saveDuocQgMap(mapCode.trim(), mapDq.trim(), mapTen.trim() || undefined);
      showNotification({ color: 'teal', message: 'Đã lưu map' });
      setMapCode('');
      setMapDq('');
      setMapTen('');
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap="md">
      <div>
        <Title order={2}>Liên thông quốc gia / giấy tờ</Title>
        <Text c="dimmed" size="sm">
          WinSoft DonThuocQG · DuocQG · His_ChuyenVien · SoNghiHuongBHXH · KB_SKSS · stub · Core:{' '}
          {coreOk ? 'online' : 'offline'} · map {listDuocQgMaps().filter((m) => m.source === 'builtin').length}+
          {mapRows.length}
        </Text>
      </div>

      <Alert color="gray" title="A5 — stub (không gọi API thật)">
        Hàng đợi sync · Đơn thuốc QG · Dược QG · SKBMTE/SKSS · Nghỉ BHXH · Chuyển tuyến
      </Alert>

      {stats.length > 0 && (
        <Group gap="xs">
          {stats.map((s) => (
            <Badge key={`${s.channel}-${s.status}`} variant="outline">
              {s.channel}/{s.status}: {s.n}
            </Badge>
          ))}
        </Group>
      )}

      <Tabs defaultValue="queue">
        <Tabs.List>
          <Tabs.Tab value="queue">Hàng đợi</Tabs.Tab>
          <Tabs.Tab value="donthuoc">Đơn thuốc QG</Tabs.Tab>
          <Tabs.Tab value="duoc">Dược QG</Tabs.Tab>
          <Tabs.Tab value="map">Map thuốc</Tabs.Tab>
          <Tabs.Tab value="sk">SKBMTE / SKSS</Tabs.Tab>
          <Tabs.Tab value="nghi">Nghỉ BHXH</Tabs.Tab>
          <Tabs.Tab value="chuyen">Chuyển tuyến</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="queue" pt="md">
          <Group mb="sm">
            <Button size="xs" variant="light" onClick={() => void reload()}>
              Làm mới
            </Button>
            <Button size="xs" loading={loading} onClick={() => void onRetryAll()}>
              Retry lỗi / pending
            </Button>
          </Group>
          <Table withTableBorder striped>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Kênh</Table.Th>
                <Table.Th>TT</Table.Th>
                <Table.Th>Mã remote</Table.Th>
                <Table.Th>Ghi chú</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {queue.map((row) => (
                <Table.Tr key={row.id}>
                  <Table.Td>{row.channel}</Table.Td>
                  <Table.Td>
                    <Badge
                      size="sm"
                      color={row.status === 'acked' ? 'teal' : row.status === 'error' ? 'red' : 'gray'}
                    >
                      {row.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{row.remote_id || '—'}</Table.Td>
                  <Table.Td>
                    <Text size="xs" lineClamp={2}>
                      {row.message}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    {(row.status === 'error' || row.status === 'pending') && (
                      <Button size="compact-xs" variant="light" onClick={() => void onRetryOne(row.id)}>
                        Retry
                      </Button>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
              {!queue.length && (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Text c="dimmed" size="sm">
                      Chưa có bản ghi
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </Tabs.Panel>

        <Tabs.Panel value="donthuoc" pt="md">
          <Stack gap="sm" maw={480}>
            <TextInput
              label="Encounter id (có toa thuốc)"
              value={encounterId}
              onChange={(e) => setEncounterId(e.currentTarget.value)}
            />
            <Button loading={loading} onClick={() => void onDonThuoc()}>
              Gửi stub Đơn thuốc QG
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="duoc" pt="md">
          <Stack gap="sm">
            <Text size="sm">
              Map mẫu: Paracetamol → {mapMaDuocQg(medicationCodeFromMr('Paracetamol 500mg (fake)'))}
            </Text>
            <Button loading={loading} onClick={() => void onDuocNhapTon()}>
              Đồng bộ stub tồn kho → Dược QG
            </Button>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mã NB</Table.Th>
                  <Table.Th>Mã Dược QG</Table.Th>
                  <Table.Th>Tên</Table.Th>
                  <Table.Th ta="right">SL</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {stock.slice(0, 15).map((s) => (
                  <Table.Tr key={`${s.medication_code}-${s.lot_number}`}>
                    <Table.Td>{s.medication_code}</Table.Td>
                    <Table.Td>{mapMaDuocQg(s.medication_code)}</Table.Td>
                    <Table.Td>{s.medication_name}</Table.Td>
                    <Table.Td ta="right">{s.qty_on_hand}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="map" pt="md">
          <Stack gap="sm" maw={520}>
            <Group grow align="flex-end">
              <TextInput label="Mã nội bộ" value={mapCode} onChange={(e) => setMapCode(e.currentTarget.value)} />
              <TextInput label="Mã Dược QG" value={mapDq} onChange={(e) => setMapDq(e.currentTarget.value)} />
              <TextInput label="Tên" value={mapTen} onChange={(e) => setMapTen(e.currentTarget.value)} />
              <Button loading={loading} onClick={() => void onSaveMap()}>
                Lưu
              </Button>
            </Group>
            <Table withTableBorder>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mã NB</Table.Th>
                  <Table.Th>Dược QG</Table.Th>
                  <Table.Th>Tên</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {mapRows.map((r) => (
                  <Table.Tr key={r.medication_code}>
                    <Table.Td>{r.medication_code}</Table.Td>
                    <Table.Td>{r.ma_duoc_qg}</Table.Td>
                    <Table.Td>{r.ten_thuoc}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="sk" pt="md">
          <Stack gap="sm" maw={420}>
            <TextInput label="Họ tên" value={skHoTen} onChange={(e) => setSkHoTen(e.currentTarget.value)} />
            <Select
              label="Loại"
              data={[
                { value: 'skss', label: 'SKSS' },
                { value: 'skbmte', label: 'SKBMTE' },
              ]}
              value={skLoai}
              onChange={setSkLoai}
            />
            <Button loading={loading} onClick={() => void onSkbmte()}>
              Xếp hàng stub
            </Button>
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="nghi" pt="md">
          <Stack gap="sm" maw={480}>
            <TextInput
              label="Encounter id"
              value={nghiEncounter}
              onChange={(e) => setNghiEncounter(e.currentTarget.value)}
            />
            <Group grow>
              <NumberInput label="Số ngày" value={soNgay} onChange={setSoNgay} min={1} />
              <TextInput
                label="Từ ngày"
                type="date"
                value={tuNgay}
                onChange={(e) => setTuNgay(e.currentTarget.value)}
              />
              <TextInput
                label="Đến ngày"
                type="date"
                value={denNgay}
                onChange={(e) => setDenNgay(e.currentTarget.value)}
              />
            </Group>
            <Textarea label="Lý do" value={lyDo} onChange={(e) => setLyDo(e.currentTarget.value)} />
            <Button loading={loading} onClick={() => void onNghi()}>
              Ký stub + gửi nghỉ BHXH
            </Button>
            {nghiList.length > 0 && (
              <Table withTableBorder>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Sổ nghỉ BHXH</Table.Th>
                    <Table.Th>Ngày</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {nghiList.map((c) => (
                    <Table.Tr key={c.id}>
                      <Table.Td>{c.title}</Table.Td>
                      <Table.Td>{c.date?.slice(0, 10)}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="chuyen" pt="md">
          <Stack gap="sm" maw={480}>
            <TextInput
              label="Encounter id"
              value={ctEncounter}
              onChange={(e) => setCtEncounter(e.currentTarget.value)}
            />
            <TextInput
              label="Mã CSKCB nơi đến"
              value={ctNoiDen}
              onChange={(e) => setCtNoiDen(e.currentTarget.value)}
            />
            <Textarea label="Lý do" value={ctLyDo} onChange={(e) => setCtLyDo(e.currentTarget.value)} />
            <Button loading={loading} onClick={() => void onChuyenTuyen()}>
              Ký stub + gửi chuyển tuyến
            </Button>
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
