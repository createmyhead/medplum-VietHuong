import {
  Alert,
  Badge,
  Button,
  Group,
  SegmentedControl,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { WinsoftKhamPanel } from '../components/WinsoftKhamPanel';
import {
  legacyQueueToday,
  type LegacyQueueRow,
} from '../lib/legacy-api';
import { getLegacyConnForRequest } from '../lib/legacy-session';

function statusLabel(status?: number): { label: string; color: string } {
  if (status === 0) return { label: 'Chờ / mới', color: 'yellow' };
  if (status === 1) return { label: 'Đang xử lý', color: 'blue' };
  if (status === 2) return { label: 'Xong', color: 'gray' };
  return { label: `TT ${status ?? '—'}`, color: 'gray' };
}

function genderLabel(g?: number): string {
  if (g === 0) return 'Nữ';
  if (g === 1) return 'Nam';
  return '—';
}

/**
 * Hàng đợi — ưu tiên WinSoft SQL (L1 PatientReceive hôm nay).
 * FHIR Task chỉ dùng khi nguồn HIS (seed demo).
 */
/** Đăng nhập WinSoft (có quyền menu) → màn khám theo DB WinSoft như frmHoSoNgoaiTru_PhieuKham; còn lại hàng đợi HIS. */
export function QueuePage(): React.JSX.Element {
  const ws = useWinsoftMenu();
  return ws.allowed ? <WinsoftKhamPanel /> : <HisQueuePage />;
}

function HisQueuePage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [source, setSource] = useState<'winsoft' | 'his'>('winsoft');
  const [rows, setRows] = useState<LegacyQueueRow[]>([]);
  const [totalToday, setTotalToday] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [filter, setFilter] = useState<string>('all');
  const [ms, setMs] = useState<number>();

  const reload = useCallback(async () => {
    if (!site?.cskcbCode) {
      setRows([]);
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      if (source === 'winsoft') {
        const conn = getLegacyConnForRequest(site.cskcbCode);
        // Hàng đợi: toàn bộ hôm nay; phòng/BS hiện trên badge RequireWorkStation
        const result = await legacyQueueToday({
          ...conn,
          cskcbCode: site.cskcbCode,
        });
        if (!result.ok) {
          setError(result.error || 'Không tải được hàng đợi WinSoft');
          setRows([]);
          return;
        }
        setRows(result.rows || []);
        setTotalToday(result.totalToday || result.rows?.length || 0);
        setMs(result.ms);
      } else {
        // HIS FHIR — Task STT (thường trống nếu chưa seed theo CSKCB)
        const day = new Date().toISOString().slice(0, 10);
        const list = await medplum.searchResources('Task', {
          'authored-on': `ge${day}`,
          _compartment: `Organization/${site.organizationId}`,
          _count: 100,
        });
        setRows(
          list.map((t) => ({
            stt: Number(
              t.identifier?.find((id) => id.system?.includes('number'))?.value || 0
            ),
            patientName: t.for?.display,
            departmentName: t.location?.display,
            status: t.status === 'ready' ? 0 : t.status === 'in-progress' ? 1 : 2,
            reason: t.description,
            patientCode: t.id,
          }))
        );
        setTotalToday(list.length);
        setMs(undefined);
      }
    } catch (err) {
      const msg = (err as Error).message || 'Lỗi tải hàng đợi';
      setError(msg);
      showNotification({ color: 'red', title: 'Hàng đợi', message: msg });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.cskcbCode, site?.organizationId, source]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 15000);
    return () => window.clearInterval(t);
  }, [reload]);

  const visible = useMemo(() => {
    if (filter === 'all') return rows;
    if (filter === 'bhyt') return rows.filter((r) => /bhyt/i.test(r.objectName || ''));
    if (filter === 'dv') return rows.filter((r) => /dịch vụ|dich vu/i.test(r.objectName || ''));
    return rows;
  }, [rows, filter]);

  if (!site?.organizationId) {
    return <Text>Chọn / đăng nhập theo cơ sở để xem hàng đợi.</Text>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Hàng đợi</Title>
          <Text c="dimmed" size="sm">
            {site.organizationRef.display} ·{' '}
            {source === 'winsoft'
              ? `WinSoft SQL hôm nay: ${totalToday} lượt`
              : `HIS FHIR: ${totalToday} Task`}
            {ms != null ? ` · ${ms} ms` : ''}
          </Text>
        </div>
        <Group>
          <SegmentedControl
            value={source}
            onChange={(v) => setSource(v as 'winsoft' | 'his')}
            data={[
              { label: 'WinSoft DB', value: 'winsoft' },
              { label: 'HIS (FHIR)', value: 'his' },
            ]}
          />
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            data={[
              { label: 'Tất cả', value: 'all' },
              { label: 'BHYT', value: 'bhyt' },
              { label: 'Dịch vụ', value: 'dv' },
            ]}
          />
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      {error && (
        <Alert color="red" title="Không tải được dữ liệu">
          {error}
          {source === 'winsoft' && (
            <Text size="sm" mt="xs">
              Kiểm tra gateway :4110 và SQL (Cấu hình WinSoft DB / đăng nhập lại kèm SQL Password).
            </Text>
          )}
        </Alert>
      )}

      {source === 'his' && (
        <Alert color="yellow">
          Nguồn HIS chỉ có Task đã seed trên Medplum — dữ liệu khám thật đang ở WinSoft DB.
        </Alert>
      )}

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>STT</Table.Th>
            <Table.Th>Đối tượng</Table.Th>
            <Table.Th>Mã BN</Table.Th>
            <Table.Th>Họ tên</Table.Th>
            <Table.Th>NS</Table.Th>
            <Table.Th>Phòng</Table.Th>
            <Table.Th>Lý do</Table.Th>
            <Table.Th>Giờ</Table.Th>
            <Table.Th>TT</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {visible.map((r) => {
            const st = statusLabel(r.status);
            const key = String(r.patientReceiveId || r.patientCode || r.stt);
            const time = r.createDate
              ? new Date(r.createDate).toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '—';
            return (
              <Table.Tr key={key}>
                <Table.Td>
                  <Text fw={700} size="lg">
                    {r.stt ?? '—'}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={/bhyt/i.test(r.objectName || '') ? 'teal' : 'violet'} size="sm">
                    {r.objectName || '—'}
                  </Badge>
                </Table.Td>
                <Table.Td>{r.patientCode}</Table.Td>
                <Table.Td>
                  <Text fw={600}>{r.patientName}</Text>
                  <Text size="xs" c="dimmed">
                    {genderLabel(r.gender)}
                    {r.mobile ? ` · ${r.mobile}` : ''}
                  </Text>
                </Table.Td>
                <Table.Td>{r.birthYear || '—'}</Table.Td>
                <Table.Td>{r.departmentName || r.departmentCode || '—'}</Table.Td>
                <Table.Td>
                  <Text size="sm" lineClamp={2}>
                    {r.reason || '—'}
                  </Text>
                </Table.Td>
                <Table.Td>{time}</Table.Td>
                <Table.Td>
                  <Badge color={st.color}>{st.label}</Badge>
                </Table.Td>
              </Table.Tr>
            );
          })}
          {visible.length === 0 && !loading && (
            <Table.Tr>
              <Table.Td colSpan={9}>
                <Text c="dimmed">Không có lượt trong bộ lọc này hôm nay.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
