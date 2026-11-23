import { Badge, Button, Group, SegmentedControl, Stack, Table, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ServiceRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import { isWorklistReady } from '../lib/payment-gate';

export function ClsQueuePage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const defaultCat =
    role === 'ktv-cdha' ? 'cdha' : role === 'ktv-xn' ? 'xn' : 'all';
  const [filter, setFilter] = useState(defaultCat);
  const [rows, setRows] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const list = await medplum.searchResources('ServiceRequest', {
        status: 'active',
        _compartment: `Organization/${site.organizationId}`,
        _sort: '-authored',
        _count: 100,
      });
      const filtered = list.filter((sr) => {
        if (!isWorklistReady(sr)) return false;
        const cat = sr.category?.[0]?.text || '';
        if (filter === 'xn') return cat === 'xn';
        if (filter === 'cdha') return cat === 'cdha';
        return cat === 'xn' || cat === 'cdha' || cat === 'thu-thuat';
      });
      setRows(filtered);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId, filter]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 10000);
    return () => window.clearInterval(t);
  }, [reload]);

  const openWorkbench = (sr: ServiceRequest): void => {
    const cat = sr.category?.[0]?.text;
    if (cat === 'cdha') {
      navigate(`/cls/cdha/${sr.id}`);
    } else {
      navigate(`/cls/xn/${sr.id}`);
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Worklist CLS (GĐ2)</Title>
          <Text c="dimmed" size="sm">
            {site.organizationRef.display} · CSKCB {site.cskcbCode} · đã mở khóa thanh toán
          </Text>
        </div>
        <Group>
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            data={[
              { label: 'Tất cả', value: 'all' },
              { label: 'XN', value: 'xn' },
              { label: 'CĐHA', value: 'cdha' },
            ]}
          />
          <Button variant="light" onClick={() => navigate('/cls/connect')}>
            Connect máy
          </Button>
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Loại</Table.Th>
            <Table.Th>Dịch vụ</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((sr) => (
            <Table.Tr key={sr.id}>
              <Table.Td>{sr.subject?.display || sr.subject?.reference}</Table.Td>
              <Table.Td>
                <Badge color={sr.category?.[0]?.text === 'cdha' ? 'grape' : 'blue'}>
                  {sr.category?.[0]?.text || '—'}
                </Badge>
              </Table.Td>
              <Table.Td>{sr.code?.text || sr.code?.coding?.[0]?.display}</Table.Td>
              <Table.Td>
                <Button size="xs" onClick={() => openWorkbench(sr)}>
                  Mở bàn làm việc
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed">Không có chỉ định đang chờ.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
