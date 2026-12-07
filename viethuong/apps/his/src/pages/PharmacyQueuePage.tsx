import {
  Badge,
  Button,
  Group,
  SegmentedControl,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedicationRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { readWorkStation } from '../lib/work-station';
import { isWorklistReady } from '../lib/payment-gate';
import { dispenseMedication } from '../lib/workflow';

const KHO_OPTIONS = [
  { value: 'le', label: 'Kho lẻ (nhà thuốc)' },
  { value: 'chan', label: 'Kho chẵn' },
  { value: 'tutruc', label: 'Tủ trực' },
];

/** WinSoft Duoc_CapPhatToa / Duoc_DanhSachDuyetThuoc */
export function PharmacyQueuePage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<MedicationRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('cho');
  // Kho đã chọn ở hộp "Chọn Kho BHYT." (như WinSoft frmChonKho) — mặc định cho ô kho xuất
  const chosen = site?.cskcbCode ? readWorkStation(site.cskcbCode, 'duoc-kho-bhyt') : null;
  const [kho, setKho] = useState<string | null>(chosen?.locationId || 'le');
  const khoOptions = chosen && !KHO_OPTIONS.some((o) => o.value === chosen.locationId) ? [{ value: chosen.locationId, label: chosen.locationName }, ...KHO_OPTIONS] : KHO_OPTIONS;
  const [loiDan, setLoiDan] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toaFilter, setToaFilter] = useState<string | null>('all');

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const list = await medplum.searchResources('MedicationRequest', {
        status: 'active,completed',
        _compartment: `Organization/${site.organizationId}`,
        _sort: '-authoredon',
        _count: 100,
      });
      setRows(list);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 10000);
    return () => window.clearInterval(t);
  }, [reload]);

  const visible = useMemo(() => {
    const isMuaNgoai = (mr: (typeof rows)[number]): boolean =>
      !!mr.category?.some((c) => c.coding?.some((x) => x.system === 'https://viethuong.vn/fhir/CodeSystem/toa-loai' && x.code === 'mua-ngoai'));
    let list =
      phase === 'cho'
        ? rows.filter((mr) => mr.status === 'active' && isWorklistReady(mr))
        : phase === 'cho-thu'
          ? rows.filter((mr) => mr.status === 'active' && !isWorklistReady(mr))
          : rows.filter((mr) => mr.status === 'completed');
    // Toa mua ngoài không cấp phát tại nhà thuốc phòng khám
    list = list.filter((mr) => !isMuaNgoai(mr));
    if (toaFilter && toaFilter !== 'all') {
      list = list.filter((mr) =>
        mr.category?.some(
          (c) =>
            c.coding?.some(
              (x) =>
                x.system === 'https://viethuong.vn/fhir/CodeSystem/toa-loai' && x.code === toaFilter
            ) || c.text?.toLowerCase().includes(toaFilter === 'dong-y' ? 'đông' : 'tây')
        )
      );
    }
    return list;
  }, [rows, phase, toaFilter]);

  const statsByBs = useMemo(() => {
    const map = new Map<string, number>();
    for (const mr of rows) {
      const bs = mr.requester?.display || mr.recorder?.display || '(không rõ BS)';
      map.set(bs, (map.get(bs) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [rows]);

  const dispense = async (mr: MedicationRequest): Promise<void> => {
    if (!site || !mr.id) return;
    setBusyId(mr.id);
    try {
      const result = await dispenseMedication(medplum, mr, site, {
        warehouseCode: kho || 'le',
        loiDan: loiDan.trim() || undefined,
      });
      const lots = result.allocations?.map((a) => `${a.lotNumber}×${a.qty}`).join(', ');
      showNotification({
        color: 'teal',
        title: 'Đã cấp phát (Duoc_CapPhatToa)',
        message: lots ? `${result.docNumber}: ${lots}` : 'OK',
      });
      setLoiDan('');
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusyId(null);
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>Cấp phát toa</Title>
          <Text c="dimmed" size="sm">
            WinSoft Duoc_CapPhatToa · Duoc_DanhSachDuyetThuoc · {site.organizationRef.display} · FEFO
          </Text>
        </div>
        <Group>
          <Button variant="light" onClick={() => navigate('/duoc/ban-le')}>
            Bán lẻ
          </Button>
          <Button variant="default" onClick={() => navigate('/duoc/kho')}>
            Kho
          </Button>
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      <Group align="flex-end">
        <SegmentedControl
          value={phase}
          onChange={setPhase}
          data={[
            { label: 'Chờ cấp', value: 'cho' },
            { label: 'Chờ thu', value: 'cho-thu' },
            { label: 'Đã cấp', value: 'da' },
          ]}
        />
        <Select
          label="Kho xuất (ChonKho)"
          data={khoOptions}
          value={kho}
          onChange={setKho}
          w={220}
        />
        <Select
          label="Loại toa"
          data={[
            { value: 'all', label: 'Tất cả' },
            { value: 'tay-y', label: 'Tây y' },
            { value: 'dong-y', label: 'Đông y (DuyetToaThuocDongY)' },
          ]}
          value={toaFilter}
          onChange={setToaFilter}
          w={220}
        />
        <TextInput
          label="Lời dặn BN (His_LoiDan)"
          placeholder="Uống sau ăn…"
          value={loiDan}
          onChange={(e) => setLoiDan(e.currentTarget.value)}
          style={{ flex: 1 }}
        />
      </Group>

      {statsByBs.length > 0 && (
        <Text size="sm" c="dimmed">
          TK toa theo BS (ThongKeToaBS):{' '}
          {statsByBs.map(([bs, n]) => `${bs}×${n}`).join(' · ')}
        </Text>
      )}

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Thuốc</Table.Th>
            <Table.Th>Cách dùng</Table.Th>
            <Table.Th>SL</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {visible.map((mr) => (
            <Table.Tr key={mr.id}>
              <Table.Td>{mr.subject?.display || mr.subject?.reference}</Table.Td>
              <Table.Td>{mr.medicationCodeableConcept?.text}</Table.Td>
              <Table.Td>{mr.dosageInstruction?.[0]?.text || '—'}</Table.Td>
              <Table.Td>{mr.dispenseRequest?.quantity?.value ?? '—'}</Table.Td>
              <Table.Td>
                <Badge color={mr.status === 'completed' ? 'teal' : 'yellow'}>{mr.status}</Badge>
                {mr.status === 'active' && !isWorklistReady(mr) && (
                  <Badge ml={4} color="orange" variant="light">
                    chờ thu
                  </Badge>
                )}
              </Table.Td>
              <Table.Td>
                {mr.status === 'active' && isWorklistReady(mr) && (
                  <Button
                    size="xs"
                    loading={busyId === mr.id}
                    onClick={() => void dispense(mr)}
                  >
                    Cấp phát
                  </Button>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
          {visible.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Text c="dimmed">Không có toa trong bộ lọc.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
